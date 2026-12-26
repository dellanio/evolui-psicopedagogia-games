import { openStage } from './play/stage.mjs';
import * as T from 'three';
import { makeKit, group, disposeTree, C, canvasMap } from './room/craft.mjs';
import {
  STATIONS,
  CLOCKWISE,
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
    onSelect = () => {},
    onLevel = () => {},
    onReturn = () => {},
    getSettings = () => ({}),
    onPause = () => {},
    motion = false,
    mode = 'assistido',
    initial,
    animate = false,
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
  const k = makeKit(),
    seat = classroom(scene, k);
  const stations = STATIONS.map((s) => {
    const o = makeToy(scene, k, s);
    o.position.set(s.x, 0, s.z);
    o.rotation.y = s.yaw * 0.73;
    // One conservative hit volume fills the gaps between small parts.
    // It sits inside the silhouette, away from the floor and the next station.
    const heights = {
      pares: 1.52,
      estacao: 0.79,
      jardim: 1,
      mercado: 1.19,
      emocoes: 1.85,
      rotina: 1.54,
      construcao: 0.96,
      trilhas: 0.65,
    };
    const height = heights[s.id];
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
  const targets = [...stations, seat, ...buttons];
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
    lastTime = 0;
  function draw() {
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
    if (stage) {
      renderer.setSize(w, h, false);
      stage.resize();
      return;
    }
    if (framed && index >= 0) {
      target = focusPose(pose, CLOCKWISE[index], camera.aspect);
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
    if (!stage && !frozen) {
      framed = false;
      index = -1;
      change(stepPose(target, dir));
    }
  }
  function reset() {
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
    index = (index + delta + CLOCKWISE.length) % CLOCKWISE.length;
    framed = true;
    change(focusPose(pose, CLOCKWISE[index], camera.aspect));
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
    if (stage || frozen || drag || !e.isPrimary || e.button !== 0) return;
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
    if (stage || frozen) return;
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
    if (action === 'rest' || action === 'pause') return onPause(action);
    if (action === 'prev' || action === 'next') return browse(action === 'prev' ? -1 : 1);
    enter(action);
  }
  function enter(id) {
    const info = STATIONS.find((t) => t.id === id);
    if (!info || stage || frozen) return;
    cancelAnimationFrame(raf);
    raf = 0;
    target = { ...pose };
    drag = null;
    pad.visible = false;
    const oldAspect = camera.aspect;
    stage = openStage({
      camera,
      renderer,
      container,
      station: stations[STATIONS.indexOf(info)],
      settings: getSettings(),
      pose: { ...pose },
      homeFov: roomFov,
      title: info.title,
      changed: onLevel,
      pause: () => onPause('playing'),
      back(focus) {
        stage = null;
        pad.visible = true;
        if (oldAspect !== camera.aspect && framed && index >= 0)
          pose = focusPose(pose, CLOCKWISE[index], camera.aspect);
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
      stage ||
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
    stage?.hold();
    frozen = true;
    drag = null;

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
  }
  function destroy() {
    hold();
    stage?.destroy();
    stage = null;
    disposed = true;
    observer.disconnect();
    window.removeEventListener('keydown', keys);
    for (const [name, fn] of Object.entries(events)) canvas.removeEventListener(name, fn);
    disposeTree(scene);
    renderer.dispose();
    canvas.remove();
  }
  return {
    enter,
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
