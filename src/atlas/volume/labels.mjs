import * as T from "three";
export function labelFactory(shapes, paints) {
  return (parent, text, x, y, z, size) => {
    const key = "label:" + text;
    if (!paints.has(key)) {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 128;
      const c = tile.getContext("2d");
      c.fillStyle = "#fff7db";
      c.beginPath();
      c.arc(64, 64, 62, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#184c45";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 87px sans-serif";
      c.fillText(text, 64, 68, 110);
      const map = new T.CanvasTexture(tile);
      map.colorSpace = T.SRGBColorSpace;
      paints.set(key, new T.MeshBasicMaterial({ map, alphaTest: 0.4 }));
      shapes.set(key, new T.PlaneGeometry());
    }
    const n = new T.Mesh(shapes.get(key), paints.get(key));
    n.position.set(x, -y, z);
    n.scale.set(size, size, 1);
    parent.add(n);
  };
}
