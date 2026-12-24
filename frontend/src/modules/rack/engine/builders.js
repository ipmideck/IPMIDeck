// One drawing function per part type, the vocabulary of the model files. Parts that only some servers have are in families/. Input: a Kit whose origin is the part's minimum corner,
// the part record of the model file and the atlas uv table. Nothing here knows where a part sits.
import { rect, rrect, circle, grid, rng, inset, hexes } from "./kit.js";
import { BOARD_SCREWS } from "./decals.js";
import { PI, arc, screw, rj45, dsub, usbA, rear, cap, chipQ, plug, tiled, rib } from "./pieces.js";

// part of a printed label: fractions of its width and height, from the top left corner
const piece = ([u0, v0, u1, v1], [x0, y0, x1, y1]) => [
  u0 + (u1 - u0) * x0,
  v1 - (v1 - v0) * y1,
  u0 + (u1 - u0) * x1,
  v1 - (v1 - v0) * y0,
];

export const BUILD = {
  // ---------------------------------------------------------------- sheet metal
  chassis(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt;
    k.sheet("steel", "xz", rect(0, 0, W, D), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 1.2 : 0,
        top = [];
      top.push([0, 0], [D, 0], [D, H]);
      for (const z of [...o.hooks].reverse())
        top.push([z + 16, H], [z + 16, H - 5], [z + 4, H - 5], [z + 4, H - 9], [z - 6, H - 9], [z - 6, H]);
      top.push([0, H]);
      const holes = [];
      for (let z = 122; z < 660; z += 45) holes.push(circle(z, 9, 1.6, 10));
      for (const z of [135, 180, 300, 455, 575, 655]) holes.push(rrect(z, 68, 9, 3.2, 1.6, 3));
      k.sheet("steel", "zy", top, holes, x, 1.2);
      // folded rim along the top, interrupted at the cover hooks
      const cuts = [o.rim ?? 112, ...o.hooks.flatMap((z) => [z - 6, z + 16]), D - 2];
      for (let i = 0; i < cuts.length; i += 2)
        k.box("steelLight", s ? W - 5.4 : 0, H - 1, cuts[i], 5.4, 1, cuts[i + 1] - cuts[i], 0.3, 0.6);
      k.box("steelLight", s ? W - 9 : 1.2, 1.2, 112, 7.8, 1, 560, 0.3, 0);
      const out = s ? W : 0,
        dir = s ? 1 : -1;
      for (const z of o.pins) {
        k.cyl("nickel", s ? out : out - 2.2, 43, z, 3.1, 2.2, "x", 14);
        k.cyl("nickel", s ? out + 2.2 : out - 3.4, 43, z, 5.2, 1.2, "x", 18);
      }
      for (const [z, y] of [
        [96, 76],
        [196, 20],
        [330, 70],
        [470, 18],
        [560, 70],
        [668, 72],
        [668, 14],
      ])
        screw(k, out, y, z, "x", dir, 2.5);
    }
    k.label("left", -0.08, 40, 322, 82, 34, uv.side2);
    k.label("left", -0.08, 40, 480, 80, 40, uv.side1);
    k.box("steelLight", 0, 0, 0, W, 2.2, 6, 0.4); // front sill
  },
  frontcover(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      z0 = o.front ?? 9,
      [vz, vd, rows] = o.rows || [17.6, 9.2, 2],
      h = [];
    for (const [x, w, n] of o.vents) h.push(...grid(x, vz, w, vd, n, rows, 3.5, 3.3, 0.5));
    for (const [x, z, r] of o.dots || [
      [173.6, 21.8, 2.6],
      [213, 19, 1.5],
      [248, 23, 2],
      [349.5, 22, 2],
      [391.5, 21.8, 2.6],
    ])
      h.push(circle(x, z, r, r > 2.5 ? 16 : 12));
    if (o.marks) h.push(...o.marks.map((m) => rect(...m)));
    else
      for (const x of [44, 132, 268, 402])
        h.push(rrect(x, 100.5, 3, 1.4, 0.7, 2), rrect(x + 4, 100.5, 3, 1.4, 0.7, 2));
    k.sheet("steelLight", "xz", rect(-0.7, z0, W + 1.4, D - z0), h, H - 1.2, 1.2);
    k.box("blackMat", 2, o.under ?? H - 14, z0 + 3, W - 4, 0.6, vd + 12.8, 0, 0);
    for (const x of [-0.7, W - 0.5]) k.box("steelLight", x, 58, z0, 1.2, H - 58.6, D - z0, 0.3, 0.6);
    // rear lip: short where the drives pass under it
    const lip = o.lip ?? 59;
    k.box("steelLight", 1, lip, D - 1.4, W - 2, H - 0.4 - lip, 1.2, 0.3);
    if (z0 > 0) k.box("ivory", 1.4, H - 4.4, D - 0.3, W - 2.8, 3.8, 0.8, 0.2, 0);
    for (const [x, z, w, d] of o.clips || [30, 62, 210, 380].map((x) => [x, 11.4, 9, 1]))
      k.box("steelLight", x, H - 0.1, z, w, 0.35, d, 0.1, 0);
    for (const [n, x, z, w, d, part] of o.labels)
      k.label("top", x, H + 0.05, z, w, d, part ? piece(uv[n], part) : uv[n]);
    for (const [x, z, w, d] of o.ribs || [])
      k.sheet(
        "steelLight",
        "xz",
        rrect(x, z, w, d, 2),
        [rrect(x + 1.2, z + 1.2, w - 2.4, d - 2.4, 1.4)],
        H - 0.1,
        0.45,
        { solid: false, soft: 1 },
      );
  },
  drivecage(k, p) {
    const [W, , D] = p.size,
      X = -p.pos[0],
      Z = -p.pos[2],
      y = 0,
      drop = p.opt?.drop ?? 55; // the walls between the drives
    const holes = [
      rrect(24 + X, 119 + Z, 27, 23, 4),
      rrect(20 + X, 158 + Z, 36, 13, 3),
      rrect(150 + X, 158 + Z, 22, 13, 3),
      rrect(236 + X, 135 + Z, 23, 32, 4),
      circle(71 + X, 127 + Z, 1.8, 12),
      circle(131 + X, 123 + Z, 1.8, 12),
      circle(276 + X, 123 + Z, 1.8, 12),
      circle(420 + X, 126 + Z, 1.8, 12),
      rrect(330 + X, 154 + Z, 9, 3, 1.4, 3),
      rrect(224 + X, 155 + Z, 8, 3, 1.4, 3),
      rrect(116 + X, 121 + Z, 6, 2.4, 1.2, 2),
      rrect(121 + X, 121 + Z, 6, 2.4, 1.2, 2),
      rrect(388 + X, 150 + Z, 24, 18, 3),
    ];
    k.sheet("steelLight", "xz", rect(0, 0, W, D), holes, y, 1.1);
    for (const [x, z, w, d] of [
      [17, 113, 42, 64],
      [230, 130, 35, 43],
      [140, 153, 40, 23],
      [382, 144, 36, 30],
    ]) {
      // embossed frames
      k.sheet(
        "steelLight",
        "xz",
        rrect(x + X, z + Z, w, d, 6),
        [rrect(x + X + 2, z + Z + 2, w - 4, d - 4, 4)],
        y + 1.1,
        0.6,
        { solid: false, soft: 1 },
      );
    }
    for (const [x, w] of [
      [66, 66],
      [186, 38],
      [272, 100],
    ])
      rib(k, "steelLight", x + X, y + 1.1, 178 + Z, w, 3, 0.7);
    for (const x of [56.8, 165, 273, 381.2]) k.box("steel", x + 53.6 + X - 1.5, -drop, 2, 1, drop, D - 6, 0, 0.7);
    // cable clips
    for (const [x, z, w, t] of drop < 55 ? [] : [
      [45, 145, 24, 14],
      [161, 144, 19, 13],
      [251, 153, 19, 14],
    ]) {
      const a = x + X - w / 2,
        c = z + Z - t / 2;
      k.box("nickel", a, y + 14.5, c, w, 0.9, t, 0.4);
      k.box("nickel", a, y + 1, c, 0.9, 14, t, 0.3);
      k.box("nickel", a + w - 0.9, y + 6, c, 0.9, 9, t, 0.3);
      k.box("nickel", a - 6, y + 1.1, c + 1, 6.4, 0.8, t - 2, 0.3);
    }
    k.box("steelLight", 0, -1, D - 1.2, W, 3.4, 1.2, 0.3, 0.6);
  },

  // ---------------------------------------------------------------- front
  ear(k, p, uv) {
    // a square block in front of the rack flange, a lower part that is the release button, a plate screwed to the side of the chassis
    const w = p.size[0],
      s = p.opt.side,
      X = (x, d = 0) => (s < 0 ? x : w - x - d),
      m = (q) => q.map(([x, z]) => [X(x), z]);
    k.prism(
      "ear",
      "xz",
      m([
        [0, 1.5],
        [1.5, 0],
        [18.8, 0],
        [19.6, 0.8],
        [19.6, 18],
        [0, 18],
      ]),
      38.7,
      48.5,
      0.7,
    );
    k.prism(
      "ear",
      "zy",
      [
        [18, 0.2],
        [1, 0.2],
        [0.15, 1],
        [0.15, 29.8],
        [3.2, 38.4],
        [18, 38.4],
      ],
      X(0.1, 19.4),
      19.4,
      0.5,
    );
    k.box("blackMat", X(1.4, 16.6), 37.6, 4, 16.6, 1.6, 13, 0, 0);
    k.box("blackMat", X(19.4, 5.8), 0.6, 13.4, 5.8, 86, 8, 0.3);
    k.box("ear", X(19.4, 2.4), 0.8, 7.4, 2.4, 85.6, 9, 0.6);
    for (const y of [66, 40, 13]) k.box("ear", X(20.4, 4), y, 9.6, 4, 7.4, 6, 1.1, 0);
    k.sheet(
      "ear",
      "zy",
      [
        [17, 0.8],
        [42, 0.8],
        [42, 57.2],
        [26.6, 57.2],
        [26.6, 86],
        [17, 86],
      ],
      [],
      X(17.8, 1.4),
      1.4,
    );
    for (const y of [12, 44, 78]) screw(k, X(17.8), y, y > 60 ? 22.4 : 31, "x", s, 2.6);
    k.box("grey", X(4, 9), 9, 17.8, 9, 17, 0.8, 0.3, 0);
    k.chip("red", X(7, 3), 19.4, 18.5, 3, 2.2, 0.3);
    if (!p.opt.controls) return;
    if (s < 0) {
      // name, power button, its light, the identification button
      k.label("front", 9.8, 76.6, -0.03, 17.4, 5.8, uv.pexd);
      k.cyl("blackMat", 9.6, 67, -0.5, 4.4, 0.8, "z", 28);
      k.cyl("panel", 9.6, 67, -0.9, 3.5, 0.6, "z", 28);
      k.label("front", 9.6, 67, -0.92, 3.8, 3.8, uv.pwr);
      k.cyl("ledGreen", 16.8, 66.2, -0.12, 0.8, 0.3, "z", 14);
      k.cyl("dark", 16.6, 63.4, -0.05, 0.6, 0.2, "z", 10);
      k.cyl("dark", 10, 46.6, -0.06, 2.5, 0.2, "z", 20);
      k.cyl("blackMat", 10, 46.6, -0.3, 1.9, 0.4, "z", 18);
      k.label("front", 10, 51.4, -0.03, 2.6, 2.6, uv.idi);
      return;
    }
    k.push({ at: [X(7.8), 69.4, 1.4], rz: PI / 2 });
    dsub(k, 15, "blackMat");
    k.pop();
    k.label("front", X(16.4), 69.4, -0.03, 5.4, 3, uv.moni, 1);
    k.box("dark", X(11.6) - 6.9, 42, -0.04, 13.8, 7, 0.1, 0, 0);
    k.push({ at: [X(11.6), 45.5, -0.3] });
    usbA(k);
    k.pop();
    k.label("front", X(2), 45.5, -0.03, 5.4, 2.3, uv.usb, 1);
  },
  controlpanel(k, p, uv) {
    const [W, H, D] = p.size,
      narrow = p.opt?.narrow,
      X = -p.pos[0] + (narrow ? 2.6 : 0),
      Y = -p.pos[1];
    k.prism(
      "panel",
      "zy",
      [
        [0.8, 0],
        [D, 0],
        [D, H],
        [3.4, H],
        [0, H - 5.4],
        [0, 2],
      ],
      0,
      W,
      0.4,
    );
    k.box("blackMat", 0, H - 0.4, 4, W, 0.8, D - 4, 0.3, 0);
    const f = -0.02,
      L = (n, x, y, w, h) => k.label("front", x + X, y + Y, f, w, h, uv[n]);
    k.cyl("blackMat", 17.6 + X, 72 + Y, -0.8, 4.4, 1, "z", 28);
    k.cyl("panel", 17.6 + X, 72 + Y, -1.1, 3.5, 0.6, "z", 28);
    k.label("front", 17.6 + X, 72 + Y, -1.12, 3.8, 3.8, uv.pwr);
    k.sheet(
      "ledGreen",
      "xy",
      circle(17.6 + X, 72 + Y, 4.9, 28),
      [circle(17.6 + X, 72 + Y, 4.5, 28)],
      -0.15,
      0.2,
      { solid: false },
    );
    k.cyl("dark", 27 + X, 75.6 + Y, -0.1, 0.9, 0.2, "z", 12);
    k.cyl("blackMat", 27.6 + X, 69.4 + Y, -0.7, 1.9, 0.8, "z", 16);
    L("idi", 27.6, 65.2, 2.6, 2.6);
    k.push({ at: [47 + X, 72 + Y, 1.4] });
    dsub(k, 15, "blackMat");
    k.pop();
    L("moni", 47, 63.6, 5.4, 3);
    L("btns", 75, 73.4, 16, 4.7);
    L("pe", 105, 81.4, 33, 4.1);
    k.label("front", 104.5 + X, 73.6 + Y, f, 33, 7.8, uv.lcd, 0, "lcd");
    k.sheet(
      "blackMat",
      "xy",
      rrect(86.6 + X, 68.8 + Y, 35.8, 9.6, 1),
      [rrect(88 + X, 69.7 + Y, 33, 7.8, 0.6)],
      -0.35,
      0.4,
      { solid: false },
    );
    k.prism(
      "blackSoft",
      "xy",
      [
        [88 + X, 62.8 + Y],
        [128 + X, 62.8 + Y],
        [124.6 + X, 66.6 + Y],
        [91.4 + X, 66.6 + Y],
      ],
      -2.2,
      3,
      0.4,
      0,
    );
    k.label("front", 108 + X, 64.6 + Y, -2.24, 11, 2.6, uv.est);
    if (narrow) return;
    L("bay0", 9.4, 62.6, 2.2, 5.2);
    L("bay2", 129.6, 62.6, 2.2, 5.2);
  },
  usbpanel(k, p, uv) {
    const [W, H, D] = p.size,
      X = -p.pos[0],
      Y = -p.pos[1];
    if (p.opt?.tall) {
      // next to the vent under the optical drive: card slot and ports stand upright
      k.box("panel", 0, 0, 0.6, W, H, D - 0.6, 0.5);
      k.label("front", 5.4, 21.8, 0.57, 3, 3.6, uv.vfl);
      k.box("blackMat", 8.8, 8, 0.1, 4, 26.4, 1, 0.3, 0);
      k.box("dark", 9.4, 9, 0.02, 2.2, 24.4, 0.2, 0, 0);
      k.box("cableBlue", 9.9, 9.8, -0.02, 0.8, 22.8, 0.2, 0, 0);
      for (const y of [33, 11.2]) {
        k.label("front", 18.8, y + 8.8, 0.57, 5.6, 2.4, uv.usb);
        k.box("dark", 15.3, y - 6.9, 0.56, 7, 13.8, 0.1, 0, 0);
        k.push({ at: [18.8, y, 0.3], rz: PI / 2 });
        usbA(k);
        k.pop();
      }
      return;
    }
    k.prism(
      "panel",
      "zy",
      [
        [0.8, 0],
        [D, 0],
        [D, H],
        [3.4, H],
        [0, H - 5.4],
        [0, 2],
      ],
      0,
      W,
      0.4,
    );
    k.box("blackMat", 0, H - 0.4, 4, W, 0.8, D - 4, 0.3, 0);
    k.label("front", 161 + X, 81.6 + Y, -0.02, 3, 3.6, uv.vfl);
    k.box("dark", 146.5 + X, 76.2 + Y, -0.05, 29, 2.2, 0.2, 0, 0);
    k.box("blackMat", 146 + X, 78.4 + Y, -0.6, 30, 0.8, 1, 0.2, 0);
    for (const x of [151.6, 173.4]) {
      k.label("front", x + X, 73.6 + Y, -0.02, 6.6, 2.8, uv.usb);
      k.box("dark", x + X - 6.9, 63.9 + Y, -0.04, 13.8, 7, 0.1, 0, 0);
      k.push({ at: [x + X, 67.4 + Y, -0.3] });
      usbA(k);
      k.pop();
    }
  },
  ventpanel(k, p, uv) {
    const [W, H, D] = p.size;
    if (p.opt?.cells) {
      const [nx, ny] = p.opt.cells;
      k.sheet("blackSoft", "xy", rect(0, 0, W, H), grid(3, 2.4, W - 6, H - 4.8, nx, ny, 4.1, 4, 0.4), 0.4, 3);
      k.box("dark", 0.4, 0.4, 7, W - 0.8, H - 0.8, 2, 0);
      for (const y of [0, H - 1]) k.box("blackMat", 0, y, 0, W, 1, D, 0.3, 0);
      k.box("black", -p.opt.sill, -4.4, 1.4, W + p.opt.sill, 4.4, 9, 0.4);
      return;
    }
    k.sheet("blackSoft", "xy", rect(0, 0, W, H - 4), grid(3, 2, W - 12, H - 8, 13, 4, 5.4, 4, 0.4), 0, 3);
    k.sheet(
      "blackSoft",
      "xy",
      rect(0, H - 4, W, 4),
      grid(2, H - 3.6, W - 4, 3.2, 19, 1, 3.6, 2, 0.3),
      1.2,
      2,
    );
    k.box("dark", 0.4, 0.4, 6, W - 0.8, H - 1, 2, 0);
    k.box("blackMat", 0, H - 0.4, 2, W, 0.8, D - 2, 0.3, 0);
    k.label("front", W - 4, 4.6, -0.04, 2.2, 5.2, uv.bay4);
  },
  optical(k, p, uv) {
    const [W, H] = p.size,
      X = -p.pos[0],
      Y = -p.pos[1],
      Z = -p.pos[2];
    if (p.opt?.slim) {
      // under the control panel: only the tray and the drive behind it
      k.box("blackMat", 0, 0, 1.4, W, H, 12, 0.3);
      k.box("black", 0.8, 1, -0.4, W - 1.6, H - 2, 6, 0.6);
      k.box("blackMat", 4, 1.7, -0.7, W - 8, H - 4.4, 0.6, 0.3, 0);
      k.label("front", 16, H / 2 + 0.2, -0.74, 13, 6.5, uv.dvd);
      k.box("blackSoft", 84, 4, -1.3, 9, 2.8, 1, 0.3, 0);
      k.cyl("ledGreen", 77, 5.2, -0.8, 0.6, 0.2, "z", 8);
      k.cyl("dark", 98, 5.2, -0.8, 0.6, 0.2, "z", 8);
      k.box("steelLight", 1.4, 0.8, 13.4, W - 2.8, H - 1.6, 134, 0.5);
      for (const x of [8, W - 8]) screw(k, x, H - 0.8, 122, "y", 1, 1.7);
      // handle of the sled with its blue button, plug of the drive
      k.prism(
        "blackSoft",
        "xz",
        [
          [41, 148],
          [98, 148],
          [84, 134],
          [54, 134],
        ],
        H - 2,
        7,
        0.8,
      );
      k.cyl("blue", 72, H + 5, 141, 3, 0.8, "y", 20);
      k.box("black", 12, 2, 147.4, 26, 8, 6, 0.5);
      return;
    }
    k.sheet(
      "blackSoft",
      "xy",
      rect(0, 0, W, H),
      [...grid(2, H - 8.6, W - 6, 7.8, 27, 2, 3.8, 2.7, 0.3), rect(1.4, 2.8, 133, 13.6)],
      0,
      3,
    );
    k.box("dark", 0.4, H - 9.4, 5, W - 1, 8.6, 1, 0);
    k.box("blackMat", 0, H - 0.4, 2, W, 0.8, 12.5, 0.3, 0);
    k.box("black", 1.8, 3.2, -0.6, 132, 12.8, 6, 0.6);
    k.box("blackMat", 5, 3.8, -0.9, 122, 8.4, 0.6, 0.3, 0);
    k.label("front", 14, 9.8, -0.94, 12, 6, uv.dvd);
    k.box("blackSoft", 112, 5.2, -1.5, 9, 2.6, 1, 0.3, 0);
    k.cyl("ledGreen", 106, 6.4, -1, 0.6, 0.2, "z", 8);
    k.cyl("dark", 101, 6.4, -1, 0.6, 0.2, "z", 8);
    k.label("front", W - 5.4, 4.6, -0.04, 2.2, 5.2, uv.bay6);
    k.box("steelLight", 286 + X, 59.6 + Y, 12, 128, 13.4, 122, 0.5);
    k.box("steelLight", 283 + X, 58.8 + Y, 112 + Z, 3, 8, 21, 0.4);
    for (const [x, z] of [
      [292, 126],
      [408, 126],
    ])
      screw(k, x + X, 73 + Y, z + Z, "y", 1, 1.7);
    k.box("black", 293 + X, 61 + Y, 133 + Z, 25, 9, 6, 0.5);
    k.box("black", 296 + X, 62 + Y, 139 + Z, 18, 7, 5, 0.5);
    k.box("steelLight", 380 + X, 59 + Y, 133 + Z, 34, 1, 26, 0.3);
    k.prism(
      "steelLight",
      "xz",
      [
        [326 + X, 133 + Z],
        [340 + X, 133 + Z],
        [336 + X, 146 + Z],
        [329 + X, 146 + Z],
      ],
      59 + Y,
      1,
      0.3,
      0,
    );
    screw(k, 398 + X, 60 + Y, 148 + Z);
  },
  drive35(k, p, uv) {
    const [W, H, D] = p.size;
    // tray and the frame around the front, open behind the windows of the handle
    k.sheet("blackSoft", "xy", rect(0, 0, W, H), [rect(29.4, 2.6, 54, 20.2)], 5.4, 6.6, { occ: 0.8 });
    k.box("steel", 2.4, 0.6, 17.6, W - 4.8, H - 1.6, D - 19.6, 0.6);
    for (const x of [0.4, W - 2.4]) k.box("blackMat", x, 2, 12, 2, H - 4, D - 20, 0.2, 0);
    k.sheet("hexGrid", "xy", rect(29, 2.2, 55, 21), hexes(30, 3, 53, 19.4, 4.7, 2.3), 12.2, 0.9, {
      solid: false,
    });
    k.box("dark", 28.6, 1.8, 16.6, 56, 21.8, 0.8, 0, 0);
    for (const x of [28.4, 83.6]) k.box("blackMat", x, 2, 12, 1, 21.4, 5, 0, 0);
    // left block: outline follows the slanted end of the handle
    const LB = [
        [0.8, 0.8],
        [22.7, 0.8],
        [22.7, 18.7],
        [28.6, 25.6],
        [0.8, 25.6],
      ],
      li = inset(LB, 0.9),
      slot = [
        [9, 18],
        [20, 18],
        [19, 21.8],
        [10, 21.8],
      ],
      leds = [
        [2.9, 12.2],
        [2.9, 7.6],
      ];
    k.sheet(
      "black",
      "xy",
      li,
      [slot, rrect(8.4, 3.2, 12.2, 13, 1.5), ...leds.map(([x, y]) => rrect(x, y, 2.3, 3.1, 0.5, 3))],
      1.2,
      4.4,
      { solid: false },
    );
    k.loft("black", "xy", li, 1.2, LB, 2.1);
    k.loft("black", "xy", LB, 2.1, LB, 5.6);
    k.solid(0.8, 0.8, 1.2, 22, 25, 4.4);
    k.prism(
      "blackSoft",
      "zy",
      [
        [1.5, 17.8],
        [5, 17.8],
        [5, 22],
        [4, 22],
      ],
      8.8,
      11.4,
      0.05,
      0,
    ); // finger ramp above the button
    k.prism("black", "xy", rrect(8.9, 3.7, 11.2, 12, 1.2), 0.35, 4, 0.6, 0);
    k.sheet("orangeRing", "xy", circle(14.5, 9.8, 3, 28), [circle(14.5, 9.8, 2.05, 28)], 0.2, 0.3, {
      solid: false,
    });
    k.cyl("dark", 14.5, 9.8, 0.28, 2, 0.1, "z", 20);
    for (const [x, y] of leds) {
      k.chip("ledGreen", x + 0.15, y + 0.15, 1.7, 2, 2.8, 0.4);
    }
    k.label("front", 4.7, 20.4, 1.17, 3.6, 3.6, uv.act);
    // handle: flat face, sloped upper face, recessed window area, all in painted metal
    const S = 18.4,
      zf = (x, y) => (y > S ? 0.4 + (y - S) * 0.36 : 0.4),
      C = "carrier";
    const O = [
        [25.8, 0.8],
        [104.2, 0.8],
        [105.8, 2.4],
        [105.8, 6],
        [103.6, 7.8],
        [103.6, 15.6],
        [105.8, 17.4],
        [105.8, S],
        [105.8, 23.8],
        [104.4, 25.3],
        [29.6, 25.3],
        [23.7, S],
        [23.7, 3.2],
      ],
      Oi = inset(O, 0.75);
    const R = [
        [31, 2.9],
        [81.7, 2.9],
        [82.9, 4.1],
        [82.9, 17],
        [82.3, S],
        [79.4, 22.5],
        [33.7, 22.5],
        [30.2, S],
        [29.2, 17.1],
        [29.2, 4.7],
      ],
      Ri = inset(R, 1.15);
    k.relief(C, [Oi[11], Oi[12], ...Oi.slice(0, 8), R[4], R[3], R[2], R[1], R[0], R[9], R[8], R[7]], zf);
    k.relief(C, [Oi[7], Oi[8], Oi[9], Oi[10], Oi[11], R[7], R[6], R[5], R[4]], zf);
    k.loft(C, "xy", Oi, zf, O, (x, y) => zf(x, y) + 0.75);
    k.loft(C, "xy", O, (x, y) => zf(x, y) + 0.75, O, 6.4);
    k.loft(C, "xy", R, zf, Ri, 2.9, true);
    k.sheet(
      C,
      "xy",
      Ri,
      [0, 1, 2, 3].map((i) => rrect(31.4 + i * 12.65, 4.8, 10.9, 14.6, 1.3, 4)),
      2.9,
      5.4,
      { solid: false },
    );
    k.solid(23.7, 0.8, 0.6, 7, 24.5, 5.6);
    k.solid(82.4, 0.8, 0.6, 23.4, 24.5, 5.6);
    k.solid(30, 0.8, 1.2, 53, 3.6, 5);
    k.solid(30, 20.4, 1.6, 53, 5, 5);
    for (let i = 0; i < 3; i++) k.solid(42.3 + i * 12.65, 4, 3, 1.75, 16, 5);
    k.sheet("finDark", "xy", rrect(86, 4.4, 15.2, 12, 1), [rrect(86.35, 4.75, 14.5, 11.3, 0.8)], 0.36, 0.2, {
      solid: false,
    });
    k.box("blackMat", 103.4, 6.8, 3, 2.6, 10, 3, 0.3, 0);
    k.cyl("nickel", 105, 7, 4.4, 0.9, 9.6, "y", 10);
  },
  // a 2.5" drive in its carrier, standing up with the button on top; `rear` lays it down and turns it to the back
  drive25(k, p, uv) {
    const D = p.size[2],
      back = p.opt.rear,
      C = "carrier";
    if (back) k.push({ at: [0, 0, D], ry: PI }).push({ rz: PI / 2 });
    k.sheet("blackSoft", "xy", rect(0.3, 0.3, 13.7, 77), [rect(2.2, 25.2, 9.9, 27.6)], 5.6, 5, { occ: 0.8 });
    k.box("steel", 1, 3, 16.6, 12.4, 70, D - 30, 0.6);
    for (const y of [0.5, 73.6]) k.box("steel", 0.5, y, 10.4, 13.4, 2, D - 18, 0.4);
    k.sheet("hexGrid", "xy", rect(1.8, 24.8, 10.8, 28.4), hexes(2.2, 25.2, 10, 27.6, 4.7, 2.3), 11, 0.9, {
      solid: false,
    });
    k.box("dark", 1.8, 24.8, 15, 10.8, 28.4, 0.8, 0, 0);
    // springs along the side, seen in the gap between two drives
    k.box("blackMat", 13.9, 6, 5, 0.9, 58, 13, 0.2, 0);
    for (let i = 0; i < 5; i++) k.box("nickel", 14.3, 8.4 + i * 11, 6, 1.6, 7.6, 9, 0.6, 0);
    // head: lights side by side, release button with its ring
    const LB = [
        [0.2, 57.9],
        [14, 57.9],
        [14, 75],
        [13, 77.3],
        [1.2, 77.3],
        [0.2, 75],
      ],
      li = inset(LB, 0.8),
      leds = [2.8, 6.6];
    k.sheet(
      "black",
      "xy",
      li,
      [rrect(1.9, 59.1, 10.4, 11.6, 1.2, 3), ...leds.map((x) => rrect(x, 72.6, 2.8, 2, 0.4, 2))],
      1.7,
      4,
      { solid: false },
    );
    k.loft("black", "xy", li, 1.7, LB, 2.6);
    k.loft("black", "xy", LB, 2.6, LB, 6);
    k.solid(0.2, 57.9, 1.7, 13.8, 19.4, 4.3);
    k.prism("black", "xy", rrect(2.4, 59.6, 9.4, 10.6, 1, 3), 0.8, 4, 0.6, 0);
    k.sheet("orangeRing", "xy", circle(7.1, 65, 2.8, 24), [circle(7.1, 65, 1.9, 24)], 0.65, 0.3, {
      solid: false,
    });
    k.cyl("dark", 7.1, 65, 0.72, 1.85, 0.1, "z", 18);
    for (const x of leds) k.chip("ledGreen", x + 0.15, 72.75, 2.2, 2.5, 1.7, 0.4);
    k.label("front", 11.4, 73.6, 1.67, 2.6, 2.6, uv.act);
    // handle: the end with the label stands out, a lip, then the windows, a slope up to the head
    const zf = (x, y) =>
        y <= 22.8 ? 0.3 : y < 25.4 ? 0.3 + (y - 22.8) * 0.54 : y <= 52.8 ? 1.7 : 1.7 + (y - 52.8) * 0.42,
      O = [
        [1.2, 0.3],
        [13, 0.3],
        [13, 22.8],
        [14.1, 25.4],
        [14.1, 52.8],
        [12.8, 57.4],
        [1.4, 57.4],
        [0.1, 52.8],
        [0.1, 25.4],
        [1.2, 22.8],
      ],
      I = inset(O, 0.7),
      at = (i, y) => [I[i][0], y];
    k.relief(C, [I[0], I[1], at(2, 22.8), at(9, 22.8)], zf);
    k.relief(C, [at(9, 22.8), at(2, 22.8), at(3, 25.4), at(8, 25.4)], zf);
    k.relief(C, [at(7, 52.8), at(4, 52.8), I[5], I[6]], zf);
    const J = [I[0], I[1], at(2, 22.8), at(3, 25.4), at(4, 52.8), I[5], I[6], at(7, 52.8), at(8, 25.4), at(9, 22.8)];
    k.sheet(
      C,
      "xy",
      [at(8, 25.4), at(3, 25.4), at(4, 52.8), at(7, 52.8)],
      [25.9, 32.7, 39.5, 46.3].map((y) => rrect(2.7, y, 8.8, 5.5, 0.7, 3)),
      1.7,
      4.8,
      { solid: false },
    );
    k.loft(C, "xy", J, zf, O, (x, y) => zf(x, y) + 0.7);
    k.loft(C, "xy", O, (x, y) => zf(x, y) + 0.7, O, 6.4);
    k.solid(1, 0.3, 0.5, 12.2, 24, 5.6);
    k.solid(0.2, 52.4, 2, 13.8, 5, 4);
    for (const x of [0.2, 11.6]) k.solid(x, 24, 1.8, 2.4, 29, 4.6);
    k.sheet("finDark", "xy", rrect(2.8, 2.6, 8.6, 15.6, 0.8), [rrect(3.15, 2.95, 7.9, 14.9, 0.6)], 0.26, 0.2, {
      solid: false,
    });
    if (back) k.pop().pop();
  },
  // what holds the front drives: the cage of the 2.5" ones, with their numbers, or the partitions between columns of 3.5" ones
  drivebay(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt;
    if (o.columns) {
      for (const x of o.columns) k.box("steelLight", x - 0.5, 2, 0, 1, H - 3.4, D, 0.2, 0.8);
      k.box("blackMat", 2, 1.4, 6, W - 4, 0.8, D - 8, 0, 0);
      // dark behind the drives
      k.box("dark", 1, 4, D + 0.4, W - 2, H - 9, 0.6, 0, 0);
      k.solid(1, 4, D - 11, W - 2, H - 9, 11);
    } else {
      k.prism(
        "black",
        "zy",
        [
          [0.2, H - 4],
          [14, H - 4],
          [14, H - 0.4],
          [1.4, H - 0.4],
          [0.2, H - 1.4],
        ],
        0,
        W,
        0.3,
      );
      for (let i = 0; i < o.count; i++)
        k.label("front", o.first + i * o.pitch + 7, H - 2.2, 0.17, 3.6, 2.4, uv["d" + (o.from + i)]);
      if (o.mark) {
        // a bracket over the group with its number
        const y = H - 0.37,
          c = W / 2;
        for (const [x, z, w, d] of [
          [5, 8, c - 9, 0.5],
          [c + 4, 8, W - c - 9, 0.5],
          [5, 3.4, 0.5, 5],
          [W - 5.5, 3.4, 0.5, 5],
          [c - 2.6, 6, 5.2, 4.2],
        ])
          k.chip("sticker", x, y - 0.05, z, w, 0.09, d);
        k.chip("black", c - 2.1, y, 6.4, 4.2, 0.08, 3.4);
        k.label("top", c, y + 0.1, 8.1, 3.6, 2.4, uv[o.mark]);
      }
      k.box("black", 0, 0.4, 1, W, 4.4, 9, 0.5);
      for (const x of [0, W - 1]) {
        k.box("steel", x, 4, 3, 1, H - 9, D - 4, 0.2, 0.8);
        k.box("blackMat", x - 0.1, 4.6, 1.2, 1.2, H - 9, 3, 0.2, 0);
      }
      k.box("steel", 0, 2.4, 8, W, 1, D - 10, 0);
      k.box("dark", 1, 4, D - 8, W - 2, H - 9, 0.6, 0, 0);
      k.solid(1, 4, D - 14, W - 2, H - 9, 12);
      // top plate: black spring strip under the front cover, bare steel at the end
      const e = D - 0.6,
        n = Math.round(o.count / 4),
        w = W / n,
        rim = [];
      for (let i = 0; i < n; i++)
        rim.push([i * w + 1, e], [i * w + w * 0.3, e], [i * w + w * 0.3, e - 4], [i * w + w * 0.62, e - 4]),
          rim.push([i * w + w * 0.62, e], [i * w + w - 1, e]);
      k.sheet("steelLight", "xz", [[0.6, 13], ...rim, [W - 0.6, 13]], [], H - 3.6, 1);
      for (let i = 0; i < o.count; i++)
        k.box("blackMat", o.first + i * o.pitch + 14.6, H - 6.4, e - 12, 2.2, 2.8, 11, 0.2, 0);
    }
    if (o.tab) {
      // the pull-out tag: its blue tab, and the plate that covers some numbers
      const [x, y, x0, x1] = o.tab;
      if (x1) k.box("black", x0, y - 1.9, -0.5, x1 - x0, 3.6, 1.4, 0.4, 0);
      k.prism(
        "black",
        "xy",
        [
          [x - 8.8, y + 1.8],
          [x - 6.2, y - 1.8],
          [x + 6.2, y - 1.8],
          [x + 8.8, y + 1.8],
        ],
        -1.1,
        5,
        0.3,
        0,
      );
      k.label("front", x, y, -1.14, 9.6, 2.3, uv.est);
    }
  },
  // backplane of the 2.5" drives: the upright board, behind it a plate with the names of the connectors and a flat board under it
  backplane25(k, p, uv) {
    const [W, H, L] = p.size,
      o = p.opt,
      T = 2,
      yp = H - 11,
      yb = H - o.drop,
      n = o.count,
      r = rng(9);
    const holes = [];
    for (let i = 0; i < n; i++) holes.push(rrect(o.first + i * o.pitch + 9.4, 16, 4, 40, 1.4, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), holes, 0, T);
    k.box("ivory", 0.6, H - 0.1, 0.4, W - 1.2, 0.25, 1.2, 0, 0);
    for (let i = 0; i < n; i++) {
      const x = o.first + i * o.pitch;
      k.box("black", x + 3.4, 18, -5, 5.6, 42, 5, 0.4);
      k.chip("chip", x + 2, H - 8 + r() * 2, T, 2.6, 2, 0.8);
      k.chip(r() < 0.5 ? "gold" : "grey", x + 6 + r() * 3, H - 6, T, 2, 1.2, 0.7);
    }
    // foot of the board: supply and signal plugs, capacitors
    for (const x of o.power) {
      k.box("black", x, 3, T, 18, 9, 11, 0.5);
      k.cyl("maroon", x - 9, 8, T, 4, 11, "z", 16);
      k.cyl("nickel", x - 9, 8, T + 11, 3.7, 0.4, "z", 16);
    }
    k.box("ivory", W / 2, 3, T, 20, 7, 9, 0.4);
    // plate: bent steel with a dark film, notched where the board is held
    const [p0, p1] = o.plate,
      notch = (out) => o.gaps.flatMap(([u, v]) => [[u - out, 11 + out], [u - out, 21 + out], [v + out, 21 + out], [v + out, 11 + out]]);
    k.sheet(
      "steelLight",
      "xz",
      [[p0, 11], ...notch(0), [p1, 11], [p1, 23.6], [p1 - 4.4, 28], [p0 + 4.4, 28], [p0, 23.6]],
      [],
      yp - 1.2,
      1,
    );
    k.sheet(
      "blackSoft",
      "xz",
      [[p0 + 1, 12.2], ...notch(1.2), [p1 - 1, 12.2], [p1 - 1, 23], [p1 - 5, 27], [p0 + 5, 27], [p0 + 1, 23]],
      [],
      yp - 0.2,
      0.5,
      { solid: false },
    );
    k.box("steelLight", o.plate[0] + 3, yb - 6, 12, o.plate[1] - o.plate[0] - 6, yp - yb + 5, 1, 0.3, 0.6);
    for (const [u, v] of o.gaps) {
      k.box("black", u + 1.5, yp - 9, T, v - u - 3, 7, 12, 0.4);
      k.box("steelLight", u - 9, yp - 4, T, 1.2, 4, 10, 0.2, 0);
    }
    // flat board
    const [b0, b1] = o.board,
      zb = 20,
      bw = b1 - b0;
    k.sheet(
      "pcb",
      "xz",
      [
        [b0, zb],
        [b1, zb],
        [b1, L],
        ...(o.steps || []).flatMap(([u, v]) => [
          [v, L],
          [v, L - 5],
          [u, L - 5],
          [u, L],
        ]),
        [b0, L],
      ],
      [circle(b0 + 9, L - 8, 2, 12), circle(b1 - 9, L - 8, 2, 12)],
      yb,
      1.6,
    );
    const t = yb + 1.6;
    for (const x of [b0 + 9, b1 - 9]) screw(k, x, t, L - 8, "y", 1, 3);
    for (let i = 0; i < 90; i++)
      k.chip(
        r() < 0.45 ? "chip" : r() < 0.6 ? "grey" : "gold",
        b0 + 4 + r() * (bw - 10),
        t,
        zb + 10 + r() * (L - zb - 16),
        0.8 + r() * 2.4,
        0.7,
        0.8 + r() * 1.8,
      );
    for (let i = 0; i < 7; i++) chipQ(k, b0 + 20 + r() * (bw - 46), t, zb + 12 + r() * (L - zb - 28), 4 + r() * 3, 4 + r() * 3, 1);
    chipQ(k, o.chip, t, L - 21, 15, 15, 1.8);
    k.box("sticker", o.chip + 4, t + 2, L - 17, 7, 0.1, 7, 0, 0);
    k.box("sticker", b0 + 6, t, zb + 14, 4, 0.1, 15, 0, 0);
    for (let i = 0; i < 4; i++) k.box("nickel", b0 + bw * (0.34 + i * 0.07 + (i > 1 ? 0.14 : 0)), t, zb + 3, 14, 5, 6, 0.4);
    for (const [x, name, plugged] of o.sas) {
      k.box("nickel", x - 7.4, t, L - 25, 14.8, 7, 18, 0.5);
      k.box("dark", x - 5, t + 7, L - 12, 10, 0.05, 4, 0, 0);
      k.label("top", x + 1, yp + 0.33, 25.4, 14, 3, uv[name]);
      if (plugged) {
        k.box("black", x - 8.6, t + 1, L - 19, 17.2, 11, 18, 0.7);
        k.box("nickel", x - 5, t + 12, L - 18, 10, 0.7, 9, 0.3, 0);
        k.label("top", x, t + 12.06, L - 4.6, 14, 3.4, uv[plugged]);
      }
    }
    // blue: round tabs in the plate, or a lever at each end
    for (const x of o.tabs || []) {
      k.prism("blue", "xz", [...arc(x, 13, 8.8, PI, 0, 14), [x + 8.8, 5], [x - 8.8, 5]], yp + 0.6, 4.6, 0.9);
      k.box("blue", x - 5, H - 14, 2.4, 10, 13.4, 3, 0.6);
      k.sheet("steelLight", "xz", arc(x, 13, 11, PI, 0, 14).concat(arc(x, 13, 9.8, 0, PI, 14)), [], yp + 0.2, 0.6, {
        solid: false,
      });
    }
    for (const x of o.levers || []) {
      k.box("blue", x - 9, H - 26, 4, 18, 24, 13, 1);
      k.prism(
        "blue",
        "xz",
        [
          [x - 12, 2],
          [x + 12, 2],
          [x + 12, 8],
          [x + 8, 21],
          [x - 8, 21],
          [x - 12, 8],
        ],
        H - 4,
        6,
        1,
      );
      k.box("dark", x - 4, H + 2, 9, 8, 0.06, 6, 0, 0);
    }
  },
  backplane(k, p, uv) {
    const [W, H, T] = p.size,
      o = p.opt,
      holes = [];
    for (let i = 0; i < o.slots; i++)
      for (const y of o.cuts || [5, 30])
        holes.push(rrect(8 + i * o.pitch, y, 34, 17, 1.5, 3), rrect(54 + i * o.pitch, y, 30, 17, 1.5, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), holes, 0, T);
    k.box("ivory", 0.6, H - 0.1, 0.4, W - 1.2, 0.25, 1.2, 0, 0);
    for (let i = 0; i < o.slots; i++)
      for (const y of o.rows) k.box("black", 38 + i * o.pitch, y - 4, -7, 42, 7, 7, 0.4);
    for (const [x, n] of o.plugs) {
      k.box("black", x - 9, H - 13, T, 18, 14, 5.4, 0.5);
      k.box("nickel", x - 7, H - 1, T + 0.4, 14, 5, 4.6, 0.4);
      k.label("top", x, H + 4.05, T + 2.6, 12, 2.9, uv[n], 0);
      k.label("back", x, H - 5, T + 5.45, 15, 3.6, uv[n]);
    }
    for (const x of o.ivory || [205, 262]) plug(k, "ivory", x, H - 26, T, 16, 9, 7, 4, 2);
    const r = rng(5);
    for (let i = 0; i < 60; i++)
      k.chip(
        r() < 0.6 ? "chip" : "grey",
        46 + r() * (W - 60) * 0.96,
        H - 9 + r() * 6,
        T,
        0.8 + r() * 2.2,
        0.6 + r() * 1.4,
        0.7,
      );
    chipQ;
    for (const x of [168, 236, 300]) {
      k.box("chip", x, H - 9.5, T, 7, 7, 1.2, 0.2, 0);
    }
    for (const x of o.tabs) {
      k.prism("blue", "xz", [...arc(x + 2, 3, 6, PI, 0, 8), [x + 8, 6.4], [x - 4, 6.4]], H - 1, 7, 0.9);
      k.box("blue", x - 5, H - 14, 2.2, 14, 14, 3, 0.6);
      k.box("steelLight", x - 8, H - 16, -3, 20, 16.4, 2.4, 0.4);
    }
  },

  // ---------------------------------------------------------------- cooling
  fanbracket(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      X = -p.pos[0],
      Y = -p.pos[1],
      Z = -p.pos[2],
      n = o.count,
      fc = (i) => o.first + 32.1 + o.pitch * i,
      cy = 44 + Y;
    const holes = (r) => Array.from({ length: n }, (_, i) => circle(fc(i), cy, r, 36)),
      small = Array.from({ length: n }, (_, i) =>
        [
          [-27.5, -25.5],
          [27.5, -25.5],
        ].map(([a, b]) => circle(fc(i) + a, cy + b, 1.8, 10)),
      ).flat();
    k.sheet("steelLight", "xy", rect(1, 4, W - 2, 60), [...holes(29.6), ...small], 2.6, 1, { solid: false });
    k.sheet("steelLight", "xy", rect(1, 2, W - 2, 62), [...holes(29.4), ...small], 65.6, 1.2, {
      solid: false,
    });
    // top strips, with bare steel edges
    k.box("black", 0, 63, 1, W, 10, 9.6, 0.5);
    k.box("steelLight", 0, 62.4, 0, W, 10.8, 1, 0.3);
    k.box("black", 0, 63, 61, W, 10, 7, 0.5);
    k.box("steelLight", 0, 62.4, 68, W, 11, 1.1, 0.3);
    k.box("nickel", 0, 72.4, 60.6, W, 0.8, 0.7, 0.2, 0);
    for (let i = 0; i < n; i++) k.label("top", fc(i), 73.06, 5.8, 12, 5.6, uv["fan" + (i + 1)]);
    for (let i = 0; i <= n; i++) {
      const x = o.first + o.pitch * i - 0.6;
      k.box("blackMat", x, 1, 5, 0.8, 63, 60, 0, 0.8);
      k.box("nickel", x + 2, 72.7, 62, 1, 0.6, 5, 0.1, 0);
    }
    k.box("blackMat", 0, 0, 3, W, 1.4, 64, 0.2);
    // end blocks with the blue release levers
    for (const s of [0, 1]) {
      const m = (q) => (s ? q.map(([a, b]) => [W - a, b]) : q),
        bx = (mat, x, y, z, w, h, d, c, oc) => k.box(mat, s ? W - x - w : x, y, z, w, h, d, c, oc);
      bx("black", -20, 0, 2, 20, 66, 72, 0.6);
      bx("black", -20, 66, 55, 20, 7, 18, 0.6);
      bx("steelLight", -21.6, 2, 8, 1.2, 66, 60, 0.3, 0.5);
      k.prism(
        "blue",
        "xz",
        m([
          [-21, -13],
          [-4.8, -13],
          [-4.8, 6],
          [-0.4, 6],
          [-0.4, 48],
          [-1.6, 54],
          [-21, 54],
        ]),
        66.4,
        8.4,
        0.9,
      );
      bx("blue", -21, 50, -13, 16.2, 17, 3, 0.8);
      bx("blue", -20.6, 52, -10, 1.6, 15, 40, 0.4, 0);
      bx("black", -17, 74.7, 52, 12, 0.5, 4, 0.2, 0);
    }
  },
  fan(k, p, uv) {
    const cx = 32.1,
      cy = 30,
      y = 65.6;
    k.push({ s: p.opt?.scale || 1 });
    // lid with finger hole on the right and room for the orange catch on the left
    const lid = [
      [0.4, 0.8],
      [63.9, 0.8],
      [63.9, 17],
      ...arc(56.6, 27, 10, -PI / 2, -PI * 1.5, 12),
      [63.9, 37],
      [63.9, 49.6],
      [0.4, 49.6],
      [0.4, 37.4],
      ...arc(0.4, 27.6, 9.8, PI / 2, -PI / 2, 12),
      [0.4, 17.8],
    ];
    k.sheet("blackSoft", "xz", lid, [], y, 2.4, { solid: false });
    k.solid(0.4, y, 0.8, 63.5, 2.4, 15);
    k.solid(0.4, y, 38, 63.5, 2.4, 11);
    k.solid(10, y, 15, 36, 2.4, 24);
    k.tube(
      "black",
      arc(56.6, 27, 12.6, -PI * 0.62, -PI * 1.38, 10).map(([a, b]) => [a, y + 2.4, b]),
      0.7,
      { seg: 6, step: 2, occ: 0 },
    );
    k.box("orange", 10.6, y + 2.2, 5, 41, 0.5, 1.7, 0.15, 0);
    k.label("top", 33, y + 2.45, 27, 26, 22.3, uv.air);
    k.box("blackMat", 46, y - 11, 16, 17.6, 1, 22, 0, 0.6);
    for (let i = 0; i < 5; i++) {
      k.chip("black", 47 + i * 3.6, y - 10, 16, 0.8, 1.6, 22);
      k.chip("black", 46, y - 10, 18 + i * 4.4, 17.6, 1.6, 0.8);
    }
    // orange catch and side panel
    k.prism(
      "orange",
      "xz",
      [[0.5, 18.6], ...arc(0.5, 27.6, 9, -PI / 2, PI / 2, 14), [0.5, 36.6]],
      y - 9,
      9,
      0.6,
    );
    k.prism(
      "orange",
      "xz",
      [...arc(0.5, 27.6, 9.2, -PI / 2, PI / 2, 14), ...arc(-0.6, 27.6, 5.6, PI / 2.1, -PI / 2.1, 12)],
      y - 1,
      5,
      0.9,
      0,
    );
    k.box("orange", 0.2, 2, 4, 1.4, 58, 32, 0.3, 0.6);
    k.label("left", 0.15, 28, 20, 24, 11, uv.tag);
    // fan frame
    const body = rrect(cx - 30, cy - 30, 60, 60, 2.4, 3),
      bore = circle(cx, cy, 28.3, 32);
    k.sheet("black", "xy", body, [bore], 7, 33, { solid: false });
    for (const [a, b, c, d] of [
      [-30, -30, 60, 3],
      [-30, 27, 60, 3],
      [-30, -27, 3, 54],
      [27, -27, 3, 54],
    ])
      k.solid(cx + a, cy + b, 7, c, d, 33);
    k.sheet("orange", "xy", body, [bore], 4.6, 2.4, { solid: false });
    k.box("blackMat", cx - 30, cy + 24, 4, 60, 6.2, 1.2, 0.3, 0);
    // orange guard: rings, four spiral arms, hub cover
    const ring = (r, t, z) =>
      k.tube(
        "orange",
        circle(cx, cy, r, 28).map(([a, b]) => [a, b, z]),
        t,
        { seg: 6, step: 5, occ: 0, closed: true },
      );
    ring(26.6, 1.05, 3.6);
    ring(17.4, 0.85, 3.2);
    for (let i = 0; i < 4; i++)
      k.tube(
        "orange",
        Array.from({ length: 9 }, (_, j) => {
          const t = j / 8,
            a = (i * PI) / 2 + t * 2.5,
            r = 26.6 - t * 14.6;
          return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.4];
        }),
        0.95,
        { seg: 6, step: 3, occ: 0 },
      );
    k.cyl("orange", cx, cy, 1.6, 11.4, 1.2, "z", 30, 12.4);
    k.cyl("orange", cx, cy, 2.8, 12.4, 2.4, "z", 30, 12.4, 1);
    // rear: stator vanes, motor hub
    for (let i = 0; i < 11; i++) {
      const a0 = (i / 11) * PI * 2;
      k.push({ at: [cx, cy, 0], rz: a0 });
      for (let j = 0; j < 3; j++) {
        k.push({ at: [12.6 + j * 5, j * j * 0.9, 0], rz: j * 0.28 + 0.12 });
        k.chip("black", 0, -0.45, 33, 6, 0.9, 6.6);
        k.pop();
      }
      k.pop();
    }
    k.cyl("black", cx, cy, 34, 13.2, 6, "z", 30, 13.2, 1);
    k.label("back", cx, cy, 40.1, 23, 23, uv.hub);
    for (const [a, b] of [
      [-25.6, -25.6],
      [25.6, -25.6],
      [-25.6, 25.6],
      [25.6, 25.6],
    ])
      k.cyl("dark", cx + a, cy + b, 40, 1.7, 0.1, "z", 12);
    [
      ["red", 0],
      ["yellow", 1.2],
      ["cableBlue", 2.4],
      ["green", 3.6],
    ].forEach(([m, q]) =>
      k.tube(
        m,
        [
          [cx - 9 + q, cy - 9, 40.4],
          [cx - 12 + q, cy - 15, 41.4],
          [cx - 17 + q, cy - 24, 41],
          [cx - 24 + q * 0.6, cy - 30, 40],
        ],
        0.55,
        { seg: 5, step: 4, occ: 0 },
      ),
    );
    k.box("grey", 4, -4, 16, 9, 6, 9, 0.4);
    k.pop();
  },
  mainboard(k, p, uv) {
    const o = p.opt,
      t = o.top,
      xs = o.outline.map((q) => q[0]),
      zs = o.outline.map((q) => q[1]),
      f = [
        Math.min(...xs),
        Math.min(...zs),
        Math.max(...xs) - Math.min(...xs),
        Math.max(...zs) - Math.min(...zs),
      ];
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: f });
    for (const [x, z] of BOARD_SCREWS) {
      k.cyl("nickel", x, 1.2, z, 3, t - 2.8, "y", 6);
      screw(k, x, t, z, "y", 1, 3.2);
    }
    // processor sockets under the heatsinks
    for (const [x, z] of o.cpu) k.box("nickel", x - 28, t, z - 42, 56, 5, 72, 0.5, 0.8);
    // voltage regulators in front of each processor
    for (const [x] of o.cpu)
      for (let i = 0; i < 6; i++) {
        const q = x - 30.6 + i * 10.4;
        k.box("grey", q, t, 289, 8.6, 7.4, 10.6, 0.7);
        k.chip("nickel", q + 1.6, t + 7.42, 291, 5.4, 0.05, 6.6);
        k.box("chip", q + 1.2, t, 278, 6, 1.1, 5.4, 0.2, 0);
        k.chip("chip", q + 1.2, t, 271.6, 6, 1.1, 4.6, 0.2);
        k.chip("grey", q + 7.6, t, 279, 1.6, 0.9, 1);
        k.chip("grey", q + 7.6, t, 282, 1.6, 0.9, 1);
      }
    // capacitors
    for (const [x, z] of [
      [158.6, 433],
      [168.4, 433],
      [178, 432],
      [158.8, 443.4],
      [168.6, 443.2],
      [200, 432],
      [200, 443],
    ])
      cap(k, x, t, z, 4.4, 11.5);
    for (const [x, z, r, h] of [
      [330, 652, 3.3, 8],
      [338, 660, 3.3, 8],
      [309, 640, 3.6, 9],
      [312, 652, 3, 7],
      [66, 452, 3, 7],
      [380, 436, 3.3, 8],
    ])
      cap(k, x, t, z, r, h);
    // iDRAC controller with its heatsink
    const [bx, bz, bw, bd] = o.bmc;
    k.box("chip", bx - 2, t, bz - 2, bw + 4, 2, bd + 4, 0.2, 0);
    k.box("finDark", bx, t + 2, bz, bw, 2, bd, 0.2);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) k.chip("finDark", bx + 0.8 + i * 4.4, t + 4, bz + 0.8 + j * 4.4, 3, 6, 3);
    k.solid(bx, t, bz, bw, 9, bd, 0.8);
    // riser sockets and other connectors
    for (const [x, z, l] of [
      [331.5, 512, 90],
      [331.5, 606, 40],
      [197.5, 478, 90],
      [197.5, 572, 34],
      [353.5, 520, 90],
    ]) {
      k.box("black", x, t, z, 7.4, 8, l, 0.5);
      k.chip("dark", x + 2.6, t + 8, z + 2, 2.2, 0.06, l - 4);
    }
    plug(k, "ivory", 54, t, 434, 18, 8, 11, 6, 2);
    plug(k, "ivory", 88, t, 438, 14, 9, 8, 4, 2);
    plug(k, "black", 26, t, 432, 20, 9, 10, 7, 2);
    plug(k, "black", 112, t, 434, 26, 8, 6, 12, 2);
    plug(k, "ivory", 246, t, 536, 10, 7, 14, 2, 4);
    plug(k, "black", 270, t, 530, 5, 6, 22, 1, 8);
    plug(k, "black", 281, t, 530, 5, 6, 22, 1, 8);
    k.box("black", 354, t, 452, 20, 7, 5, 0.4);
    k.box("black", 392, t, 508, 24, 5, 16, 0.4);
    k.box("nickel", 394, t + 5, 510, 20, 0.6, 12, 0.2, 0);
    for (let i = 0; i < 2; i++) k.box("nickel", 312, t + 2, 664 + i * 7, 10, 7, 5, 0.3);
    // chips
    for (const [x, z, w, d] of [
      [296, 520, 9, 9],
      [312, 506, 6, 10],
      [230, 542, 8, 8],
      [208, 545, 6, 6],
      [366, 546, 17, 17],
      [402, 560, 12, 18],
      [400, 584, 12, 18],
      [392, 528, 9, 9],
      [372, 634, 14, 10],
      [410, 616, 10, 10],
      [132, 446, 9, 6],
      [36, 446, 7, 7],
      [390, 484, 8, 8],
      [300, 436, 7, 7],
      [214, 640, 8, 8],
      [258, 434, 8, 6],
      [274, 434, 6, 6],
    ])
      chipQ(k, x, t, z, w, d);
    k.box("grey", 306, t, 612, 12, 8, 12, 0.7);
    k.box("grey", 412, t, 640, 10, 7, 10, 0.7);
    k.box("grey", 146, t, 434, 7, 6, 7, 0.6);
    // printed labels, release button
    k.label("top", 173, t + 0.06, 423.6, 12, 9, uv.flag);
    k.label("top", 262, t + 0.06, 423.4, 22, 10, uv.tag);
    k.cyl("blue", 312.6, t, 584, 7, 9, "y", 28, 6.6, 1);
    k.cyl("blue", 312.6, t + 9, 584, 5, 0.8, "y", 24, 4.4);
    // small parts, scattered with a fixed seed; kept away from sockets and heatsinks
    const r = rng(4),
      bad = [
        [84, 296, 82, 134],
        [285, 296, 82, 134],
        [30, 270, 58, 150],
        [168, 270, 116, 150],
        [364, 270, 58, 150],
        [216, 446, 78, 80],
        [206, 560, 98, 122],
      ];
    for (let i = 0; i < 1100; i++) {
      const x = 22 + r() * 404,
        z = 268 + r() * 408;
      if (
        (z > 455 && x < 195) ||
        (z > 626 && x < 306) ||
        bad.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3])
      )
        continue;
      const c = r(),
        w = 0.7 + r() * 1.5;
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
    for (let i = 0; i < 26; i++) {
      const x = 296 + r() * 126,
        z = 500 + r() * 170;
      k.chip("chip", x, t, z, 2.6 + r() * 3, 1.1, 2.6 + r() * 3, 0.15);
    }
  },
  heatsink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2;
    k.prism(
      "blackSoft",
      "xz",
      [
        [0, 4],
        [4, 0],
        [W - 4, 0],
        [W, 4],
        [W, D - 4],
        [W - 4, D],
        [4, D],
        [0, D - 4],
      ],
      0,
      4,
      0.6,
    );
    k.box("fin", 2, 4, 2, W - 4, 3, D - 4, 0.4);
    // front tower: horizontal plates with a screwdriver notch
    const plate = (e) => [
      [1 + e, 3],
      [3 + e, 1],
      [c - 7, 1],
      ...arc(c, 11, 7, PI, 0, 8),
      [c + 7, 1],
      [W - 3 - e, 1],
      [W - 1 - e, 3],
      [W - 1 - e, 50],
      [W - 3 - e, 52],
      [3 + e, 52],
      [1 + e, 50],
    ];
    for (let i = 0; i < Math.round((H - 12) / 2.14); i++)
      k.sheet("fin", "xz", plate(i % 2 ? 0.2 : 0), [], 9 + i * 2.14, 0.55, { solid: false });
    k.solid(1, 7, 1, c - 8, H - 11, 51);
    k.solid(c + 7, 7, 1, c - 8, H - 11, 51);
    k.solid(c - 7, 7, 19, 14, H - 11, 33);
    k.prism("nickel", "xz", plate(-0.3), H - 1.7, 1.5, 0.35, 0);
    for (const [x, z] of [
      [c - 25.4, 25.5],
      [c, 34],
      [c + 25.4, 25.5],
    ]) {
      k.cyl("copper", x, 6, z, 3.1, H - 6, "y", 18);
      k.cyl("copper", x, H, z, 3.6, 1.7, "y", 20, 3.1);
      k.cyl("copper", x, H + 1.7, z, 3.1, 0.7, "y", 20, 1.3);
    }
    // rear part: vertical fins
    const top = 27,
      z0 = 53,
      z1 = D - 2;
    k.solid(2, 7, z0, W - 4, top - 7, z1 - z0, 0.96);
    for (let i = 0; i < 38; i++) {
      const x = 2 + i * 1.92,
        mid = Math.abs(x - c) < 7.4;
      k.chip("fin", x, 7, z0, 0.5, top - 7, (mid ? 103 : z1) - z0);
      k.chip("fin", x, top - 0.45, z0, 1.35, 0.45, (mid ? 103 : z1) - z0);
    }
    for (const [z, d] of [
      [z0, 6],
      [95.6, 5.4],
      [112, 6],
    ])
      for (const [a, b] of z > 105
        ? [
            [2, c - 9.6],
            [c + 7.6, W - 2],
          ]
        : [[2, W - 2]]) {
        k.box("nickel", a, top - 0.1, z, b - a, 0.6, d, 0.15, 0);
        for (let i = 0; i < 3; i++) k.chip("fin", a, top + 0.48, z + d * (0.2 + i * 0.27), b - a, 0.12, 0.35);
      }
    // spring screws
    for (const [z, h] of [
      [115, 22],
      [11, 15],
    ]) {
      k.cyl("nickel", c, 4, z, 2.6, h, "y", 14);
      for (let i = 0; i < 6; i++) k.cyl("nickel", c, 7 + i * 2.1, z, 4.3, 0.9, "y", 18);
      k.cyl("nickel", c, 4 + h, z, 5.6, 3, "y", 26, 5.2);
      k.cyl("dark", c, 7.02 + h, z, 3.4, 0.1, "y", 6);
    }
    k.label("left", 0.6, 17, 98, 24, 11, uv.tag);
  },
  dimm(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      c = W / 2;
    k.box("socket", 0.3, 0, 3, W - 0.6, 7.4, D - 6, 0.4);
    k.box("socket", 0.5, 0, 1, W - 1, 13, 8, 0.6);
    k.box("socket", 0.5, 0, D - 9, W - 1, 13, 8, 0.6);
    for (const s of [0, 1]) {
      const z = s ? D - 3.4 : 3.4,
        tilt = o.filled ? 0 : 0.5;
      k.push({ at: [c, 6, z], rx: s ? tilt : -tilt });
      k.box(o.lever, -2, 0, -2.6, 4, 14.4, 5.2, 0.7, 0.7);
      k.box(o.lever, -2.6, 13, s ? -1.8 : -4, 5.2, 4.2, 5.8, 0.8, 0.7);
      k.pop();
    }
    if (!o.filled) {
      k.chip("dark", c - 0.9, 7.42, 9, 1.8, 0.06, D - 18);
      for (let i = 0; i < 20; i++) k.chip("gold", c - 1.7, 7.42, 11 + i * 6.2, 0.7, 0.05, 3.4);
      return;
    }
    const L = 133.35,
      z0 = (D - L) / 2;
    k.box("pcbDimm", c - 0.65, 3.6, z0, 1.3, 30, L, 0.12);
    for (const s of [-1, 1]) {
      const x = s < 0 ? c - 1.85 : c + 0.65;
      for (let i = 0; i < 9; i++)
        if (i !== 4) k.chip("chip", x, 13.4, z0 + 5 + i * 13.9, 1.2, 11.4, 9.6, 0.15);
      k.chip("chip", x, 15, z0 + 60, 1.2, 8, 13, 0.15);
      for (let i = 0; i < 22; i++)
        k.chip("grey", s < 0 ? c - 1.1 : c + 0.65, 27.4, z0 + 6 + i * 5.7, 0.5, 0.8, 1.5);
      k.chip("gold", s < 0 ? c - 0.72 : c + 0.62, 7.4, z0 + 5, 0.1, 1.6, L - 10);
    }
    k.label("left", c - 1.9, 22.4, z0 + 36, 36, 12, uv.dimm);
  },
  coveredsink(k, p) {
    const [W, H, D] = p.size;
    k.box("blackMat", 2, 0, 4, W - 4, 6, D - 8, 0.4);
    for (let i = 0; i < 17; i++) k.box("black", 3 + i * 3.9, 6, 3, 0.9, H - 9, D - 8, 0, 0);
    k.solid(3, 6, 6, W - 6, H - 9, D - 12, 0.8);
    k.box("black", 0, H - 3.4, 0, W, 3.4, D - 12, 0.7);
    k.prism(
      "blackSoft",
      "zy",
      [
        [D - 13, H - 0.6],
        [D, H - 9],
        [D, H - 12],
        [D - 13, H - 4],
      ],
      0,
      W,
      0.4,
    );
    k.box("black", 0, 4, 2, 1.6, H - 6, D - 6, 0.3);
    k.box("black", W - 1.6, 4, 2, 1.6, H - 6, D - 6, 0.3);
    k.box("blackSoft", 5, H - 0.1, 5, W - 10, 0.35, 0.8, 0.1, 0);
    k.sheet("blackSoft", "xz", rrect(6, D - 24, 7, 9, 1), [rrect(7, D - 23, 5, 7, 0.6)], H, 0.25, {
      solid: false,
    });
  },
  cardguide(k, p) {
    const [W, H, D] = p.size;
    k.sheet(
      "black",
      "xy",
      [
        [0, 0],
        [W, 0],
        [W, H - 12],
        [W - 14, H],
        [96, H],
        [96, H - 11],
        [82, H - 11],
        [82, H],
        [50, H],
        [50, H - 11],
        [36, H - 11],
        [36, H],
        [6, H],
        [0, H - 6],
      ],
      [rrect(12, 8, 46, 14, 1), rrect(74, 8, 46, 14, 1)],
      10,
      2,
    );
    for (const x of [2, 34, 58, 80, 104, W - 4]) k.box("black", x, 0, 2, 2, H - 14, 9, 0.3);
    k.box("black", 0, H - 15, 1, W, 1.6, 10, 0.3);
    k.box("blackMat", 0, 0, 1, W, 3, D - 2, 0.3);
    for (const x of [38, 84])
      k.prism(
        "black",
        "zy",
        [
          [4, H - 12],
          [12, H - 2],
          [12, H - 14],
        ],
        x,
        10,
        0.3,
        0,
      );
  },
  coincell(k, p, uv) {
    const [W, , D] = p.size,
      c = W / 2;
    k.cyl("blackMat", c, 0, c, 10.6, 3.4, "y", 30, 10.6, 1);
    k.cyl("nickel", c, 3.4, c, 10, 2.2, "y", 40);
    k.cyl("nickel", c, 5.6, c, 8.6, 0.3, "y", 36, 8.3);
    k.label("top", c, 5.95, c, 13, 13, uv.bat);
    for (const s of [0, 1]) {
      k.push({ at: [c, 0, c], ry: s * PI + PI / 2 });
      k.prism(
        "ivory",
        "xz",
        [...arc(0, 0, 12.6, -0.8, 0.8, 8), ...arc(0, 0, 10.7, 0.8, -0.8, 8)],
        0,
        5.4,
        0.4,
      );
      k.box("ivory", 9.4, 5, -3, 4.4, 1.4, 6, 0.4);
      k.pop();
    }
    void D;
  },
  usbport(k, p) {
    if (p.opt.inside) {
      const [W, H, D] = p.size;
      k.push({ at: [W / 2, H, D / 2], rx: PI / 2 });
      for (const s of [-1, 1]) {
        k.push({ at: [0, s * 3.8, 0] });
        usbA(k, "ivory");
        k.pop();
      }
      k.pop();
      k.solid(0, 0, 0, W, H, D);
      return;
    }
    const [W, H, D] = p.size;
    for (const y of [H / 2 - 4.2, H / 2 + 4.2]) rear(k, W / 2, y, D, () => usbA(k));
    k.box("nickel", 0, 0, 0, W, H, D - 11, 0.3);
  },
  perc(k, p, uv) {
    const [W, H, D] = p.size,
      y = 11.6;
    k.sheet(
      "pcb",
      "xz",
      [
        [2, 3],
        [W - 2, 3],
        [W - 2, D - 3],
        [2, D - 3],
      ],
      [circle(6, 8, 1.8, 10), circle(6, D - 8, 1.8, 10)],
      y,
      1.6,
    );
    k.box("black", 12, 0, 20, 60, y, 8, 0.4);
    k.box("black", 12, 0, 44, 60, y, 8, 0.4);
    k.box("alu", 11, y + 2.6, 11, 48, 3, 50, 0.4);
    for (let i = 0; i < 12; i++) k.box("alu", 11.4 + i * 4.24, y + 5, 11, 1, H - y - 6, 50, 0.2, 0);
    k.solid(11, y + 5, 11, 48, H - y - 6, 50, 0.85);
    k.box("ivory", 12, H - 1.1, 29, 46, 0.5, 15, 0.1, 0);
    k.label("top", 35, H - 0.55, 36.5, 46, 14.6, uv.raid);
    k.box("black", 64, y + 1.6, 13, 30, 12, 46, 1.1);
    k.box("blackSoft", 66, y + 13.4, 17, 26, 0.8, 38, 0.3, 0);
    k.label("top", 80, y + 14.25, 30, 13, 13, uv.cpu);
    k.tube(
      "wire",
      [
        [70, y + 7, 13],
        [66, y + 9, 6],
        [70, y + 6, 0],
        [80, 6, -2],
      ],
      1.5,
      { occ: 0 },
    );
    k.box("blue", 30, y + 1.6, 2, 9, 8, 7, 0.8);
    k.box("blue", 28, y + 8, 0, 13, 2.4, 5, 0.7, 0);
    k.box("blue", 18, y + 1.6, D - 9, 10, 8, 7, 0.8);
    k.box("blue", 16, y + 8, D - 5, 14, 2.4, 6, 0.7, 0);
    const r = rng(9);
    for (let i = 0; i < 70; i++) {
      const x = 4 + r() * 58,
        z = 4 + r() * 60;
      if (x > 10 && x < 60 && z > 10 && z < 62) continue;
      k.chip(r() < 0.6 ? "chip" : "grey", x, y + 1.6, z, 0.8 + r() * 2.4, 0.8, 0.8 + r() * 2);
    }
    for (const z of [8, D - 8]) k.cyl("gold", 6, y + 1.6, z, 2.6, 0.3, "y", 14);
  },
  sassocket(k, p, uv) {
    const [W, , D] = p.size;
    k.box("black", 2, 0, 12, W - 4, 11, D - 13, 0.5);
    k.box("nickel", 4, 3, 5, W - 8, 13, 16, 0.6);
    k.box("black", 5, 5, -2, W - 10, 9, 9, 0.8);
    k.box("blackSoft", 6, 16, 6, W - 12, 1.4, 10, 0.4);
    k.label("top", W / 2, 17.5, 11, 10, 7.4, uv.flag, 0);
  },
  ndc(k, p, uv) {
    const [W, H, D] = p.size,
      X = -p.pos[0],
      Z = -p.pos[2],
      y = 1.4;
    k.sheet(
      "pcb",
      "xz",
      [
        [1, 9],
        [14, 9],
        [16, 3],
        [30, 3],
        [32, 9],
        [78, 9],
        [80, 1],
        [95, 1],
        [95, 104],
        [1, 104],
      ],
      [circle(24.5, 6.8, 1.8, 10), circle(87, 6, 1.8, 10)],
      y,
      1.6,
    );
    k.box("black", 20, -7, 14, 50, 7.6, 7, 0.4);
    k.box("blackSoft", 1, 6, 11, 92, 1.6, 105.5, 0.4);
    for (const [a, b, c, d] of [
      [1, 11, 92, 1.4],
      [1, 11, 1.4, 90],
      [91.6, 11, 1.4, 90],
    ])
      k.box("blackSoft", a, y + 1.6, b, c, 3.4, d, 0.2, 0.6);
    for (const [x, z] of [
      [24.5, 7],
      [87, 6],
    ]) {
      k.cyl("blue", x, y + 1.6, z, 5.2, 4.6, "y", 26, 5, 1);
      k.cyl("blue", x, y + 6.2, z, 5, 0.6, "y", 26, 4.2);
      k.chip("cableBlue", x - 2.6, y + 6.75, z - 0.4, 5.2, 0.1, 0.8);
      k.chip("cableBlue", x - 0.4, y + 6.75, z - 2.6, 0.8, 0.1, 5.2);
    }
    k.cyl("blue", 219 + X, 7.6, 610 + Z, 4.6, 0.25, "y", 26);
    k.sheet(
      "cableBlue",
      "xz",
      circle(219 + X, 610 + Z, 3.2, 24),
      [circle(219 + X, 610 + Z, 2.5, 24)],
      7.9,
      0.06,
      { solid: false },
    );
    k.label("top", 70, 7.66, 36, 24, 33.6, uv.ndcL);
    k.label("top", 17, 7.66, 24, 12, 20.3, uv.ndcS);
    k.label("top", 63, 7.66, 80, 11.6, 19.6, uv.ndcS, 2);
    const u = [153, 177, 199, 223].map((q) => 444 - q + X);
    u.forEach((x, i) => {
      rear(k, x, -3, D, () => rj45(k));
      k.label("top", x, 7.66, 107, 3.4, 4.2, uv["p" + (i + 1)], 2);
    });
    k.box("nickel", u[3] - 9, -9.8, 105, u[0] - u[3] + 18, 13.6, 13, 0.4);
  },
  boardhandle(k, p) {
    const [W, H, D] = p.size;
    k.prism(
      "blue",
      "xy",
      [
        [3.6, 0],
        [11.4, 0],
        [11.4, H - 11],
        [W, H - 7],
        [W, H],
        [0, H],
        [0, H - 7],
        [3.6, H - 11],
      ],
      1,
      D - 2,
      1.2,
    );
    k.box("cableBlue", 4, H - 0.1, 3, W - 8, 0.2, D - 6, 0, 0);
    k.box("blue", 2, 0, 0, 11, 3, D, 0.8);
  },

  // ---------------------------------------------------------------- risers
  riser(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      f = o.face,
      x = f < 0 ? 12 : 0.6,
      [z0, z1] = o.board,
      sx = f < 0 ? x - 10.6 : x + 1.6;
    k.sheet(
      "pcb",
      "zy",
      [
        [z0, 6],
        [z0 + 8, 6],
        [z0 + 8, 0],
        [z0 + 100, 0],
        [z0 + 100, 6],
        [z1, 6],
        [z1, H - 2],
        [z0, H - 2],
      ],
      [],
      x,
      1.6,
    );
    const r = rng(D);
    for (let i = 0; i < 90; i++)
      k.chip(
        r() < 0.5 ? "chip" : "grey",
        f < 0 ? x + 1.6 : x - 0.8,
        10 + r() * (H - 18),
        z0 + 4 + r() * (z1 - z0 - 8),
        0.8,
        0.8 + r() * 1.6,
        0.8 + r() * 2.4,
      );
    for (const [z, y] of o.slots) {
      k.box("black", sx, y - 3.8, z, 10.6, 7.6, 89, 0.5);
      k.chip("dark", f < 0 ? sx - 0.04 : sx + 10.55, y - 1, z + 2, 0.1, 2, 85);
      k.box("black", sx + (f < 0 ? -1.5 : 8), y - 3, z - 3.4, 4, 6, 4, 0.4, 0);
    }
    if (!o.label) {
      k.box("black", f < 0 ? 4 : 0, H - 3, z0, 9, 3, z1 - z0, 0.5);
      return;
    }
    // top rail: PCB edge showing in a groove, wide block with the name at the rear end
    k.box("black", x - 4.6, H - 6, z0 - 1, 4, 6, z1 - z0 + 2, 0.5);
    k.box("black", x + 2, H - 6, z0 - 1, 3, 6, z1 - z0 + 2, 0.5);
    k.box("steelLight", x + 0.2, H - 2.1, z0 + 24, 1.2, 0.6, z1 - z0 - 26, 0.1, 0);
    k.prism(
      "black",
      "xz",
      [
        [1, D - 33],
        [W, D - 33],
        [W, D - 0.5],
        [1, D - 0.5],
      ],
      H - 8,
      8.4,
      0.7,
    );
    k.label("top", W / 2 + 0.6, H + 0.43, D - 17, 25, 7.4, uv[o.label], 3);
    k.prism(
      "black",
      "xz",
      [
        [2, z0 + 12],
        [6, z0 - 4],
        [W, z0 - 4],
        [W, z0 + 34],
        [9, z0 + 34],
        [2, z0 + 26],
      ],
      H - 9.2,
      9.6,
      0.7,
    );
    k.cyl("blue", W - 4, H + 0.4, z0 + 25, 2.4, 0.3, "y", 20);
    if (o.power) {
      plug(k, "ivory", 1, H - 14, z0 - 2, 10, 13, 18, 2, 4);
    }
  },
  risercage(k, p) {
    const [W, H, D] = p.size,
      X = -p.pos[0],
      Z = -p.pos[2],
      q = (a) => a.map(([x, z]) => [x + X, z + Z]);
    const holes = [circle(369 + X, 637 + Z, 13.4, 34), circle(369 + X, 515 + Z, 13.4, 34)];
    k.sheet(
      "steelLight",
      "xz",
      q([
        [350, 494],
        [431, 494],
        [431, 513],
        [424, 522],
        [386, 543],
        [386, 606],
        [424, 652],
        [431, 658],
        [431, 676],
        [425, 676],
        [425, 684],
        [416, 684],
        [416, 680],
        [356, 680],
        [356, 686],
        [350, 686],
      ]),
      holes,
      H - 1.2,
      1.2,
    );
    for (const z of [637, 515]) {
      k.sheet(
        "blue",
        "xz",
        arc(369 + X, z + Z, 15.6, -PI * 0.42, PI * 0.42, 14)
          .concat(arc(369 + X, z + Z, 14, PI * 0.42, -PI * 0.42, 14))
          .map(([a, b]) => [a, b]),
        [],
        H,
        0.12,
        { solid: false },
      );
    }
    k.sheet(
      "steelLight",
      "zy",
      [
        [14, 2],
        [D - 1, 2],
        [D - 1, H],
        [14, H],
        [14, 40],
        [22, 32],
        [22, 16],
        [14, 8],
      ],
      [rrect(60, 40, 46, 16, 4), circle(180, 60, 2.4, 14)],
      0.6,
      1.1,
    );
    k.box("steelLight", W - 1, H - 7, 14, 1.1, 7, 18, 0.2, 0.5);
    k.box("steelLight", W - 1, H - 7, 178, 1.1, 7, 16, 0.2, 0.5);
    k.box("steelLight", 36, H - 6, 62, 1.1, 5, 64, 0.2, 0.4);
    for (const [x, z] of [
      [422, 500],
      [424, 668],
      [360, 672],
      [408, 672],
    ])
      screw(k, x + X, H, z + Z, "y", 1, 1.8);
    k.chip("dark", 418 + X, H - 0.02, 498 + Z, 5, 0.05, 1.6);
    // black bracket at the front end
    k.box("black", 0, H - 15, 1, W - 2, 15, 3, 0.5);
    k.box("black", 0, H - 3, 0, W + 4, 3, 14, 0.7);
    k.box("black", 8, H - 16, 3, W - 16, 2, 10, 0.4);
    for (const x of [4, 28, 50]) k.box("black", x, H - 15, 3, 2, 13, 9, 0.3, 0.5);
    k.box("black", 0, 4, 2, 5, H - 18, 8, 0.6);
    k.cyl("blue", 417 + X, H, 487 + Z, 4.6, 0.3, "y", 26);
    k.box("black", W - 14, 6, 2, 10, H - 38, 6, 0.5);
  },
  intrusion(k, p) {
    const [W, H, D] = p.size;
    k.box("black", 0, 0, 0, W, H - 1.6, D, 0.5);
    k.box("grey", W / 2 - 1.2, H - 1.8, 1, 2.4, 2.2, D - 2, 0.5, 0);
  },

  // ---------------------------------------------------------------- power
  psucage(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt;
    k.sheet("steelLight", "xz", rect(0, 23, W, D - 23), [rrect(105, 186, 38, 16, 1.4)], H - 1.2, 1.2);
    k.box("dark", 104, H - 2, 185, 40, 0.4, 18, 0, 0);
    k.box("blackMat", 108, H - 1.7, 188, 32, 0.5, 11, 0.2, 0);
    for (const x of [0, 91.4, W - 1.2]) k.box("steel", x, 0, 8, 1.2, H - 1, D - 8, 0.2, 1);
    if (o.cover) {
      const [cx, cz, cw, cd] = o.cover;
      k.prism("blackMat", "xz", rrect(cx, cz, cw, cd, 1, 2), H, 0.5, 0.2, 0);
      k.label("top", o.label[0], H + 0.55, o.label[1], o.label[2], o.label[3], uv.psumap);
    }
    for (const [x, z, w, d] of [
      [46, 160, 40, 4],
      [150, 160, 30, 4],
      [58, 178, 30, 4],
      [16, 176, 34, 26],
      [150, 196, 26, 4],
    ])
      rib(k, "steelLight", x, H, z, w, d, 0.6);
    k.box("steelLight", -1, H, D - 14, W + 2, 1.4, 13, 0.4);
    for (const x of [18, 60, 120, 168]) screw(k, x, H + 1.4, D - 8, "y", 1, 2.4);
    k.box("dark", 124, H + 0.02, 164, 2, 0.05, 1.4, 0, 0);
    k.box("dark", 129, H + 0.02, 164, 2, 0.05, 1.4, 0, 0);
    // front end: black lattice in front of the power distribution board
    k.sheet("black", "xy", rect(0, 0, W, H - 1), grid(2, 2, W - 4, H - 5, 14, 3, 10.6, 10.6, 0.8), 3, 2.4, {
      solid: false,
    });
    k.solid(0, 0, 3, W, H - 1, 2, 0.45);
    k.box("black", 0, H - 2.4, 2, W, 2.6, 21, 0.5);
    for (const x of [8, 62, 116, 170]) k.box("blackSoft", x, H + 0.1, 4, 12, 0.5, 16, 0.2, 0);
    k.box("pcb", 2, 3, 12, W - 4, H - 9, 1.6, 0);
    const r = rng(3);
    for (let i = 0; i < 26; i++)
      k.chip(
        r() < 0.5 ? "chip" : "maroon",
        6 + r() * (W - 14),
        6 + r() * 26,
        8.4,
        3 + r() * 5,
        3 + r() * 5,
        3.6,
        0.3,
      );
  },
  // the bay of the two drives over the power supplies: covers, their board and its plugs
  rearbay(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      y = H;
    k.box("steelLight", 0, 0, 4, W, 1.2, D - 5, 0.2, 0.6);
    k.box("steelLight", 27.6, 1, 52, 1.2, H - 1, D - 53, 0.2, 0.6);
    k.box("steelLight", W - 1.2, 1, 52, 1.2, H - 1, D - 53, 0.2, 0.6);
    // folded partition between the two drives
    k.box("steelLight", 108, 1, 62, 1.2, H + 1.6, D - 63, 0.2, 0.7);
    k.box("steelLight", 108, y + 1.6, 62, 6.6, 1, D - 63, 0.3, 0.6);
    for (const z of [80, 118, 156, 190]) k.box("dark", 110, y + 2.62, z, 3, 0.05, 5, 0, 0);
    const film = (x0, x1, cuts) => {
      k.sheet("steelLight", "xz", rect(x0 - 2, 70, x1 - x0 + 4, D - 72), [], y - 1, 1);
      k.sheet("blackSoft", "xz", rect(x0, 71.6, x1 - x0, D - 85), cuts.map((c) => rrect(...c, 0.8, 2)), y, 0.5, {
        solid: false,
      });
    };
    film(30.6, 107.6, [
      [74, 160, 15, 18],
      [48.5, 131, 12.2, 19],
    ]);
    film(115.6, W - 2.4, [
      [134, 160, 13, 18],
      [159, 160, 15, 18],
      [133, 131, 12.2, 19],
      [116, 165, 10, 3.4],
    ]);
    k.label("top", 68.5, y + 0.56, 112, 61, 67, uv.psumap);
    for (const x of [44, 98, 126, 180]) screw(k, x, y + 0.5, D - 9, "y", 1, 1.7);
    // board: an L around the lock of the card holder
    const yb = y - 6,
      t = yb + 1.6;
    k.sheet(
      "pcb",
      "xz",
      [
        [93.6, 4],
        [W - 3, 4],
        [W - 3, 78],
        [29, 78],
        [29, 49],
        [93.6, 49],
      ],
      [],
      yb,
      1.6,
    );
    const r = rng(17);
    for (let i = 0; i < 120; i++) {
      const x = 32 + r() * (W - 40),
        z = 8 + r() * 58;
      if (x < 97 && z < 53) continue;
      k.chip(r() < 0.45 ? "chip" : r() < 0.6 ? "grey" : "gold", x, t, z, 0.8 + r() * 2.4, 0.7, 0.8 + r() * 1.8);
    }
    for (const [x, z, w, d] of [
      [150, 40, 7, 7],
      [128, 46, 5, 5],
      [170, 52, 6, 6],
      [104, 58, 6, 5],
      [172, 20, 8, 6],
      [78, 56, 5, 5],
    ])
      chipQ(k, x, t, z, w, d);
    k.box("nickel", 135.6, t, 5, 18, 7, 21, 0.5);
    k.box("chip", 135, t, 21, 19.2, 7.6, 6, 0.4, 0);
    k.box("sticker", 121, t, 24, 8, 0.1, 6, 0, 0);
    k.box("sticker", 94.6, t, 41, 12, 0.1, 9, 0, 0);
    k.cyl("lime", 127, t, 34.6, 3, 0.1, "y", 16);
    plug(k, "ivory", 99, t, 27, 18, 9, 7, 8, 2);
    k.box("black", 90, t + 1, 28, 14, 7, 6, 0.6);
    k.box("nickel", 111.6, yb - 8, 17.4, 6, 9.6, 6, 0.4, 0);
    k.cyl("blue", 114.6, t, 20.4, 4.4, 7, "y", 24);
    cap(k, 34.6, t, 56, 4, 11);
    cap(k, 118, t, 56, 4, 10);
    for (const x of [48, 116]) k.box("black", x, t, 68, 34, 5, 8, 0.5);
    k.box("black", 40, t, 52, 14, 8, 9, 0.5);
    void o;
  },
  // card slot at the back: a small board with the metal socket, the slot looks to the rear
  cardslot(k, p) {
    const [W, H, D] = p.size;
    k.box("pcb", 0, 0, 0, W, 1.6, D - 2, 0.2);
    k.box("nickel", 7, 1.6, D - 34, 26.6, 3, 32, 0.4);
    k.box("cableBlue", 9, 2, D - 9, 22.6, 2, 7.6, 0.2, 0);
    k.box("black", 6, 1.6, 3, 27, H - 2, 8, 0.6);
    for (let i = 0; i < 10; i++) k.chip("gold", 8.6 + i * 2.4, 1.6, 11, 1, 0.5, 3);
    for (const [x, z] of [
      [3.6, 10],
      [W - 4, D - 12],
    ])
      screw(k, x, 1.6, z, "y", 1, 2.6);
  },
  psu(k, p, uv) {
    const [W, H, D] = p.size,
      z = D;
    k.box("steel", 0, 0, 0, W, H, D - 15, 0.7);
    k.sheet("steel", "xy", rect(0, 0, W, H), [rect(1, 1, W - 2, H - 2)], D - 15, 13.6);
    k.sheet(
      "steelLight",
      "xy",
      rrect(0, 0, W, H, 1, 2),
      [circle(24.6, 20, 18.6, 40), rrect(50, 5, 30, 30, 2)],
      D - 1.4,
      1.4,
    );
    // fan side
    k.cyl("dark", 24.6, 20, D - 14, 18.6, 0.6, "z", 36);
    k.sheet("black", "xy", circle(24.6, 20, 19.4, 40), [circle(24.6, 20, 18.4, 40)], D - 13, 11.8, {
      solid: false,
    });
    k.cyl("black", 24.6, 20, D - 12, 9, 8, "z", 28);
    for (let i = 0; i < 7; i++) {
      k.push({ at: [24.6, 20, D - 7], rz: (i / 7) * PI * 2 });
      k.push({ at: [8, 0, 0], rx: 0.75 });
      k.box("blackSoft", 0, -4.6, -0.5, 10, 9.2, 1, 0.3, 0);
      k.pop();
      k.pop();
    }
    for (let i = 0; i < 4; i++) {
      k.push({ at: [24.6, 20, D], rz: PI / 4 + (i * PI) / 2 });
      k.box("nickel", 7, -1.2, -0.2, 15.4, 2.4, 1, 0.4, 0);
      k.pop();
    }
    k.cyl("black", 24.6, 20, D - 0.4, 9, 1.8, "z", 34, 8.6);
    if (!p.opt?.plain) k.label("back", 24.6, 20, D + 1.44, 16.4, 16.4, uv.watt);
    for (const [a, b] of [
      [-15.6, -15.6],
      [15.6, -15.6],
      [-15.6, 15.6],
      [15.6, 15.6],
    ])
      screw(k, 24.6 + a, 20 + b, D + 0.5, "z", 1, 2.7);
    // mains inlet
    k.box("black", 50.4, 5.4, D - 12, 29.2, 29.2, 12.4, 0.6);
    k.box("dark", 53, 9, D + 0.36, 24, 20, 0.1, 0, 0);
    k.prism(
      "black",
      "xy",
      [
        [55, 10.6],
        [75, 10.6],
        [75, 23.6],
        [70.4, 27.6],
        [59.6, 27.6],
        [55, 23.6],
      ],
      D - 1.4,
      2.2,
      0.3,
      0,
    );
    for (const [a, b] of [
      [65, 22.4],
      [59.4, 17],
      [70.6, 17],
    ])
      k.box("nickel", a - 1, b - 2.4, D + 0.6, 2, 4.8, 0.3, 0, 0);
    k.cyl("ledGreen", 47, 34.6, D, 1.3, 0.5, "z", 14);
    // orange release latch and clear handle with its strap
    k.prism(
      "orange",
      "zy",
      [
        [D - 1, 8],
        [D + 13, 5],
        [D + 18, 8],
        [D + 18, 20],
        [D + 13, 24],
        [D - 1, 24],
      ],
      80.6,
      3,
      0.8,
    );
    k.prism("orange", "xy", rrect(76.4, 7, 9, 15, 2), D + 14, 3.4, 0.8);
    k.prism(
      "clear",
      "zy",
      [
        [D, 3],
        [D + 3, 3],
        [D + 20, 9],
        [D + 34, 9],
        [D + 38, 13],
        [D + 38, 23],
        [D + 34, 27],
        [D + 20, 27],
        [D + 3, 37],
        [D, 37],
      ],
      42.6,
      2.6,
      0.6,
      0,
    );
    k.prism(
      "clear",
      "xy",
      [
        [36, 4],
        [48, 4],
        [48, 36],
        [36, 36],
      ],
      D,
      1.2,
      0.3,
      0,
    );
    k.prism("blackSoft", "zy", rrect(D + 23, 7, 13, 22, 4, 4), 39, 10, 1.8);
    for (let i = 0; i < 6; i++) k.chip("dark", 4 + i * 6, H - 0.02, 10, 3, 0.05, 20);
    k.box("gold", 14, 8, -9, 58, 1.6, 9, 0.1, 0);
  },
  cardholder(k, p) {
    const [W, H, D] = p.size;
    k.box("blackSoft", 0, 0, 0, W, 2, D, 0.6);
    k.box("blackSoft", 0, 2, 2, 3, H - 6, D - 4, 0.6);
    k.box("blackSoft", 2, 2, 4, 30, 14, 9, 0.7);
    k.prism(
      "blackSoft",
      "xz",
      [
        [30, 20],
        [68, 20],
        [70, 23],
        [70, 50],
        [67, 53],
        [30, 53],
      ],
      2,
      24,
      1,
    );
    k.sheet(
      "black",
      "xz",
      rrect(33, 24, 33, 25, 1.4),
      [rrect(36, 27, 14, 11, 1), circle(58, 42, 2.4, 14)],
      26,
      1.2,
      { solid: false },
    );
    k.box("black", 35, 26, 27, 14, 5, 6, 0.8, 0);
    k.cyl("blue", 58, 26.1, 31, 2.4, 0.3, "y", 18);
    k.push({ at: [14, 2, 1], ry: -0.67 });
    k.box("blackSoft", 0, 0, 0, 30, 25, 2.2, 0.5);
    k.pop();
    k.box("blackSoft", 62, 2, 52, 26, 22, 3, 0.6);
    k.box("steelLight", 66, 2, 5, 20, 6, 14, 0.5);
    k.box("blackSoft", 4, 2, 58, 58, 10, 2.6, 0.5);
    k.prism(
      "blue",
      "zy",
      [
        [52, 14],
        [56, 14],
        [66, 30],
        [66, 33],
        [62, 33],
      ],
      8,
      4,
      0.7,
    );
  },

  // ---------------------------------------------------------------- cables
  cableguide(k, p, uv) {
    const [W, H, D] = p.size,
      s = p.opt.side,
      a = s < 0 ? 0 : W - 1.6,
      z = D - 2;
    k.box("blackMat", a, 2, 2, 1.6, H - 6, z - 2, 0.3);
    k.box("blackMat", 0, 0, 2, W, 1.6, z - 2, 0.3);
    k.box("blackMat", s < 0 ? 0 : W - 4, H - 6, 2, 4, 2, z - 2, 0.4);
    for (const q of [16, 74, 132])
      if (q < D - 12) {
        k.box("blackMat", s < 0 ? W - 1.8 : 0, 30, q, 1.6, 12, 9, 0.4);
        k.box("blackMat", 0, 40.4, q, W, 1.8, 9, 0.4);
      }
    if (s < 0) k.box("blue", W - 3.4, H - 9, 32, 3.4, 11, 36, 0.8);
    void uv;
  },
  cable(k, p) {
    for (const r of p.opt.runs) k.tube(r.m, r.p, r.r, { seg: 10, step: 5, flat: r.flat || 1, occ: 0.6 });
  },

  // ---------------------------------------------------------------- parts that can be taken off (absolute coordinates)
  cover(k, p, uv) {
    const [W] = p.size,
      o = p.opt,
      y = 86.85,
      [z0, z1] = o.z,
      L = o.latch;
    k.sheet(
      "coverSteel",
      "xz",
      rect(-1.5, z0, W + 3, z1 - z0),
      [rrect(L[0], L[1], L[2], L[3], 1.6, 3)],
      y,
      0.9,
    );
    for (const s of [0, 1]) {
      // folded sides with a small bead, slots where the chassis hooks grab
      const x = s ? W + 0.5 : -1.5;
      k.box("coverSteel", x, 76.6, z0, 1, y - 76.4, z1 - z0, 0.3, 0.7);
      k.box("coverSteel", s ? W + 1.3 : -1.9, 79.6, z0 + 2, 0.6, 1, z1 - z0 - 4, 0.25, 0);
      for (const z of o.hooks)
        for (const a of [-5, 9]) k.chip("dark", s ? W + 1.46 : -1.54, 83.4, z + a, 0.08, 1.7, 3.6);
    }
    k.box("coverSteel", 0, 82.4, z1 - 1, W, y - 82.2, 1, 0.3, 0);
    k.box("coverSteel", 0, y - 1.6, z0 + 0.2, W, 1.8, 0.8, 0.2, 0);
    // latch: black tray, flush lever, coin lock, finger hole
    const [x, z, w, d] = L;
    k.box("blackMat", x - 1, y - 4, z - 1, w + 2, 3.6, d + 2, 0.4, 0);
    k.prism("black", "xz", rrect(x + 0.7, z + 6.4, w - 1.4, d - 7.1, 1.6), y - 1.4, 2.2, 0.5, 0);
    k.box("black", x + 0.7, y - 1.6, z + 0.7, w - 1.4, 2.2, 1.4, 0.3, 0);
    k.chip("dark", x + 2.4, y - 0.38, z + 2.2, w - 4.8, 0.1, 4);
    k.cyl("black", x + w / 2, y + 0.5, z + 25, 5, 0.5, "y", 28);
    k.cyl("nickel", x + w / 2, y + 0.6, z + 25, 3.4, 0.6, "y", 24, 3.2);
    k.chip("dark", x + w / 2 - 2.6, y + 1.18, z + 24.6, 5.2, 0.06, 0.8);
    k.label("top", x + w / 2 - 9.4, y + 0.84, z + 25, 4, 4.6, uv.lockOn);
    k.label("top", x + w / 2 + 9.4, y + 0.84, z + 25, 4, 4.6, uv.lockOff);
    k.box("black", x + 3, y + 0.5, z + d - 6, w - 6, 0.5, 1, 0.2, 0);
  },

  // ---------------------------------------------------------------- rear
  rearwall(k, p, uv) {
    const [W, H, T] = p.size,
      o = p.opt,
      holes = o.openings.map(([x, y, w, h]) => rrect(x, y, w, h, 0.8, 2));
    for (const s of o.slots) holes.push(rect(s.x, s.y, s.w, s.h));
    for (const [x, y, w, h, nx, ny, a, b = a] of o.vents) holes.push(...grid(x, y, w, h, nx, ny, a, b, 0.4));
    for (const x of [436.5])
      for (const y of [83, 66, 63, 45, 42, 24]) holes.push(rect(x - 1.6, y - 1.6, 3.2, 3.2));
    tiled(k, "steelLight", "xy", o.tiles, holes, 0, T);
    for (const [a, b, c, d] of [
      [0, 0, 4, 87],
      [186, 0, 22, 87],
      [208, 0, 236, 7],
      [208, 23, 150, 20],
      [208, 83, 236, 4],
      [4, 83, 204, 4],
      [4, 43, 88, 3],
      [428, 7, 16, 80],
    ])
      k.solid(a, b, 0, c, d, T, 0.8);
    k.box("steelLight", 0, H - 1.2, -9, W, 1.2, 9, 0.3, 0.6);
    k.box("steelLight", 0, 0, -12, W, 1.6, 12, 0.3, 0);
    // slot covers: a pressed panel with a row of square holes, 2 x 2 holes at the clamp end
    for (const s of o.slots) {
      const low = s.n < 4,
        c = s.y + s.h / 2,
        e = low ? s.x + s.w - 8.6 : s.x + 2.4,
        a = low ? s.x + 4 : s.x + 14,
        w = low ? s.w - 17 : s.w - 26,
        n = low ? 8 : 13;
      k.sheet(
        "steelLight",
        "xy",
        rect(s.x + 0.4, s.y + 0.4, s.w - 0.8, s.h - 0.8),
        [...grid(e, c - 5, 7, 10, 2, 2, 2.7, 3.4, 0.2), rrect(a, c - 5.4, w, 10.8, 3, 4)],
        -0.8,
        1,
        { occ: 0.9 },
      );
      k.sheet(
        "steelLight",
        "xy",
        rrect(a - 0.4, c - 5.8, w + 0.8, 11.6, 3.2, 4),
        grid(a + 3, c - 2, w - 6, 4, n, 1, 3.5, 3.7, 0.2),
        -0.2,
        1.2,
        { solid: false, soft: 1 },
      );
      k.box("steelLight", low ? s.x + s.w - 1 : s.x - 6, s.y + 3, -7, low ? 1 : 6, s.h - 6, 6, 0.3, 0.3);
    }
    for (const [n, x, y, w, h] of o.labels) k.label("back", x, y, T + 0.05, w, h, uv[n]);
    // blue latches that clamp the full-height covers
    for (const l of o.latches) {
      const one = !l.b,
        low = one ? 63 : 43,
        up = one ? 21 : 0;
      k.sheet(
        "steelLight",
        "xy",
        rect(l.x, low, 21.4, 86 - low),
        [
          rect(l.x + 14.6, 72, 3.4, 11),
          ...(one ? [] : [rect(l.x + 14.6, 51, 3.4, 11)]),
          ...(one ? [69] : [69, 47.4]).flatMap((y) => [
            rect(l.x + 4.2, y, 3.2, 2.6),
            rect(l.x + 9, y, 3.2, 2.6),
          ]),
        ],
        T + 0.2,
        1,
        { solid: false },
      );
      k.box("cableBlue", l.x + 14, 50 + up, T - 0.6, 4.6, 34 - up, 0.7, 0, 0);
      k.label("back", l.x + 7.8, 77.6, T + 1.25, 5.6, 6.6, uv[l.a]);
      if (!one) k.label("back", l.x + 7.8, 56.4, T + 1.25, 5.6, 6.6, uv[l.b]);
      k.prism(
        "blue",
        "xz",
        [
          [l.x + 1.6, -17],
          [l.x + 15, -17],
          [l.x + 15, 6],
          [l.x + 10, 6],
          [l.x + 10, 9.4],
          [l.x + 1.6, 9.4],
        ],
        82.4,
        4.2,
        0.8,
      );
      k.box("blue", l.x + 2, 66, -15, 12, 18, 4, 0.7);
      k.prism(
        "blue",
        "zy",
        [
          [T, 42 + up],
          [T + 4, 38 + up],
          [T + 5, 40 + up],
          [T + 3, 52 + up],
          [T, 54 + up],
        ],
        l.x + 0.4,
        3,
        0.4,
        0,
      );
    }
    // names of the power supplies: the sign beside the number, or above it
    if (o.supplies)
      o.supplies.forEach(([x, y, y2], i) => {
        const u = uv["psu" + (i + 1)];
        k.label("back", x, y, T + 0.05, 7, 7.2, piece(u, [0, 0, 0.415, 1]));
        k.label("back", x, y2, T + 0.05, 5.6, 6.4, piece(u, [0.45, 0, 0.836, 1]));
      });
    else {
      k.label("back", 199, 40.4, T + 0.05, 11.6, 5, uv.psu1);
      k.label("back", 24, 40.6 + 6.4, T + 0.05, 11.6, 5, uv.psu2);
    }
    [153, 177, 199, 223].forEach((u, i) =>
      k.label("back", 444 - u, 4, T + 0.05, 8.4, 2.8, uv["g" + (i + 1)]),
    );
    for (const [x, y] of [
      [8, 8],
      [190, 82],
      [356, 82],
      [438, 14],
    ])
      k.cyl("screw", x, y, T, 1.7, 0.7, "z", 12);
  },
  handle(k, p) {
    const [W, H] = p.size,
      y = H / 2;
    for (const x of [2, W - 2]) {
      k.cyl("blackMat", x, y, 0, 6.4, 5, "z", 24, 5.6);
      k.cyl("steelLight", x, y, 1, 7.4, 1.4, "z", 24);
    }
    k.tube(
      "blackMat",
      [
        [2, y, 2],
        [2, y, 12],
        [3.4, y, 20],
        [9, y, 25],
        [18, y, 26],
        [W / 2, y, 26],
        [W - 18, y, 26],
        [W - 9, y, 25],
        [W - 3.4, y, 20],
        [W - 2, y, 12],
        [W - 2, y, 2],
      ],
      4.2,
      { seg: 14, step: 3, occ: 0.8 },
    );
  },
  rj45(k, p, uv) {
    const [W, H, D] = p.size;
    rear(k, W / 2, H / 2, D, () => rj45(k));
    k.box("nickel", 0.6, 0.4, 0, W - 1.2, H - 0.8, 9, 0.3);
    k.sheet(
      "blackMat",
      "xy",
      rect(-1.6, -3.8, W + 3.4, 20.2),
      [rect(0.8, 0.4, W - 1.6, H - 0.8)],
      D - 0.3,
      0.3,
      { solid: false },
    );
    k.label("back", W / 2, -1.9, D + 0.06, 15, 2.8, uv[p.opt.label]);
  },
  dsub(k, p, uv) {
    const [W, H] = p.size,
      z = 4.7;
    k.box(p.material, 0, -0.6, z - 0.4, W, H, 0.8, 0.1);
    rear(k, W / 2, H / 2 + 1.4, z + 0.4, () => dsub(k, p.opt.pins, p.material === "vga" ? "vga" : "teal"));
    k.label("back", W / 2, 2.2, z + 0.46, p.opt.pins === 9 ? 15 : 10, 2.8, uv[p.opt.label]);
  },
  idbutton(k, p, uv) {
    const z = 2.4,
      x = 14.6,
      y = 7.4;
    k.cyl("nickel", x, y, z, 4.8, 1.2, "z", 28);
    k.sheet("ledBlue", "xy", circle(x, y, 4, 28), [circle(x, y, 2.9, 28)], z + 1.1, 0.5, { solid: false });
    k.cyl("nickel", x, y, z + 1, 2.8, 1.8, "z", 24, 2.4);
    k.cyl("blackMat", 4.8, y, z - 0.6, 2.4, 0.9, "z", 18);
    k.cyl("dark", 4.8, y, z + 0.28, 1.4, 0.1, "z", 14);
    k.label("back", 7, 1.4, z + 0.05, 4.4, 3.5, uv.id2);
  },

  // ---------------------------------------------------------------- a server nobody has drawn yet
  plainfront(k, p) {
    const [W, H, D] = p.size,
      rows = Math.max(1, Math.floor((H - 8) / 26)),
      first = (H - rows * 26) / 2 + 1,
      bays = [0, 1, 2, 3].flatMap((i) =>
        Array.from({ length: rows }, (_, j) => [7 + i * 100.5, first + j * 26, 97.5, 24]),
      ),
      // the controls sit at the top; a 1U front has no room for the grille above them
      tall = H > 60,
      y0 = tall ? H - 86 : -4;
    k.sheet(
      "black",
      "xy",
      rrect(0, 0, W, H, 1.6),
      [...bays.map(([x, y, w, h]) => rrect(x, y, w, h, 1)), ...(tall ? [rrect(413, y0 + 46, 24, 33, 2)] : [])],
      0,
      6,
    );
    k.box("dark", 1, 1, 14, W - 2, H - 2, D - 14, 0);
    for (const [x, y, w, h] of bays) {
      k.sheet(
        "blackSoft",
        "xy",
        rrect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 0.8),
        grid(x + 5, y + 4.5, 66, h - 9, 13, 3, 3.9, 3.9, 0.5),
        2.6,
        2,
      );
      k.box("black", x + 74, y + 2.4, 1, 21, h - 4.8, 3, 1);
      k.box("grey", x + 77, y + h / 2 - 1, 0.4, 14, 2, 1, 0.4, 0);
      k.chip("ledGreen", x + 71.4, y + h - 5.4, 2.4, 1.4, 1.4, 0.4);
    }
    // controls: a grille, the power button with its ring of light, two lights
    if (tall)
      k.sheet(
        "blackSoft",
        "xy",
        rect(413.6, y0 + 46.6, 22.8, 31.8),
        grid(415, y0 + 48, 20, 29, 4, 6, 3.6, 3.6, 0.5),
        3,
        1.6,
      );
    const button = y0 + 31;
    k.cyl("nickel", 425, button, -0.5, 7, 1.4, "z", 32, 7.4);
    k.sheet("ledGreen", "xy", circle(425, button, 5.6, 28), [circle(425, button, 4.7, 28)], -0.75, 0.4, { solid: false });
    k.cyl("ledBlue", 419.5, y0 + 15, -0.3, 1.3, 0.6, "z", 12);
    k.cyl("ledGreen", 430.5, y0 + 15, -0.3, 1.3, 0.6, "z", 12);
  },
  plainear(k, p) {
    const [W, H] = p.size,
      s = p.opt.side,
      X = (x, d) => (s < 0 ? x : W - x - d);
    k.box("ear", X(0, 19.6), 0.6, 0, 19.6, H - 1.2, 16, 0.8);
    k.box("blackMat", X(3.4, 12.8), 3, -0.3, 12.8, H - 6, 1, 1);
    k.box("ear", X(17.8, 1.6), 0.8, 14, 1.6, H - 1.6, 28, 0.3);
    for (let y = 12; y < H; y += 32) screw(k, X(17.8, 0), y, 31, "x", s, 2.6);
  },
  plaincase(k, p) {
    const [W, H, D] = p.size,
      holes = [];
    k.sheet("steel", "xz", rect(0, 0, W, D), [], 0, 1.2);
    for (let z = 122; z < 660; z += 45) holes.push(circle(z, 9, 1.6, 10), rrect(z + 12, H - 14, 12, 3, 1.5, 3));
    for (const x of [0, W - 1.2]) {
      k.sheet("steel", "zy", rect(0, 0, D, H), holes, x, 1.2);
      k.box("steelLight", x ? W - 5.4 : 0, H - 1, 20, 5.4, 1, D - 22, 0.3, 0.6);
    }
    k.box("steelLight", 0, 0, 0, W, 2.2, 6, 0.4);
  },
  plainboard(k, p) {
    const [W, T, D] = p.size,
      r = rng(Math.round(W + D));
    k.box("pcb", 0, 0, 0, W, T, D, 0.2);
    for (let x = 10; x < W - 12; x += 13 + r() * 9) {
      if (r() < 0.6) cap(k, x, T, 5 + r() * 5, 3.4, 8 + r() * 3);
      else chipQ(k, x - 4, T, 4, 7, 7);
    }
    for (let i = 0; i < 16; i++) chipQ(k, 8 + r() * (W - 26), T, D - 12 - r() * 26, 5 + r() * 7, 5 + r() * 6, 1.1);
  },
  plainrear(k, p) {
    const [W, H, T] = p.size,
      { bays, vent } = p.opt,
      over = H > 60 ? 50 : 27, // the holes start above the connectors
      high = H - over - 4.8,
      ports = [226, 246, 292, 340, 366, 392],
      low = [
        rrect(ports[0] - 8, 9, 16, 14, 0.6),
        rrect(ports[1] - 8, 9, 16, 14, 0.6),
        rrect(ports[2] - 16, 9, 32, 13, 0.8),
        ...ports.slice(3).map((x) => rrect(x - 7, 12, 14, 7, 0.6)),
      ],
      [x0, w] = vent;
    k.sheet(
      "steelLight",
      "xy",
      rect(0, 0, W, H),
      [
        ...bays.map(([x, y, a, b]) => rrect(x, y, a, b, 0.8, 2)),
        ...low,
        ...grid(x0, over, w, high, Math.round(w / 7), Math.round(high / 6.2), 4.6, 4.6, 0.5),
      ],
      0,
      T,
    );
    for (const x of ports.slice(0, 2)) rear(k, x, 16, T, () => rj45(k));
    rear(k, ports[2], 15.5, T, () => dsub(k, 15, "vga"));
    for (const x of ports.slice(3)) rear(k, x, 15.5, T, () => usbA(k));
  },
  // the tray the fans stand in
  bulkhead(k, p) {
    const [W, H, D] = p.size;
    k.box("steelLight", 0, 0, 0, W, 1.2, D, 0.2);
    for (const z of [0, D - 1.6]) k.box("steelLight", 0, 0, z, W, H, 1.6, 0.3);
  },

  // ---------------------------------------------------------------- bezel
  // Dell's bezel of the 12th and 13th generation, that locks between the ears: a band that stands out, windows between
  // its struts and slanted ends. The 2U one has windows above and below the band, the 1U one only above.
  pebezel(k, p) {
    const [W, H, D] = p.size,
      low = H < 60,
      [b0, b1] = low ? [0, 19.6] : [H / 2 - 21.6, H / 2 + 21.6],
      E = 62, // the ends slope from here
      I = low ? 26 : 27, // where the windows start at the rail
      Z = 14, // how far back they go
      tilt = Math.asin(Z / Math.hypot(E, Z)),
      depth = (x) => Z * Math.max(0, 1 - Math.min(x, W - x) / E),
      sides = low ? [1] : [1, -1],
      at = (s, y) => (s > 0 ? y : H - y),
      wall = (mat, y, th, path) => k.sheet(mat, "xz", path, [], y, th, { solid: false });

    k.prism("gunmetal", "xy", rect(E, b0, W - 2 * E, b1 - b0), 0, 2.4, 0.7);
    k.box("black", E, b0 + 0.4, 2.2, W - 2 * E, b1 - b0 - 0.8, 1, 0.2, 0);
    for (const m of [0, 1]) {
      const X = (x) => (m ? W - x : x),
        // on the slope: u from the fold outwards
        U = (x) => ((m ? 1 : -1) * (E - x)) / Math.cos(tilt),
        end = low
          ? [[E, 0], [E, b1], [I, H], [0, H], [0, 0]]
          : [[E, b0], [E, b1], [I, H], [0, H], [0, 0], [I, 0]];
      k.push({ at: [X(E), 0, 0], ry: m ? -tilt : tilt });
      k.sheet("gunmetal", "xy", end.map(([x, y]) => [U(x), y]), [], 0, 2.4);
      k.sheet("black", "xy", end.map(([x, y]) => [U(x), y]), [], 2.4, 0.8, { solid: false });
      // dark edge of the windows
      for (const s of sides) {
        const q = [[E, at(s, b1)], [I, at(s, H)], [I - 2.6, at(s, H)], [E - 0.8, at(s, b1 - 2)], [E, at(s, b1 - 2)]];
        k.sheet("black", "xy", q.map(([x, y]) => [U(x), y]), [], -0.25, 0.4, { solid: false });
      }
      if (!m) {
        // lock for a round key, with the little window that tells whether it is locked
        const y = low ? 18.6 : H / 2 - 1,
          h = low ? 11 : 13.4,
          c = U(low ? 18 : 20),
          plate = [[U(3), y - h], [c, y - h]];
        for (let i = 1; i < 14; i++) plate.push([c + Math.sin((i / 14) * PI) * h, y - Math.cos((i / 14) * PI) * h]);
        plate.push([c, y + h], [U(3), y + h]);
        k.sheet("black", "xy", plate, [], -0.6, 0.8, { solid: false });
        k.box("dark", U(6.4), y - h * 0.68, -0.72, 3, h * 1.36, 0.2, 0, 0);
        k.box("nickel", U(6.9), y - h * 0.2, -0.8, 2, h * 0.5, 0.2, 0, 0);
        k.cyl("blackMat", c + 1, y, -2, 7.8, 1.6, "z", 36, 8.4);
        k.cyl("black", c + 1, y, -2.2, 6, 0.3, "z", 30);
        k.sheet("nickel", "xy", circle(c + 1, y, 3.8, 24), [circle(c + 1, y, 2.7, 20)], -2.3, 0.2, { solid: false });
        k.box("nickel", c + 0.4, y + 3.4, -2.3, 1.2, 2, 0.2, 0, 0);
      }
      k.pop();
      // walls that close the end towards the server
      k.box("gunmetal", m ? W - 2 : 0, 0, Z, 2, H, D - Z, 0.3);
      for (const y of [0, H - 2]) {
        wall("gunmetal", y, 2, [[X(0), Z], [X(I), depth(I)], [X(I), D], [X(0), D]]);
        for (const x of [7, 17]) k.cyl("dark", X(x), y ? H : -0.05, D - 5, 1.5, 0.05, "y", 12);
      }
      for (const s of sides) {
        const edge = [[X(I), at(s, H)], [X(E), at(s, b1)]];
        k.loft("black", "xy", edge, depth, edge, (x) => (Math.abs(x - X(E)) < 1 ? 7 : D));
      }
    }
    if (low) wall("gunmetal", 0, 1.8, [[I, depth(I)], [E, 0], [W - E, 0], [W - I, depth(I)], [W - I, D], [I, D]]);
    for (const s of sides) {
      const lip = at(s, b1),
        rail = at(s, H);
      k.box("black", E, s > 0 ? lip - 2 : lip - 0.4, -0.25, W - 2 * E, 2.4, 7.2, 0.5, 0);
      k.box("black", I, s > 0 ? rail - 2.2 : rail, D - 6, W - 2 * I, 2.2, 6, 0.4);
      // struts: out of the band, then back to the rail
      const rise = H - b1,
        strut = [
          [1, -1], [1.4, 1], [4, rise * 0.42], [9, rise * 0.8], [15, rise], [D, rise],
          [D, rise - 2.6], [16, rise - 2.6], [11.6, rise * 0.72], [7, rise * 0.36], [5, -1],
        ].map(([z, y]) => [z, at(s, b1 + y)]);
      for (const x of [-136, -50, 50, 136]) k.prism("black", "zy", strut, W / 2 + x - 6, 12, 0.6);
    }
    // round badge: on the 1U it is as deep as the band and stands above it
    const y = low ? b1 + 0.6 : H / 2,
      r = low ? 13 : 14;
    k.cyl("nickel", W / 2, y, -1.8, r - 0.5, low ? 15 : 2, "z", 48, r);
    k.cyl("panel", W / 2, y, -2, r - 1.9, 0.4, "z", 44);
  },
};

// ---------------------------------------------------------------- moving part of a fan: origin on its axis
export const SPIN = {
  fan: {
    center: [32.1, 30, 0],
    build(k) {
      const N = 7,
        R0 = 12.6,
        R1 = 27.3,
        z0 = 9,
        z1 = 28,
        nr = 6,
        nz = 6,
        b = k.buf("blade");
      const P = (i, r, t) => {
        const a = (i / N) * PI * 2 + t * 0.92 - ((r - R0) / (R1 - R0)) * 0.5,
          z = z0 + t * (z1 - z0) + ((r - R0) / (R1 - R0)) * 2;
        return [Math.cos(a) * r, Math.sin(a) * r, z];
      };
      for (let i = 0; i < N; i++) {
        const base = b.count;
        for (let u = 0; u <= nr; u++)
          for (let v = 0; v <= nz; v++) {
            const r = R0 + ((R1 - R0) * u) / nr,
              t = v / nz,
              p = P(i, r, t),
              a = P(i, r + 0.1, t),
              c = P(i, r, t + 0.02),
              e = a.map((q, j) => q - p[j]),
              f = c.map((q, j) => q - p[j]);
            const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
              l = Math.hypot(...n);
            k.vert(b, ...p, ...n.map((q) => q / l), 0, 0);
          }
        for (let u = 0; u < nr; u++)
          for (let v = 0; v < nz; v++) {
            const q = base + u * (nz + 1) + v,
              n = [b.n[3 * q], b.n[3 * q + 1], b.n[3 * q + 2]];
            k.face(b, q, q + 1, q + nz + 2, n);
            k.face(b, q, q + nz + 2, q + nz + 1, n);
          }
      }
      k.cyl("black", 0, 0, 7.6, 12.8, 21, "z", 30, 12.8);
    },
  },
};
