import { careIds, learningIds } from '../outdoor/catalog.mjs';
import { learningChoices } from '../outdoor/learn-rules.mjs';
import { careChoices } from '../outdoor/care-state.mjs';
import { voiceEffect } from '../games/voz.mjs';
import { pages, voiceEnabled, stopSpeech } from '../voice.mjs';
import { storyLabel } from './book.mjs';
import * as T from 'three';
import { DEG, closestYaw, clamp } from '../room/layout.mjs';
import { workshop, group, TAU, jade } from './wood.mjs';
import { builders } from './stations.mjs';
import { controls } from './controls.mjs';
import { start, play } from './rules.mjs';
import { guide, flowerGate } from './guide.mjs';
import { tap, silence, chime } from '../room/sound.mjs';

const smooth = (u) => u * u * (3 - 2 * u);
const lerp = T.MathUtils.lerp;
const seen = new Set();
function resources(node) {
  const items = new Set();
  node?.traverse((o) => {
    if (o.geometry) items.add(o.geometry);
    if (o.material) {
      items.add(o.material);
      if (o.material.map) items.add(o.material.map);
    }
  });
  return items;
}
// All play pieces stay in station space. Only the instructional sample and the
// short petal iris follow the lens. The room and WebGL context survive the trip.
export function openStage({
  camera,
  renderer,
  container,
  station,
  settings,
  pose,
  homeFov,
  back,
  pause,
  changed,
  title,
  outdoors = false,
  registro,
}) {
  const id = station.userData.gameId;
  const speaking = id === 'voz' || id === 'frases';
  const prop = station.getObjectByName('brinquedo-' + id);
  const plaque = station.getObjectByName('placa-' + id);
  const k = workshop(),
    world = group(station),
    hud = group(camera),
    gate = flowerGate(k, hud);
  const origin = prop.position.clone(),
    originScale = prop.scale.clone();
  const nav = container.parentElement.querySelector('.accessible-controls');
  const previousFocus = document.activeElement;
  nav.inert = true;
  const canvas = renderer.domElement;
  const oldLabel = canvas.getAttribute('aria-label');
  canvas.setAttribute('aria-label', title);
  const ui = controls(container, action);
  ui.layer.setAttribute('aria-label', title);
  if (registro) {
    // Level and restart belong to the page that opened the recorded game.
    for (const tool of ['again', 'level']) ui.tray.querySelector('[data-tool=' + tool + ']').remove();
    ui.tray.querySelector('[data-tool=help]').style.marginLeft = 'auto';
    ui.tray.firstChild.setAttribute('aria-label', 'Parar');
  }
  if (outdoors) ui.tray.firstChild.setAttribute('aria-label', 'Voltar ao jardim');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let flight,
    actors = new Map(),
    s = speaking ? { ...start(id, 1), voice: voiceEnabled() } : start(id, settings.level),
    layout,
    content,
    demo,
    spots = [],
    folds = [],
    loop, elapsed = 0,
    frame = 0,
    held = false,
    closing = false,
    dead = false,
    progress = 0,
    prev = 0,
    demoTime = -1,
    celebration,
    effect = 0,
    tip,
    activated = false;
  const partida = registro?.(s);
  const moving = () => !outdoors && settings.motion && !media.matches,
    animated = () => settings.animate && !media.matches;
  function project() {
    camera.updateMatrixWorld();
    world.updateWorldMatrix(true, true);
    const { W, H, unit } = layout;
    const projected = spots.map((o) => {
      if (Array.isArray(o.size)) {
        const [width, height] = o.size;
        const corner = (a, b) => new T.Vector3(width * a, height * b, 0)
          .applyMatrix4(o.node.matrixWorld).project(camera);
        const topLeft = corner(-0.5, 0.5), topRight = corner(0.5, 0.5);
        const bottomLeft = corner(-0.5, -0.5), bottomRight = corner(0.5, -0.5);
        const left = Math.min(topLeft.x, bottomLeft.x);
        const right = Math.max(topRight.x, bottomRight.x);
        return { ...o, x: (2 + left + right) * W / 4, y: (2 - topLeft.y - bottomLeft.y) * H / 4,
          w: Math.max(48, (right - left) * W / 2), h: Math.max(48, (topLeft.y - bottomLeft.y) * H / 2) };
      }
      const p = o.node.getWorldPosition(new T.Vector3()).project(camera);
      const size = Math.max(48, Math.round(o.size * unit * 0.94));
      return { ...o, x: ((1 + p.x) * W) / 2, y: ((1 - p.y) * H) / 2, w: size, h: size };
    });
    // On a small screen a 48px target may be wider than the model. Move
    // neighbouring hit centres apart symmetrically without shrinking them.
    for (let pass = 0; pass < 8; pass++) {
      let stable = true;
      projected.forEach((a, i) => {
        a.x = clamp(a.x, a.w / 2, W - a.w / 2);
        a.y = clamp(a.y, a.h / 2, H - a.h / 2);
        for (const b of projected.slice(i + 1)) {
          const x = (a.w + b.w) / 2 - Math.abs(a.x - b.x),
            y = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
          if (x < 0.02 || y < 0.02) continue;
          const axis = x < y ? 'x' : 'y';
          const shift = (a[axis] < b[axis] ? -1 : 1) * (Math.min(x, y) + 0.25) * 0.5;
          a[axis] += shift;
          b[axis] -= shift;
          stable = false;
        }
      });
      if (stable) break;
    }
    return projected;
  }
  function reframe() {
    const W = container.clientWidth,
      H = container.clientHeight;
    if (!W || !H) return;
    const small = W / H < 1.09,
      w = small ? 6.4 : 9.5,
      h = small ? 7.22 : 5.35;
    const top = H < 481 ? 58 : Math.max(68, Math.min(92, W * 0.056 + 18));
    const unit = Math.min(W / (w + 0.56), (H - top) / (h + 0.59));
    const scale = small ? 0.248 : 0.214;
    const angle = 0.584,
      distance = 3.13;
    const fov = (Math.atan((H * scale) / (2 * unit * distance)) * 2) / DEG;
    const aim = new T.Vector3(0, 1.02, 1.13);
    const pos = station.localToWorld(
      aim.clone().add(new T.Vector3(0, Math.sin(angle) * distance, Math.cos(angle) * distance)),
    );

    layout = { W, H, w, h, small, unit, scale, top, pos, fov, aim };
  }
  function redraw(message = '') {
    const old = resources(content);
    content?.removeFromParent();
    content = group(world);
    spots = [];
    folds = [];
    loop = null;
    celebration = null;
    actors = new Map();
    flight = null;
    effect = 0;
    tip = null;
    const actor = (key, node) => actors.set(key, node);
    const hit = (node, key, label, size = 1.12, selected, disabled = false) =>
      spots.push({ node, key, label, size, selected, disabled });
    builders[id]({ k, g: content, s, hit, actor, loop: fn => { loop = fn; }, fold: (fn) => folds.push(fn), ...layout });
    if (s.done) {
      const joy = group(content, 0, 0, 0.64);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        const p = group(joy, Math.sin(a) * 0.81, Math.cos(a) * 0.81, 0);
        k.ball(p, 0, 0, 0, 0.174, 0.32, 0.092, [0xe78b56, 0xffbc42, 0x81b79b, 0xffd46b][i % 4]).rotation.z =
          -a;
      }
      const medallion = k.coin(joy, 0, 0, 0.061, 0.69, jade);
      if (s.refused) k.hand(medallion, 0, 0, 0.04, 1.14, true);
      else k.check(medallion, 0, 0, 0.1, 1.43);
      celebration = joy;
      joy.position.y = layout.h * 0.315;
      joy.position.x = layout.w * 0.424;
      joy.scale.setScalar(0.514);
    }
    const current = resources(content);
    for (const item of old) if (!current.has(item)) item.dispose();
    arrange(1);
    if (!message || message === title || message.startsWith('Nível ')) {
      if (learningIds.has(id)) message = learningChoices(s).prompt;
      if (careIds.has(id)) message = careChoices(s).prompt;
    }
    ui.draw(s, project(), s.id === 'emocoes' && !s.done ? storyLabel(s) : message);
    ui.buttons.inert = progress < 1 || closing;
  }
  function arrange(t) {
    const { W, H, scale, pos, fov, aim, top } = layout;
    const u = smooth(t),
      open = smooth(clamp((t - 0.45) / 0.55, 0, 1));
    const bend = 4 * u * (1 - u);
    camera.position.set(lerp(pose.x, pos.x, u), lerp(1.77, pos.y, u) + 0.12 * bend, lerp(pose.z, pos.z, u));
    // Aim for the toy during the glide. Interpolating pitch alone looks at the rug.
    const focus = station.localToWorld(new T.Vector3(0, lerp(1.26, aim.y, open), aim.z * open));
    const dx = focus.x - camera.position.x,
      dz = focus.z - camera.position.z;
    const face = closestYaw(pose.yaw, Math.atan2(-dx, -dz));
    const pitch = Math.atan2(focus.y - camera.position.y, Math.hypot(dx, dz));
    const follow = smooth(clamp(t * 1.72, 0, 1));
    camera.rotation.set(lerp(pose.pitch, pitch, follow), lerp(pose.yaw, face, follow), 0, 'YXZ');
    camera.fov = lerp(homeFov(W / H), fov, u);
    camera.setViewOffset(W, H, 0, (-top * u) / 2, W, H);
    camera.updateProjectionMatrix();
    world.position.copy(aim);
    world.position.z -= 1.13 * (1 - open);
    world.position.y -= 0.11 * (1 - open);
    world.rotation.x = lerp(-0.1, -0.82, open);
    world.visible = open > 0.001;
    plaque.visible = open < 0.05;
    world.scale.setScalar(scale * Math.max(0.01, open));
    prop.scale
      .copy(originScale)
      .multiplyScalar(
        1 -
          open *
            ({
              pares: 0.32,
              emocoes: 0.41,
              rotina: 0.37,
              trilhas: 0.73,
              voz: 0.74,
              jardim: 0.61,
              mercado: 0.52,
              estacao: 0.46,
            }[id] ?? 0.72),
      );
    prop.position.z = origin.z - open * 0.18;
    prop.position.y =
      origin.y +
      open *
        ({ estacao: 0.405, mercado: 0.18, pares: 0.04, voz: 0.195, jardim: 0.24, trilhas: 0.1 }[id] ||
          0.08);
    for (const fn of folds) fn(open);
    const d = 0.47;
    const px = (2 * d * Math.tan((camera.fov * DEG) / 2)) / H;
    hud.position.set(0, top * u * 0.5 * px, -d);
    hud.scale.setScalar(px * Math.min(W, H) * 0.51);
    gate(clamp((t - 0.22) / 0.77, 0, 1));
    if (demo) {
      const low = W < 625 && H > W * 1.48;
      const u = px * Math.min(46, low ? W * 0.127 : Math.max(27, (W - 408) / 4.7), H * 0.078);
      demo.root.scale.setScalar(u);

      demo.root.position.set(
        (low ? 0 : W < 625 ? 32 : 20) * px,
        (H * 0.5 - (low ? top + 46 : top * 0.51)) * px,
        -d,
      );
      if (W < 512 && !low) {
        demo.root.position.y = (H * 0.5 - top - 31) * px;
        demo.root.position.x = 0;
      }
      demo.root.visible = demoTime >= 0 && t === 1 && !closing;
    }
  }
  function showGuide(force = false, ajuda = 'automatica') {
    // Requests should be available immediately, without an animated prompt.
    if ((speaking || careIds.has(id)) && !force) return;
    const token = id + s.level + (s.phase || '');
    if (!force && !partida && seen.has(token)) return;
    seen.add(token);
    if (demo) {
      demo.root.removeFromParent();
      const keep = resources(content);
      for (const r of resources(demo.root)) if (!keep.has(r)) r.dispose();
    }
    demo = guide(k, s);
    camera.add(demo.root);
    demoTime = 0;
    partida?.ajuda(ajuda);
  }
  function movement(key, miss, from) {
    if (miss) {
      showGuide(true);
      return;
    }
    if (!animated()) return;
    const actor = actors.get(key);
    if (key === 'wind' && actor) {
      flight = (p) => {
        actor.rotation.z = s.wind ? (1 - p) ** 2 * TAU : 0;
      };
    } else if (actor) {
      const to = actor.position.clone(),
        base = actor.scale.clone();
      const local = from ? actor.parent.worldToLocal(from) : to.clone();
      flight = (p, arch) => {
        actor.position.lerpVectors(local, to, smooth(p));
        actor.position.z += 0.45 * arch;
        if (id === 'pares') actor.scale.x = base.x * (0.05 + 0.95 * smooth(p));
        else actor.scale.copy(base).multiplyScalar(1 - 0.12 * arch);
      };
    }
    tip = spots.find((o) => o.key === key)?.node;
    effect = 370;
  }
  function request() {
    if (!dead && !held && !frame) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (dead || held) return;
    const dt = prev ? Math.min(200, now - prev) : 0;
    prev = now;
    if (progress < 1 || closing) {
      progress = moving()
        ? clamp(progress + ((closing ? -1 : 1) * dt) / (closing ? 960 : 1200), 0, 1)
        : closing
          ? 0
          : 1;
      if (closing && !progress) {
        destroy();
        back(previousFocus);
        return;
      }
      if (progress === 1 && !activated) {
        activated = true;
        ui.buttons.inert = false;
        ui.layer.dataset.ready = 'true';
        partida?.pronto();
        showGuide();
      }
    }
    if (demoTime >= 0 && activated && !closing) {
      if (animated()) {
        demoTime += dt;
        demo.show(Math.min(1, demoTime / 2060));
        if (demoTime > 2850) demoTime = -1;
      } else demo.show(0);
    }
    arrange(progress);
    if (effect > 0) {
      effect = Math.max(0, effect - dt);
      const amount = Math.sin((Math.PI * effect) / 370);
      if (flight) flight(1 - effect / 370, amount);
      else if (tip) tip.scale.setScalar(1 + amount * 0.115);
      if (celebration) celebration.scale.setScalar(0.514 + amount * 0.1);
    }
    if (loop && animated() && !closing) {
      elapsed += Math.min(dt, 100) / 1000;
      loop(elapsed);
    }
    renderer.render(camera.parent, camera);
    if (activated && !closing && demoTime < 0 && !effect) partida?.livre();
    if (progress < 1 || closing || (demoTime >= 0 && animated()) || effect > 0 || (loop && animated())) request();
    else prev = 0;
  }
  function action(type, key) {
    if (dead || closing || held) return;
    if (type === 'back') {
      partida?.terminar('parou-antes');
      closing = true;
      prev = 0;
      ui.buttons.inert = true;
      ui.layer.dataset.ready = 'false';
      silence();
      request();
      return;
    }
    if (type === 'pause') return pause();
    if (progress !== 1) return;
    if (type === 'pick' && s.done && !(s.id === 'rotina' && key === 'undo')) return;
    demoTime = -1;
    if (type === 'help') {
      showGuide(true, 'pedida');
      request();
      return;
    }
    if (type === 'again' || type === 'level') {
      const level = type === 'level' ? (s.level % 3) + 1 : s.level;
      if (speaking) {
        stopSpeech();
        s = { ...start(id, level), voice: s.voice };
        redraw(id === 'voz' ? pages[level - 1] : title);
      } else {
        if (type === 'level') changed(level);
        s = start(id, level, s.mode);
        elapsed = 0;
        redraw('Nível ' + level);
      }
      showGuide();
      request();
      return;
    }
    if (speaking) {
      const result = play(s, key);
      s = { ...result.next, notice: '' };
      redraw(result.hint);
      voiceEffect(key, result, (notice) => {
        if (dead || closing || held) return;
        s = { ...s, notice };
        redraw(s.phrase + ' ' + notice);
        request();
      });
      request();
      return;
    }
    partida?.toque(s, key);
    const { next, miss, hint, tone } = play(s, key),
      old = s;
    const source = id === 'estacao' ? 'piece:' + s.choice : key;
    const node = id === 'trilhas' ? actors.get('turtle') : spots.find((t) => t.key === source)?.node;
    const from = node?.getWorldPosition(new T.Vector3());
    s = next;
    if (tone) chime(settings.sound, tone, settings.volume);
    else if (!careIds.has(id) && id !== 'sequencia') tap(settings.sound, !miss, settings.volume);
    if (id === 'calma' && key !== 'toggle') elapsed = 0;
    redraw(hint);
    if (s.phase !== old.phase && s.phase === 'care') showGuide();
    if (!careIds.has(id)) movement(key, miss, from);
    request();
  }
  function resize() {
    if (dead || held) return;
    reframe();
    redraw();
    request();
  }
  function hold() {
    held = true;
    cancelAnimationFrame(frame);
    prev = frame = 0;
    silence();
  }
  function resume(value) {
    held = false;
    settings = value;
    resize();
  }
  function destroy() {
    if (dead) return;
    dead = true;
    hold();
    media.removeEventListener('change', resize);
    prop.scale.copy(originScale);
    prop.position.copy(origin);
    plaque.visible = true;
    world.removeFromParent();
    hud.removeFromParent();
    demo?.root.removeFromParent();
    for (const r of new Set([...resources(world), ...resources(hud), ...resources(demo?.root)])) r.dispose();
    ui.destroy();
    nav.inert = false;
    camera.clearViewOffset();
    camera.fov = homeFov(camera.aspect);
    camera.updateProjectionMatrix();
    canvas.setAttribute('aria-label', oldLabel);
  }
  media.addEventListener('change', resize);
  reframe();
  redraw(title);
  arrange(0);
  request();
  if (previousFocus?.matches(':focus-visible')) ui.tray.firstChild.focus({ preventScroll: true });
  return { resize, hold, resume, destroy, exit: () => action('back') };
}
