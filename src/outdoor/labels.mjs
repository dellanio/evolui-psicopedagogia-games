import { canvasMap } from '../room/craft.mjs';
export function text3D(k, parent, text, x, y, z, w, h, color = '#183b3d') {
  const map = canvasMap(Math.max(2, Math.ceil(w * 180)), Math.max(2, Math.ceil(h * 180)), (ctx, width, height) => {
    ctx.font = 'bold ' + Math.round(height * 0.77) + 'px "Trebuchet MS", "DejaVu Sans", sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height * 0.53, width * 0.98);
  });
  return k.print(parent, x, y, z, w, h, map, false);
}
