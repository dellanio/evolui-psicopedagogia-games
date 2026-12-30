const bark = 0x97572f,
  wood = 0xe59f5c,
  gold = 0xffc847,
  red = 0xe45536,
  cream = 0xffedbd,
  teal = 0x368f8d,
  green = 0x5d9e43;
const sides = [-1, 1];

function makeStage(k, kind) {
  const el = k.one(".v-picture,.q-story");
  if (!el) return;
  const p = k.relief(el, kind),
    r = el.getBoundingClientRect(),
    width = (r.width / r.height) * 100;
  // Binding, proscenium or frame. The book has two curved pages.
  if (kind === "book") {
    for (const s of sides) {
      k.block(p, teal, (s * width) / 4, 1, -7, width / 2, 102, 13);
      k.block(p, cream, (s * width) / 4, 1, -2, width / 2 - 2, 100, 7);
    }
    k.block(p, bark, 0, 0, -3, 7, 101, 10);
  } else {
    k.block(p, bark, 0, 0, -10, width + 1, 102, 18);
    for (const s of sides) {
      k.block(p, wood, s * (width / 2 - 2), 0, 8, 4, 99, 8);
      for (const y of [-43, 43]) k.oval(p, gold, s * (width / 2 - 2), y, 14, 3);
    }
  }
  if (k.touch) k.animate((t) => (p.rotation.y = Math.sin(Math.PI * t) * 0.18));
  return p;
}
export function cena(k) {
  makeStage(k, "stage");
}
export function finais(k) {
  makeStage(k, "book");
}
export function mala(k) {
  const p = makeStage(k, "stage");
  if (!p) return;
  const bag = k.group(p, -58, 25, 21);
  k.ring(bag, bark, 0, -12, 0, 16, 16, 20);
  k.block(bag, 0xdb6338, 0, 0, 0, 48, 30, 16);
  for (const s of sides) {
    k.block(bag, wood, 13 * s, 0, 8, 5, 30, 4);
    k.block(bag, gold, 13 * s, -3, 11, 6, 6, 3);
  }
  const packed = k.all(".v-rack [aria-pressed=true] svg");
  packed.forEach((_, i) => k.oval(bag, cream, -4 + i * 8, 2, 10, 6));
  if (k.touch?.startsWith("pick:"))
    k.animate((t) => (bag.rotation.z = 0.12 * Math.sin(t * Math.PI)));
  for (const icon of k.all(".v-tile svg")) k.relief(icon, "cloth");
}
export function oficios(k) {
  makeStage(k, "stage");
  for (const icon of k.all(".v-tile svg")) {
    const p = k.relief(icon, "toy");
    const id = icon.parentElement.dataset.do;
    if (id === k.touch)
      k.animate((t) => (p.rotation.z = -0.45 * Math.sin(t * Math.PI)));
  }
}
export function varal(k) {
  for (const el of k.all(".v-cloth svg")) {
    const p = k.relief(el, "cloth");
    const clip = k.group(p, 0, -43, 14);
    k.block(clip, wood, 0, 0, 0, 7, 15, 5);
    k.block(clip, bark, 0, 1, 3, 7, 2, 2);
    k.oval(clip, gold, 0, 1, 5, 3);
    if (el.parentElement.getAttribute("aria-pressed") === "true")
      p.rotation.z = 0.045;
  }
}
export function palavras(k) {
  for (const el of k.all(".v-copy svg")) k.relief(el, "toy");
  for (const el of k.all(".v-stamp b,.v-slot b,.v-fixed b")) {
    if (el.textContent === "＿") continue;
    const p = k.anchor(el),
      button = el.parentElement,
      used = button.classList.contains("v-used");
    const r = button.getBoundingClientRect(),
      b = el.getBoundingClientRect();
    const size =
      (85 * Math.min(r.width, r.height)) / Math.min(b.width, b.height);
    k.block(
      p,
      used ? 0xc4bcac : button.matches("[aria-pressed=true]") ? green : wood,
      0,
      0,
      0,
      size,
      size,
      27,
    );
    k.number(p, el.textContent.trim(), 0, 0, 15, size * 0.93);
  }
}
export function sentidos(k) {
  for (const icon of k.all(".v-lens svg")) {
    const p = k.anchor(icon),
      name = icon.parentElement.querySelector("strong").textContent;
    const { oval, block, ring } = k;
    if (name === "Banana") {
      for (let i = -8; i <= 8; i++)
        oval(p, gold, i * 4, 15 - 0.55 * i * i, 0, 19, 24, 19);
      block(p, bark, 31, -25, 0, 10, 15, 10);
    } else if (name === "Uva") {
      for (let y = 0; y < 4; y++)
        for (let i = 0; i < 4 - y; i++)
          oval(
            p,
            (y + i) % 2 ? 0x89549a : 0x692e82,
            (i - (3 - y) / 2) * 18,
            y * 17 - 16,
            y * 6,
            23,
          );
    } else if (name === "Melancia") {
      oval(p, 0x30844d, 0, 0, 0, 93, 76, 76);
      for (let i = -2; i <= 2; i++)
        ring(
          p,
          0x99c450,
          i * 17,
          0,
          0,
          84 - i * i * 6,
          84 - i * i * 6,
          36,
        ).rotation.y = Math.PI / 2;
    } else if (name === "Morango") {
      oval(p, red, 0, -4, 0, 69, 60, 53);
      oval(p, red, 0, 9, 0, 56, 58, 43);
      for (let i = -2; i <= 2; i++)
        for (let j = -1; j < 2; j++)
          oval(p, cream, j * 14, i * 10 + 1, 27 - i * i - j * j * 2, 3, 5, 3);
    } else {
      const apple = name === "Maçã";
      for (const s of sides)
        oval(
          p,
          apple ? red : 0xff9129,
          s * (apple ? 10 : 1),
          5,
          0,
          apple ? 59 : 74,
          72,
          67,
        );
      if (!apple)
        for (let i = 0; i < 14; i++)
          oval(
            p,
            0xe67823,
            Math.sin(i * 4) * 23,
            Math.cos(i * 3) * 18 + 5,
            32,
            2,
          );
    }
    if (!["Banana", "Melancia"].includes(name)) {
      block(p, bark, 0, -33, 0, 4, 17, 5).rotation.z = -0.28;
      oval(p, green, -10, -34, 5, 29, 12, 14).rotation.z = -0.44;
    }
    if (k.touch)
      k.animate((t) => (p.rotation.y = 0.58 * Math.sin(Math.PI * t)));
  }
  for (const icon of k.all(".v-tile svg")) k.relief(icon, "toy");
}
export function casa(k) {
  for (const icon of k.all(".v-furniture > svg")) {
    const name = icon.parentElement.dataset.do.split(":")[1],
      p = k.anchor(icon);
    const { block, oval, drum } = k;
    p.rotation.x = 0.16;
    p.rotation.y = 0.15;
    switch (name) {
      case "estante":
      case "armario":
      case "prateleira":
        block(p, bark, 0, 0, -13, 91, 80, 7);
        for (const y of [-39, 0, 39]) block(p, wood, 0, y, 0, 94, 6, 33);
        for (const s of sides) {
          block(p, wood, s * 43, 0, 0, 6, 79, 34);
          if (name === "armario") {
            block(p, teal, s * 21, 0, 19, 40, 73, 7);
            oval(p, gold, s * 6, 2, 24, 7);
          } else
            for (let i = 0; i < 3; i++)
              block(
                p,
                [teal, red, gold][i],
                s * (8 + i * 10),
                s * 18 + 2,
                0,
                9,
                26 - i * 3,
                24,
              );
        }
        break;
      case "caixa":
        block(p, red, 0, 13, 0, 85, 51, 45);
        block(p, gold, 0, -13, 0, 92, 10, 49);
        oval(p, cream, 0, 8, 24, 28, 13, 4);
        break;
      case "cama":
        block(p, bark, 0, 20, 0, 92, 22, 50);
        block(p, cream, 0, 4, 0, 91, 17, 51);
        block(p, teal, 15, 3, 0, 62, 24, 54);
        oval(p, cream, -30, -8, 0, 31, 18, 40);
        for (const s of sides) block(p, wood, s * 43, 12, 0, 8, 54, 53);
        break;
      case "pia":
        block(p, teal, 0, 17, 0, 72, 48, 46);
        drum(p, cream, 0, -8, 0, 91, 26, 58);
        block(p, 0x78969e, 0, -28, -16, 7, 29, 7);
        block(p, 0x78969e, 0, -40, -4, 7, 7, 29);
        break;
      case "fruteira":
        for (let i = -1; i <= 1; i++)
          oval(
            p,
            [green, red, gold][i + 1],
            i * 24,
            -5 + Math.abs(i) * 7,
            0,
            34,
          );
        drum(p, wood, 0, 19, 0, 94, 31, 70);
        break;
      case "toalheiro":
        block(p, bark, 0, -30, 0, 96, 8, 8);
        block(p, teal, 0, 2, 5, 58, 72, 11);
        block(p, cream, 0, 27, 11, 58, 5, 2);
        break;
    }
  }
  for (const icon of k.all(".v-placed svg,.v-request svg,.v-address svg"))
    k.relief(icon, "toy", 110);
}
