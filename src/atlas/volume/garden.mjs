import { crops } from "../quintal/rules.mjs";
const cream = 0xfff2d7,
  blue = 0x4087b2,
  ink = 0x333349,
  red = 0xe25836,
  orange = 0xffba31,
  green = 0x6bae48,
  wood = 0xb17038,
  teal = 0x308e85;
const pair = [-1, 1];
function toy(k, p, id) {
  const { oval, ring, block, group, drum, cylinder, cone } = k;
  const eye = (x, y, z) => {
    oval(p, ink, x, y, z, 8, 10, 7);
    oval(p, cream, x - 1, y - 2, z + 3, 2);
  };
  switch (id) {
    case "🧸":
      for (const s of pair) {
        oval(p, wood, s * 24, -30, 0, 25);
        oval(p, 0xf2b679, s * 24, -30, 10, 14);
        oval(p, wood, s * 30, 14, 0, 21, 33, 22).rotation.z = s * 0.52;
        oval(p, wood, s * 21, 33, 16, 25, 26, 27);
      }
      oval(p, wood, 0, 15, 0, 56, 59, 42);
      oval(p, cream, 0, 20, 14, 35, 38, 22);
      oval(p, wood, 0, -13, 8, 68, 58, 51);
      oval(p, 0xffd196, 0, -4, 31, 30, 20, 14);
      eye(-13, -16, 31);
      eye(13, -16, 31);
      oval(p, ink, 0, -8, 39, 12, 8, 8);
      break;
    case "⚽":
      oval(p, cream, 0, 0, 0, 84);
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        oval(p, ink, 34 * Math.sin(a), 34 * Math.cos(a), 20, 20);
      }
      oval(p, ink, 0, 0, 39, 25, 25, 10);
      break;
    case "🚗":
    case "🚂": {
      const train = id === "🚂";
      block(p, train ? teal : red, 0, 9, 0, 90, 35, 50);
      block(
        p,
        train ? red : blue,
        train ? -19 : 0,
        -12,
        0,
        train ? 38 : 60,
        train ? 49 : 35,
        44,
      );
      block(p, 0xd4f2ff, train ? -19 : 0, -14, 23, train ? 24 : 48, 19, 4);
      if (train) {
        block(p, orange, -19, -37, 0, 49, 8, 49);
        cylinder(p, ink, 25, -15, 0, 14, 27, 14);
        cylinder(p, wood, 25, -28, 0, 22, 9, 22);
      } else block(p, red, 0, -14, 26, 6, 21, 4);
      for (const s of pair) {
        oval(p, ink, s * 27, 24, 25, 28, 28, 15);
        oval(p, cream, s * 27, 24, 33, 14);
      }
      p.rotation.y = -0.18;
      break;
    }
    case "🚲":
      for (const s of pair) {
        ring(p, ink, s * 29, 17, 0, 43, 43, 24);
        block(p, teal, s * 16, 0, 2, 6, 44, 7).rotation.z = s * 0.63;
      }
      block(p, teal, 0, -9, 0, 45, 6, 6);
      block(p, ink, -17, -21, 0, 24, 7, 12);
      block(p, ink, 17, -25, 0, 6, 33, 6).rotation.z = 0.23;
      block(p, ink, 19, -39, 0, 19, 6, 6);
      break;
    case "⛵":
      drum(p, red, 0, 24, 0, 87, 21, 39);
      block(p, wood, 0, -8, 0, 4, 66, 6);
      cone(p, blue, -14, -7, 0, 30, 49, 12).rotation.z = -0.22;
      cone(p, cream, 15, -4, 0, 35, 39, 12).rotation.z = 0.3;
      break;
    case "🦆":
    case "🐦": {
      const c = id === "🦆" ? orange : blue;
      oval(p, c, -5, 16, 0, 73, 52, 55);
      oval(p, c, 9, -13, 3, 56, 56, 53);
      oval(
        p,
        id === "🦆" ? 0xf29217 : teal,
        -13,
        16,
        22,
        44,
        26,
        16,
      ).rotation.z = -0.26;
      oval(p, id === "🦆" ? red : orange, 32, -6, 14, 30, 14, 22);
      eye(16, -19, 28);
      break;
    }
    case "🐸":
    case "🦗":
      for (const s of pair) {
        oval(p, green, s * 24, 21, 0, 24, 46, 24).rotation.z = -s * 0.7;
        if (id === "🦗")
          block(p, ink, s * 13, -32, 0, 3, 31, 3).rotation.z = -s * 0.42;
        else oval(p, green, s * 19, -19, 0, 33);
      }
      oval(p, green, 0, 1, 0, id === "🐸" ? 74 : 40, 54, 48);
      oval(p, cream, 0, 14, 19, 36, 20, 10);
      for (const s of pair) eye(s * 12, -11, 22);
      break;
    case "🥁":
      cylinder(p, red, 0, 10, 0, 72, 47, 72);
      for (const s of pair) {
        cylinder(p, orange, 0, 10 + s * 22, 0, 78, 8, 78);
        const stick = group(p, s * 12, -21, 21);
        stick.rotation.z = -s * 0.89;
        block(stick, wood, 0, 0, 0, 5, 58, 5);
        oval(stick, cream, 0, 28, 0, 11);
      }
      cylinder(p, cream, 0, -16, 0, 69, 4, 69);
      for (let i = -2; i <= 2; i++)
        block(p, cream, i * 11, 10, 34 - Math.abs(i) * 3, 3, 38, 4).rotation.z =
          i % 2 ? 0.3 : -0.3;
      p.rotation.x = 0.32;
      break;
    case "🪇":
      for (const s of pair) {
        const maraca = group(p, s * 16, 0, 0);
        maraca.rotation.z = -s * 0.36;
        cylinder(maraca, wood, 0, 18, 0, 10, 48, 10);
        oval(maraca, s > 0 ? red : teal, 0, -16, 0, 36, 49, 36);
        cylinder(maraca, orange, 0, -15, 0, 37, 9, 37);
      }
      break;
    case "🔔":
      ring(p, wood, 0, -32, 0, 24, 24, 35);
      oval(p, orange, 0, -3, 0, 60, 61, 60);
      cone(p, orange, 0, -3, 0, 74, 58, 74);
      oval(p, wood, 0, 28, 0, 19);
      cylinder(p, orange, 0, 23, 0, 80, 9, 80);
      p.rotation.z = -0.15;
      break;
    case "👏":
      for (const s of pair) {
        const hand = group(p, s * 16, 5, s * 8);
        hand.rotation.z = s * 0.44;
        oval(hand, 0xe09a5d, 0, 6, 0, 36, 43, 16);
        for (let i = -1; i < 3; i++)
          oval(hand, 0xf4b373, i * 8 - 4, -17 + Math.abs(i) * 3, 0, 9, 39, 10);
        oval(hand, 0xf4b373, s * 16, 4, 6, 13, 25, 13);
      }
      break;
  }
}
function toys(k) {
  for (const el of k.all(".q-icon")) {
    const id = el.textContent;
    if (id === "◌") continue;
    const p = k.anchor(el);
    toy(k, p, id);
    if (
      el.parentElement.getAttribute("aria-pressed") === "true" ||
      el.parentElement.classList.contains("q-found")
    )
      p.rotation.z = 0.24;
  }
}
export const mudou = toys,
  sons = toys,
  batuque = toys;

export function horta(k) {
  const { oval, block, cone, group, ring, drum } = k;
  for (const el of k.all(".q-option > svg,.q-basket > svg")) {
    const button = el.parentElement;
    const index =
      button.dataset.q === "basket"
        ? crops.findIndex((c) => c.name === button.textContent.trim())
        : Number(button.dataset.q.split(":")[1]);
    if (index < 0) continue;
    const p = k.anchor(el),
      { skin, inside } = crops[index];
    if (k.ctx.level === 3 && button.dataset.q !== "basket") {
      for (let i = -1; i <= 1; i++) {
        const cut = group(p, i * 18, i * 17, i * 13);
        cut.rotation.x = 1.04;
        drum(cut, skin, 0, 0, 0, 56, 10, 56);
        drum(cut, inside, 0, 6, 0, 48, 3, 48);
        if ([1, 4].includes(index))
          for (const size of [19, 36])
            ring(cut, skin, 0, 8, 0, size, size, 10).rotation.x = 1.57;
        else if (index === 0 || index === 6)
          drum(cut, skin, 0, 8, 0, 21, 1, 21);
        else
          for (let j = 0; j < 5; j++)
            oval(
              cut,
              cream,
              12 * Math.sin(j * 1.257),
              8,
              12 * Math.cos(j * 1.257),
              6,
              3,
              10,
            );
      }
      continue;
    }
    if (index === 0) {
      cone(p, skin, 0, 11, 0, 42, 68, 43).rotation.x = Math.PI;
      p.rotation.z = -0.28;
    } else if (index === 3 || index === 6) {
      oval(p, skin, 0, 0, 0, index === 3 ? 34 : 60, 91, 49);
      p.rotation.z = -0.58;
      for (let j = -2; j <= 2; j++)
        oval(p, wood, j % 2 ? 6 : -7, 12 * j, 24 - 1.6 * j * j, 4);
    } else if (index === 4) {
      oval(p, skin, 0, 10, 0, 72, 63, 68);
      cone(p, skin, 0, -16, 0, 55, 44, 54);
    } else {
      const n = [0, 1, 5, 0, 0, 9, 0, 3][index];
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n;
        oval(
          p,
          skin,
          n === 1 ? 0 : Math.sin(a) * 18,
          7,
          n === 1 ? 0 : Math.cos(a) * 18,
          n === 1 ? 65 : index === 5 ? 43 : 45,
          index === 7 ? 72 : 62,
          n === 1 ? 60 : 40,
        );
      }
      if (index === 1) cone(p, skin, 0, 35, 0, 17, 24, 17).rotation.x = Math.PI;
    }
    if ([0, 1, 2, 5, 7].includes(index)) {
      block(p, index === 1 ? skin : green, 0, -26, 0, 7, 23, 7);
      for (const s of pair)
        oval(p, green, s * 10, -31, 0, 13, 28, 12).rotation.z = -s * 0.81;
    }
  }
}
