const gold = 0xffbc38,
  teal = 0x409b86,
  cream = 0xffefd3,
  wood = 0x9c5834,
  coral = 0xe95632;
function solid(k, p, id, top = false) {
  const { block, oval, cone, cylinder, pyramid, prism, ring } = k;
  switch (id) {
    case "cubo":
      block(p, gold, 0, 0, 0, 66, 66, 66);
      break;
    case "bola":
      oval(p, coral, 0, 0, 0, 78);
      ring(p, cream, 0, 0, 0, 83, 83, 49).rotation.set(0.93, 0.39, 0.15);
      oval(p, gold, 10, -5, 37, 16, 16, 5);
      break;
    case "deitado":
    case "base":
    case "cilindro":
      cylinder(p, teal, 0, 0, 0, 62, 82, 62);
      for (const s of [-1, 1]) {
        cylinder(p, 0x85ccab, 0, s * 39, 0, 63, 5, 63);
        for (const a of [0, Math.PI / 2])
          block(p, cream, 0, s * 42, 0, 52, 2, 5).rotation.y = a;
      }
      break;
    case "piramide":
      pyramid(p, 0xb48dd5, 0, 0, 0, 69, 77, 69).rotation.y = Math.PI / 4;
      break;
    case "prisma":
      prism(p, 0x4eabd1, 0, 9, 0, 84, 48, 98).rotation.x = Math.PI / 2;
      break;
    case "cone":
      cone(p, 0xf47848, 0, 0, 0, 76, 83, 76);
      cylinder(p, gold, 0, 2, 0, 44, 6, 44);
      break;
  }
  p.rotation.x = top || id === "deitado" ? Math.PI / 2 : 0.18;
  p.rotation.y = top ? 0 : -0.2;
}
function choices(k) {
  for (const el of k.all(".of-tray .of-tile svg")) {
    const id = el.parentElement.dataset.action.split(":")[1],
      p = k.anchor(el);
    solid(k, p, id, el.dataset.above === "true");
  }
}
export function sombras(k) {
  choices(k);
  for (const figure of k.all(".of-screen figure svg")) {
    const p = k.relief(figure, "stage");
    k.block(p, 0xffe9b4, 0, 0, -4, 98, 98, 5);
    for (const s of [-1, 1]) k.block(p, wood, 0, s * 48, 2, 104, 5, 8);
  }
}
export function rampa(k) {
  choices(k);
  const ramp = k.one(".of-ramp");
  if (!ramp) return;
  const id = ramp.dataset.shape,
    rolling = ramp.dataset.rolled === "true";
  const { block, oval, group, anchor, animate } = k;
  const p = anchor(ramp.querySelector("svg"));
  const u = group(p, (-300 * 100) / 229, -50, 0, 100 / 229);
  block(u, 0xc3e5df, 300, 114, -85, 600, 229, 13);
  oval(u, 0xffc547, 470, 39, -65, 58);
  for (const x of [136, 300, 464])
    oval(u, x === 300 ? 0x69a876 : 0x95c36a, x, 178, -59, 270, 97, 50);
  block(u, wood, 104, 157, -2, 32, 127, 31);
  block(u, wood, 346, 191, -2, 32, 66, 31);
  const angle = Math.atan(0.227);
  block(u, wood, 292, 157, 0, 540, 27, 51).rotation.z = -angle;
  block(u, 0xf8bc62, 292, 147, 0, 541, 14, 54).rotation.z = -angle;
  block(u, wood, 552, 167, 0, 8, 88, 11);
  block(u, coral, 572, 132, 0, 40, 23, 10);
  const axle = group(u, 0, 0, 60),
    object = group(axle, 0, 0, 0, 0.93);
  solid(k, object, id);
  const radius = { bola: 36.27, deitado: 28.83, cubo: 30.69, base: 38.13 }[id];
  object.rotation.x = id === "deitado" ? Math.PI / 2 : 0;
  object.rotation.y = id === "bola" ? 0.12 : 0;
  function run(progress) {
    const x = 80 + 415 * progress;
    axle.position.x = x;
    axle.position.y = -(140 + (x - 292) * 0.227 - radius / Math.cos(angle));
    axle.rotation.z = -angle - (x - 80) / Math.cos(angle) / radius;
  }
  if (rolling && k.touch === "release") animate((t) => run(t * t));
  else run(rolling ? 1 : 0);
}
export function metades(k) {
  for (const el of k.all(
    ".of-part:not(.of-used) > svg,.of-fitted > svg,.of-model > svg",
  )) {
    const p = k.relief(el, "piece");
    if (el.closest(".of-part")) p.rotation.y = -0.12;
  }
}
export function retalhos(k) {
  for (const el of k.all(
    ".of-patch:not(.of-used) > svg,.of-fitted > svg,.of-frame > svg,.of-guide figure > svg",
  )) {
    const p = k.relief(el, "patch");
    if (el.closest(".of-patch")) p.rotation.x = 0.12;
  }
}
export function atelie(k) {
  // Leave the live pen trail under the stylus. The fabric mesh returns after drawing.
  for (const el of k.all(".of-paper:not(.of-pencil)")) k.relief(el, "paper");
  for (const el of k.all(".of-swatch svg")) {
    const p = k.relief(el, "patch");
    k.cylinder(p, wood, 0, 3, -3, 98, 12, 98).rotation.x = 1.46;
  }
}
