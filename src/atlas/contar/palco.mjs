// A unidade da câmera corresponde a um pixel CSS. Os botões continuam sendo
// os alvos de toque e teclado e fornecem as âncoras dos modelos.
import * as T from 'three';
import {modelKit} from '../volume/kit.mjs';
import { grove, yard, shop } from './pilotos.mjs';

export function stage(ctx) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) return;
    renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  } catch {
    return;
  }
  const shapes = new Map(),
    paints = new Map();
  const camera = new T.OrthographicCamera(0, 1, 0, -1, 1, 4000);
  camera.position.z = 2000;
  const scene = new T.Scene(),
    set = new T.Group();
  const key = new T.DirectionalLight(0xfff0d8, 2.05),
    rim = new T.DirectionalLight(0xffefd4, 1.6);
  key.position.set(-4, 7, 5);
  rim.position.set(3, 4, -4);
  scene.add(new T.HemisphereLight(0xfffbf6, 0xffdbca, 1.8), key, rim, set);
  const kit=modelKit(shapes,paints);
  let index, area, board, frame, paused, dead, animate, actions;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    if (!dead && !paused) renderer.render(scene, camera);
  }
  function stop() {
    cancelAnimationFrame(frame);
    animate?.(1);
    animate = null;
  }
  function move(update) {
    stop();
    animate = update;
    const start = performance.now();
    function tick(time) {
      const t =
        ctx.settings.animate && !reduced.matches ? Math.min(1, Math.max(0, time - start) / 450) : 1;
      update(t);
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
      else animate = null;
    }
    tick(start);
  }
  function layout() {
    if (dead || !area.isConnected) return;
    stop();
    const rect = area.getBoundingClientRect(),
      w = rect.width,
      h = rect.height;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(w, h, false);
    camera.right = w;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    set.clear();
    const center = (el) => {
      const b = el.getBoundingClientRect();
      return [
        b.left - rect.left + b.width / 2,
        b.top - rect.top + b.height / 2,
        Math.min(b.width, b.height),
      ];
    };
    actions = { ninhos: grove, tatu: yard, quitanda: shop }[ctx.id]({
      ...kit,
      w,
      h,
      board,
      area,
      center,
      ctx,
      set,
      move,
      index,
    });
    draw();
  }
  const resize = new ResizeObserver(layout);
  function click(e) {
    if (!dead && !paused) actions?.(e.target.closest('button'));
  }
  function detach() {
    stop();
    resize.disconnect();
    board?.parentNode?.removeEventListener('click', click);
    area?.classList.remove('ct-3d');
    canvas.remove();
  }
  function dispose() {
    if (dead) return;
    dead = true;
    detach();
    for (const resource of [...shapes.values(), ...paints.values()]) resource.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  canvas.addEventListener('webglcontextlost', dispose, { once: true });
  ctx.signal.addEventListener('abort', dispose, { once: true });
  ctx.onPause((value) => {
    paused = value;
    stop();
    if (!paused && area) draw();
  });
  return (next, round) => {
    if (dead) return;
    detach();
    index = round;
    board = next;
    area = board.querySelector('.ct-grove,.ct-tatu-scene,.ct-counter');
    area.classList.add('ct-3d');
    area.append(canvas);
    board.parentNode.addEventListener('click', click);
    layout();
    resize.observe(area);
  };
}
