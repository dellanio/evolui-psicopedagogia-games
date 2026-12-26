import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TAU = 2 * Math.PI;
export const C = {
  cream: 0xffebcc,
  oak: 0xde985f,
  birch: 0xffcf93,
  wood: 0xe8ab70,
  walnut: 0x9d5937,
  ink: 0x273b38,
  ivory: 0xfff7de,
  red: 0xd85a43,
  gold: 0xf4b039,
  teal: 0x247579,
  green: 0x77a080,
  leaf: 0x648348,
  blue: 0x50819c,
  sky: 0x9fc5cf,
  rose: 0xf79a85,
};
export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function canvasMap(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  draw(ctx, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function speckle(ctx, w, h, amount, seed = 42) {
  const img = ctx.getImageData(0, 0, w, h),
    p = img.data,
    r = random(seed);
  for (let i = 0; i < p.length; i += 4) {
    const d = amount * (r() - 0.5);
    p[i] += d;
    p[i + 1] += d;
    p[i + 2] += d;
  }
  ctx.putImageData(img, 0, 0);
}
export function grain(ctx, w, h, base = '#ffeacd') {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const r = random(78);
  for (let i = 0; i < h * 0.8; i++) {
    const y = r() * h,
      amp = 2 + 5 * r(),
      phase = r() * TAU,
      slope = (r() - 0.5) * 4;
    ctx.strokeStyle = i % 3 ? 'rgba(105,46,14,' + (0.016 + r() * 0.085) + ')' : '#fff6d94d';
    ctx.lineWidth = 0.6 + r() * 1.6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 15)
      ctx.lineTo(
        x,
        y + amp * Math.sin((x / w) * TAU + phase) + Math.sin(y * 0.05 + x * 0.025) * 3 + (slope * x) / w,
      );
    ctx.stroke();
  }
  speckle(ctx, w, h, 15);
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}
export function arch(w, h) {
  const p = new T.Shape(),
    r = w / 2;
  p.moveTo(-r, 0);
  p.lineTo(r, 0);
  p.lineTo(r, h - r);
  p.absarc(0, h - r, r, 0, Math.PI, false);
  p.lineTo(-r, 0);
  return p;
}
export function polygon(pts) {
  const p = new T.Shape();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
export function vector(x, y, z) {
  return new T.Vector3(x, y, z);
}
export function makeKit() {
  const maps = {
    wood: canvasMap(512, 256, (c, w, h) => grain(c, w, h, '#fffaf1')),
    felt: canvasMap(256, 256, (c, w, h) => {
      c.fillStyle = '#f6f4f2';
      c.fillRect(0, 0, w, h);
      speckle(c, w, h, 76);
      const rnd = random(32);
      for (let i = 0; i < 5500; i++) {
        const x = rnd() * w,
          y = rnd() * h;
        c.strokeStyle = i % 2 ? '#fff7ec80' : '#59361630';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 1.4 * rnd(), y + 1.8 * rnd());
        c.stroke();
      }
    }),
    contact: canvasMap(128, 128, (ctx, w, h) => {
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, '#3b1e12d0');
      gradient.addColorStop(0.5, '#51240f77');
      gradient.addColorStop(1, '#63280000');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }),
  };
  const cache = new Map(),
    shapes = new Map();
  const get = (key, builder) => {
    if (!shapes.has(key)) shapes.set(key, builder());
    return shapes.get(key);
  };
  function mat(col, kind = 'paint') {
    if (col?.isMaterial) return col;
    const k = col + kind;
    if (!cache.has(k)) {
      const m = new T.MeshStandardMaterial({ color: col, roughness: kind === 'paint' ? 0.59 : 0.88 });
      if (maps[kind]) {
        m.map = maps[kind];
        m.bumpMap = m.map;
        m.bumpScale = kind === 'felt' ? 0.006 : 0.002;
      }
      m.name = kind + '-' + col.toString(16);
      cache.set(k, m);
    }
    return cache.get(k);
  }
  const wood = (c) => mat(c, 'wood'),
    felt = (c) => mat(c, 'felt');
  function mesh(g, geo, c, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(geo, mat(c));
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial && !o.material.transparent;
    g.add(o);
    return o;
  }
  function box(g, w, h, d, c, x = 0, y = 0, z = 0, r = 0.045) {
    r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
    const geo = get('b' + [w, h, d, r], () =>
      r > 0 ? new RoundedBoxGeometry(w, h, d, r > 0.06 ? 3 : 1, r) : new T.BoxGeometry(w, h, d),
    );
    return mesh(g, geo, c, x, y, z);
  }
  function ball(g, x, y, z, a, b, d, c) {
    const geo =
      a > 0.19
        ? get('large', () => new T.SphereGeometry(1, 36, 24))
        : get('small', () => new T.SphereGeometry(1, 18, 12));
    const o = mesh(g, geo, c, x, y, z);
    o.scale.set(a, b, d);
    return o;
  }
  function cylinder(g, x, y, z, rt, rb, h, c, segments = 32) {
    const geo = get('c' + [rt, rb, h, segments], () => new T.CylinderGeometry(rt, rb, h, segments));
    return mesh(g, geo, c, x, y, z);
  }
  function bar(g, p, q, r, c) {
    const a = vector(...p),
      b = vector(...q),
      v = b.clone().sub(a),
      mid = a.add(b).multiplyScalar(0.5);
    const o = cylinder(g, mid.x, mid.y, mid.z, r, r, v.length(), c, 12);
    o.quaternion.setFromUnitVectors(vector(0, 1, 0), v.normalize());
    return o;
  }
  function curve(g, pts, r, c, n = 20) {
    const path = new T.CatmullRomCurve3(pts.map((p) => vector(...p)));
    return mesh(g, new T.TubeGeometry(path, n, r, 8, false), c);
  }
  function ring(g, x, y, z, r, t, c) {
    return mesh(
      g,
      get('r' + [r, t], () => new T.TorusGeometry(r, t, 10, 48)),
      c,
      x,
      y,
      z,
    );
  }
  function solid(g, shape, depth, c, x = 0, y = 0, z = 0, b = 0.025) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3,
      curveSegments: 24,
    });
    geo.translate(0, 0, -depth / 2);
    return mesh(g, geo, c, x, y, z);
  }
  function print(g, x, y, z, w, h, map, lit = true) {
    const o = mesh(
      g,
      get('panel', () => new T.PlaneGeometry(1, 1)),
      lit
        ? new T.MeshStandardMaterial({ map, roughness: 0.86, transparent: true, alphaTest: 0.23 })
        : new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
    o.receiveShadow = lit;
    o.scale.set(w, h, 1);
    return o;
  }
  function shadow(g, x, y, z, w, d, opacity = 0.65) {
    const o = print(g, x, y, z, w, d, maps.contact, false);
    o.rotation.x = -Math.PI / 2;
    o.material.opacity = opacity;
    o.userData.noPick = true;
    return o;
  }
  return { mesh, box, ball, cylinder, bar, curve, solid, print, ring, shadow, mat, wood, felt };
}
export function disposeTree(scene) {
  const resources = new Set();
  scene.traverse((obj) => {
    if (obj.geometry) resources.add(obj.geometry);
    if (obj.material)
      for (const m of [].concat(obj.material)) {
        resources.add(m);
        for (const v of Object.values(m)) if (v?.isTexture) resources.add(v);
      }
    if (obj.shadow) resources.add(obj.shadow);
  });
  for (const res of resources) res.dispose();
}
