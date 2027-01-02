import { passage } from './room/passage.mjs';
import { beginLoading } from './loading.mjs';
import { visitLink, collection } from './outdoor/shelves.mjs';
import { extraFigure } from './outdoor/rack.mjs';
import { workshop } from './play/wood.mjs';
import { openStage } from './play/stage.mjs';
import * as T from 'three';
import { group, disposeTree, C, canvasMap } from './room/craft.mjs';
import {
  STATIONS,
  stationScale,
  START_POSE,
  ROOM_RADIUS,
  stepPose,
  dragPose,
  moveToFloor,
  focusPose,
  releasedTarget,
  DEG,
  roomFov,
} from './room/layout.mjs';
import { classroom } from './room/shell.mjs';
import { makeToy } from './room/toys.mjs';
export * from './room/layout.mjs';

const keyMap = {
  w: 'forward',
  s: 'back',
  a: 'left',
  d: 'right',
  arrowup: 'forward',
  arrowdown: 'back',
  arrowleft: 'turnLeft',
  arrowright: 'turnRight',
  q: 'turnLeft',
  e: 'turnRight',
};

function rugButtons(root, k) {
  return ['prev', 'pause', 'next'].map((action, i) => {
    const o = group(root, (i - 1) * 0.735, 0.097, 3.43);
    o.userData.action = action;
    const size = i === 1 ? 0.29 : 0.248;
    k.shadow(o, 0, -0.028, 0, size * 3.15, size * 3.15, 0.68);
    k.cylinder(o, 0, 0, 0, size, size, 0.076, k.wood(C.oak), 48);
    const p = k.print(
      o,
      0,
      0.043,
      0,
      size * 1.99,
      size * 1.99,
      canvasMap(256, 256, (c) => {
        c.beginPath();
        c.arc(128, 128, 127, 0, Math.PI * 2);
        c.fillStyle = '#ffdda5';
        c.fill();
        c.lineWidth = 6;
        c.strokeStyle = '#b47845';
        c.beginPath();
        c.arc(128, 128, 112, 0, Math.PI * 2);
        c.stroke();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = '#26534d';
        c.lineWidth = 19;
        c.beginPath();
        if (i === 1) {
          for (const x of [98, 158]) {
            c.moveTo(x, 76);
            c.lineTo(x, 180);
          }
        } else {
          const dir = i === 0 ? 1 : -1;
          c.moveTo(128 + dir * 24, 69);
          c.lineTo(128 - dir * 34, 128);
          c.lineTo(128 + dir * 24, 186);
        }
        c.stroke();
      }),
    );
    p.rotation.x = -Math.PI / 2;
    return o;
  });
}
export function mountSchool(
  container,
  {
    shelves = collection(),
    onZone = () => {},
    onSelect = () => {},
    onAtlas = () => {},
    onLevel = () => {},
    onReturn = () => {},
    getSettings = () => ({}),
    onPause = () => {},
    motion = false,
    mode = 'assistido',
    initial,
    animate = false,
    registro,
  } = {},
) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.042, 34);
  scene.add(camera);
  let stage = null;
  scene.background = new T.Color(0xffeed3);
  scene.add(new T.HemisphereLight(0xfffaf6, 0xffd3ac, 1.67));
  const sun = new T.DirectionalLight(0xffeed9, 1.93);
  sun.position.set(-5.4, 8.8, 3.7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.3, far: 28 });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.016;
  sun.shadow.radius = 3.8;
  scene.add(sun);
  const fill = new T.DirectionalLight(0xcbeafa, 0.91);
  fill.position.set(5, 4, -4);
  scene.add(fill);
  const positions = STATIONS.map((s,i) => ({...s,...shelves.room[i]}));
  const clockwise = positions.slice().sort((a,b) => a.degrees-b.degrees);
  const k = workshop(), seat = classroom(scene, k, clockwise);
  let grove, outdoors = false;
  const stations = positions.map((s) => {
    const o = makeToy(scene, k, {...s,id:s.launch || s.id}, extraFigure);
    o.userData.gameId = s.id;
    o.position.set(s.x, 0, s.z);
    o.rotation.y = s.yaw * 0.52;
    o.scale.setScalar(stationScale(s));
    // One conservative hit volume fills the gaps between small parts.
    // It sits inside the silhouette, away from the floor and the next station.
    const heights = {
      pares: 1.52,
      estacao: 0.79,
      jardim: 1,
      mercado: 1.19,
      emocoes: 1.85,
      rotina: 1.54,
      voz: 1.3,
      trilhas: 0.65,
    };
    const height = heights[s.launch || s.id] || 1.49;
    const proxy = k.box(o, s.id === 'pares' ? 1.37 : 1.91, height, 0.76, C.cream, 0, 0.74 + height / 2, 0, 0);
    proxy.visible = false;
    return o;
  });
  const pad = group(scene);
  const buttons = rugButtons(pad, k);
  for (const o of buttons) {
    o.traverse((part) => {
      part.castShadow = false;
    });
  }
  const door = scene.getObjectByName('porta-do-jardim');
  const targets = [...stations, seat, ...buttons, door];
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute(
    'aria-label',
    'Sala de descobertas. Toque no brinquedo para jogar ou no chão para andar. Arraste para olhar. Toque na parede ou pressione Escape para pausar e escolher um jogo.',
  );
  canvas.setAttribute('aria-keyshortcuts', 'Escape');
  canvas.style.cursor = 'grab';
  container.replaceChildren(canvas);
  const ray = new T.Raycaster(),
    point = new T.Vector2(),
    hit = new T.Vector3();
  const ground = new T.Plane(new T.Vector3(0, 1, 0), -0.065);
  let pose = { ...START_POSE, ...initial?.pose },
    target = { ...pose },
    index = initial?.index ?? -1;
  let width = 0,
    height = 0,
    framed = false;
  let raf = 0,
    disposed = false,
    frozen = false,
    drag = null,
    pendingTap = null,
    lastTime = 0;
  const roomLabel = canvas.getAttribute('aria-label');
  const roomNav = container.parentElement.querySelector('.accessible-controls');
  let crossing, preparing = false;
  async function garden(page) {
    if (stage || frozen || disposed || outdoors || preparing || crossing) return;
    preparing = true;
    cancelAnimationFrame(raf);
    raf = 0;
    drag = null;
    target = { ...pose };
    roomNav.inert = true;
    canvas.style.cursor = 'default';
    const loading = beginLoading('Preparando o jardim…', { immediate: !grove });
    function arrive() {
      crossing = null;
      outdoors = true;
      pad.visible = true;
      canvas.setAttribute('aria-label','Jardim da Ciranda. Toque nas figuras para brincar ou na escola para voltar.');
      grove.show();
      onZone(true);
      canvas.focus({ preventScroll:true });
    }
    try {
      if (!grove) {
        await loading.painted();
        const { yard } = await import('./outdoor/yard.mjs');
        if (disposed || frozen) return;
        grove = yard({renderer,container,garden:shelves.garden,enter,leave:indoor,pause:()=>onPause('pause')});
        loading.set('Arrumando as estantes…');
        await loading.painted();
        if (disposed || frozen) return;
      }
      grove.prepare(page);
      // Restoring a saved arrangement should not replay the trip.
      if (page !== undefined || !motion || !animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        arrive();
      } else {
        pad.visible = false;
        await loading.done();
        if (disposed || frozen) return;
        crossing = passage({ renderer, scene, camera, door, grove, container, finish:arrive });
      }
    } catch (error) {
      console.warn('Não foi possível abrir o jardim.', error);
      grove?.dispose();
      grove = null;
      outdoors = false;
      pad.visible = true;
      draw();
      onPause('garden-error');
    } finally {
      await loading.done();
      preparing = false;
      if (!outdoors && !crossing) {
        roomNav.inert = false;
        pad.visible = true;
        canvas.style.cursor = 'grab';
      }
    }
  }
  function indoor() {
    if (!outdoors || stage) return;
    outdoors=false;
    grove.hide();
    roomNav.inert=false;
    canvas.setAttribute('aria-label',roomLabel);
    canvas.style.cursor = 'grab';
    renderer.shadowMap.needsUpdate = true;
    draw();
    onZone(false);
    canvas.focus({preventScroll:true});
  }
  function draw() {
    if (outdoors) return grove.draw();
    camera.position.set(pose.x, 1.77, pose.z);
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
    const atDoor = Object.keys(START_POSE).every((key) => Math.abs(pose[key] - START_POSE[key]) < 0.003);
    if (atDoor) {
      pad.position.set(0, 0, 0);
      pad.scale.setScalar(1);
      pad.rotation.set(0, 0, 0);
    } else {
      // Keep the three wooden buttons reachable after turning away from the rug.
      const d = 0.46,
        half = d * Math.tan((camera.fov * DEG) / 2),
        scale = half * Math.min(0.29, 0.62 * camera.aspect);
      pad.scale.setScalar(scale);
      pad.quaternion.copy(camera.quaternion);
      pad.position
        .copy(camera.position)
        .add(new T.Vector3(0, -0.81 * half, -d).applyQuaternion(camera.quaternion));
      pad.rotateX(0.94);
      pad.position.sub(new T.Vector3(0, 0.097, 3.43).multiplyScalar(scale).applyQuaternion(pad.quaternion));
    }
    renderer.render(scene, camera);
  }
  function resize() {
    if (disposed || frozen) return;
    const w = Math.max(1, container.clientWidth),
      h = Math.max(1, container.clientHeight);
    if (w === width && h === height) return;
    width = w;
    height = h;
    camera.aspect = w / h;
    if (crossing) {
      renderer.setSize(w, h, false);
      return;
    }
    if (stage) {
      renderer.setSize(w, h, false);
      if (outdoors) grove.draw();
      stage.resize();
      return;
    }
    if (framed && index >= 0) {
      target = focusPose(pose, clockwise[index], camera.aspect);
      pose = { ...target };
    }
    camera.fov = roomFov(camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    draw();
  }
  function tick(now) {
    raf = 0;
    if (disposed || frozen) return;
    const blend =
      motion && !matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1 - Math.exp(-Math.min(62, now - lastTime) / 58)
        : 1;
    lastTime = now;
    let remaining = 0;
    for (const key of ['x', 'z', 'yaw', 'pitch']) {
      const delta = target[key] - pose[key];
      pose[key] += delta * blend;
      remaining += Math.abs(target[key] - pose[key]);
    }
    if (remaining < 0.003) {
      pose = { ...target };
      draw();
    } else {
      draw();
      raf = requestAnimationFrame(tick);
    }
  }
  function change(next) {
    target = next;
    if (!raf && !frozen) {
      lastTime = performance.now() - 16;
      raf = requestAnimationFrame(tick);
    }
  }
  function move(dir) {
    if (!stage && !frozen && !outdoors && !crossing && !preparing) {
      framed = false;
      index = -1;
      change(stepPose(target, dir));
    }
  }
  function reset() {
    if (outdoors) indoor();
    framed = false;
    index = -1;

    if (motion && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change({ ...START_POSE });
      return;
    }
    // Both picking and the next paint must immediately use the new camera.
    cancelAnimationFrame(raf);
    raf = 0;
    pose = { ...START_POSE };
    target = { ...pose };
    draw();
  }
  function browse(delta) {
    if (index < 0) index = delta === 1 ? 3 : 4;
    index = (index + delta + clockwise.length) % clockwise.length;
    framed = true;
    change(focusPose(pose, clockwise[index], camera.aspect));
  }
  function pick(e) {
    const rect = canvas.getBoundingClientRect();
    point.set((2 * (e.clientX - rect.left)) / rect.width - 1, 1 - (2 * (e.clientY - rect.top)) / rect.height);
    ray.setFromCamera(point, camera);
    for (const item of ray.intersectObjects(targets, true)) {
      let o = item.object;
      if (o.userData.noPick) continue;
      while (o && !o.userData.gameId && !o.userData.action) o = o.parent;
      if (o) return o.userData.gameId || o.userData.action;
    }
    return ray.ray.intersectPlane(ground, hit) && Math.hypot(hit.x, hit.z) < ROOM_RADIUS - 0.5
      ? 'floor'
      : 'pause';
  }
  function down(e) {
    if (outdoors || crossing || preparing || stage || frozen || drag || !e.isPrimary || e.button !== 0) return;
    pendingTap = null;
    drag = {
      id: e.pointerId,
      idAtDown: pick(e),
      x: e.clientX,
      y: e.clientY,
      origin: { ...pose },
      moved: false,
    };
    canvas.setPointerCapture?.(e.pointerId);
    canvas.style.cursor = 'grabbing';
  }
  function pointerMove(e) {
    if (outdoors || crossing || preparing || stage || frozen) return;
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 7) drag.moved = true;
      if (drag.moved) {
        framed = false;
        index = -1;
        change(dragPose(drag.origin, dx, dy));
      }
    } else if (!drag && e.pointerType === 'mouse') {
      canvas.style.cursor = pick(e) === 'floor' ? 'grab' : 'pointer';
    }
  }
  function up(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const action = releasedTarget(drag, pick(e), e.clientX, e.clientY);
    drag = null;
    canvas.releasePointerCapture?.(e.pointerId);
    canvas.style.cursor = 'grab';
    if (!action || frozen) return;
    if (action === 'floor') {
      framed = false;
      index = -1;
      change(moveToFloor(pose, hit.x, hit.z));
      return;
    }
    // The touch click follows pointerup and can land on a newly mounted card.
    // Finish the original gesture on the canvas before adding any controls.
    pendingTap = action;
  }
  function activate() {
    const action = pendingTap;
    pendingTap = null;
    if (!action || frozen || stage || outdoors || preparing || crossing || disposed) return;
    if (action === 'outdoors') return garden();
    if (action === 'rest' || action === 'pause') return onPause(action);
    if (action === 'prev' || action === 'next') return browse(action === 'prev' ? -1 : 1);
    enter(action);
  }
  function enter(id) {
    const info = (outdoors ? shelves.garden : positions).find(t => t.id === id);
    if (!info || stage || frozen || disposed || crossing || preparing) return;
    if (info.url) return visitLink(info);
    if (info.family) return onAtlas(info);
    const load = beginLoading('Preparando ' + info.title + '…');
    try {
      playAt(info,id);
    } finally {
      // The first frame is requested by openStage. Fast boards never flash
      // a loading screen and slow devices get feedback until that first paint.
      requestAnimationFrame(() => load.done());
    }
  }
  function playAt(info,id) {
    const active = outdoors ? grove.open(info) : { camera, station: stations[positions.indexOf(info)] };
    active.station.userData.gameId = info.launch || info.id;
    cancelAnimationFrame(raf);
    raf = 0;
    target = { ...pose };
    drag = null;
    pad.visible = false;
    const oldAspect = camera.aspect;
    stage = openStage({
      ...active,
      outdoors,
      registro,
      renderer,
      container,
      settings: {...getSettings(), level: info.level || getSettings().level},
      pose: { ...pose },
      homeFov: roomFov,
      title: info.title,
      changed: n => onLevel(n, id),
      pause: () => onPause('playing'),
      back(focus) {
        stage = null;
        pad.visible = true;
        active.station.userData.gameId = id;
        if (outdoors) {
          roomNav.inert = true;
          grove.finish();
          onZone(true);
          (focus?.isConnected && !focus.closest('[inert]') ? focus : canvas).focus({preventScroll:true});
          return;
        }
        if (oldAspect !== camera.aspect && framed && index >= 0)
          pose = focusPose(pose, clockwise[index], camera.aspect);
        target = { ...pose };
        draw();
        onReturn();
        (focus && focus !== document.body && focus.isConnected ? focus : canvas).focus({
          preventScroll: true,
        });
      },
    });
    onSelect(id);
  }
  function cancel(e) {
    if (drag?.id === e.pointerId) {
      drag = null;
      canvas.style.cursor = 'grab';
    }
  }
  function keys(e) {
    if (
      stage || outdoors || crossing || preparing ||
      frozen ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target?.matches?.('input,textarea,select,[contenteditable=true]')
    )
      return;
    const dir = keyMap[e.key.toLowerCase()];
    if (dir) {
      e.preventDefault();
      move(dir);
    }
  }
  function onLost(e) {
    e.preventDefault();
    if (!disposed) onPause('lost');
  }
  const events = {
    pointerdown: down,
    pointermove: pointerMove,
    pointerup: up,
    click: activate,
    pointercancel: cancel,
    lostpointercapture: cancel,
    webglcontextlost: onLost,
  };
  for (const [name, fn] of Object.entries(events)) canvas.addEventListener(name, fn);
  window.addEventListener('keydown', keys);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  function hold() {
    crossing?.complete();
    stage?.hold();
    frozen = true;
    drag = null;
    pendingTap = null;

    cancelAnimationFrame(raf);
    raf = 0;
    target = { ...pose };
    canvas.style.cursor = 'grab';
  }
  function resume(settings) {
    motion = settings.motion;
    mode = settings.mode;
    animate = settings.animate;
    frozen = false;
    stage?.resume(settings);
    resize();
    if (!stage && !outdoors && !crossing) draw();
  }
  function destroy() {
    crossing?.cancel();
    crossing = null;
    hold();
    stage?.destroy();
    stage = null;
    disposed = true;
    observer.disconnect();
    window.removeEventListener('keydown', keys);
    for (const [name, fn] of Object.entries(events)) canvas.removeEventListener(name, fn);
    grove?.dispose();
    disposeTree(scene);
    renderer.dispose();
    canvas.remove();
  }
  return {
    enter,
    garden,
    outdoors: () => outdoors,
    page: () => grove?.page || 0,
    exit: () => stage?.exit(),
    playing: () => !!stage,
    move,
    reset,
    destroy,
    hold,
    resume,
    browse,
    snapshot: () => ({ pose: { ...pose }, index }),
  };
}
