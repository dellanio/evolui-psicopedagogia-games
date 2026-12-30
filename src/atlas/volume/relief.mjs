import * as T from "three";

// Resolve the game's local SVG definitions before rasterizing the surface finish.
// The silhouette and interior seams drive actual mesh heights, not a CSS filter.
function artwork(el, w, h) {
  const svg = el.cloneNode(true);
  svg.removeAttribute("data-model");
  svg.setAttribute("width", w);
  svg.setAttribute("height", h);
  for (const def of el
    .closest(".atlas-board")
    .querySelectorAll(".of-defs defs,.ct-defs defs,.ct-art defs")) {
    svg.prepend(def.cloneNode(true));
  }
  return new XMLSerializer().serializeToString(svg);
}
async function sculpt(xml, w, h, kind) {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  await image.decode();
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const c = sheet.getContext("2d");
  c.drawImage(image, 0, 0, w, h);
  const pixels = c.getImageData(0, 0, w, h).data;
  const texture = new T.CanvasTexture(sheet);
  texture.colorSpace = T.SRGBColorSpace;
  const unit = Math.min(w, h) / 100,
    W = w / unit,
    H = h / unit;
  const nx = Math.ceil(W * 0.64),
    ny = Math.ceil(H * 0.64),
    stride = nx + 1;
  const geometry = new T.PlaneGeometry(W, H, nx, ny);
  const pos = geometry.attributes.position;
  const distance = new Float32Array(pos.count);
  const luminance = new Float32Array(pos.count);
  // Two-pass distance to the outside edge, in grid units.
  for (let i = 0; i < pos.count; i++) {
    const x = i % stride,
      y = Math.floor(i / stride);
    const p =
      4 * (Math.round(((h - 1) * y) / ny) * w + Math.round(((w - 1) * x) / nx));
    luminance[i] = (pixels[p] + pixels[p + 1] + pixels[p + 2]) / 765;
    if (x && y && x < nx && y < ny && pixels[p + 3] > 65)
      distance[i] = 1 + Math.min(distance[i - 1], distance[i - stride]);
  }
  for (let i = pos.count - 1; i >= 0; i--) {
    if (distance[i])
      distance[i] = Math.min(
        distance[i],
        1 + distance[i + 1],
        1 + distance[i + stride],
      );
    const x = pos.getX(i) / W,
      y = pos.getY(i) / H;
    const bevel = 1 - Math.exp(-distance[i] * 0.39);
    let z = bevel * 7 + Math.sqrt(distance[i]) * 1.6;
    if (kind === "cloth")
      z = bevel * 3 + 2 * Math.sin(12 * x + 3 * y) + 1.3 * Math.cos(10 * y);
    if (kind === "patch")
      z = bevel * 3 + 4 * Math.cos(Math.PI * x) * Math.cos(Math.PI * y);
    if (kind === "book")
      z = bevel * 2 + 8 * Math.sin(Math.abs(x) * Math.PI * 2);
    if (kind === "stage") z = bevel * 2 + 6 * (1 - 4 * x * x) + 4 * (0.5 - y);
    if (kind === "paper")
      z = bevel * 2 + 1.6 * Math.cos(16 * x) * Math.sin(12 * y);
    pos.setZ(i, z + luminance[i] * (kind === "stage" ? 2.2 : 1.1));
  }
  geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    map: texture,
    alphaTest: 0.35,
    roughness: 0.85,
    side: T.DoubleSide,
  });
  return {
    geometry,
    material,
    dispose() {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}

// Cache only drawings used by the current board. A pending decode may outlive a round.
export function reliefLibrary() {
  const cache = new Map();
  let turn = 0;
  function drop(key, val) {
    cache.delete(key);
    val.promise.then(
      (item) => item.dispose(),
      () => {},
    );
  }
  return {
    begin() {
      turn++;
    },
    async make(el, kind, rect) {
      const scale = Math.min(2, 1200 / Math.max(rect.width, rect.height));
      const w = Math.max(2, Math.round(rect.width * scale)),
        h = Math.max(2, Math.round(rect.height * scale));
      const xml = artwork(el, w, h),
        key = kind + xml;
      if (!cache.has(key)) cache.set(key, { promise: sculpt(xml, w, h, kind) });
      const val = cache.get(key);
      val.last = turn;
      const { geometry, material } = await val.promise;
      const mesh = new T.Mesh(geometry, material);
      if (kind === "toy") mesh.rotation.set(0.09, -0.12, 0.015);
      if (kind === "cloth") mesh.rotation.y = 0.09;
      return mesh;
    },
    sweep() {
      for (const [key, val] of cache) if (val.last !== turn) drop(key, val);
    },
    dispose() {
      for (const [key, val] of cache) drop(key, val);
    },
  };
}
