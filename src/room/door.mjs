import { Shape } from 'three';
import { arch, C, group } from './craft.mjs';
import { text3D } from '../outdoor/labels.mjs';

// Trace the outside clockwise and the inside counterclockwise. The jambs
// are a continuous U-shaped extrusion, leaving a real opening for the camera.
export function frameShape(width, height, radius, top, square = false) {
  const p = new Shape(), w = width / 2;
  p.moveTo(-w, 0);
  if (square) {
    p.lineTo(-w, height);
    p.lineTo(w, height);
  } else {
    p.lineTo(-w, height - w);
    p.absarc(0, height - w, w, Math.PI, 0, true);
  }
  p.lineTo(w, 0);
  p.lineTo(radius, 0);
  p.lineTo(radius, top - radius);
  p.absarc(0, top - radius, radius, 0, Math.PI, false);
  p.lineTo(-radius, 0);
  p.closePath();
  return p;
}

export function gardenDoor(wall, k, canopy, span) {
  k.solid(wall, frameShape(span + 0.06, 4.44, 1.12, 3.79, true), 0.12, 0xffe7c7, 0, 0, 0, 0);
  const jamb = group(wall, 0, 0, 0.26);
  jamb.name = 'porta-do-jardim';
  jamb.userData.action = 'outdoors';
  const { solid, wood, box, ball, ring, cylinder, bar, felt } = k;
  solid(jamb, frameShape(2.61, 3.96, 1.09, 3.70), 0.27, wood(0xb26b3d), 0, 0, -0.08, 0.038);
  solid(jamb, frameShape(2.44, 3.88, 1.056, 3.67), 0.16, wood(0xffd092), 0, 0, 0.085, 0.025);
  solid(jamb, frameShape(2.15, 3.71, 0.975, 3.577), 0.08, wood(0x795238), 0, 0, 0.173, 0.015);
  const hinge = group(jamb, -1.044, 0, 0.34);
  hinge.name = 'folha-do-jardim';
  const door = group(hinge, 1.044, 0, -0.34);
  for (const y of [0.53, 2.35])
    cylinder(jamb, -1.044, y, 0.34, 0.047, 0.047, 0.205, C.gold, 16);
  solid(door, arch(2.04, 3.64), 0.081, wood(0x36776e), 0, 0, 0.28, 0.031);
  for (let n = -2; n <= 2; n++) {
    const h = 2.69 + Math.sqrt(1 - (0.4 * n) ** 2) - 0.18;
    box(door, 0.388, h, 0.058, wood(n % 2 ? 0x4e9990 : 0x599f93), 0.401 * n, h / 2, 0.339, 0.027);
  }
  cylinder(door, 0, 2.83, 0.403, 0.58, 0.58, 0.059, canopy).rotation.x = Math.PI / 2;
  ring(door, 0, 2.83, 0.43, 0.613, 0.082, wood(C.birch));
  for (const a of [0, Math.PI / 2]) box(door, 0.055, 1.09, 0.043, wood(C.ivory), 0, 2.83, 0.46).rotation.z = a;
  for (const side of [-1,1]) {
    bar(door,[side * 0.55,2.34,0.399],[side * 0.7,1.854,0.448],0.024,wood(C.walnut));
    ball(door, side * 0.55, 2.32, 0.442, 0.064,0.064,0.039, C.gold);
  }
  box(door, 2.154, 0.72, 0.18, wood(0xb27443), 0, 1.817, 0.459, 0.087);
  box(door, 2.124, 0.679, 0.17, wood(0xffdfaa), 0, 1.85, 0.498, 0.081);
  text3D(k, door, 'Jardim', 0.196, 1.836, 0.59, 1.462, 0.54);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    ball(door, -0.727 + 0.138 * Math.sin(a),1.85 + 0.138 * Math.cos(a),0.59,0.071,0.112,0.038, felt(0xe96a46)).rotation.z = -a;
  }
  ball(door, -0.727,1.85,0.62,0.084,0.084,0.038,C.gold);
  box(door, 0.23, 0.417, 0.093, wood(0x985e35), 0.705, 1.206, 0.392);
  ball(door,0.706,1.219,0.504,0.143,0.143,0.139,0xffbd47);
  box(jamb, 2.315, 0.098, 0.485, wood(C.oak), 0, 0.052, 0.492);
  box(jamb, 1.845, 0.049, 0.903, felt(0x84a36e), 0, 0.042, 1.145);
  for (let i = -1; i <= 1; i++)
    for (const side of [-1, 1]) {
      ball(jamb, side * 0.19 + (i === 0 ? 0.06 : 0),0.052,2.193 + i * 0.47,0.113,0.024,0.2, wood(0x91aa70)).rotation.y = side * 0.6;
    }
  return jamb;
}
