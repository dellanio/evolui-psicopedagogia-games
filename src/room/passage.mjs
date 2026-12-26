// Real doorway in the classroom. The garden is drawn behind the arch in the
// same framebuffer. The floor, wall and swinging door occlude it naturally.
import { MathUtils, Vector3, Quaternion, Euler, WebGLRenderTarget, SRGBColorSpace } from 'three';
import { roomFov } from './layout.mjs';

const smooth = MathUtils.smoothstep;
const lerp = MathUtils.lerp;
export const tripDuration = 2450;
export const doorwayAngle = -Math.PI * 0.546;

export function tripAt(t) {
  return {
    open: smooth(t, 0.06, 0.51),
    approach: smooth(t, 0, 0.85),
    straighten: smooth(t, 0, 0.40),
    outside: smooth(t, 0.70, 1),
  };
}

export function passage({ renderer, scene, camera, door, grove, container, finish }) {
  const leaf = door.getObjectByName('folha-do-jardim');
  const start = camera.position.clone();
  const startAim = camera.quaternion.clone();
  const endAim = new Quaternion().setFromEuler(new Euler(0, 0, 0, 'YXZ'));
  const threshold = door.getWorldPosition(new Vector3());
  const end = new Vector3(0, 1.64, threshold.z - 0.99);
  const background = scene.background;
  // Cache the real distant view during the approach. Repaint it only when
  // the viewport changes, then switch to the travelling outdoor camera.
  const nativeScale = renderer.getPixelRatio();
  const outside = new WebGLRenderTarget(1, 1, { colorSpace: SRGBColorSpace });
  let viewWidth, viewHeight;
  function prepareView() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    if (w === viewWidth && h === viewHeight) return;
    viewWidth = w;
    viewHeight = h;
    const scale = Math.min(nativeScale, 1.1, Math.sqrt(690000 / (w*h)));
    if (renderer.getPixelRatio() !== scale) renderer.setPixelRatio(scale);
    outside.setSize(Math.ceil(w*scale), Math.ceil(h*scale));
    renderer.setRenderTarget(outside);
    try { grove.travel(0); } finally { renderer.setRenderTarget(null); }
  }
  let stopped = false, frame, started;
  const skip = document.createElement('button');
  skip.className = 'wood-key garden-skip';
  skip.textContent = 'Pular animação';
  skip.onclick = complete;
  container.append(skip);

  function restore() {
    if (stopped) return;
    stopped = true;
    outside.dispose();
    if (renderer.getPixelRatio() !== nativeScale) renderer.setPixelRatio(nativeScale);
    cancelAnimationFrame(frame);
    skip.remove();
    leaf.rotation.y = 0;
    camera.position.copy(start);
    camera.quaternion.copy(startAim);
    camera.fov = roomFov(camera.aspect);
    camera.updateProjectionMatrix();
  }
  function complete() {
    if (stopped) return;
    restore();
    finish();
  }
  function tick(now) {
    if (stopped) return;
    // Keep the trip short on slower GPUs and after returning to a hidden tab.
    started ??= now;
    const t = Math.max(0, now - started) / tripDuration;
    if (t >= 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return complete();
    prepareView();
    const u = tripAt(t);
    leaf.rotation.y = doorwayAngle * u.open;
    camera.position.lerpVectors(start, end, u.approach);
    // Move sideways first so the camera crosses the opening on its centreline,
    // even if the child started at a side table.
    camera.position.x = start.x * (1 - smooth(t, 0, 0.50));
    camera.quaternion.slerpQuaternions(startAim, endAim, u.straighten);
    camera.fov = lerp(roomFov(camera.aspect), 54, smooth(t, 0.08, 0.65));
    camera.updateProjectionMatrix();
    if (camera.position.z > threshold.z - 0.04) {
      try {
        scene.background = outside.texture;
        renderer.render(scene, camera);
      } finally {
        scene.background = background;
      }
    } else {
      grove.travel(u.outside);
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return { complete, cancel: restore };
}
