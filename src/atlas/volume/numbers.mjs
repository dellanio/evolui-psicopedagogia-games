const wood = 0xac613b,
  cream = 0xfff3cd,
  orange = 0xfaae41,
  teal = 0x297e73,
  ink = 0x392535,
  green = 0x5ba346;
const pair = [-1, 1];
function capy(k, el, read, gift) {
  const { anchor, oval, block, group, ring, animate, touch } = k;
  const p = anchor(el);
  oval(p, 0x784630, 0, 43, -4, 107, 11, 18);
  oval(p, wood, -9, 20, 0, 90, 53, 49);
  for (const s of pair) {
    oval(p, 0x794029, 22 * s, 38, 14, 20, 18, 20);
    oval(p, wood, 27 * s, -32, -4, 20, 23, 12);
    oval(p, 0x773e2d, 27 * s, -32, 2, 12, 15, 6);
  }
  const face = group(p, 0, -10, 8);
  oval(face, 0xd99050, 0, 0, 0, 79, 60, 53);
  oval(face, 0xffce86, 11, 10, 18, 57, 35, 27);
  oval(face, ink, 14, 3, 32, 17, 10, 6);
  for (const s of pair) {
    oval(face, ink, s * 17 + 5, -6, 24, 7, read ? 3 : 9, 6);
    if (!read) oval(face, cream, s * 17 + 4, -8, 27, 2);
    oval(face, 0xed835b, 27 * s, 4, 20, 10, 5, 3);
  }
  if (gift) {
    const parcel = group(p, 0, 28, 42);
    if (gift === "#ct-ball") {
      oval(parcel, 0x419dbb, 0, 0, 0, 32);
      ring(parcel, cream, 0, 0, 0, 34, 34, 24).rotation.x = 1.23;
    } else if (gift === "#ct-kite") {
      block(parcel, orange, 0, 0, 0, 24, 24, 4).rotation.z = 0.785;
      block(parcel, teal, 0, 0, 3, 2, 32, 3);
    } else if (gift === "#ct-book") {
      block(parcel, teal, 0, 0, 0, 44, 28, 6);
      for (const s of pair)
        block(parcel, cream, 10 * s, 0, 4, 18, 25, 4).rotation.y = 0.14 * s;
    } else {
      block(parcel, cream, 0, 0, 0, 46, 27, 5);
      for (const s of pair)
        block(parcel, wood, s * 10, -4, 4, 25, 2, 2).rotation.z = s * 0.55;
      oval(parcel, 0xdc5543, 0, 2, 6, 9);
    }
    for (const s of pair) oval(parcel, wood, 24 * s, 3, 4, 13, 15, 10);
  }
  if (touch)
    animate((t) => {
      face.rotation.z = 0.17 * Math.sin(t * Math.PI);
      p.position.y = p.userData.start + 4 * Math.sin(Math.PI * t);
    });
  p.userData.start = p.position.y;
  return p;
}
export function correio(k) {
  const post = k.one(".ct-post");
  if (!post) return;
  capy(
    k,
    k.one(".ct-post .ct-capi"),
    post.classList.contains("ct-read"),
    post.classList.contains("ct-give")
      ? k.one(".ct-gift").getAttribute("href")
      : "letter",
  );
  for (const el of k.all(".ct-choice svg,.ct-note svg")) k.relief(el, "toy");
}
export function bridge(k) {
  const { block, oval, anchor, all } = k;
  const animal = k.one(".ct-crossing .ct-capi");
  if (!animal) return;
  const cap = capy(k, animal, false, null);
  cap.rotation.y = 0.34;
  for (const el of all(".ct-crossing .ct-wood:not(.ct-gap)")) {
    const p = anchor(el, false),
      r = el.getBoundingClientRect(),
      h = (50 * r.height) / Math.min(r.width, r.height),
      w = (50 * r.width) / Math.min(r.width, r.height);
    for (const s of pair) {
      block(p, wood, w * s * 0.91, 0, 0, 6, h * 1.86, 8);
      for (const dy of pair)
        oval(p, 0xffdb8b, w * s * 0.84, h * dy * 0.74, 6, 7);
    }
  }
}
export function clock(k) {
  const { anchor, block, oval, ring } = k;
  const dial = k.one(".ct-dial svg");
  if (!dial) return;
  const p = anchor(dial, false);
  k.rim(p, orange, 0, 0, -4, 100, 100, 45);
  // A narrow rim leaves all numerals and dotted model hands legible.
  const hands = dial.querySelector(".ct-hands");
  anchor(hands);
  hands.querySelectorAll("path").forEach((el, i) => {
    const arm = k.group(p, 0, 0, 6 + i * 5);
    const angle = el.transform.baseVal.getItem(0).angle;
    arm.rotation.z = (-angle * Math.PI) / 180;
    const length = i ? 27 : 19;
    block(
      arm,
      i ? teal : 0xcb5533,
      0,
      -length / 2 + 1,
      0,
      i ? 2.6 : 4.4,
      length + 3,
      4,
    );
  });
  oval(p, wood, 0, 0, 17, 7);
}
export function orchards(k) {
  const { all, anchor, oval, group, block, ring } = k;
  for (const tree of all(".ct-tree")) {
    const p = anchor(tree);
    block(p, wood, 0, 27, -10, 18, 40, 18);
    for (const s of pair)
      block(p, wood, 11 * s, 20, -8, 7, 32, 8).rotation.z = -s * 0.7;
    oval(p, 0x387f56, 0, -8, 0, 86, 76, 41);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      oval(
        p,
        i % 2 ? green : 0x70ae56,
        Math.sin(a) * 29,
        -10 + Math.cos(a) * 25,
        5,
        36,
        30,
        28,
      );
    }
    const num = tree.querySelector(":scope > text");
    if (num) {
      k.number(p, num.textContent, 0, -10, 35, 44);
      continue;
    }
    for (const item of tree.querySelectorAll(":scope > g[transform]")) {
      const { e, f } = item.transform.baseVal.getItem(0).matrix;
      const a = group(p, (e - 144) / 2.88, (f - 145) / 2.88, 34);
      if (!item.querySelector("g")) {
        ring(a, cream, 0, 0, 1, 14, 14, 6);
        continue;
      }
      if (item.querySelector("circle[stroke]"))
        ring(a, 0xffdd50, 0, 0, 0, 19, 19, 12);
      block(a, wood, 0, -6, 0, 1.6, 6, 2);
      oval(a, 0xbfe45b, -3, -7, 2, 7, 3, 4).rotation.z = -0.5;
      for (const s of pair) oval(a, 0xdf3931, 2.2 * s, 0, 1, 10, 13, 12);
      oval(a, 0xffb89b, -3, -3, 6, 2.5);
      const label = item.querySelector("text");
      if (label) k.number(a, label.textContent, 0, 0, 9, 12);
    }
  }
}
