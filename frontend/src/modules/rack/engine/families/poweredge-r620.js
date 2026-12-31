// Parts that only the PowerEdge R620 and R630 have. Same rules as in ../builders.js.
// The parts that belong to the case are drawn with the measures of the whole server: see whole().
import { BUILD } from "../builders.js";
import { rect, rrect, circle, grid, rng } from "../kit.js";
import { PI, arc, screw, usbA, dsub, rear, dShape, cap, chipQ, plug, tiled, rib } from "../pieces.js";
import { board, labels, markOf } from "./poweredge-r620-art.js";

// lower face of the lid, top of the system board
const LID = 41.9,
  TOP = 6;
// corners of the drives: the two under the optical drive, the six on the right
const LOW = [3, 86.2].map((x) => [x, 2.6]),
  HIGH = [182.2, 266.4, 351].flatMap((x) => [21.2, 2.6].map((y) => [x, y]));
// slots in the rear wall: number, x, width, side of the small holes
const SLOTS = [
  [1, 357, 63, 1],
  [2, 283.6, 61.4, -1],
  [3, 204, 66, 1],
];

// Moves the origin from the corner of the part to the corner of the server.
const whole = (k, p, draw) => {
  k.push({ at: p.pos.map((q) => -q) });
  draw();
  k.pop();
};
// Black wall around the drives, so that no light comes through from behind.
const dim = (k, x, w, h, bays) =>
  k.sheet("dark", "xy", rect(x, 1.2, w, h), bays.map(([a, b]) => rect(a + 0.8, b + 0.8, 75.8, 14.4)), 11, 0.4, { solid: false });
// Draws a common part with other materials, by name.
const repaint = (k, other, draw) => {
  const own = k.buf;
  k.buf = (mat) => own.call(k, other[mat] ?? mat);
  draw();
  delete k.buf;
};

const PARTS = {
  // ---------------------------------------------------------------- sheet metal
  slimcase(k, p, uv) {
    const [W, , D] = p.size;
    k.sheet("steel", "xz", rect(0, 0, W, D), [], 0, 1.2);
    k.box("steelLight", 0, 0, 0, W, 2, 6, 0.4);
    for (const s of [0, 1]) {
      const out = s ? W : 0,
        dir = s ? 1 : -1,
        edge = [[0, 0], [D, 0], [D, 41.2]];
      // steps where the lid hooks in
      for (const z of [612, 470, 330, 190])
        edge.push([z + 14, 41.2], [z + 14, 37], [z + 3, 37], [z + 3, 33], [z - 6, 33], [z - 6, 41.2]);
      edge.push([0, 41.2]);
      const holes = [];
      for (let z = 122; z < 660; z += 45) holes.push(circle(z, 7, 1.6, 10));
      for (const z of [150, 252, 366, 430, 570]) holes.push(rrect(z, 23, 8, 3, 1.4, 3));
      k.sheet("steel", "zy", edge, holes, s ? W - 1.2 : 0, 1.2);
      for (const z of [64, 236, 420, 598]) {
        k.cyl("nickel", s ? out - 0.2 : out - 0.8, 21.4, z, 3, 1, "x", 14);
        k.cyl("nickel", s ? out + 0.8 : out - 2, 21.4, z, 4.6, 1.2, "x", 18);
      }
      for (const [z, y] of [
        [92, 29],
        [128, 9],
        [286, 29],
        [462, 9],
        [664, 29],
      ])
        screw(k, out, y, z, "x", dir, 2.2);
    }
    k.label("left", -0.08, 15, 330, 60, 24, uv.side2);
    k.label("left", -0.08, 15.4, 520, 54, 27, uv.side1);
    // walls: between the low drives and the drive cage, on both sides of the inner supply
    k.box("steel", 180.9, 1.2, 24, 1, 36, 102, 0.2, 0.9);
    k.box("steelLight", 184.8, 1.2, 470, 1, 37.6, 212, 0.2, 0.9);
    k.box("steelLight", 93.2, 1.2, 470, 0.8, 37, 212, 0.2, 0.9);
  },
  // black strip over the drives, with the posts between them
  slimtop(k, p, uv) {
    const o = p.opt,
      [x0, x1] = o.span;
    whole(k, p, () => {
      const vents = [
        [185, 72, 17],
        [269, 72, 17],
        [354, 72, 17],
      ];
      k.sheet(
        "blackSoft",
        "xz",
        rect(x0, -5, x1 - x0, 22),
        [...vents.flatMap(([x, w, n]) => grid(x, -1.8, w, 12.6, n, 3, 3.1, 3, 0.4)), ...o.screws.map((x) => circle(x, 12.8, 2.2, 14))],
        41.6,
        1,
      );
      for (const x of o.screws) screw(k, x, 41.2, 12.8, "y", 1, 1.9, "nickel");
      k.box("dark", x0 + 1, 39.4, -3, x1 - x0 - 2, 0.4, 19, 0, 0);
      k.sheet(
        "blackSoft",
        "xy",
        rect(x0, 37.8, x1 - x0, 3.8),
        vents.flatMap(([x, w]) => grid(x + 6, 38.3, w - 12, 2.4, 14, 1, 2.8, 1.7, 0.3)),
        -5,
        1.2,
        { occ: 0.8 },
      );
      for (const [a, b] of o.posts) k.box("blackSoft", a, 1.4, -3.6, b - a, 36.6, 14, 0.4);
      for (const [s, x, y] of o.marks) {
        const [name, h] = markOf(s);
        k.label("front", x, y, -3.64, 3.2, h, uv.own[name]);
      }
      k.box("black", x0, 19.1, -1, x1 - x0, 1, 12, 0.2, 0.5);
      dim(k, x0, x1 - x0, 38.6, HIGH);
    });
  },
  ear(k, p, uv) {
    // block in front of the rack flange with the release button, plate screwed to the side of the case
    const w = p.size[0],
      s = p.opt.side,
      X = (x, d = 0) => (s < 0 ? x : w - x - d),
      m = (q) => q.map(([x, z]) => [X(x), z]);
    k.prism(
      "ear",
      "xz",
      m([
        [0, 1.6],
        [1.6, 0],
        [18.6, 0],
        [20, 1.2],
        [20, 18],
        [0, 18],
      ]),
      0,
      42.6,
      0.7,
    );
    // button: a lower panel that stands out a little
    k.prism("ear", "xy", rrect(X(1.6, 16.6), 1.6, 16.6, 30.4, 1.4, 3), -1.2, 2, 0.6);
    k.box("blackMat", X(1.4, 17), 32.2, -0.1, 17, 0.8, 0.6, 0, 0);
    k.box("blackMat", X(19.8, 5.2), 0.8, 11.6, 5.2, 41, 8, 0.4);
    for (const y of [31, 7]) k.box("ear", X(19.8, 3.8), y, 7.4, 3.8, 6.6, 6, 1);
    k.sheet("ear", "zy", [[17, 1], [40, 1], [40, 30], [30, 41], [17, 41]], [], X(22.8, 1.4), 1.4);
    for (const y of [9, 32]) screw(k, X(22.8), y, 26, "x", s, 2.6);
    k.box("grey", X(6, 9), 9, 17.8, 9, 17, 0.8, 0.3, 0);
    // sticker of the processors: plain colours
    if (p.opt.sticker) {
      k.box("cableBlue", X(4.4, 11), 3.4, -1.32, 11, 13.6, 0.2, 0.1, 0);
      k.box("sticker", X(5.6, 8.6), 9.4, -1.38, 8.6, 1, 0.1, 0, 0);
      k.box("sticker", X(5.6, 6), 7.2, -1.38, 6, 0.8, 0.1, 0, 0);
    }
  },

  // ---------------------------------------------------------------- front
  slimpanel(k, p, uv) {
    const o = p.opt,
      own = uv.own;
    whole(k, p, () => {
      const f = -6.02;
      k.prism(
        "panel",
        "zy",
        [
          [-5.4, 30.2],
          [16.6, 30.2],
          [16.6, 42.6],
          [-3.8, 42.6],
          [-6, 40.2],
          [-6, 30.8],
        ],
        0.8,
        180,
        0.3,
      );
      // screen, with the name under it
      k.box("panel", 129.8, 20, -6, 51, 10.6, 16, 0.3);
      k.label("front", 154.6, 36, f, 34, 7.6, uv.lcd, 0, "lcd");
      k.sheet("blackMat", "xy", rrect(136.6, 31.4, 36, 9.2, 0.8), [rrect(137.8, 32.2, 33.6, 7.6, 0.5)], -6.3, 0.4, {
        solid: false,
      });
      k.label("front", 154.6, 26.2, f, 38, 4.75, own["name" + o.name]);
      k.prism("blackSoft", "xy", [[132, 18.4], [166, 18.4], [163, 22.4], [135, 22.4]], -8, 6, 0.4, 0);
      k.label("front", 149, 20.4, -8.04, 13, 3, uv.est);
      // power button, its light, diagnostics, identification
      k.cyl("blackMat", 22, 35.6, -6.6, 3.7, 1, "z", 28);
      k.cyl("panel", 22, 35.6, -7, 3, 0.6, "z", 28);
      k.label("front", 22, 35.6, -7.03, 3.3, 3.3, uv.pwr);
      k.sheet("ledGreen", "xy", circle(22, 35.6, 4.1, 28), [circle(22, 35.6, 3.75, 28)], -6.12, 0.2, { solid: false });
      k.cyl("dark", 29.4, 37.6, -6.1, 0.7, 0.2, "z", 12);
      k.cyl(o.lit ? "ledBlue" : "blackMat", 35.6, 34.8, -6.6, 1.8, 0.8, "z", 18);
      k.label("front", 35.6, 38.6, f, 2.6, 2.6, uv.idi);
      k.label("front", 120.8, 35.5, f, 16.6, 4.9, uv.btns);
      // black frame around the two low drives, video port standing on its side
      k.box("blackSoft", 0.8, 1.4, -3.6, 2, 18, 14, 0.4);
      k.box("blackSoft", 80.8, 1.4, -3.6, 5.2, 18, 14, 0.4);
      const [name, h] = markOf("0<>1");
      k.label("front", 83.4, 10.4, -3.64, 3.2, h, own[name]);
      k.box("black", 0.8, 19.1, -3.4, 129, 0.8, 14, 0.2, 0.5);
      dim(k, 0.8, 180, 18, LOW);
      k.sheet("panel", "xy", rect(163.8, 1.4, 17, 19), [rrect(168.6, 2.6, 10, 17.8, 1.6)], -5.6, 1.4);
      k.box("panel", 163.8, 1.4, -4.4, 4.6, 18.6, 14, 0.2);
      k.box("dark", 168.4, 1.6, 0, 12, 18.4, 1, 0, 0);
      k.label("front", 166.2, 11.4, -5.64, 4.6, 2.6, uv.moni, 1);
      k.push({ at: [173.6, 11.5, -0.4], rz: PI / 2 });
      k.sheet("nickel", "xy", dShape(17, 9, 1.3), [dShape(16.2, 8.2, 1.3)], -4.8, 5);
      k.sheet(o.video, "xy", dShape(16.3, 8.3, 1.3), [], -4, 1);
      [2.1, 0, -2.1].forEach((y, q) => {
        for (let i = 0; i < 5; i++) k.cyl("dark", (i - 2) * 2.3 + (q === 1 ? -0.6 : 0.5), y, -4.06, 0.5, 0.1, "z", 6);
      });
      k.pop();
    });
  },
  // two USB ports and the slot of the memory card, in the panel
  slimusb(k, p, uv) {
    const f = -6.02;
    whole(k, p, () => {
      for (const x of [48.6, 70.4]) {
        k.box("dark", x - 6.9, 32, -6.05, 13.8, 7, 0.1, 0, 0);
        k.push({ at: [x, 35.5, -6.3] });
        usbA(k);
        k.pop();
      }
      k.label("front", 59.6, 35.4, f, 6.2, 2.7, uv.usb);
      k.box("blackMat", 80.4, 33.8, -6.5, 24.4, 3.4, 1, 0.3, 0);
      k.box("dark", 81.4, 34.6, -6.56, 22.4, 1.6, 0.2, 0, 0);
      k.label("front", 108.6, 35.5, f, 3, 3.6, uv.vfl);
    });
  },
  slimdvd(k, p, uv) {
    whole(k, p, () => {
      k.box("blackMat", 1, 20, -3.6, 128.6, 9.9, 12, 0.3);
      k.box("black", 1.8, 20.6, -5.2, 127, 8.6, 6, 0.6);
      k.box("blackMat", 6, 21.4, -5.4, 119, 1, 0.4, 0.2, 0);
      k.label("front", 15, 25.4, -5.24, 12, 6, uv.dvd);
      k.box("blackSoft", 79, 23.6, -5.9, 11, 3.2, 1, 0.3, 0);
      k.cyl("ledGreen", 73, 25.2, -5.3, 0.6, 0.2, "z", 8);
      k.cyl("dark", 104, 25.2, -5.3, 0.6, 0.2, "z", 8);
      k.box("steelLight", 2.4, 20.2, 8.4, 128, 9.2, 118, 0.4);
      k.box("black", 20, 21, 126.4, 26, 7, 4, 0.4);
    });
  },
  // plate over the optical drive, with the board of the front panel
  slimtray(k, p, uv) {
    whole(k, p, () => {
      const y = 31;
      k.sheet(
        "steelLight",
        "xz",
        [
          [2, 17],
          [179.6, 17],
          [179.6, 126],
          [148, 126],
          [138, 118],
          [30, 118],
          [18, 106],
          [2, 106],
        ],
        [
          circle(66, 98, 3, 18),
          circle(126, 98, 3.4, 18),
          rrect(144, 92, 16, 14, 1.5, 3),
          rrect(166, 40, 6, 11, 2, 3),
          circle(171, 66, 2.6, 14),
          circle(171, 112, 2.2, 14),
        ],
        y,
        1,
      );
      rib(k, "steelLight", 34, y + 1, 88, 58, 2.4, 0.7);
      rib(k, "steelLight", 22, y + 1, 66, 2.4, 34, 0.7);
      rib(k, "steelLight", 134, y + 1, 58, 2.4, 52, 0.7);
      // pressed steps: the plate goes down on the right
      k.box("steel", 136.6, y + 0.9, 60, 0.6, 1.4, 56, 0.2, 0);
      for (let i = 0; i < 5; i++) k.box("dark", 142 + i * 4, y + 1.02, 44, 1.6, 0.06, 26, 0, 0);
      k.sheet("nickel", "xz", rrect(139, 40, 24, 36, 2), grid(141, 43, 20, 30, 5, 2, 1.7, 12, 0.5), y + 1.1, 0.7);
      for (const [x, z] of [
        [12, 30],
        [150, 27],
        [168, 90],
        [120, 112],
      ])
        screw(k, x, y + 1, z, "y", 1, 2.6);
      // board of the panel
      const b = y + 2.4;
      k.sheet("pcb", "xz", [[20, 18], [106, 18], [106, 40], [100, 46], [20, 46]], [], b, 1.6);
      k.box("black", 9, y + 1, 18, 10, 2.6, 30, 0.4);
      const t = b + 1.6,
        r = rng(12);
      screw(k, 26, t, 41, "y", 1, 2.8);
      screw(k, 97, t, 40, "y", 1, 2.8);
      k.box("ivory", 36, t, 41, 34, 2.6, 5, 0.3);
      k.box("grey", 38, t, 45, 30, 4, 7, 0.5);
      for (let i = 0; i < 12; i++) k.chip("dark", 39.6 + i * 2.3, t + 4.02, 46, 1.2, 0.05, 4);
      k.label("top", 34, t + 0.06, 26, 20, 11, uv.own.slip);
      k.box("copper", 74, t, 22, 17, 0.3, 11, 0, 0);
      k.box("ivory", 60, t, 30, 6, 1.6, 6, 0.3);
      chipQ(k, 58, t, 21, 6, 6, 1);
      chipQ(k, 82, t, 36, 5, 5, 1);
      for (let i = 0; i < 70; i++) {
        const c = r();
        k.chip(c < 0.5 ? "chip" : c < 0.75 ? "grey" : "gold", 46 + r() * 50, t, 19 + r() * 20, 0.7 + r() * 1.8, 0.6, 0.7 + r() * 1.8);
      }
      // flat white cable to the screen
      k.box("ivory", 106.4, t - 1.4, 19, 5, 3.4, 25, 0.3);
      k.prism("sticker", "xz", [[111, 21], [128, 21], [146, 42], [146, 54], [138, 54], [122, 40], [111, 40]], t - 0.6, 0.5, 0.1, 0);
      k.box("black", 138, y + 1, 54, 8, 3.4, 6, 0.4);
      // clips of the cable
      for (const [x, z] of [
        [142, 84],
        [34, 76],
      ]) {
        k.box("nickel", x, y + 1, z, 9, 0.8, 9, 0.2, 0);
        k.box("nickel", x, y + 1, z, 0.8, 8, 9, 0.2, 0);
        k.box("nickel", x, y + 8.4, z, 9, 0.8, 9, 0.3, 0);
      }
    });
  },
  // a drive lying on its side: button on the left, label on the right
  sled(k, p, uv) {
    k.push({ at: [p.size[0], 0, 0], rz: PI / 2 });
    repaint(k, { carrier: p.opt.look }, () => BUILD.drive25(k, { ...p, size: [16, 77.4, p.size[2]], opt: {} }, uv));
    k.label("front", 7.1, 10.4, 0.24, 14.6, 7.4, uv.own[p.opt.label], 3);
    k.pop();
  },
  slimcage(k, p, uv) {
    whole(k, p, () => {
      const y = 38.4,
        win = [
          [198, 50],
          [281.6, 50],
          [365, 50],
        ],
        key = [...arc(349, 60, 4.6, -PI * 0.3, PI * 1.3, 14), ...arc(349, 48, 2.4, PI, PI * 2, 8)];
      k.sheet("steelLight", "xz", rect(183, 28, 249.6, 92), [key], y, 1);
      k.sheet("blackSoft", "xz", rect(183.8, 29, 248, 90.2), [key, ...win.map(([x, w]) => rrect(x, 40, w, 65, 3))], y + 1, 0.25, {
        solid: false,
      });
      for (const [x, w] of win) k.prism("steelLight", "xz", rrect(x + 0.8, 40.8, w - 1.6, 63.4, 2.4), y + 0.9, 1, 0.6, 0, 1);
      k.label("top", 279, y + 1.3, 112.6, 42, 3.65, uv.own.release);
      k.label("top", 204, y + 1.3, 112.6, 17, 5.4, uv.own.plugA);
      k.label("top", 380, y + 1.3, 112.6, 17, 5.4, uv.own.plugB);
      k.box("dark", 345, y - 6, 44, 9, 0.2, 22, 0, 0);
      // sides and partitions, shelf between the two rows
      for (const x of [183, 262.6, 347, 431.6]) k.box("steel", x, 1.2, 12, 1, 37.2, 108, 0.2, 0.9);
      k.box("steel", 184, 19.2, 14, 247, 0.8, 104, 0.1, 0.8);
      k.box("steelLight", 183, 33, 119.4, 249.6, 6, 1, 0.3);
      for (const x of [222, 306, 390]) k.box("steelLight", x, y + 0.9, 118, 9, 1, 3, 0.3, 0);
    });
  },
  slimplane(k, p, uv) {
    whole(k, p, () => {
      const z = 131,
        T = 2;
      k.sheet(
        "pcb",
        "xy",
        [
          [10, 2.4],
          [428, 2.4],
          [428, 38],
          [182, 38],
          [182, 36],
          [10, 36],
        ],
        [...p.opt.bays.flatMap(([x, y]) => grid(x + 1, y + 3, 15, 10, 2, 2, 5.4, 3.4, 0.8)), circle(174, 10, 2, 12)],
        z,
        T,
      );
      k.box("ivory", 182, 38, z + 0.3, 246, 0.2, 1.2, 0, 0);
      for (const [x, y] of p.opt.bays) k.box("black", x + 20, y + 4.2, z - 5, 42, 5.6, 5, 0.4);
      // cables of the drives
      for (const [x, n] of [
        [208, "sasA"],
        [382, "sasB"],
      ]) {
        k.box("nickel", x - 9, 27, z + T, 18, 9, 6, 0.4);
        k.box("black", x - 11, 29.4, z + T, 22, 9.6, 11, 0.6);
        k.label("top", x, 39.06, z + T + 5.6, 18, 4.35, uv[n]);
      }
      // power and signals, on the side of the panel
      k.box("black", 24, 24, z + T, 28, 9, 9, 0.5);
      k.box("ivory", 25.4, 33, z + T + 1, 25, 0.6, 5, 0.1, 0);
      k.box("black", 62, 26, z + T, 15, 13, 10, 0.6);
      k.prism("blue", "xz", rrect(66.6, z + T + 2, 6, 6, 2.6), 38.8, 0.6, 0.2, 0);
      k.box("ivory", 138, 22, z + T, 12, 12, 7, 0.4);
      k.cyl("teal", 118, 28, z + T, 4.4, 10, "z", 18, 4.4, 0.8);
      k.cyl("nickel", 118, 28, z + T + 10, 4.1, 0.4, "z", 18);
      const r = rng(21);
      for (let i = 0; i < 90; i++) {
        const x = 14 + r() * 408;
        k.chip(r() < 0.55 ? "chip" : r() < 0.5 ? "grey" : "gold", x, 24 + r() * 11, z + T, 0.8 + r() * 2, 0.7 + r() * 1.4, 0.8);
      }
      for (const x of [240, 262, 290, 330, 350]) k.box("chip", x, 27, z + T, 7, 7, 1.2, 0.2, 0);
      // blue tabs that free the backplane
      for (const x of [160, 296]) {
        k.box("blue", x - 7, 24, z + T, 14, 13.6, 4, 0.6);
        k.prism("blue", "xz", rrect(x - 8.6, z - 6, 17.2, 17, 2), 37.4, 4, 0.8);
        for (let i = 0; i < 3; i++) k.box("blue", x - 5, 41.2, z - 3 + i * 3, 10, 0.5, 1.2, 0.2, 0);
        k.box("steelLight", x - 11, 30, z - 6.4, 22, 7.2, 1, 0.3, 0);
      }
    });
  },

  // ---------------------------------------------------------------- ventilation
  // bar with the numbers, steel walls between the fans, two brackets that hold the bar
  slimrack(k, p, uv) {
    const { fans, brackets } = p.opt;
    whole(k, p, () => {
      k.box("steel", 22, 1.2, 150, 392, 1, 78, 0.2, 0);
      k.sheet(
        "steelLight",
        "xy",
        rect(18, 2, 398, 38),
        fans.map((x) => circle(x, 21, 18.8, 34)),
        151.6,
        1,
        { occ: 0.5 },
      );
      k.box("steelLight", 18, 39.6, 148.6, 398, 1, 4, 0.3);
      k.box("black", 20, 40.6, 149, 394, 0.4, 3.4, 0.1, 0);
      fans.forEach((x, i) => k.label("top", x - 23.4, 41.06, 150.7, 11, 2.93, uv.own["fan" + (i + 1)]));
      for (const x of fans)
        for (const s of [-1, 1])
          k.sheet(
            "steelLight",
            "zy",
            [
              [152, 2],
              [222, 2],
              [222, 24],
              [214, 33],
              [160, 38],
              [152, 39.6],
            ],
            [],
            x + s * 23.6 - 0.4,
            0.8,
          );
      for (const [x, cable] of brackets) {
        k.sheet("steelLight", "xz", rrect(x - 8.4, 152, 16.8, 19, 2), [[...arc(x, 160, 3.2, PI, PI * 2, 8), ...arc(x, 166, 3.2, 0, PI, 8)]], 37.6, 1);
        k.sheet("nickel", "xz", rrect(x - 5, 155, 10, 15, 4.8), [[...arc(x, 160, 3.4, PI, PI * 2, 8), ...arc(x, 166, 3.4, 0, PI, 8)]], 38.6, 0.5, {
          solid: false,
        });
        for (const s of [-1, 1])
          k.sheet("steelLight", "zy", [[152, 2], [214, 2], [214, 26], [206, 31], [171, 31], [171, 38], [152, 38]], [circle(190, 16, 2, 12)], x + s * 8 - 0.5, 1);
        if (!cable) continue;
        // black clip that holds the wires of the backplane
        k.box("black", x - 6.8, 4, 170, 13.6, 34, 38, 0.8);
        k.box("blackMat", x - 6, 38, 173, 12, 1, 28, 0.4, 0);
        k.box("black", x - 3.6, 38, 200, 7.2, 1.6, 7, 0.5, 0);
      }
      // ends of the bar: black clips for the cables along the walls
      for (const s of [0, 1]) {
        const x = s ? 414 : 4;
        k.box("black", x, 2, 150, 16, 37.6, 22, 1);
        k.box("blackMat", x + 2, 39.4, 153, 12, 0.8, 16, 0.3, 0);
        k.box("steelLight", s ? 405 : 24, 30, 154, 7, 6, 18, 0.4);
      }
    });
  },
  slimfan(k, p, uv) {
    const cx = 22,
      cy = 19.6,
      bore = (r) => circle(cx, cy, r, 34),
      block = (mat, r, q, z, d) =>
        k.sheet(mat, "xy", rrect(cx - q, cy - 19, q * 2, 38.2, r, 5), [bore(18.2)], z, d, { solid: false });
    // orange frame in front, handle over the bar
    k.sheet("orange", "xy", rrect(1, 0.6, 42, 38.4, 3), [bore(18.8)], 9.4, 2.4, { solid: false });
    k.prism(
      "orange",
      "xz",
      [[0.8, 9], [8.6, 9], [9.8, 5.4], [10.8, 0.8], [12, 0], [32, 0], [33.2, 0.8], [34.2, 5.4], [35.4, 9], [43.2, 9], [43.2, 14.6], [0.8, 14.6]],
      37,
      3.3,
      0.7,
    );
    for (const x of [3, 38]) k.box("orange", x, 37.4, 14, 3, 1.8, 6, 0.5, 0);
    // first rotor, seam where the two fans meet, second rotor
    block("black", 3, 20.4, 11.8, 5);
    block("blackSoft", 11, 19.6, 16.8, 23);
    block("black", 4, 20.6, 39.8, 3.6);
    block("black", 4, 20.6, 44, 3.4);
    for (const [x, w] of [
      [4, 8],
      [18, 9],
      [32, 7],
    ])
      k.box("black", x, 37.6, 38, w, 1.6, 11, 0.4, 0);
    block("blackSoft", 11, 19.6, 47.4, 16);
    // rear collar, wider, with a curved orange edge
    k.sheet("black", "xy", rrect(0.6, 0.6, 42.8, 39.4, 3), [bore(18.4)], 63.4, 9, { solid: false });
    const edge = (r) => arc(18, 95, r, PI * 1.24, PI * 1.76, 16);
    k.sheet("black", "xz", [[0.6, 69], [43.4, 69], [43.4, 84], ...edge(17).reverse(), [0.6, 84]], [], 37, 2.9, { solid: false });
    k.sheet("orange", "xz", [...edge(18.6), ...edge(17).reverse()], [], 39.9, 0.4, { solid: false });
    for (const x of [0.6, 41.8]) k.box("black", x, 0.6, 70, 1.6, 38, 13.6, 0.3, 0);
    k.solid(1, 1, 10, 42, 38, 62);
    // plug that goes down to the board
    k.box("black", 33.6, 1, 57, 11.6, 39, 25, 0.7);
    k.label("top", 39.4, 40.06, 64, 8, 8, uv.own.push);
    k.box("blackMat", 34.4, 39.4, 74, 10, 0.9, 7, 0.3, 0);
    // hubs and what holds them
    for (const [z, d] of [
      [14, 3],
      [40, 7],
      [66, 5],
    ]) {
      for (let i = 0; i < 7; i++) {
        k.push({ at: [cx, cy, z], rz: (i / 7) * PI * 2 + z });
        k.chip("black", 8, -0.5, 0, 10.4, 1, d);
        k.pop();
      }
      k.cyl("blackMat", cx, cy, z, 9, d, "z", 26, 9, 0.8);
    }
    for (let i = 0; i < 9; i++)
      k.cyl("dark", cx + Math.cos(i * 0.698) * 6, cy + Math.sin(i * 0.698) * 6, 13.94, 1, 0.1, "z", 8);
  },

  // ---------------------------------------------------------------- system board
  slimboard(k, p, uv) {
    const o = p.opt,
      t = TOP,
      xs = o.outline.map((q) => q[0]),
      zs = o.outline.map((q) => q[1]),
      x0 = Math.min(...xs),
      z0 = Math.min(...zs);
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0] });
    for (const [x, z] of [
      [90, 232],
      [228, 240],
      [356, 232],
      [98, 436],
      [306, 414],
      [420, 520],
      [420, 632],
      [310, 632],
    ])
      screw(k, x, t, z, "y", 1, 3);
    // blue handle to lift the board
    k.box("blue", 137, t, 242, 23, 5, 11, 1.6);
    k.cyl("blue", 148.5, t + 5, 247.4, 6, 14, "y", 22, 5, 0.8);
    k.cyl("nickel", 148.5, t + 19, 247.4, 2.6, 0.8, "y", 14);
    for (const x of o.cpu) {
      // socket, regulators and coils in front of the processor
      k.box("nickel", x - 28, t, 320, 56, 5, 76, 0.5, 0.8);
      for (let i = 0; i < 6; i++) {
        const q = x - 33 + i * 11;
        k.box("grey", q, t, 270, 9, 6.6, 9.4, 0.6);
        k.chip("nickel", q + 1.6, t + 6.62, 272, 5.8, 0.05, 5.6);
        k.box("chip", q + 1.4, t, 262, 6, 1.1, 5, 0.2, 0);
        k.chip("ivory", q + 0.6, t, 256, 2, 1, 1.4);
        k.chip("ivory", q + 4, t, 256, 2, 1, 1.4);
      }
    }
    // coils of the memory regulators
    for (const x of [38, 50, 62, 178, 190, 202, 236, 248, 260, 372, 384, 396]) {
      k.box("finDark", x - 5, t, 246, 10, 6.4, 10, 1.4);
      k.chip("chip", x - 3, t, 238, 6, 1, 5);
    }
    // capacitors with a white and blue top
    for (const [x, z] of [
      [27, 252],
      [78, 254],
      [100, 254],
      [112, 254],
      [166, 236],
      [166, 246],
      [167, 256],
      [218, 238],
      [274, 246],
      [292, 254],
      [340, 254],
      [354, 252],
      [408, 240],
      [60, 418],
      [320, 590],
      [306, 604],
    ]) {
      k.cyl("nickel", x, t, z, 3.6, 7, "y", 16, 3.6, 0.8);
      k.cyl("sticker", x, t + 7, z, 3.4, 0.3, "y", 16, 3.2);
      k.sheet("cableBlue", "xz", arc(x, z, 3.2, 0, PI, 10), [], t + 7.3, 0.05, { solid: false });
    }
    // black ones behind the first processor
    for (const x of [131.4, 140.8, 150.2, 159.6, 169]) {
      k.cyl("blackMat", x, t, 430, 4.3, 11, "y", 18, 4.3, 0.8);
      k.cyl("nickel", x, t + 11, 430, 4, 0.4, "y", 18);
    }
    // plugs along the edge next to the supplies
    plug(k, "black", 104, t, 424, 20, 9, 9, 4, 2);
    plug(k, "black", 40, t, 421, 13, 8, 7, 5, 2);
    plug(k, "ivory", 20, t, 421, 14, 7, 7, 5, 2);
    k.box("cableBlue", 72, t, 419, 5, 8, 11, 0.4);
    k.box("cableBlue", 84, t, 419, 5, 8, 11, 0.4);
    k.box("ivory", 372, t, 414, 15, 10, 9, 0.5);
    k.box("nickel", 374, t + 10, 416, 11, 0.6, 5, 0.1, 0);
    // management controller with its bare die, flash card socket, small chips
    const [bx, bz] = o.bmc;
    k.box("pcbDimm", bx - 13, t, bz - 13, 26, 1.4, 26, 0.2);
    k.box("grey", bx - 4, t + 1.4, bz - 4.4, 8, 0.8, 8.8, 0.2, 0);
    for (const [x, z, w, d] of [
      [406, 540, 12, 12],
      [372, 552, 9, 9],
      [410, 600, 8, 12],
      [396, 610, 9, 9],
      [372, 590, 8, 8],
      [408, 500, 10, 8],
      [382, 500, 14, 14],
      [306, 566, 8, 8],
      [304, 520, 7, 7],
      [90, 240, 7, 7],
      [122, 236, 6, 6],
      [286, 236, 6, 6],
      [320, 238, 7, 7],
      [56, 430, 9, 9],
      [208, 446, 7, 7],
    ])
      chipQ(k, x, t, z, w, d);
    k.box("black", 386, t, 494, 26, 5, 20, 0.4);
    k.box("nickel", 388, t + 5, 497, 22, 0.6, 15, 0.2, 0);
    // sockets of the cards that stand up
    for (const [x, z, l] of o.sockets) {
      k.box("black", x - 3.7, t, z, 7.4, 8, l, 0.5);
      k.chip("dark", x - 1.1, t + 8, z + 2, 2.2, 0.06, l - 4);
    }
    // round blue knob, coil and capacitors beside the network card
    k.cyl("nickel", 316, t, 566, 5, 3, "y", 24);
    k.cyl("blue", 316, t + 3, 566, 6.4, 7, "y", 26, 6, 1);
    k.cyl("cableBlue", 316, t + 10, 566, 4.4, 0.4, "y", 22, 4);
    k.box("grey", 304, t, 576, 11, 7, 11, 0.7);
    k.box("grey", 306, t, 622, 10, 7, 10, 0.7);
    for (const [x, z] of [
      [304, 614],
      [312, 612],
    ])
      cap(k, x, t, z, 3.2, 7.6);
    k.label("top", 262, t + 0.06, 418, 20, 11, uv.own.slip);
    k.label("top", 34, t + 0.06, 437, 24, 6, uv.own.code);
    // small parts, scattered; kept away from what stands on the board
    const r = rng(6),
      bad = [
        [24, 264, 64, 150],
        [88, 268, 80, 144],
        [166, 264, 118, 150],
        [284, 268, 80, 144],
        [360, 264, 60, 150],
        [286, 414, 100, 82],
        [196, 420, 96, 262],
      ];
    for (let i = 0; i < 1000; i++) {
      const x = 17 + r() * 410,
        z = 228 + r() * 450;
      if ((z > 436 && x < 196) || (x < 298 && z > 640) || bad.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3])) continue;
      const c = r(),
        w = 0.7 + r() * 1.4;
      k.chip(
        c < 0.45 ? "chip" : c < 0.62 ? "ivory" : c < 0.9 ? "grey" : "gold",
        x,
        t,
        z,
        r() < 0.5 ? w * 1.8 : w,
        0.5 + r() * 0.7,
        r() < 0.5 ? w * 1.8 : w,
      );
    }
  },
  // R620: fins along the air, on a metal plate that comes out in front and behind with one screw each
  slimsink(k, p) {
    const [W, H, D] = p.size,
      c = W / 2;
    k.prism("steelLight", "xz", [[3, 0], [W - 9, 0], [W - 3, 6], [W - 3, D], [3, D]], 0, 3.4, 0.6);
    k.box("alu", 1, 3.4, 18, W - 2, 1.4, D - 36, 0.3);
    const z0 = 19,
      z1 = D - 19,
      n = 40,
      a = W / n;
    for (let i = 0; i < n; i++) {
      k.chip("alu", i * a + 0.4, 4.6, z0, 0.5, H - 4.6, z1 - z0);
      k.chip("alu", i * a + 0.4, H - 0.4, z0, a * 0.84, 0.4, z1 - z0);
    }
    k.solid(0, 4, z0, W, H - 4, z1 - z0, 0.96);
    for (const z of [z0 + 10, z1 - 14]) {
      k.box("nickel", 0.4, H - 0.2, z, W - 0.8, 0.5, 4, 0.1, 0);
      for (let i = 0; i < 3; i++) k.chip("fin", 0.6, H + 0.3, z + 0.7 + i * 1.1, W - 1.2, 0.1, 0.4);
    }
    for (const z of [9.4, D - 9.4]) {
      k.cyl("nickel", c, 3, z, 3, 9, "y", 14);
      for (let i = 0; i < 4; i++) k.cyl("nickel", c, 4.4 + i * 1.8, z, 4.8, 0.8, "y", 18);
      k.cyl("nickel", c, 12, z, 7, 3.6, "y", 28, 6.6, 0.8);
      k.cyl("dark", c, 15.62, z, 3.4, 0.06, "y", 6);
      for (const x of [16, W - 16]) k.cyl("nickel", x, 3.4, z, 3, 0.4, "y", 14);
    }
  },
  // R630: fins over the whole plate, with a pocket for a spring screw at each corner
  finnedsink(k, p) {
    const [W, H, D] = p.size,
      n = 42,
      a = W / n,
      deep = 21;
    k.box("blackSoft", 1, 0, 0, W - 2, 2.4, D, 0.6);
    k.box("fin", 1, 2.4, 1, W - 2, 3, D - 2, 0.4);
    for (let i = 0; i < n; i++) {
      const x = i * a + 0.4,
        t = Math.min(x, W - x - a),
        z = t > 6 && t < 21 ? deep : 0;
      k.chip("fin", x, 5.4, z, 0.5, H - 5.4, D - z * 2);
      k.chip("fin", x, H - 0.4, z, a * 0.86, 0.4, D - z * 2);
    }
    k.solid(0, 5, deep, W, H - 5, D - deep * 2, 0.96);
    k.solid(22, 5, 0, W - 44, H - 5, D, 0.96);
    for (const z of [deep + 3, D - deep - 4]) k.box("nickel", 0.4, H - 0.1, z, W - 0.8, 0.2, 1, 0, 0);
    for (const x of [14, W - 14])
      for (const z of [10.6, D - 10.6]) {
        k.cyl("nickel", x, 5, z, 2.6, 12, "y", 14);
        for (let i = 0; i < 5; i++) k.cyl("nickel", x, 7 + i * 1.9, z, 4, 0.8, "y", 16);
        k.cyl("nickel", x, 17, z, 5, 3.4, "y", 24, 4.7, 0.8);
        k.cyl("dark", x, 20.42, z, 2.6, 0.06, "y", 6);
      }
  },
  // black plate in a slot without memory, so that the air does not take the short way
  slimblank(k, p) {
    const [W, , D] = p.size,
      c = W / 2;
    k.box("socket", 0.3, 0, 3, W - 0.6, 7.4, D - 6, 0.4);
    for (const s of [0, 1]) {
      const z = s ? D - 3.4 : 3.4;
      k.box("socket", 0.5, 0, s ? D - 9 : 1, W - 1, 13, 8, 0.6);
      k.box(p.opt.lever, c - 2, 6, z - 2.6, 4, 14.4, 5.2, 0.7, 0.7);
      k.box(p.opt.lever, c - 2.6, 19, s ? z - 1.8 : z - 4, 5.2, 4.2, 5.8, 0.8, 0.7);
    }
    k.box("blackSoft", c - 1.6, 7.6, 14, 3.2, 25, D - 28, 0.5);
    for (const z of [18, D / 2 + 6]) k.box("blackMat", c - 2.4, 12, z, 4.8, 20.8, D / 2 - 24, 0.6, 0);
  },
  slimdimm(k, p, uv) {
    BUILD.dimm(k, p, { ...uv, dimm: uv.own.ddr4 });
  },
  // R630: black fins over the whole card, battery on top of them, name on a clip at the side
  slimperc(k, p, uv) {
    const [W, H, D] = p.size,
      y = 11.6;
    k.box("pcb", 2, y, 3, W - 4, 1.6, D - 6, 0.2);
    for (const z of [16, 44]) k.box("black", 14, 0, z, 60, y, 8, 0.4);
    k.box("blackSoft", 5, y + 1.6, 5, 78, 4, D - 10, 0.5);
    for (let i = 0; i < 9; i++) k.box("blackSoft", 45 + i * 4.4, y + 5, 6, 1.2, H - y - 5, D - 12, 0.3, 0.7);
    k.solid(45, y + 5, 6, 38, H - y - 6, D - 12, 0.8);
    for (let i = 0; i < 9; i++) k.box("blackSoft", 5.4 + i * 4.4, y + 5, 52, 1.2, H - y - 5, 10, 0.3, 0.7);
    for (const [x, z] of [[49, 56], [80, 14]]) {
      k.cyl("blackSoft", x, y + 5, z, 5, H - y - 6, "y", 18);
      k.cyl("gold", x, H - 1, z, 3.2, 1.2, "y", 16);
      k.cyl("dark", x, H + 0.22, z, 1.4, 0.05, "y", 10);
    }
    k.box("black", 4, y + 5, 6, 37, 13, 45, 1);
    k.box("blackMat", 6, y + 17.9, 8, 33, 0.4, 41, 0.2, 0);
    k.label("top", 22.5, y + 18.36, 30, 26, 26, uv.own.cell);
    k.tube("wire", [[6, y + 12, 7], [2, y + 14, 1], [6, y + 6, -4], [12, 6, -5]], 1.5, { occ: 0 });
    // clip along the edge
    k.box("black", 84, y + 1.6, 4, 11, 9, D - 8, 0.6);
    k.prism("nickel", "xz", rrect(85.4, 12, 8.4, 45, 2), y + 10.6, 1, 0.3);
    k.label("top", 89.6, y + 11.66, 34.5, 29, 9.2, uv.own.perc, 1);
    for (const z of [16, 53]) screw(k, 89.6, y + 11.6, z, "y", 1, 2.6);
  },
  slimndc(k, p, uv) {
    BUILD.ndc(k, { ...p, pos: [208, 18, 560] }, uv);
  },
  // black plastic plate over the chipset, leads the air to the network card
  slimduct(k, p) {
    whole(k, p, () => {
      const y = 21;
      k.prism(
        "black",
        "xz",
        [
          [197, 436],
          [206, 436],
          [206, 441],
          [246, 441],
          [254, 446],
          [272, 446],
          [277, 440],
          [277, 420],
          [286, 420],
          [286, 540],
          [297, 548],
          [297, 558],
          [197, 558],
        ],
        y,
        2,
        0.5,
      );
      for (const [x, z, w, d] of [
        [197, 436, 1.6, 122],
        [284.4, 420, 1.6, 122],
        [197, 556, 100, 1.6],
      ])
        k.box("black", x, TOP + 1, z, w, y - TOP - 1, d, 0.3, 0.8);
      k.box("blackMat", 206, y + 2, 508, 78, 1.4, 3, 0.4, 0);
      k.box("blackMat", 277.6, y + 2, 424, 5, 0.1, 10, 0, 0);
      k.box("dark", 278.6, y + 2.02, 426, 3, 0.1, 6, 0, 0);
      rib(k, "black", 214, y + 2, 528, 62, 2, 0.8);
      for (const [x, z] of [
        [232, 478],
        [238, 534],
      ])
        screw(k, x, y + 2, z, "y", 1, 3);
      if (p.opt?.wall) {
        const q = (d) => arc(172, 540, 105 + d, -PI * 0.42, -PI * 0.06, 16);
        k.prism("black", "xz", [...q(2.4), ...q(0).reverse()], y + 1.8, 9, 0.4);
        k.box("black", 264, y + 2, 445, 11, 4, 15, 0.8);
        for (const z of [448, 453]) k.box("dark", 266, y + 6, z, 7, 0.1, 3, 0, 0);
      }
    });
  },
  // power bar in front of the supplies
  slimpower(k, p) {
    whole(k, p, () => {
      k.box("black", 6, TOP, 442, 178, 13, 24, 0.6);
      k.box("blackMat", 6, TOP + 13, 444, 178, 1, 9, 0.3, 0);
      for (const x of [14, 105]) {
        k.box("black", x, TOP - 2, 455, 70, 19, 11.6, 0.6);
        for (let i = 0; i < 16; i++) k.chip("dark", x + 3 + i * 4.1, TOP + 17.02, 457, 2.2, 0.06, 8);
      }
      screw(k, 95, TOP + 13, 460, "y", 1, 3.2);
      k.box("steelLight", 89, TOP + 12.4, 454, 12, 0.8, 12, 0.3, 0);
    });
  },

  // ---------------------------------------------------------------- cards that stand up
  // card of slot 3, along the inner supply
  slimriser(k, p, uv) {
    whole(k, p, () => {
      const x = 193;
      k.sheet(
        "pcb",
        "zy",
        [
          [434, 12],
          [520, 12],
          [520, TOP + 1.6],
          [612, TOP + 1.6],
          [612, 12],
          [672, 12],
          [672, 38],
          [434, 38],
        ],
        [],
        x,
        1.6,
      );
      k.box("sticker", x + 0.2, 38, 450, 1.2, 0.2, 190, 0, 0);
      k.box("black", x + 1.6, 26, 530, 10.4, 7.6, 89, 0.5);
      k.chip("dark", x + 11.95, 28.8, 532, 0.1, 2, 85);
      k.box("black", x + 9.4, 27, 526, 4, 6, 4, 0.4, 0);
      const r = rng(17);
      for (let i = 0; i < 70; i++)
        k.chip(r() < 0.5 ? "chip" : "grey", x + 1.6, 14 + r() * 22, 438 + r() * 80, 0.8, 0.8 + r() * 1.6, 0.8 + r() * 2.4);
      for (let i = 0; i < 50; i++)
        k.chip(r() < 0.5 ? "chip" : "grey", x - 0.8, 14 + r() * 22, 438 + r() * 230, 0.8, 0.8 + r() * 1.6, 0.8 + r() * 2.4);
      // black grips with a blue edge
      for (const [z, d] of [
        [428, 27],
        [640, 27],
      ]) {
        const side = (s) => arc(x + 1 + s * 13.6, z + d / 2, 8, s > 0 ? PI * 0.72 : -PI * 0.28, s > 0 ? PI * 1.28 : PI * 0.28, 10);
        k.box("black", x - 1.4, 26, z + 2, 5.4, 12.4, d - 4, 0.4);
        k.prism(
          "black",
          "xz",
          [[x - 9.6, z], [x + 11.6, z], ...side(1).reverse(), [x + 11.6, z + d], [x - 9.6, z + d], ...side(-1).reverse()],
          38.2,
          2.4,
          0.5,
        );
        for (const s of [-1, 1])
          k.sheet(
            "blue",
            "xz",
            [...side(s), ...arc(x + 1 + s * 13.6, z + d / 2, 9.2, s > 0 ? PI * 1.28 : PI * 0.28, s > 0 ? PI * 0.72 : -PI * 0.28, 10)],
            [],
            40.6,
            0.1,
            { solid: false },
          );
      }
      // steel arm that holds the end of a long card
      k.sheet("steelLight", "xz", [[196, 474], [268, 474], [272, 478], [272, 488], [262, 488], [256, 494], [206, 494], [196, 490]], [circle(204, 481, 2, 12)], 37.4, 1);
      k.box("steelLight", 266, 24, 474, 1, 13.6, 14, 0.2, 0);
      screw(k, 204, 38.4, 481, "y", 1, 2.6);
    });
  },
  // steel cage with the card of slots 1 and 2
  slimcards(k, p, uv) {
    const clamp = p.opt.clamp;
    whole(k, p, () => {
      const y = clamp ? 38.4 : 39.8,
        x = 351,
        eyes = [clamp ? 526 : 508, 655],
        // a hole for the fingers: round corners outside, a bulge towards the middle
        eye = (s, z) =>
          [...arc(23.2, 0, 18.4, PI - 0.73, PI + 0.73, 12), ...arc(17.7, -6.3, 6, -PI / 2, 0, 6), ...arc(17.7, 6.3, 6, 0, PI / 2, 6)].map(
            ([a, b]) => [x + s * a, z + b],
          );
      k.sheet(
        "steelLight",
        "xz",
        clamp
          ? [[284, 504], [378, 504], [378, 546], [430, 546], [430, 682], [284, 682], [284, 669], [336, 624], [336, 555], [331, 550], [316, 545], [290, 540], [284, 534]]
          : [
              [284, 490],
              [430, 490],
              [430, 521],
              [427, 524],
              [412, 526],
              [392, 531],
              [376, 539],
              [369, 546],
              [369, 612],
              [373, 619],
              [428, 667],
              [430, 671],
              [430, 682],
              [284, 682],
              [284, 671],
              [286, 667],
              [331, 619],
              [335, 612],
              [335, 546],
              [330, 539],
              [318, 532],
              [300, 527],
              [287, 524],
              [284, 521],
            ],
        eyes.flatMap((z) => [eye(1, z), eye(-1, z)]),
        y,
        1.2,
      );
      const t = y + 1.2;
      for (const z of eyes) {
        k.sheet("blue", "xz", [...arc(x + 23.2, z, 19.4, PI - 0.66, PI + 0.66, 10), ...arc(x - 23.2, z, 19.4, -0.66, 0.66, 10)], [], t, 0.1, { solid: false });
        k.label("top", x, t + 0.14, z, 15, 3.5, uv.own.riser1, 1);
      }
      // edge of the card, seen through its slot
      k.box("dark", x - 1.8, t, eyes[0] + 20, 3.6, 0.05, 618 - eyes[0], 0, 0);
      k.box("ivory", x - 0.4, t + 0.05, eyes[0] + 20, 0.8, 0.05, 618 - eyes[0], 0, 0);
      for (const z of [552, 576, 604]) k.box("steelLight", x + 9, t - 0.2, z, 1.4, 0.8, 9, 0.3, 0);
      if (clamp) k.box("steelLight", 284, y - 6, 504, 94, 6, 1, 0.3, 0);
      else k.box("steelLight", 284, y - 6, 490, 146, 6, 1, 0.3, 0);
      k.box("steelLight", 429, y - 10, clamp ? 548 : 494, 1, 10, 24, 0.2, 0);
      if (clamp) {
        // clamp over the end of a card, with its blue pull
        k.prism("steelLight", "xz", rrect(375, 559, 54, 44, 3), t - 0.1, 1, 0.5, 0, 1);
        k.sheet("nickel", "xz", rrect(380, 566, 48, 30, 2), [rrect(388, 573, 22, 16, 1.4)], t + 0.9, 0.4, { solid: false });
        for (const [a, c] of [[381, 568], [393, 568], [405, 568], [381, 594], [393, 594], [405, 594]]) k.cyl("steel", a, t + 1.3, c, 1.2, 0.2, "y", 10);
        k.sheet("blue", "xz", [[389, 574], [410, 574], [410, 577], [393, 577], [393, 585], [410, 585], [410, 588], [389, 588]], [], t + 0.92, 0.5, { solid: false });
        k.box("blue", 428, y - 4, 566, 4, 4.6, 21, 0.5, 0);
      }
      // the card itself: a socket on each side
      k.sheet(
        "pcb",
        "zy",
        [
          [494, 13],
          [500, 13],
          [500, TOP + 1.6],
          [620, TOP + 1.6],
          [620, 13],
          [648, 13],
          [648, y - 0.8],
          [494, y - 0.8],
        ],
        [],
        x - 0.8,
        1.6,
      );
      for (const s of [-1, 1]) {
        k.box("black", s > 0 ? x + 0.8 : x - 11.2, 26, 528, 10.4, 7.6, 89, 0.5);
        k.chip("dark", s > 0 ? x + 11.15 : x - 11.25, 28.8, 530, 0.1, 2, 85);
        k.box("black", s > 0 ? x + 8.6 : x - 12.6, 27, 524, 4, 6, 4, 0.4, 0);
      }
      const r = rng(19);
      for (let i = 0; i < 90; i++) {
        const s = r() < 0.5;
        k.chip(r() < 0.5 ? "chip" : "grey", s ? x + 0.8 : x - 1.6, 14 + r() * 10, 498 + r() * 144, 0.8, 0.8 + r() * 1.6, 0.8 + r() * 2.4);
      }
    });
  },

  // ---------------------------------------------------------------- power
  slimpsu(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt;
    BUILD.psu(k, p, o.watt ? { ...uv, watt: uv.own[o.watt] } : uv);
    // the fan shows through the top as well
    k.sheet("steelLight", "xz", rect(5, D - 38, 37, 34), [rrect(6.6, D - 36, 33.8, 30.4, 1)], H - 0.1, 0.5, { solid: false, soft: 1 });
    k.box("dark", 6.6, H + 0.02, D - 36, 33.8, 0.05, 30.4, 0, 0);
    k.box("black", 6.6, H + 0.06, D - 36, 33.8, 0.2, 7, 0.1, 0);
    for (const x of [6.6, 35.4]) k.box("black", x, H + 0.06, D - 30, 5, 0.2, 24, 0.1, 0);
    k.sheet("black", "xz", arc(23.4, D + 2, 20, PI * 1.12, PI * 1.88, 14).concat([[40, D - 6], [7, D - 6]]), [], H + 0.1, 0.2, { solid: false });
    // grid towards the air
    k.box("dark", 1.6, 2, -0.1, W - 3.2, H - 4, 0.1, 0, 0);
    k.sheet("steelLight", "xy", rect(0.4, 0.4, W - 0.8, H - 0.8), grid(4, 4, W - 8, H - 8, 7, 3, 10, 9.4, 0.6), -0.9, 0.8, { solid: false });
    // smooth sheet over the case, with the slit of the guide
    k.sheet("steelLight", "xz", rect(0.4, 5, W - 0.8, D - 44), [rect(W - 7, 14, 2.6, 58), rect(W - 26, 14, 8, 4)], H, 0.3, { solid: false });
    k.box("steelLight", W - 26, H, 17, 8, 1, 1, 0.3, 0);
    if (o.labels) {
      k.label("top", W / 2 + 3, H + 0.34, D - 69, 68, 32, uv.own.supplyA);
      k.label("top", W / 2 + 3, H + 0.34, D - 103, 68, 32, uv.own.supplyB);
    }
  },
  // serial and video: coloured strip only under the connector
  slimport(k, p, uv) {
    const [W, H] = p.size,
      z = 4.7;
    k.box(p.material, 0, -0.6, z - 0.4, W, 4.6, 0.8, 0.1);
    rear(k, W / 2, H / 2 + 1.8, z + 0.4, () => dsub(k, p.opt.pins, p.material));
    k.label("back", W / 2, 1.4, z + 0.46, p.opt.pins === 9 ? 15 : 10, 2.8, uv[p.opt.label]);
  },

  // ---------------------------------------------------------------- lid and rear
  slimlid(k, p, uv) {
    const o = p.opt,
      y = LID,
      z0 = 18.6,
      z1 = 683.4,
      a = -0.9,
      b = 434.9,
      rowsF = [
        [8, 126, 29],
        [180, 248, 57],
      ].flatMap(([x, w, n]) => grid(x, 22, w, 15.6, n, 4, 3, 2.9, 0.3)),
      rowsB = [
        [201, 122, 28, 632, 32, 8],
        [323, 40, 9, 632, 8, 2],
        [363, 44, 10, 632, 32, 8],
      ].flatMap(([x, w, n, z, d, m]) => grid(x, z, w, d, n, m, 3.1, 3, 0.3)),
      latch = rrect(139.4, 27, 34, 44, 1.6, 3),
      window = rrect(14, 574, 72, 72, 1, 2),
      dots = [
        [250, 180],
        [330, 180],
        [60, 330],
        [300, 420],
        [220, 560],
      ].map(([x, z]) => circle(x, z, 1.6, 12));
    tiled(
      k,
      "coverSteel",
      "xz",
      [
        [a, z0, 72.3, 39.2],
        [72.3, z0, 137.6, 39.2],
        [137.6, z0, 176, 74],
        [176, z0, 240.5, 39.2],
        [240.5, z0, 301.4, 39.2],
        [301.4, z0, 362.2, 39.2],
        [362.2, z0, b, 39.2],
        [a, 39.2, 137.6, 74],
        [176, 39.2, b, 74],
        [a, 74, b, 560],
        [a, 560, 201, z1],
        [201, 560, b, 631],
        [201, 631, 262, 665],
        [262, 631, 323, 665],
        [323, 631, 363, 665],
        [363, 631, b, 665],
        [201, 665, b, z1],
      ],
      [...rowsF, ...rowsB, latch, ...dots, ...(o.window ? [window] : [])],
      y,
      0.9,
    );
    k.solid(a, y, z0, b - a, 0.9, z1 - z0);
    for (const x of [a, 434.05]) {
      k.box("coverSteel", x, 32.4, z0, 0.85, y - 31.9, z1 - z0, 0.2, 0.7);
      for (const z of [186, 326, 466, 608]) k.box("dark", x < 0 ? a - 0.02 : b - 0.02, 35, z, 0.05, 1.6, 9, 0, 0);
    }
    k.box("coverSteel", 0, y - 2, z0, 434, 2.2, 0.7, 0.2, 0);
    // raised frame with the notice, label with the layout
    k.sheet("coverSteel", "xz", rrect(44, 41, 90, 60, 2), [rrect(45.6, 42.6, 86.8, 56.8, 1.4)], y + 0.8, 0.5, { solid: false, soft: 1 });
    k.label("top", 89, y + 0.96, 58, 80, 20, uv.own.notice);
    k.label("top", 309, y + 0.96, 68.6, 226, 54, uv.own["lid" + o.name]);
    if (o.window) k.sheet("coverSteel", "xz", rrect(12.6, 572.6, 74.8, 74.8, 1.6), [rrect(14, 574, 72, 72, 1)], y + 0.85, 0.3, { solid: false, soft: 1 });
    else k.label("top", 50, y + 0.96, 610, 74, 34.8, uv.own.supplyA, 2);
    // latch: black tray with the lever, a coin lock and a finger hole
    k.box("blackMat", 138.6, y - 2.6, 26.2, 35.6, 2, 45.6, 0.3, 0);
    k.prism("black", "xz", rrect(140.2, 33.4, 32.4, 37, 1.6), y - 1, 1.8, 0.5, 0);
    k.box("black", 140.2, y - 0.9, 27.8, 32.4, 1.7, 1.4, 0.3, 0);
    k.box("dark", 146, y - 0.58, 29.6, 20.8, 0.1, 3.6, 0, 0);
    k.cyl("black", 156.4, y + 0.7, 45, 7, 0.5, "y", 30);
    k.cyl("blackMat", 156.4, y + 1.2, 45, 5.4, 0.3, "y", 26);
    k.box("dark", 152.8, y + 1.44, 44.4, 7.2, 0.1, 1.2, 0, 0);
    k.label("top", 146.6, y + 0.84, 54.4, 4, 4.6, uv.lockOn);
    k.label("top", 166.2, y + 0.84, 54.4, 4, 4.6, uv.lockOff);
    k.box("black", 144, y + 0.6, 63, 24.8, 0.6, 1, 0.2, 0);
  },
  slimrear(k, p, uv) {
    const T = p.size[2],
      own = uv.own,
      y = 21.6,
      h = 17.8;
    whole(k, p, () => {
      k.push({ at: [0, 0, p.pos[2]] });
      const holes = [
        rect(203.4, 3.4, 92, 15),
        rect(300.2, 2.4, 13.6, 17),
        rect(389.4, 3.6, 17.4, 15.4),
        ...SLOTS.map(([, x, w]) => rect(x, y, w, h)),
        ...grid(192.6, 3, 9.6, 34, 2, 6, 3, 3.4, 0.3),
        ...grid(204, 19.4, 60, 1.6, 15, 1, 2.4, 1.2, 0.2),
        ...grid(422, 20, 6, 20, 1, 4, 3, 3, 0.3),
        rect(428.4, 21, 3, 17),
        rect(272.4, 22, 3.4, 16.6),
        rect(277.6, 22, 3.4, 16.6),
        circle(188.4, 8, 1.4, 10),
      ];
      tiled(
        k,
        "steelLight",
        "xy",
        [
          [0, 0, 3.4, 42.6],
          [3.4, 0, 184.4, 1.2],
          [3.4, 41.4, 184.4, 42.6],
          [184.4, 0, 434, 42.6],
        ],
        holes,
        0,
        T,
      );
      for (const [a, b, c, d] of [
        [0, 0, 3.4, 42.6],
        [184.4, 0, 19, 42.6],
        [203.4, 0, 230, 3.4],
        [203.4, 18.4, 230, 3],
        [203.4, 39.4, 230, 3.2],
        [270, 19, 13.6, 22],
        [345, 19, 12, 22],
        [420, 0, 14, 42],
      ])
        k.solid(a, b, 0, c, d, T, 0.8);
      k.box("steelLight", 184.4, 41.4, -9, 249, 1.2, 9, 0.3, 0.6);
      k.box("steelLight", 0, 0, -10, 434, 1.4, 10, 0.3, 0);
      // slot covers: a pressed panel with a row of square holes, 2 x 2 holes at the end with the screw
      for (const [, x, w, s] of SLOTS) {
        const c = y + h / 2,
          e = s > 0 ? x + w - 9 : x + 2.4,
          a = s > 0 ? x + 3.4 : x + 11.6,
          v = w - 15;
        k.sheet(
          "steelLight",
          "xy",
          rect(x + 0.4, y + 0.4, w - 0.8, h - 0.8),
          [...grid(e, c - 5, 6.6, 10, 2, 2, 2.6, 3.4, 0.2), rrect(a, c - 5.2, v, 10.4, 3, 4)],
          -0.8,
          1,
          { occ: 0.9 },
        );
        k.sheet("steelLight", "xy", rrect(a - 0.4, c - 5.6, v + 0.8, 11.2, 3.2, 4), grid(a + 3, c - 2, v - 6, 4, 8, 1, 3.4, 3.6, 0.2), -0.2, 1.2, {
          solid: false,
          soft: 1,
        });
        k.box("dark", x + 1, y + 1, -4, w - 2, h - 2, 0.4, 0, 0);
      }
      k.label("back", 351, 33.4, T + 0.05, 5, 5.8, uv.n1);
      k.label("back", 351, 25.6, T + 0.05, 5, 5.8, uv.n2);
      k.label("back", 266.4, 20, T + 0.05, 2.6, 3, uv.n3);
      // blue pulls of the cages, behind their steel bars
      k.box("blue", 271.4, 21, -9, 11, 20, 8.4, 0.6);
      k.box("blue", 426.6, 20, -9, 5.8, 20.8, 8.4, 0.6);
      k.prism("blue", "zy", [[T, 24], [T + 3.4, 21], [T + 4.4, 23], [T + 2.6, 34], [T, 36]], 429, 2.6, 0.4, 0);
      k.box("nickel", 344.4, 38.6, T, 12, 1, 5, 0.3, 0);
      k.box("nickel", 346.6, 29.6, T, 8, 0.4, 1, 0.1, 0);
      // pull-out tag, names of the supplies
      k.prism("blackSoft", "xy", rrect(185, 0.8, 6.8, 18, 0.8), T, 3.4, 0.5, 0);
      k.label("back", 188.4, 9.8, T + 3.44, 6.4, 16.6, own.pull);
      k.label("back", 188.2, 28, T + 0.05, 6.8, 2.9, uv.psu1, 1);
      k.box("nickel", 186, 34, T, 4.4, 6, 0.8, 0.3, 0);
      [284.5, 260.5, 238.5, 214.5].forEach((x, i) => k.label("back", x, 1.8, T + 0.05, 8.4, 2.8, uv["g" + (i + 1)]));
      for (const [x, v] of [
        [317.8, 17],
        [385.6, 17],
      ])
        k.cyl("screw", x, v, T, 1.5, 0.6, "z", 12);
      k.pop();
    });
  },
};

// ---------------------------------------------------------------- moving part of the fans: origin on their axis
const SPIN = {
  slimfan: {
    center: [22, 19.6, 0],
    build(k) {
      const R0 = 8.8,
        R1 = 17.6,
        n = 4;
      for (const [z0, z1, N, way] of [
        [18, 37, 5, 1],
        [48, 64, 7, -1],
      ]) {
        const b = k.buf("blade"),
          P = (i, u, t) => {
            const a = (i / N) * PI * 2 + way * (t * 1.1 - u * 0.4),
              r = R0 + (R1 - R0) * u;
            return [Math.cos(a) * r, Math.sin(a) * r, z0 + t * (z1 - z0)];
          };
        for (let i = 0; i < N; i++) {
          const base = b.count;
          for (let u = 0; u <= n; u++)
            for (let v = 0; v <= n; v++) {
              const q = P(i, u / n, v / n),
                e = P(i, u / n + 0.02, v / n).map((c, j) => c - q[j]),
                f = P(i, u / n, v / n + 0.02).map((c, j) => c - q[j]),
                m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
                l = Math.hypot(...m);
              k.vert(b, ...q, ...m.map((c) => c / l), 0, 0);
            }
          for (let u = 0; u < n; u++)
            for (let v = 0; v < n; v++) {
              const q = base + u * (n + 1) + v,
                m = [b.n[3 * q], b.n[3 * q + 1], b.n[3 * q + 2]];
              k.face(b, q, q + 1, q + n + 2, m);
              k.face(b, q, q + n + 2, q + n + 1, m);
            }
        }
        k.cyl("black", 0, 0, z0 - 0.6, R0, z1 - z0 + 1, "z", 24, R0);
      }
    },
  },
};

export default {
  parts: PARTS,
  spin: SPIN,
  labels,
  board,
  materials({ make, textures }) {
    make("sled620", { color: "#7c7b78", metalness: 0.72, roughness: 0.38, bumpMap: textures.pl, bumpScale: 0.2 });
  },
};
