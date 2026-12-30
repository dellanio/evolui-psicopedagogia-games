import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function modelKit(shapes, paints) {
  function place(parent, obj, x, y, z, w, h, d) {
    obj.position.set(x, -y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  function shape(name, make) {
    return (p, color, x, y, z, w, h = w, d = w) => {
      if (!shapes.has(name)) shapes.set(name, make());
      if (!paints.has(color))
        paints.set(
          color,
          new T.MeshStandardMaterial({ color, roughness: 0.76 }),
        );
      return place(
        p,
        new T.Mesh(shapes.get(name), paints.get(color)),
        x,
        y,
        z,
        w,
        h,
        d,
      );
    };
  }
  return {
    rim: shape("rim", () => new T.TorusGeometry(0.475, 0.025, 10, 52)),
    cylinder: shape("cylinder", () => new T.CylinderGeometry(0.5, 0.5, 1, 32)),
    pyramid: shape("pyramid", () => new T.ConeGeometry(0.7071, 1, 4)),
    prism: shape("prism", () => new T.CylinderGeometry(0.5, 0.5, 1, 3)),
    group: (p, x, y, z, s = 1) => place(p, new T.Group(), x, y, z, s, s, s),
    oval: shape("oval", () => new T.SphereGeometry(0.5, 22, 16)),
    block: shape("block", () => new RoundedBoxGeometry(1, 1, 1, 2, 0.15)),
    ring: shape("ring", () => new T.TorusGeometry(0.43, 0.07, 10, 36)),
    cone: shape("cone", () => new T.ConeGeometry(0.5, 1, 24)),
    drum: shape("drum", () => new T.CylinderGeometry(0.5, 0.41, 1, 32)),
  };
}
