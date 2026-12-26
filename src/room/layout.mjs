import { games } from '../catalog.mjs';

export const DEG = Math.PI / 180;
export const ROOM_RADIUS = 7.45;
export const WALK_RADIUS = 4.0;
export const START_POSE = Object.freeze({ x: 0, z: 6.91, yaw: 0, pitch: -0.115 });
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const STATION_RADIUS = 6.13;
const layout = {
  rotina: [-89, 0xc28165],
  emocoes: [-67, 0x88905d],
  jardim: [-46.5, 0x6c9283],
  pares: [-24, 0xce8249],
  estacao: [24, 0x3c8280],
  mercado: [46.5, 0xd56147],
  voz: [67.25, 0x31837c],
  trilhas: [89, 0x789c6b],
};
// The foreground objects are about twice as close to the entrance camera.
// Size by slot so changing a favorite keeps each gap. The train is wider.
export function stationScale({ degrees, id }) {
  const angle = Math.abs(degrees);
  const scale = angle > 80 ? 0.575 : angle > 60 ? 0.65 : angle > 35 ? 0.75 : 0.855;
  return id === 'estacao' ? scale * 0.93 : scale;
}
export const STATIONS = Object.freeze(
  games.map(({ id, title }) => {
    const [degrees, color] = layout[id],
      a = degrees * DEG;
    return Object.freeze({
      id,
      title,
      degrees,
      color,
      x: STATION_RADIUS * Math.sin(a),
      z: -STATION_RADIUS * Math.cos(a),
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
  return clamp((2 * Math.atan(1.023 / aspect)) / DEG, 42, 76);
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
  const radius = STATION_RADIUS - distance;
  const pitch = -Math.max(0.105, Math.atan2(1.69, distance - 1.06) - Math.atan(0.64 * tan));

  return {
    x: (station.x * radius) / STATION_RADIUS,
    z: (station.z * radius) / STATION_RADIUS,
    yaw: closestYaw(pose.yaw, station.yaw),
    pitch,
  };
}
export function releasedTarget(start, end, x, y) {
  return start && !start.moved && Math.hypot(x - start.x, y - start.y) <= 7 && start.idAtDown === end
    ? end
    : null;
}
