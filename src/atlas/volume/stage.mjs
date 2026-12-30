import { labelFactory } from "./labels.mjs";
import * as T from "three";
import { modelKit } from "./kit.mjs";
import { reliefLibrary } from "./relief.mjs";
import { builders } from "./scenes.mjs";

// A single transparent canvas follows the accessible board. Only hide a source
// drawing once its replacement is ready. The controls retain focus and gestures.
export function mountVolume(board, ctx) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  canvas.dataset.volume = ctx.id;
  canvas.setAttribute("aria-hidden", "true");
  const shapes = new Map(),
    paints = new Map();
  const kit = modelKit(shapes, paints),
    library = reliefLibrary();
  kit.number = labelFactory(shapes, paints);
  const camera = new T.OrthographicCamera(0, 1, 0, -1, 1, 3000);
  camera.position.z = 1600;
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(0xfff3df, 1.98),
    edge = new T.DirectionalLight(0xffedd2, 1.2);
  sun.position.set(-4, 7, 6);
  edge.position.set(3, 3, -5);
  scene.add(sun, edge, new T.HemisphereLight(0xfffcf4, 0xffdfc4, 1.87));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let dead = false,
    paused = false,
    scheduled = 0,
    frame = 0,
    revision = 0,
    previous,
    marked = [],
    touch;
  const motion = () =>
    ctx.settings.animate !== false &&
    ctx.settings.motion !== false &&
    !reduced.matches;
  function restore() {
    for (const el of marked) el.removeAttribute("data-model");
    marked = [];
  }
  function render() {
    if (!dead && !paused) renderer.render(scene, camera);
  }
  function cleanup() {
    if (dead) return;
    dead = true;
    revision++;
    stop();
    observer.disconnect();
    resize.disconnect();
    restore();
    canvas.remove();
    for (const item of [...shapes.values(), ...paints.values()]) {
      item.map?.dispose();
      item.dispose();
    }
    library.dispose();
    renderer.dispose();
    if (!gl.isContextLost()) renderer.forceContextLoss();
  }
  function stop() {
    cancelAnimationFrame(scheduled);
    cancelAnimationFrame(frame);
    scheduled = frame = 0;
  }
  function schedule() {
    if (dead || paused) return;
    revision++;
    if (scheduled) return;
    canvas.dataset.ready = "false";
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      build(revision).catch((error) => {
        if (!dead) {
          console.warn("Ilustração ativa", error);
          cleanup();
        }
      });
    });
  }
  async function build(version) {
    const b = board.getBoundingClientRect();
    if (!b.width || !b.height) return;
    const root = new T.Group(),
      targets = [],
      pending = [],
      animations = [];
    const all = (s) =>
      [...board.querySelectorAll(s)].filter(
        (el) => el.getBoundingClientRect().width > 0,
      );
    const one = (s) => board.querySelector(s);
    function anchor(el, hide = true) {
      const r = el.getBoundingClientRect(),
        w = r.width,
        h = r.height;
      if (hide) targets.push(el);
      const p = kit.group(
        root,
        r.left - b.left + w / 2,
        r.top - b.top + h / 2,
        0,
        Math.min(w, h) / 100,
      );
      const owner = el.closest("button");
      if (
        owner?.getAttribute("aria-pressed") === "true" ||
        owner?.classList.contains("v-light")
      )
        p.position.y += 1;
      if (touch && owner && touch === key(owner)) {
        const y = p.position.y;
        animations.push((t) => {
          p.position.y = y + Math.min(5, h * 0.06) * Math.sin(Math.PI * t);
          p.rotation.y = 0.24 * Math.sin(Math.PI * t);
        });
      }
      return p;
    }
    function relief(el, kind, layer = 0) {
      const p = anchor(el);
      p.position.z = layer;
      const rect = el.getBoundingClientRect();
      const promise = library.make(el, kind, rect).then((mesh) => {
        if (!dead && version === revision) p.add(mesh);
      });
      pending.push(promise);
      return p;
    }
    library.begin();
    builders[ctx.id]({
      ...kit,
      ctx,
      root,
      board,
      anchor,
      all,
      one,
      relief,
      animate: (fn) => animations.push(fn),
      touch,
    });
    await Promise.all(pending);
    if (dead || paused || version !== revision) return;
    touch = null;
    const offset = board.parentElement.getBoundingClientRect();
    canvas.style.left = b.left - offset.left + "px";
    canvas.style.top = b.top - offset.top + "px";
    if (camera.right !== b.width || camera.bottom !== -b.height) {
      renderer.setSize(b.width, b.height);
      camera.right = b.width;
      camera.bottom = -b.height;
      camera.updateProjectionMatrix();
    }
    cancelAnimationFrame(frame);
    restore();
    marked = targets;
    for (const el of targets) el.dataset.model = "";
    if (previous) scene.remove(previous);
    previous = root;
    scene.add(root);
    library.sweep();
    const start = performance.now();
    function tick(now) {
      const t =
        motion() && animations.length
          ? Math.max(0, Math.min(1, (now - start) / 480))
          : 1;
      for (const update of animations) update(t);
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
    canvas.dataset.ready = "true";
  }
  function key(el) {
    return (
      el.dataset.action ||
      el.dataset.q ||
      el.dataset.do ||
      el.getAttribute("aria-label") ||
      el.textContent
    );
  }
  const observer = new MutationObserver(schedule),
    resize = new ResizeObserver(schedule);
  const opts = { signal: ctx.signal, capture: true };
  board.addEventListener(
    "click",
    (e) => {
      const button = e.target.closest("button");
      touch = button && key(button);
      schedule();
    },
    opts,
  );
  board.addEventListener("transitionend", schedule, opts);
  board.addEventListener("pointerup", schedule, opts);
  board.addEventListener("animationend", schedule, opts);
  observer.observe(board, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      "aria-pressed",
      "class",
      "style",
      "href",
      "hidden",
      "points",
      "transform",
      "fill",
      "disabled",
    ],
  });
  resize.observe(board);
  canvas.addEventListener("webglcontextlost", cleanup, { once: true });
  ctx.signal.addEventListener("abort", cleanup, { once: true });
  board.after(canvas);
  schedule();
  return (value) => {
    paused = value;
    revision++;
    stop();
    if (!paused) schedule();
  };
}
