import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { polish } from './eyes.mjs';
import { fleece } from './fleece.mjs';
import { clipFor } from './clips.mjs';

const vector = (x, y, z) => new T.Vector3(x, y, z);

function group(parent, x = 0, y = 0, z = 0) {
  const part = new T.Group();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}

function shadow(scene, toy) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#2c201cc9');
  fade.addColorStop(0.42, '#39281b89');
  fade.addColorStop(1, '#2c201c00');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const material = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  });
  const spots = [];
  for (const s of [0, -1, 1]) {
    const spot = new T.Mesh(new T.PlaneGeometry(s ? 1.4 : 4.4, s ? 0.29 : 0.51), material);
    spot.position.set(s * 0.9, (s ? -0.059 : -0.008) + s * 0.022, -0.75);
    scene.add(spot);
    spots.push(spot);
  }
  // GLTFLoader sanitizes periods in bone names.
  const feet = ['PeR', 'PeL'].map((name) => toy.getObjectByName(name));
  const position = new T.Vector3();
  return () => {
    feet.forEach((foot, i) => {
      foot.getWorldPosition(position);
      const spot = spots[i + 1];
      spot.position.x = position.x;
      const lifted = T.MathUtils.smoothstep(position.y, 0.31, 0.59);
      spot.scale.set(1 - 0.55 * lifted, 1 - 0.48 * lifted, 1);
    });
  };
}

export async function dinosaur(stage) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: toy, animations } = await loader.loadAsync('/imitar/pelucia.glb');
  // The separate eye mesh moves through the plush to blink. Keep the
  // original timing, but avoid holding the pupils halfway inside the face.
  // GLTFLoader shares one weights array across the eye materials.
  // Remapping that array repeatedly would turn partial blinks into abrupt cuts.
  const remapped = new Set();
  for (const clip of animations) {
    for (const track of clip.tracks) {
      if (!track.name.endsWith('.morphTargetInfluences') || track.getValueSize() !== 1) continue;
      if (remapped.has(track.values)) continue;
      remapped.add(track.values);
      for (let i = 0; i < track.values.length; i++) {
        track.values[i] = T.MathUtils.smoothstep(track.values[i], 0.44, 0.68);
      }
    }
  }
  const mixer = new T.AnimationMixer(toy);
  const actions = new Map(animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
  for (const id of [0, 1, 2, 3, 4, 'complete', 'incomplete']) {
    if (!actions.has(clipFor(id))) throw new Error('Animação ausente');
  }
  // Multi-material glTF primitives inherit the quantization transform from
  // a parent group. Capture the full hierarchy before scaling for the stage.
  toy.updateMatrixWorld(true);
  const openness = { value: 0 };
  let eyes;
  toy.traverse((child) => {
    if (!child.isMesh) return;
    if (child.material.map) fleece(child, openness);
    if (child.morphTargetDictionary?.EyesOpen === 0) {
      eyes = child;
      if (child.material.clearcoat) polish(child);
    }
    child.frustumCulled = false;
    child.castShadow = child.receiveShadow = true;
  });
  const scene = new T.Scene();
  scene.add(toy);
  toy.scale.setScalar(2.55);
  toy.position.set(-0.22, 2.44, 0);
  toy.rotation.y = 0.14;
  const camera = new T.OrthographicCamera(-3, 3, 5.24, -0.26, 0.1, 40);
  camera.position.set(0, 1.1, 14);
  camera.rotation.x = -0.08;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) throw new Error('WebGL 2 indisponível');
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  stage.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  let dirty = true;
  function resize() {
    dirty = true;
    const height = stage.clientHeight,
      width = Math.min(stage.clientWidth, height * 1.22);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1280 / height));
    renderer.setSize(width, height);
    const halfHeight = Math.max(2.75, (2.95 * height) / width);
    camera.top = 2 * halfHeight - 0.26;
    camera.right = (halfHeight * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  resize();
  scene.add(new T.HemisphereLight(0xfff9f0, 0xffecdf, 1.42));
  const sun = new T.DirectionalLight(0xfff5e3, 1.91);
  sun.position.set(-4, 8, 5);
  sun.target.position.y = 2.5;
  scene.add(sun.target);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, bottom: -3.5, top: 3.5, near: 1, far: 16 });
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 8;
  sun.shadow.intensity = 0.78;
  const rim = new T.DirectionalLight(0xfff1d7, 1.72);
  rim.position.set(-4, 5, -3);
  scene.add(sun, rim);
  const ground = shadow(scene, toy);
  const cap = new T.SphereGeometry(0.036, 10, 8);
  const waves = group(scene, 0.12, 2.54, 1.6);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const radius = 0.43 + j * 0.28;
      const curve = new T.EllipseCurve(0, 0, radius, radius, -0.65, 0.65);
      const path = new T.CatmullRomCurve3(curve.getPoints(20).map((p) => vector(s * p.x, p.y, 0)));
      const material = new T.MeshBasicMaterial({ color: 0xf2a333, transparent: true, depthWrite: false });
      const ring = new T.Mesh(new T.TubeGeometry(path, 24, 0.036, 8), material);
      for (const end of [0, 1]) {
        const tip = new T.Mesh(cap, material);
        tip.position.copy(path.getPoint(end));
        ring.add(tip);
      }
      ring.position.x = s * 0.91;
      waves.add(ring);
    }
  }
  const stars = group(scene);
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.11 : 0.22;
    const a = (i * Math.PI) / 5;
    const x = Math.sin(a) * radius,
      y = Math.cos(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const star = new T.ExtrudeGeometry(shape, { depth: 0.06, bevelSize: 0.025, bevelThickness: 0.025 });
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const mesh = new T.Mesh(star, new T.MeshStandardMaterial({ color: [0xffb620, 0xfe8561, 0xffcf34][j] }));
      mesh.position.set(s * (2.15 - 0.16 * j), 1.6 + j * 1.25, 0);
      stars.add(mesh);
    }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ball = toy.getObjectByName('Bola');
  // Give the toy the same diameter as the gap between the palms.
  const ballMesh = ball.children[0];
  const center = ballMesh.geometry.boundingBox.getCenter(new T.Vector3());
  ballMesh.position.addScaledVector(center.multiply(ballMesh.scale), -0.13);
  ballMesh.scale.multiplyScalar(1.13);
  let active, step, last;
  function play(next) {
    step = next;
    mixer.stopAllAction();
    active = actions.get(clipFor(next));
    active.clampWhenFinished = true;
    const once = reduced.matches || typeof next === 'string';
    active
      .reset()
      .setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
      .play();
    ball.visible = next === 4;
    stars.visible = next === 'complete';
    waves.visible = next === 0;
    stage.dataset.clip = active.getClip().name;
    last = performance.now();
    dirty = true;
    mixer.update(0);
  }
  function draw(now) {
    if (!dirty && (!active.isRunning() || now - last < 1000 / 40)) return;
    mixer.update(Math.max(0, now - last) / 1000);
    last = now;
    dirty = false;
    const phase = active.time / active.getClip().duration;
    const pulse = 0.5 - 0.5 * Math.cos(phase * Math.PI * 4);
    // Hand contacts occur at source frames 50 and 84 (30 fps).
    const contact =
      1 -
      T.MathUtils.smoothstep(
        Math.min(Math.abs(active.time - 50 / 30), Math.abs(active.time - 84 / 30)),
        0.05,
        0.44,
      );
    if (waves.visible)
      waves.children.forEach((ring, i) => {
        ring.material.opacity = (0.1 + 0.75 * contact) * (1 - (i % 4) * 0.17);
      });
    if (stars.visible) stars.position.y = 0.26 * pulse;
    openness.value = eyes?.morphTargetInfluences[0] ?? 0;
    ground();
    renderer.render(scene, camera);
  }
  play(0);
  if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);
  else renderer.compile(scene, camera);
  draw(performance.now());
  new ResizeObserver(resize).observe(stage);
  reduced.addEventListener('change', () => play(step));
  renderer.setAnimationLoop(draw);
  return play;
}
