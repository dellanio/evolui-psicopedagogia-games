import { games } from '../catalog.mjs';

export const DEG = Math.PI / 180;
export const ROOM_RADIUS = 7.45;
export const WALK_RADIUS = 4.0;
export const START_POSE = Object.freeze({ x: 0, z: 6.91, yaw: 0, pitch: -0.115 });
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const layout = {
  rotina: [-101, 0xc28165],
  emocoes: [-70, 0x88905d],
  jardim: [-37, 0x6c9283],
  pares: [-12.5, 0xce8249],
  estacao: [12.5, 0x3c8280],
  mercado: [38, 0xd56147],
  construcao: [64, 0x477399],
  trilhas: [97, 0x789c6b],
};
export const STATIONS = Object.freeze(
  games.map(({ id, title }) => {
    const [degrees, color] = layout[id],
      a = degrees * DEG;
    return Object.freeze({
      id,
      title,
      degrees,
      color,
      x: 5.65 * Math.sin(a),
      z: -5.65 * Math.cos(a),
      yaw: -a,
    });
  }),
);
export const CLOCKWISE = STATIONS.slice().sort((a, b) => a.degrees - b.degrees);

function inside(x, z) {
  const r = Math.hypot(x, z);
  // The aisle from the door joins the unobstructed circle around the rug.
  if (z > 3 && Math.abs(x) < 1.7) return { x, z: Math.min(z, START_POSE.z) };
  const k = r > WALK_RADIUS ? WALK_RADIUS / r : 1;
  return { x: x * k, z: z * k };
}
export function moveToFloor(pose, x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return { ...pose };
  return { ...pose, ...inside(x, z) };
}
export function dragPose(pose, dx, dy) {
  return { ...pose, yaw: pose.yaw + dx * 0.005, pitch: clamp(pose.pitch + dy * 0.0037, -0.8, 0.5) };
}
export function stepPose(pose, dir) {
  const { yaw } = pose;
  const f = { forward: 1, back: -1 }[dir] || 0,
    r = { right: 1, left: -1 }[dir] || 0;
  if (!f && !r) return { ...pose, yaw: yaw + ({ turnRight: -1, turnLeft: 1 }[dir] || 0) * 15 * DEG };
  const d = 0.51,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  return moveToFloor(pose, pose.x + d * (c * r - s * f), pose.z - d * (s * r + c * f));
}
export function closestYaw(current, desired) {
  return current + Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
}
export function roomFov(aspect) {
  return clamp((2 * Math.atan(1.008 / aspect)) / DEG, 42, 75);
}
export function focusPose(pose, station, aspect = 1.6) {
  // Reserve the bottom fifth of the view for the touch controls. Keep the
  // entire front plaque above them, even when the view is oblique.
  const tan = Math.tan((roomFov(aspect) * DEG) / 2);
  const extra = { emocoes: 1.02, pares: 0.44, rotina: 0.28 }[station.id] || 0;
  const distance = clamp(
    Math.max(3.56 + extra, 0.8 + 1.36 / (tan * aspect), 0.82 + (1.55 + 0.68 * extra) / tan),
    3.56,
    6.95,
  );
  const radius = 5.65 - distance;
  const pitch = -Math.max(0.105, Math.atan2(1.69, distance - 1.06) - Math.atan(0.64 * tan));

  return {
    x: (station.x * radius) / 5.65,
    z: (station.z * radius) / 5.65,
    yaw: closestYaw(pose.yaw, station.yaw),
    pitch,
  };
}
export function releasedTarget(start, end, x, y) {
  return start && !start.moved && Math.hypot(x - start.x, y - start.y) <= 7 && start.idAtDown === end
    ? end
    : null;
}
