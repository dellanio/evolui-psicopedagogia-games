import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { group, C, TAU, arch, polygon, canvasMap, random, speckle } from '../room/craft.mjs';

// Ground detail is painted in metres. This keeps paths, shadows and blades of
// grass in place as the camera reframes for different tablet orientations.
function meadow() {
  const r = random(42);
  return canvasMap(1792, 1536, (c, w, h) => {
    c.save();
    c.scale(w / 32, h / 36);
    c.translate(16, 8.8);
    const base = c.createLinearGradient(0, -9, 0, 13);
    base.addColorStop(0, '#96b36b');
    base.addColorStop(0.2, '#b4c878');
    base.addColorStop(0.52, '#aac676');
    base.addColorStop(1, '#6ea268');
    c.fillStyle = base;
    c.fillRect(-16, -9, 32, 37);
    function patch(x, z, a, b, color) {
      c.save();
      c.translate(x, z);
      c.scale(a, b);
      const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0, color);
      fade.addColorStop(1, color.slice(0, 7) + '00');
      c.fillStyle = fade;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    for (let i = 0; i < 260; i++)
      patch(25 * r() - 12.5, 26 * r() - 9, r() * 2.3 + 0.2, r() * 2 + 0.4, i % 3 ? '#f6ed8024' : '#195e4822');
    c.lineCap = 'round';
    for (let i = 0; i < 8500; i++) {
      const x = r() * 25 - 12.5, z = r() * 26 - 9;
      c.strokeStyle = i % 2 ? '#43623332' : '#ffffb05d';
      c.lineWidth = 0.017 + r() * 0.017;
      c.beginPath();
      c.moveTo(x - 0.028, z - 0.062);
      c.lineTo(x, z);
      c.lineTo(x + 0.026, z - r() * 0.14);
      c.stroke();
    }
    const path = () => {
      c.beginPath();
      c.moveTo(0, -8);
      c.bezierCurveTo(0, -5.74, -0.025, -5.24, 0, -4.87);
      for (const d of [-1, 1]) {
        c.moveTo(0, -4.87);
        c.bezierCurveTo(2.1*d, -4.05, 1.98*d, -2.54, 2.06*d, 0.32);
        c.bezierCurveTo(2.14*d, 3.16, 2.64*d, 5.18, 0, 6.62);
      }
      c.moveTo(-13, 2);
      c.bezierCurveTo(-6.2, -0.54, -3, 0.45, 0, 0.32);
      c.bezierCurveTo(6.1, 0.04, 6.6, 1.48, 12.4, -0.7);
      c.moveTo(0, 6.62);
      c.bezierCurveTo(-1.98, 8.35, 1.52, 10.12, 0, 13.12);
      c.bezierCurveTo(-3.8, 17.4, 4.1, 20, -1, 28);
    };
    path();
    for (const [width, color] of [[1.31, '#7a884b88'], [1.23, '#c89761'], [1.18, '#fedfa0'], [1.09, '#eec789']]) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
    for (let i = 0; i < 6300; i++) {
      c.fillStyle = i % 2 ? '#62401916' : '#fff3b340';
      c.beginPath();
      c.ellipse(25 * r() - 12.5, 25 * r() - 8, 0.008 + 0.027 * r(), 0.012 + 0.026 * r(), 0, 0, TAU);
      c.fill();
    }
    for (const d of [-1, 1]) {
      patch(d * 6.55, -1.3, 2.05, 2, '#30552591');
      patch(d * 6.44, 6.92, 2.36, 2.98, '#21472e70');
      patch(d * 3.8, -7.45, 4.23, 1.14, '#21452fa3');
      patch(d * 8, -5.5, 2.38, 3.15, '#2a573190');
    }
    patch(0, -7.52, 2.45, 1.44, '#52351fcf');
    c.restore();
    speckle(c, w, h, 24, 133);
  });
}

// Keep the many small stitches, flowers and hedge leaves in a few shared
// draw calls. A separate geometry is only needed for each silhouette.
function embroidery(parent, k) {
  const batches = new Map();
  const materials = {
    felt: k.felt(0xffffff),
    wood: k.wood(0xffffff),
    paint: k.mat(0xffffff),
  };
  const shapes = {
    puff: new T.SphereGeometry(1, 18, 12),
    leaf: new T.SphereGeometry(1, 10, 7),
    seed: new T.SphereGeometry(1, 7, 4),
    block: new RoundedBoxGeometry(1, 1, 1, 1, 0.125),
    rod: new T.CylinderGeometry(1, 1, 1, 9),
  };
  const p = new T.Object3D();
  function piece(shape, color, x, y, z, w, h, depth, rz = 0, rx = 0, ry = 0) {
    const [kind, geometry] = shape.split('/');
    if (!batches.has(shape))
      batches.set(shape, { geo: shapes[geometry], mat: materials[kind], poses: [], colors: [] });
    const b = batches.get(shape);
    p.position.set(x, y, z);
    p.scale.set(w, h, depth);
    p.rotation.set(rx, ry, rz);
    p.updateMatrix();
    b.poses.push(p.matrix.clone());
    b.colors.push(new T.Color(color));
  }
  function finish() {
    for (const [label, b] of batches) {
      const mesh = new T.InstancedMesh(b.geo, b.mat, b.poses.length);
      mesh.name = 'ciranda-' + label;
      for (let i = 0; i < b.poses.length; i++) {
        mesh.setMatrixAt(i, b.poses[i]);
        mesh.setColorAt(i, b.colors[i]);
      }
      mesh.receiveShadow = true;
      mesh.castShadow = label === 'wood/block' || label === 'wood/rod';
      mesh.userData.noPick = true;
      parent.add(mesh);
    }
  }
  return { piece, finish };
}

function school(g, k, piece) {
  const { box, wood, solid, cylinder, ball, ring } = k;
  const building = group(g, 0, 0, -7.6);
  building.name = 'escola-do-jardim';
  const veneer = wood(0xffce8e), sienna = wood(0xab5338);
  box(building, 3.15, 1.12, 1.25, wood(0xffe6ba), 0, 0.57, -0.62, 0.075);
  box(building, 3.18, 0.16, 1.28, wood(0xbc744c), 0, 0.1, -0.62, 0.044);
  box(building, 3.46, 0.105, 1.48, sienna, 0, 1.1, -0.64);
  // The little rolls along the eaves echo the scallops over the fruit stall.
  for (let i = -8; i <= 8; i++) {
    piece('wood/block', [0xcd6641, 0xe07b4a, 0xdf6845][(i + 9) % 3],
      i * 0.201, 1.266, -8.02, 0.208, 0.158, 1.234, 0, 0.334);
  }
  box(building, 3.46, 0.146, 0.17, sienna, 0, 1.501, -0.978, 0.062);
  // Arched doorway and an overhanging gable.
  solid(building, polygon([[-0.574,0.06],[0.574,0.06],[0.574,1.14],[0,1.607],[-0.574,1.14]]),
    0.54, wood(0xffdda4), 0, 0, 0.028);
  for (const d of [-1, 1]) {
    box(building, 0.918, 0.135, 1.21, wood(0xc75a3c), d * 0.327, 1.406, -0.046).rotation.z = -d * 0.625;
    box(building, 0.932, 0.074, 0.077, veneer, d * 0.338, 1.355, 0.55).rotation.z = -d * 0.625;
    for (let i = 0; i < 4; i++) {
      piece('wood/block', 0xe4774d, d * 0.324, 1.48, -7.196 - i * 0.241, 0.869, 0.091, 0.227, -d * 0.627);
    }
    const window = group(building, d * 1.02, 0.29, 0.008);
    solid(window, arch(0.59, 0.66), 0.075, wood(0xcd854f), 0, 0, 0, 0.015);
    solid(window, arch(0.478, 0.602), 0.054, 0x8dc5c6, 0, 0.014, 0.046, 0.007);
    box(window, 0.046, 0.589, 0.057, veneer, 0, 0.302, 0.096, 0.012);
    box(window, 0.484, 0.046, 0.057, veneer, 0, 0.31, 0.096, 0.012);
    box(window, 0.726, 0.086, 0.173, wood(0xd58f5b), 0, -0.03, 0.086);
    box(building, 0.112, 1.056, 0.131, veneer, d * 1.517, 0.553, -0.005);
  }
  solid(building, arch(0.839, 1.077), 0.095, wood(0xa96441), 0, 0.039, 0.337);
  solid(building, arch(0.698, 0.98), 0.084, wood(0x27796e), 0, 0.064, 0.412);
  ring(building, 0, 0.76, 0.506, 0.166, 0.032, veneer);
  cylinder(building, 0, 0.76, 0.493, 0.167, 0.167, 0.043, 0x93cbd4).rotation.x = Math.PI / 2;
  ball(building, 0.216, 0.408, 0.492, 0.064, 0.062, 0.066, C.gold);
  box(building, 1.15, 0.127, 0.57, veneer, 0, 0.061, 0.491);
  box(building, 1.329, 0.079, 0.373, wood(C.oak), 0, 0.038, 0.794);
  // Brass bell in a small open belfry with a hip roof.
  for (const d of [-1, 1]) box(building, 0.088, 0.499, 0.152, veneer, d * 0.203, 1.826, -0.089);
  cylinder(building, 0, 1.839, -0.063, 0.061, 0.132, 0.194, C.gold);
  cylinder(building, 0, 1.749, -0.063, 0.148, 0.148, 0.046, 0xf6b439);
  ball(building, 0, 1.691, -0.056, 0.055, 0.055, 0.055, 0x754430);
  cylinder(building, 0, 2.157, -0.089, 0.044, 0.46, 0.31, wood(0xd8603e), 4).rotation.y = Math.PI / 4;
  ball(building, 0, 2.35, -0.095, 0.072, 0.072, 0.072, C.gold);
}

function horizon(g, k, piece) {
  const sky = canvasMap(16, 384, (c, w, h) => {
    const tint = c.createLinearGradient(0, 0, 0, h);
    tint.addColorStop(0, '#94cedf');
    tint.addColorStop(0.62, '#c2e6eb');
    tint.addColorStop(0.82, '#fff5ce');
    tint.addColorStop(1, '#fff0cc');
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
  });
  k.mesh(g, new T.PlaneGeometry(48, 24), new T.MeshBasicMaterial({ map: sky }), 0, 2.8, -16);
  // Layered wool hills continue the skyline beyond the fence.
  for (let i = -4; i <= 4; i++) {
    const n = i + 4;
    piece('felt/puff', [0x8ebfa5, 0x7eb8a9, 0x96c7af][n % 3], i * 4.43, -2.08, -12.9,
      4.01, 1.44 + Math.sin(i * 1.12) * 0.39, 2.074);
    piece('felt/puff', [0x96bc6f, 0x9dbd82, 0x78a871][n % 3], i * 3.91 + 1, -0.924, -10.43,
      3.08, 0.926 + 0.17 * Math.sin(n * 1.526), 1.732);
  }
  for (const [x,y] of [[-3.4,-0.79],[3.44,-0.46],[-8.95,0.42],[9.134,-0.78],[0.42,1.77],[-4.3,3.11],[6.07,3.54]]) {
    for (const [dx,dy,a,b] of [[-0.69,0.01,0.58,0.24],[-0.24,0.128,0.495,0.41],[0.34,0.056,0.47,0.32],[0.72,-0.048,0.38,0.193],[0,-0.086,0.946,0.218]])
      piece('felt/puff',0xfffdf3,x+dx,y+dy,-14.4,a,b,0.249);
  }
}

function pickets(piece) {
  for (const d of [-1, 1]) {
    for (let i = 0; i < 31; i++) {
      const x = d * (1.87 + 0.399 * i);
      const height = i % 5 ? 0.64 + 0.045 * Math.cos(i * 1.87) : 0.835;
      piece('wood/block', i % 2 ? 0xffd094 : 0xf8c489, x, height * 0.5, -7.24, 0.292, height, 0.139);
      if (i % 5 === 0) {
        piece('wood/block', 0xdf9453, x, height, -7.24, 0.373, 0.087, 0.203);
        piece('wood/leaf', 0xf7bd6b, x, height + 0.083, -7.24, 0.098, 0.09, 0.095);
      }
      piece('paint/seed', 0xb87245, x, 0.46, -7.161, 0.027, 0.027, 0.013);
    }
    for (const y of [0.183, 0.451])
      piece('wood/block', 0xc68852, d * 7.88, y, -7.374, 12.24, 0.128, 0.08);
  }
}

function tree(piece, x, z, s, fruit, stitch = false) {
  const m = (shape, col, u, v, d, w, h, dep, angle = 0, tilt = 0) =>
    piece(shape, col, x + s*u, s*v, z + s*d, s*w, s*h, s*dep, angle, tilt);
  const trunk = 0xa5633c;
  m('wood/rod', trunk, 0, 1.09, 0, 0.203, 2.2, 0.217);
  for (const d of [-1, 1]) {
    m('wood/rod', trunk, d*0.39, 1.65, 0, 0.121, 1.31, 0.125, -d*0.749);
    m('wood/leaf', trunk, d*0.196, 0.17, 0.021, 0.134, 0.346, 0.148, -d*0.883);
  }
  if (stitch) {
    m('wood/leaf', 0x7b482d, 0.069, 1.02, 0.205, 0.079, 0.126, 0.021, 0.16);
    m('wood/leaf', 0xc68147, 0.07, 1.02, 0.219, 0.049, 0.094, 0.015, 0.16);
  }
  const tones = fruit ? [0x698e50,0x92b347,0x63974c,0x82a943,0x81aa53] :
    [0x558f65,0x84b957,0x468360,0x68a05f,0x83b55c];
  const canopy = [[-0.8,2.417,-0.08,0.784],[0.679,2.548,-0.076,0.936],
    [-0.13,3.192,-0.18,1.055],[0.132,2.308,0.361,0.817],[-0.514,2.884,0.379,0.839]];
  canopy.forEach(([u,v,d,r],n) => {
    m('felt/puff', tones[n], u, v, d, r, r * 0.944, r * 0.717);
    if (!stitch) return;
    // The thread follows the sphere rather than a flat silhouette.
    for (let i = 0; i < 23; i++) {
      const a = (i + 0.126) * TAU / 23;
      const dx = 0.89 * Math.cos(a), dy = 0.89 * Math.sin(a);
      m('felt/seed', 0xd2ce7d, u + dx*r, v + dy*r*0.944, d + 0.333*r, 0.014, 0.058, 0.013, a);
    }
  });
  if (fruit) {
    for (const [u,v,d] of [[-1.003,2.418,0.492],[-0.579,2.902,1.001],[0.27,2.467,0.954],[1.011,2.72,0.548],[0.24,3.54,0.522]]) {
      m('felt/leaf', 0xce4b34, u, v, d, 0.151, 0.156, 0.139);
      m('felt/seed', 0xff9971, u - 0.046, v + 0.082, d + 0.107, 0.022, 0.033, 0.013, -0.357);
      m('wood/rod', 0x74522f, u + 0.014, v + 0.186, d, 0.015, 0.145, 0.015, -0.301);
      m('felt/seed', 0x305c32, u + 0.083, v + 0.177, d + 0.012, 0.047, 0.105, 0.042, -1.13);
    }
  }
}

function borders(piece, r, portrait = false) {
  const greens = [0x549058,0x6d9d47,0x4c8a56,0x85ad49,0x3f7952];
  function hedge(x, z, size) {
    const color = greens[Math.floor(r() * greens.length)];
    piece(size > 0.63 ? 'felt/puff' : 'felt/leaf', color, x, 0.057, z, size, size*(0.67+0.32*r()), 0.86*size);
  }
  function blades(x, z, s) {
    const angle = (r() - 0.5) * 0.62;
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.731 + angle;
      piece('felt/seed', greens[Math.floor(r() * greens.length)], x - s*Math.sin(a)*0.323, s*Math.cos(a)*0.334, z + i*0.04,
        s*0.142, s*(0.325 + r()*0.177), s*0.102, a, r()*0.43);
    }
  }
  const petals = [0xfff1d5,0xf4ad29,0xef7651,0xf7bebe,0xc589ba];
  function blossom(x,z,s,n) {
    const v = s * 0.66, rad = s * 0.146;
    piece('wood/rod', 0x477a3a, x, v * 0.45, z, s*0.024, v, s*0.024);
    piece('felt/seed', 0x7baa45, x + s*0.079, s*0.268, z, s*0.091,s*0.193,s*0.064,-0.89);
    piece('felt/seed', 0x48794a, x - s*0.108, s*0.201, z, s*0.097,s*0.246,s*0.074,0.889);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      piece('felt/seed', petals[n], x - rad*Math.sin(a), v + rad*0.903*Math.cos(a), z - rad*0.435*Math.cos(a),
        rad*0.647,rad*0.94,rad*0.57,a,-0.45);
    }
    piece('felt/leaf', n === 1 ? 0xab612d : 0xffb126, x, v + rad*0.134, z + rad*0.401, rad*0.75,rad*0.75,rad*0.56);
  }
  if (portrait) {
    // The narrower camera would crop the two outer orchards. Add a small
    // matching border inside this framing, clear of the three play rows.
    for (const d of [-1, 1]) {
      tree(piece, d*5.735, -0.84, 0.88, d === 1, true);
      for (let i = 0; i < 26; i++) {
        const z = -5.4 + 0.758*i;
        hedge(d*(5.428 + 0.167*r()), z, 0.69 + 0.389*r());
        if (i % 2 === 0) blades(d*(4.718 + r()*0.189), z, 0.77+0.34*r());
        if (i % 3 === 1) blossom(d*4.582, z, 0.827 + r()*0.334, (i*7)%5);
      }
      for (let i = 0; i < 4; i++) {
        const x = d*(2.766 + i*0.538);
        hedge(x, 13.188, 1.015 + r()*0.303);
        blossom(x, 12.522 + 0.126*r(), 1.098, i%2);
      }
    }
    piece('felt/puff', 0xffd16a, 1.662, 0.695, -14.12, 0.448, 0.448, 0.405);
    for (let i = 0; i < 12; i++) {
      const a = i*TAU/12;
      piece('felt/leaf', 0xffcb5d, 1.662 - 0.648*Math.sin(a), 0.695+0.591*Math.cos(a),
        -14.12 - 0.266*Math.cos(a), 0.044, 0.123, 0.044, a, -0.423);
    }
    return;
  }
  for (const d of [-1,1]) {
    tree(piece, 7.725*d, -1.57, d === 1 ? 0.965 : 1.073, d === -1, true);
    tree(piece, 8.85*d, -5.6, 0.77, d === 1);
    tree(piece, 11.8*d, -0.8, 1.12, false);
    tree(piece, 5.15*d, -7.93, 0.446, false);
    tree(piece, 9.2*d, 5.53, 0.89, d === 1);
    for (let i = 0; i < 19; i++)
      hedge(d*(1.67 + i*0.51), -6.891 + 0.352*r(), 0.31 + 0.269*r());
    for (let i = 0; i < 31; i++) {
      const z = -6 + i * 0.67;
      hedge(d*(7.02 + r()*0.87), z, 0.59+0.505*r());
      if (i%2) blades(d*(6.456+0.35*r()),z+0.47,0.56+0.55*r());
      if (i%4===1) blossom(d*6.251,z,0.783+0.37*r(), (i*7)%5);
    }
    for (let i = 0; i < 6; i++) {
      const z = 9.175 + 0.268 * r(), x = d * (5.565 + 0.489*i);
      hedge(x,z,0.718+0.56*r());
      blades(x-d*0.26,z-0.47,1.303);
      if (i%2) blossom(x,z-0.465,1.19,r() > 0.52 ? 0 : 1);
    }
    for (let i = 0; i < 7; i++) {
      const x = d*(1.491 + i*0.536);
      blossom(x,-6.665 - r()*0.168,0.589+0.43*r(), i%3);
      blades(x+0.26,-6.548,0.518);
    }
    for (let i = 0; i < 11; i++)
      blades(d*(1.266+0.112*r()),-3.733+0.88*i,0.15+0.17*r());
    for (let i = 0; i < 27; i++) {
      const z = -3.175 + 0.301*i;
      piece('felt/seed', [0xd9c79c,0xe7d8b3,0xb5a47f][i%3],
        d*(2.67+0.24*r()),0.014,z,0.058+0.083*r(),0.026+0.025*r(),0.037+0.069*r(),0,0,r()*TAU);
    }
  }
}

// Only the distant facade has a navigation target, assigned by the host.
export function landscape(scene, k) {
  const g = group(scene);
  g.name = 'jardim-da-ciranda';
  const { piece, finish } = embroidery(g, k);
  const texture = meadow();
  const fabric = k.felt(0xffffff).map.clone();
  fabric.repeat.set(18, 20);
  const lawn = k.mesh(g, new T.PlaneGeometry(32,36), new T.MeshStandardMaterial({
    map: texture, bumpMap: fabric, bumpScale: 0.009, roughness: 0.99,
  }), 0, -0.003, 9.2);
  lawn.rotation.x = -Math.PI / 2;
  lawn.castShadow = false;
  lawn.userData.noPick = true;
  horizon(g, k, piece);
  school(g, k, piece);
  pickets(piece);
  borders(piece, random(117));
  finish();
  const edges = group(g);
  const narrow = embroidery(edges, k);
  borders(narrow.piece, random(126), true);
  narrow.finish();
  edges.visible = false;
  g.userData.setPortrait = (vertical) => { edges.visible = !!vertical; };
  return g;
}
