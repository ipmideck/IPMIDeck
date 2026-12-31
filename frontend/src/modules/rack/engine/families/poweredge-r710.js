// Parts that only the PowerEdge R710 have. Same rules as in ../builders.js: millimetres, x to the right
// seen from the front, y up, z towards the rear. The parts that belong to the whole server (front
// deck, fan cage, board, rear wall, lid) start at 0,0,0 and use the measures of the server itself.
import { BUILD, SPIN } from "../builders.js";
import { circle, grid, inset, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import { boardFit, r710Board, r710Prints } from "./poweredge-r710-art.js";

const TOP = 6.4, // upper face of the system board
  SHEET = "r7front";
// left edge of each fan, and of the two blanks between them
const FANS = [14, 84.4, 187.6, 290.8, 361.2];

// ---------------------------------------------------------------- small things
// Sheet with a field of square holes, in flush tiles of a few holes each.
// at: [x, y, w, h] of the sheet, field: the same of the holes, a: side of a hole
function sieve(k, mat, plane, at, field, nx, ny, a, w0, th, skip = () => false) {
  const [x, y, w, h] = at,
    [fx, fy, fw, fh] = field,
    cut = (from, size, start, step, n) => {
      const o = [from];
      for (let i = 5; i < n - 1; i += 5) o.push(start + step * i);
      return [...o, from + size];
    },
    xs = cut(x, w, fx, fw / nx, nx),
    ys = cut(y, h, fy, fh / ny, ny),
    tiles = [];
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < ys.length; j++) tiles.push([xs[i - 1], ys[j - 1], xs[i], ys[j]]);
  const holes = grid(fx, fy, fw, fh, nx, ny, a, a, 0.5).filter((q) => {
    const c = [0, 1].map((i) => q.reduce((s, v) => s + v[i], 0) / q.length);
    return !skip(...c);
  });
  tiled(k, mat, plane, tiles, holes, w0, th);
}
// capacitor with a flat metal top
const can = (k, x, z, r = 4, h = 9, y = TOP, top = "r7violet") => {
  k.cyl("nickel", x, y, z, r, h - 0.3, "y", 16, r, 0.7);
  k.cyl(top, x, y + h - 0.3, z, r * 0.9, 0.3, "y", 16);
};
// coil of a voltage regulator
const coil = (k, x, z, s = 11, y = TOP) => {
  k.box("grey", x, y, z, s, 6, s, 0.7);
  k.chip("blackSoft", x + s * 0.24, y + 5.98, z + s * 0.3, s * 0.52, 0.06, s * 0.4);
};
// steel wire that holds something down
const wire = (k, pts, r = 1.1) => k.tube("nickel", pts, r, { seg: 7, step: 3, occ: 0.3 });

const PARTS = {
  // ---------------------------------------------------------------- front
  ear(k, p, uv) {
    BUILD.ear(k, p, uv);
    // the strip between the block and the case, in the same paint
    const w = p.size[0],
      X = (x, d) => (p.opt.side < 0 ? x : w - x - d);
    k.box("ear", X(19.2, 6), 0.4, 13, 6, 86.4, 1.6, 0.4, 0);
    k.box("ear", X(24.4, 1), 0.4, 13, 1, 86.4, 6, 0.3, 0);
  },
  r7front(k, p, uv) {
    const own = uv.own,
      sff = p.opt?.sff,
      F = SHEET,
      // dark strips behind the gaps at the sides of a column of drives
      gaps = (x, w, h) => {
        for (const q of [x - 3.4, x + w - 0.2]) k.box("dark", q, 2, 12.2, 3.6, h, 0.4, 0, 0);
      },
      num = (i, x, y) => k.label("front", x, y, -0.03, 6, 4, own["bay" + i]);
    // edges, and the perforated strip in front of the lid
    k.box(F, 0.3, 0.2, 0, 443.4, 1.6, 5, 0.4, 0.6);
    for (const x of [0.3, 442.2]) k.box(F, x, 0.4, 0, 1.5, 85.4, 5, 0.3, 0.6);
    k.box(F, 0.3, 84, 0, 443.4, 2.7, 1.5, 0.9, 0.6);
    sieve(k, F, "xz", [0.4, 1, 443.2, 20.8], [4, 4.6, 436, 12.2], 72, 2, 4.1, 85.5, 1.2);
    k.box("dark", 2, 82, 3, 440, 0.4, 17, 0, 0);
    // power button with its light, two USB ports standing up, a monitor port, small signs
    k.sheet(F, "xy", rect(0.4, 61, 163.8, 24.4), [rect(19.7, 67.7, 6.6, 13.8), rect(29.7, 67.7, 6.6, 13.8)], 0, 1.2, {
      occ: 0.7,
    });
    k.cyl("blackMat", 9, 74, -0.9, 5.6, 1, "z", 32, 5.9);
    k.cyl("panel", 9, 74, -1.5, 4.5, 0.8, "z", 30);
    k.label("front", 9, 74, -1.53, 4.6, 4.6, uv.pwr);
    k.sheet("ledGreen", "xy", circle(9, 74, 5.3, 30), [circle(9, 74, 4.8, 30)], -1, 0.2, { solid: false });
    k.cyl("blackMat", 16.4, 68, -0.3, 1.5, 0.5, "z", 14);
    k.label("front", 16.6, 72, -0.03, 2.2, 2.2, uv.idi);
    for (const x of [23, 33]) {
      k.push({ at: [x, 74.6, -0.4], rz: PI / 2 });
      usbA(k);
      k.pop();
    }
    k.label("front", 28, 64.4, -0.03, 6.4, 2.7, uv.usb);
    k.push({ at: [57.6, 72.6, 0] });
    dsub(k, 15, "blackMat");
    k.pop();
    k.label("front", 57.6, 82.2, -0.03, 5, 2.8, uv.moni);
    // field of holes at the left, with the tag one can pull out
    const tag = (x, y) => x > 9 && x < 15 && y > 13 && y < 48,
      beside = (x, y) => x > 27 && (Math.abs(y - 45) < 5 || Math.abs(y - 17.6) < 5);
    sieve(k, F, "xy", [0.4, 0.4, sff ? 27 : 36.6, 60.6], [3.6, 2, sff ? 23.6 : 29.6, 58], sff ? 4 : 5, 10, 4.1, 0, 1.2, (x, y) =>
      tag(x, y) || (!sff && beside(x, y)),
    );
    k.box("dark", 2, 2, 5.4, sff ? 25 : 34, 57, 0.6, 0, 0);
    k.box("dark", 10.6, 14, -0.04, 3, 33, 0.2, 0, 0);
    k.box("blackSoft", 11.2, 15.6, -4, 1.4, 29, 5, 0.6);
    k.label("right", 12.63, 30, -1.6, 10, 3, own.est, 1);
    k.label("left", 11.17, 30, -1.6, 10, 3, own.est, 1);
    k.solid(0.4, 0.4, 0, sff ? 27 : 36, 60, 1.2, 0.7);
    // grille beside the display
    sieve(
      k, F, "xy", [164.2, sff ? 0.4 : 61, sff ? 92.8 : 126.2, sff ? 85 : 24.4],
      sff ? [167, 2, 84, 78] : [167, 63, 121, 18], sff ? 14 : 20, sff ? 13 : 3, 4.1, 0, 1.2,
    );
    if (sff) {
      k.box("dark", 165, 2, 9, 90, 80, 0.6, 0, 0);
      k.solid(164, 0.4, 0, 92, 84, 1.2, 0.7);
      // optical drive and, under it, the cover of the bay for a tape drive
      k.box(F, 27.2, 59.6, 0, 137, 1.6, 6, 0.3);
      k.box(F, 163, 0.4, 0, 1.4, 61, 6, 0.3, 0);
      sieve(k, F, "xy", [27.4, 0.4, 136, 43.4], [40, 5, 120, 34], 20, 6, 4.1, 0.5, 1.2);
      k.sheet(F, "xy", rect(29.4, 1.8, 132, 40.6), [rect(31, 3.2, 129, 37.8)], -0.1, 0.8, { solid: false });
      k.box(F, 27.2, 43.4, 0.2, 137, 1.5, 6, 0.3, 0);
      k.box("dark", 29, 2, 8, 132, 40, 0.6, 0, 0);
      k.solid(27.4, 0.4, 0, 136, 43, 1.2, 0.7);
      // frame of the eight drives, with their numbers
      for (const [x, w] of [[256.8, 5.8], [341.4, 9.8], [430.2, 2]]) k.box(F, x, 0.4, 0, w, 85, 6, 0.3, 0.7);
      sieve(k, F, "xy", [432, 0.4, 11.6, 85], [434.4, 2, 6, 78], 1, 13, 4.1, 0, 1.2);
      k.box("dark", 432.4, 2, 5.4, 9, 78, 0.6, 0, 0);
      k.solid(432, 0.4, 0, 11.6, 85, 1.2, 0.7);
      for (const x of [262.4, 351]) {
        gaps(x + 1, 77.6, 78);
        k.box(F, x, 0.4, 0, 79.4, 8, 6, 0.3, 0.7);
        k.box(F, x, 79.4, 0, 79.4, 6, 6, 0.3, 0.7);
        for (const y of [23.3, 41.5, 59.7]) k.box("steelLight", x, y + 1.9, 2, 79.4, 1.2, 9, 0.2);
      }
      for (let i = 0; i < 8; i++) num(i, i < 4 ? 259.8 : 346.6, 71.4 - (i % 4) * 18.2);
      return;
    }
    k.box("dark", 165, 62, 10, 124, 20, 0.6, 0, 0);
    k.solid(164, 61, 0, 126, 24, 1.2, 0.6);
    // around the optical drive
    k.sheet(F, "xy", rect(290.4, 61, 153.2, 24.4), [rect(291.4, 61.6, 141, 17), ...grid(434.6, 62, 6, 17.4, 1, 3, 4.1, 4.1, 0.5)], 0, 1.2, {
      solid: false,
    });
    k.solid(290, 79, 0, 153, 6, 1.2, 0.7);
    k.box("dark", 434, 62, 6, 7, 19, 0.6, 0, 0);
    k.box(F, 290.6, 60.4, 1.1, 143, 1.5, 6, 0.3, 0);
    k.box(F, 431.7, 61, 1.1, 1.6, 18, 6, 0.3, 0);
    // between the columns of drives
    for (const [x, w, n] of [[144.8, 21, 2], [273.3, 21, 2], [401.8, 41.8, 6]]) {
      sieve(k, F, "xy", [x, 0.4, w, 60.6], [x + 2.4, 2, n * 5.9, 58], n, 10, 4.1, 0, 1.2);
      k.box("dark", x + 1, 2, 5.4, w - 2.4, 57, 0.6, 0, 0);
      k.solid(x, 0.4, 0, w, 60, 1.2, 0.7);
      if (n < 6) for (const y of [54, 26.6]) screw(k, x + 17, y, 0, "z", -1, 1.9, "blackMat");
    }
    screw(k, 27, 60.4, 0, "z", -1, 1.9, "blackMat");
    [37.5, 166, 294.5].forEach((x, i) => {
      gaps(x, 107, 57);
      k.box(F, x - 0.6, 0.4, 0, 108.2, 3.9, 6, 0.3, 0.7);
      k.box(F, x - 0.6, 30.9, 0.6, 108.2, 1, 8, 0.2, 0.7);
      k.box(F, x - 0.6, 58.4, 0, 108.2, 2.7, 8, 0.3, 0.7);
      num(i * 2, x - 3.9, 45);
      num(i * 2 + 1, x - 3.9, 17.6);
    });
  },
  // display and its buttons, in a block that stands out of the front
  r7lcd(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own;
    k.prism("ear", "xy", rrect(0, 0, W, H, 2, 3), 0, D, 1.3);
    k.prism("blackMat", "xy", rrect(1.7, 1.7, W - 3.4, H - 3.4, 1.4, 3), -0.3, 1.4, 0.3, 0);
    for (const [x, y] of [[23.5, 14.5], [17.8, 8], [29.2, 8]])
      k.prism("black", "xy", rrect(x - 2.8, y - 2.9, 5.6, 5.8, 0.7, 2), -1, 1.4, 0.5, 0);
    k.label("front", 23.5, 11.2, -1.03, 17, 13, own.keys);
    k.sheet("panel", "xy", rrect(36.4, 8.3, 36.2, 10.2, 1.2), [rrect(38, 9.5, 33, 7.8, 0.6)], -0.7, 0.6, { solid: false });
    k.label("front", 54.5, 13.4, -0.36, 33, 7.8, uv.lcd, 0, "lcd");
    k.label("front", 54.5, 5, -0.33, 33, 4, own.name);
    k.cyl("r7plate", 80.2, 14, -1, 2.5, 1, "z", 24, 2.7);
    k.label("front", 80.2, 7.6, -0.33, 3.4, 3.4, own.info);
  },
  r7optical(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("blackMat", 0, 0, 1.6, W, H, 10, 0.3);
    k.box("black", 0.8, 1.2, 0, W - 1.6, H - 2.2, 4, 0.5);
    k.box("blackMat", 3, 2, -0.35, W - 6, H - 4.4, 0.6, 0.25, 0);
    k.label("front", 16, H / 2 + 0.2, -0.4, 14, 7, uv.own.dvd);
    k.box("blackSoft", W - 36, 3.6, -1, 10, 2.6, 1, 0.3, 0);
    k.cyl("ledGreen", W - 42, 4.9, -0.5, 0.7, 0.3, "z", 8);
    k.cyl("dark", W - 21, 4.9, -0.5, 0.6, 0.3, "z", 8);
    k.box("steelLight", 1.6, 1, 11.6, W - 3.2, H - 2.4, D - 14, 0.5);
    k.box("black", W - 40, 2, D - 3, 26, 8, 6, 0.5);
  },
  r7drive35(k, p, uv) {
    BUILD.drive35(k, p, uv);
    k.label("front", 93.6, 10.4, 0.33, 14.2, 11, uv.own.disk35);
  },
  // a 2.5" drive lying flat: the button on the left
  r7drive25(k, p, uv) {
    k.push({ at: [77.6, 0, 0], rz: PI / 2 });
    BUILD.drive25(k, { ...p, opt: {} }, uv);
    k.pop();
    k.label("front", 67.2, 7.1, 0.23, 14.4, 7.8, uv.own.disk25);
  },
  // ---------------------------------------------------------------- what lies over the drives
  r7deck(k, p, uv) {
    const own = uv.own,
      y = 59.8,
      t = y + 1.1,
      sff = p.opt?.sff;
    k.sheet(
      "steelLight",
      "xz",
      rect(1.4, 17, 441.2, 169),
      [
        rrect(166, 148, 22, 26, 2),
        rrect(254, 148, 22, 22, 2),
        circle(32, 176, 2.4, 14),
        circle(150, 144, 2.2, 14),
        circle(150, 174, 2.2, 14),
        rrect(155, 150, 5, 7, 1),
        rrect(226, 158, 9, 3.4, 1.6),
        rrect(300, 160, 40, 16, 4),
        rrect(392, 156, 30, 20, 4),
        circle(434, 60, 2.2, 14),
        circle(434, 120, 2.2, 14),
      ],
      y,
      1.1,
    );
    k.sheet("steelLight", "xz", rrect(296, 144, 48, 36, 6), [rrect(298, 146, 44, 32, 5)], t, 0.6, { solid: false, soft: 1 });
    // support of the lid behind the front strip
    k.box("steelLight", 1.6, 83.2, 17.2, 440.8, 1.2, 4, 0.4);
    k.box("steelLight", 1.6, t, 17.2, 440.8, 6, 1, 0.3, 0.6);
    for (const x of [190, 236]) k.box("nickel", x, 72, 19, 2, 11, 2, 0.4, 0);
    // black film, with the screw that holds the cage of the drives
    k.sheet("r7film", "xz", rect(14, 21, 262, 112), [[[198, 24], [234, 24], [234, 40], [222, 54], [210, 54], [198, 40]]], t, 0.4, {
      solid: false,
    });
    k.solid(14, t, 21, 262, 0.4, 112);
    k.prism("steelLight", "xz", [[205, 24], [227, 24], [227, 34], [220, 46], [212, 46], [205, 34]], t, 7, 0.8);
    screw(k, 216, t + 7, 33, "y", 1, 4);
    k.label("top", 98, t + 0.45, 91, 46, 26, own.sdcard);
    k.box("r7plate", 96, t + 0.4, 107, 12, 0.3, 11, 0.1, 0);
    k.label("top", 143, t + 0.45, 100, 8, 22, own.slide);
    // clips of the cables
    for (const [x, z] of [[72, 118], [72, 92], [126, 122], [126, 88], [24, 156], [318, 150]]) {
      k.box("nickel", x, t, z, 1, 12, 9, 0.4);
      k.box("nickel", x - 7, t + 11, z, 8, 1, 9, 0.4, 0);
    }
    // board behind the control panel: flat cable, plugs, a USB port looking to the rear
    const c = t + 3.6;
    k.box("pcb", 9, c - 1.6, 21, 159, 1.6, 30, 0.2);
    for (const [x, z] of [[14, 46], [111, 46], [47, 26], [152, 26], [162, 46]]) screw(k, x, c, z, "y", 1, 2.8);
    k.box("r7slate", 24, c, 44, 48, 9, 9, 0.6);
    k.box("r7slate", 28, c + 2, 52, 40, 8, 10, 1);
    for (let i = 0; i < 24; i++) k.chip("nickel", 26.4 + i * 1.8, c + 0.4, 38.6, 0.8, 3, 5.6);
    const bend = [[60, 7], [68, 13], [77, 15], [87, 11], [97, 3], [107, -1.6]];
    k.sheet("r7ribbon", "zy", [...bend.map(([z, q]) => [z, c + q]), ...[...bend].reverse().map(([z, q]) => [z, c + q - 1])], [], 34, 32, {
      occ: 0.5,
    });
    for (let i = 1; i < 16; i++) k.tube("r7cream", bend.map(([z, q]) => [34 + i * 2, c + q + 0.05, z]), 0.28, { seg: 4, step: 9, occ: 0 });
    plug(k, "ivory", 78, c, 41, 13, 8, 8, 5, 1);
    plug(k, "ivory", 118, c, 41, 20, 7, 9, 8, 1);
    k.box("ivory", 84, c, 28, 30, 3, 6, 0.4);
    k.box("r7ribbon", 88, c + 1.4, 17.4, 22, 0.5, 12, 0.1, 0);
    k.push({ at: [150, c + 3.6, 51], ry: PI });
    usbA(k);
    k.pop();
    k.solid(143, c, 40, 14, 7, 11);
    const r = rng(17);
    for (let i = 0; i < 90; i++) {
      const x = 12 + r() * 150,
        z = 23 + r() * 24;
      if ((x > 23 && x < 73 && z > 36) || (x > 76 && z > 26 && x < 158)) continue;
      k.chip(r() < 0.5 ? "chip" : "grey", x, c, z, 0.8 + r() * 2.4, 0.7, 0.8 + r() * 2);
    }
    // plate over the optical drive, or over the cage of the small drives, with the map of the system
    // board and the spring that holds the optical drive
    if (sff) {
      for (const x of [259, 429]) k.box("steelLight", x, t, 18, 1, 18.4, 121, 0.2);
      k.box("steelLight", 259, t, 138, 171, 18.4, 1, 0.2);
      k.box("steelLight", 259, 78.6, 18, 171, 0.8, 121, 0.2);
    } else {
      for (const x of [287.4, 429]) k.box("steelLight", x, t, 20, 1, 18, 118, 0.2);
      k.box("steelLight", 288, t, 137, 141.4, 17, 1, 0.2);
    }
    k.box("r7film", 287.4, 78.6, 20, 142.6, 1.1, sff ? 107 : 118, 0.3);
    const [u0, v0, u1, v1] = own.map,
      cut = sff ? 11 : 0, // without the sign of the optical drive, which is elsewhere
      map = Object.assign([u0, v0, u1, v1 - ((v1 - v0) * cut) / 117], { sheet: own.map.sheet });
    k.label("top", 358.7, 79.73, 79 - cut / 2, 141, 117 - cut, map);
    k.box("steelLight", 293, 79.5, 52, 38, 1.4, 60, 0.6, 0.6);
    k.prism("steelLight", "zy", [[54, 80.6], [80, 80.6], [80, 82], [54, 85.4]], 295, 34, 0.4);
    k.sheet(
      "dark", "xz",
      [[302, 108], [322, 108], [320, 96], [315, 90], [314, 82], [310, 82], [309, 91], [303, 97]],
      [], 80.92, 0.05, { solid: false },
    );
    if (sff) return;
    k.prism("blackSoft", "xz", [[346, 138.4], [389, 138.4], [380, 154], [355, 154]], 66, 10, 0.8);
    k.cyl("blue", 367.5, 76, 146, 3.4, 1, "y", 22);
    k.box("black", 296, 64, 138.6, 27, 9, 12, 0.6);
  },
  // battery of the RAID controller in its holder
  r7cell(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("blackSoft", 0, 0, 2, W, 3, D - 4, 0.5);
    k.prism("black", "zy", [[4, 1], [D - 9, 1], [D - 7, 3], [D - 7, H - 3], [D - 10, H], [7, H], [4, H - 3]], 5, W - 10, 1.2);
    k.label("top", W / 2, H + 0.04, D / 2 - 1.4, 74, 34, uv.own.cell);
    for (const x of [0, W - 5]) k.box("blackSoft", x, 0, 6, 5, H + 1, D - 14, 0.8);
    for (let i = 0; i < 6; i++) k.prism("blackSoft", "xz", [...arc(10 + i * 14, D - 7, 6, 0, PI, 8)], 2, H - 3, 0.6, 0.6);
    for (const x of [8, W - 14]) k.box("blackSoft", x, H - 2, 0, 6, 3, 7, 0.6);
  },
  r7backplane(k, p, uv) {
    const [W, H, T] = p.size,
      { bays, plugs } = p.opt,
      x0 = p.pos[0],
      y0 = p.pos[1];
    const holes = [];
    for (let x = 24; x < W - 30; x += 46) holes.push(rrect(x, H - 14, 26, 8, 1.4, 3), rrect(x, 24, 26, 7, 1.4, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), holes, 0, T);
    k.box("r7edge", 0.4, H - 0.1, 0.3, W - 0.8, 0.25, T - 0.6, 0, 0);
    for (const [x, y] of bays) k.box("black", x - x0 - 21, y - y0 - 4, -7, 42, 7, 7, 0.4);
    for (const [n, x] of plugs) {
      k.box("black", x - x0, H - 14, T, 58, 13, 12, 0.7);
      k.label("top", x - x0 + 20, H - 0.96, T + 6, 15, 3.6, uv.own[n]);
    }
    plug(k, "ivory", 70, H - 12, T, 22, 10, 8, 6, 2);
    plug(k, "ivory", 362, H - 12, T, 16, 10, 8, 4, 2);
    const r = rng(6);
    for (let i = 0; i < 60; i++)
      k.chip(r() < 0.6 ? "chip" : "grey", 6 + r() * (W - 12), H - 8 + r() * 6, T, 1 + r() * 2.4, 0.8 + r() * 1.4, 0.7);
    // blue bar to pull it out
    const b = p.opt.bar - x0;
    k.prism(
      "blue",
      "xz",
      [[b, -11], [b + 6, -14], [b + 138, -14], [b + 144, -11], [b + 144, 5], [b + 122, 5], [b + 116, -1], [b + 28, -1], [b + 22, 5], [b, 5]],
      H + 2,
      6,
      1.4,
    );
    k.sheet("r7deep", "xz", [[b + 68, -5], [b + 76, -5], [b + 72, -9.6]], [], H + 8, 0.06, { solid: false });
    for (const x of [b + 3, b + 125]) k.box("blue", x, H - 16, -1.4, 16, 19, 1.4, 0.4);
  },

  // ---------------------------------------------------------------- cooling
  r7cage(k, p, uv) {
    const own = uv.own,
      c = FANS.map((x) => x + 35),
      open = (r) => c.map((x) => circle(x, 44, r, 36));
    k.sheet("steelLight", "xy", rect(11, 12, 424, 64), open(29.6), 214.6, 1, { solid: false });
    k.sheet("steelLight", "xy", rect(11, 9, 424, 67), [...open(29.4), ...[169, 272].map((x) => rrect(x - 5, 58, 10, 6, 1))], 273, 1.1, {
      solid: false,
    });
    for (const z of [214.6, 273]) {
      k.solid(11, 9, z, 424, 6, 1, 0.8);
      for (const x of [7, 80.6, 151, 184, 254, 287, 357.4, 428]) k.solid(x, 12, z, 7, 62, 1, 0.7);
    }
    // the two rails, black between bare edges
    k.box("black", 10, 75.4, 204.6, 426, 5.4, 10.6, 0.4);
    k.box("steelLight", 10, 74, 203.4, 426, 7.2, 1.2, 0.3);
    k.box("black", 10, 75.4, 274.6, 426, 5.4, 7.6, 0.4);
    k.box("nickel", 10, 75, 273.2, 426, 6.1, 1.2, 0.3);
    k.box("steelLight", 10, 70, 282.2, 426, 11.2, 1.2, 0.3);
    c.forEach((x, i) => k.label("top", x - 6, 80.83, 209.8, 12, 5, own["fan" + (i + 1)]));
    for (const x of [13, 84.05, 154.6, 187.2, 257.8, 290.4, 360.85, 431.4])
      k.box("steelLight", x - 0.25, 13, 214.6, 0.6, 67.4, 59, 0.1, 0.8);
    k.box("steelLight", 11, 11.6, 214.6, 424, 1, 59, 0.2, 0.5);
    // blue levers at the two ends
    for (const s of [0, 1]) {
      const m = (q) => q.map(([x, z]) => [s ? 444 - x : x, z]),
        bx = (mat, x, y, z, w, h, d, ch) => k.box(mat, s ? 444 - x - w : x, y, z, w, h, d, ch);
      bx("black", 3.4, 14, 236, 8, 65, 46, 0.6);
      bx("steelLight", 9.6, 14, 206, 1, 62, 30, 0.2);
      k.prism("blue", "xz", m([[3, 180], [16.6, 180], [17.4, 182], [17.4, 203], [10, 203], [10, 236], [3, 236]]), 73.4, 8, 1);
      bx("blue", 3, 50, 180, 14, 24, 3.4, 0.8);
      bx("blue", 3, 58, 183, 2, 16, 40, 0.4);
    }
  },
  r7fan(k, p, uv) {
    const cx = 35,
      cy = 31,
      y = 64.4;
    // plate on top, with a hole for the finger on the right and room for the catch on the left
    const lid = [
      [3.4, 4.4],
      [66.6, 4.4],
      [66.6, 15],
      ...arc(67.4, 26, 11, -PI / 2, -PI * 1.5, 14),
      [66.6, 37],
      [66.6, 50.4],
      [58, 50.4],
      [57, 52],
      [16, 52],
      [15, 50.4],
      [3.4, 50.4],
      [3.4, 36.6],
      ...arc(-1, 26, 11, PI * 0.36, -PI * 0.36, 10),
      [3.4, 15.4],
    ];
    k.prism("r7plate", "xz", lid, y, 2, 0.4, 0);
    k.solid(3.4, y, 4.4, 52, 2, 47);
    k.box("black", 0.6, y - 3, 3, 68.8, 2.4, 50, 0.4, 0.6);
    for (const x of [0.6, 67.4]) k.box("black", x, y - 1, 34, 2, 2.6, 19, 0.4, 0);
    k.box("black", 0.8, y - 1, 51.6, 68.4, 2.4, 2, 0.4, 0);
    k.tube("black", arc(67.4, 26, 11.6, -PI * 0.55, -PI * 1.45, 12).map(([a, b]) => [a, y + 1.6, b]), 0.7, { seg: 6, step: 2, occ: 0 });
    k.cyl("dark", 63, y - 0.55, 26, 6, 0.05, "y", 20);
    // orange: the strip at the front, the catch, the plates at the sides
    k.box("orange", 0.8, y - 8, 0, 68.4, 9.6, 4, 0.9);
    k.box("orange", 0.4, 3, 2, 1.6, 58, 38, 0.4, 0.6);
    k.box("orange", 68, 3, 2, 1.6, 58, 38, 0.4, 0.6);
    k.box("dark", 2.6, y - 0.55, 16, 8, 0.05, 20, 0, 0);
    k.prism("orange", "xz", rrect(0.4, 17.4, 6.8, 17.2, 2.4, 3), y - 8, 12, 1.1);
    // frame of the fan: orange in front, black behind
    const body = rrect(cx - 30, cy - 30, 60, 60, 4, 4),
      bore = circle(cx, cy, 28.2, 34);
    k.sheet("orange", "xy", body, [bore], 3.6, 5, { solid: false });
    k.sheet("black", "xy", body, [bore], 8.6, 41, { solid: false });
    for (const [a, b, w, h] of [[-30, -30, 60, 3], [-30, 27, 60, 3], [-30, -27, 3, 54], [27, -27, 3, 54]])
      k.solid(cx + a, cy + b, 3.6, w, h, 46);
    for (const [a, b] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) k.cyl("dark", cx + a, cy + b, 49.6, 1.9, 0.1, "z", 12);
    // guard in front of the blades
    const ring = (r, t, z) =>
      k.tube("orange", circle(cx, cy, r, 28).map(([a, b]) => [a, b, z]), t, { seg: 6, step: 5, occ: 0, closed: true });
    ring(26.8, 1.2, 3);
    ring(19.8, 0.9, 2.6);
    for (let i = 0; i < 5; i++)
      k.tube(
        "orange",
        Array.from({ length: 8 }, (_, j) => {
          const a = (i * PI * 2) / 5 + (j / 7) * 1.5,
            r = 27 - (j / 7) * 14.4;
          return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.8];
        }),
        1,
        { seg: 6, step: 3, occ: 0 },
      );
    k.cyl("orange", cx, cy, 1, 12.6, 3.6, "z", 30, 13.4, 1);
    // rear: curved vanes, motor with its label, wires
    for (let i = 0; i < 6; i++) {
      k.push({ at: [cx, cy, 0], rz: (i / 6) * PI * 2 });
      for (let j = 0; j < 3; j++) {
        k.push({ at: [12.8 + j * 5, j * j, 0], rz: j * 0.3 + 0.14 });
        k.chip("black", 0, -0.7, 42, 6, 1.4, 7);
        k.pop();
      }
      k.pop();
    }
    k.cyl("black", cx, cy, 42, 14.4, 7.2, "z", 30, 14.4, 1);
    k.label("back", cx, cy, 49.24, 27, 27, uv.own.hub);
    ["red", "yellow", "cableBlue", "green"].forEach((m, q) =>
      k.tube(m, [[cx - 12 + q, cy - 9, 49.4], [cx - 16 + q, cy - 14, 50.6], [cx - 20 + q, cy - 22, 50.2], [cx - 23 + q, cy - 30, 48]], 0.6, {
        seg: 5,
        step: 4,
        occ: 0,
      }),
    );
  },
  // black block that closes the gap between two fans
  r7blank(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("blackSoft", 0.4, 0, 1, W - 0.8, H - 4, D - 2, 0.6);
    k.sheet("black", "xz", rect(0.4, 1, W - 0.8, D - 2), [rrect(2.6, 5, W - 5.2, D - 11, 1, 2)], H - 4, 3, { solid: false });
    k.label("top", W / 2, H - 3.96, D / 2 - 0.6, 25, 36.5, uv.own.airflow);
    k.box("black", 9, H - 1, 1.2, W - 18, 1.2, 3, 0.3, 0);
  },
  // two rows of fins, one wide to the left behind and one wide to the right in front, over a lower body
  r7sink(k, p) {
    const [W, H, D] = p.size,
      m = D / 2,
      low = 32,
      cut = 11,
      n = 44,
      s = W / n;
    k.box("nickel", 9, 0, -5, W - 18, 3, D + 10, 0.4, 0.8);
    k.box("copper", 16, 3, 4, W - 32, 4, D - 8, 0.4, 0.8);
    k.box("fin", 1, 7, 1, W - 2, 1.4, D - 2, 0.3, 0);
    for (let i = 0; i < n; i++) {
      const x = i * s + (s - 0.5) / 2,
        c = x + 0.25,
        gap = Math.abs(c - W / 2) < 0.8;
      if (gap) continue;
      const a = c < cut ? m : 0,
        b = c > W - cut ? m : D;
      k.chip("fin", x, 8, a, 0.5, H - 8, b - a);
      k.chip("fin", x - 0.6, H - 0.4, a, 1.7, 0.4, b - a);
      for (const [q, e] of [[0, a], [b, D]])
        if (e > q) {
          k.chip("fin", x, 8, q, 0.5, low - 8, e - q);
          k.chip("fin", x - 0.6, low - 0.4, q, 1.7, 0.4, e - q);
        }
    }
    k.solid(cut, 8, 0, W - cut, H - 8, m, 0.96);
    k.solid(0, 8, m, W - cut, H - 8, m, 0.96);
    k.solid(0, 8, 0, cut, low - 8, m, 0.96);
    k.solid(W - cut, 8, m, cut, low - 8, m, 0.96);
    // pressed lines that tie the fins together
    for (const [z, x0, x1] of [[4, cut, W], [m - 4, cut, W], [m + 4, 0, W - cut], [D - 5, 0, W - cut], [D - 22, 0, W - cut]])
      for (const [a, b] of [[x0, W / 2 - 0.9], [W / 2 + 0.9, x1]]) k.box("nickel", a + 0.2, H - 0.1, z, b - a - 0.4, 0.45, 1.1, 0.15, 0);
    for (const z of [6, m - 6]) k.box("nickel", 0.3, low - 0.1, z, cut - 0.8, 0.45, 1.1, 0.15, 0);
    // steel frame with a wire clip on each side and its blue lever
    for (const q of [0, 1]) {
      k.push(q ? { at: [W, 0, D], ry: PI } : {});
      k.box("steelLight", 12, 0, -9, W - 24, 7, 1.2, 0.3);
      k.box("steelLight", 26, 7, -9.4, W - 56, 5, 1.2, 0.3, 0);
      k.box("steelLight", W - 14, 0, -12, 10, 15, 8, 0.6);
      k.box("steelLight", 6, 0, -12, 9, 10, 8, 0.6);
      wire(k, [[8, 14, -9], [14, 13, -11], [30, 11, -11.4], [50, 9, -11.4], [70, 11.6, -11.4], [W - 12, 14, -11], [W - 7, 16, -9]], 1.3);
      k.prism("blue", "xz", rrect(-1.6, -17, 15, 15, 1.4, 3), 15.4, 3, 0.8);
      k.box("blue", 0, 5, -6, 11, 11, 2.4, 0.6);
      k.pop();
    }
  },

  // ---------------------------------------------------------------- board
  r7board(k, p, uv) {
    const o = p.opt,
      own = uv.own,
      t = TOP;
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: boardFit(o.outline), solid: false });
    k.solid(7, t - 1.6, 204, 430, 1.6, 260);
    k.solid(168, t - 1.6, 464, 269, 1.6, 206);
    for (const [x, z] of o.screws) {
      k.cyl("nickel", x, 1.2, z, 3, t - 2.8, "y", 6);
      screw(k, x, t, z, "y", 1, 3.2);
    }
    // what already takes a place: [x, z, width, depth]
    const busy = o.keep.map((q) => [...q]);
    const put = (x, z, w, d) => busy.push([x, z, w, d]);
    // regulators of the processors: coils, and the transistors in front of them
    for (const [x, z, n] of [[153, 281, 5], [229, 288, 4], [285, 288, 1]])
      for (let i = 0; i < n; i++) {
        const q = x + i * 14;
        coil(k, q, z, 11.4);
        for (const a of [0, 6]) {
          k.box("chip", q + a, t, z - 9, 4.8, 1.2, 6, 0.2, 0);
          k.chip("nickel", q + a + 0.6, t, z - 10.4, 3.6, 0.3, 1.6);
        }
        put(q - 1, z - 12, 14, 25);
      }
    // regulators of the memory
    for (const [x, z] of [[36, 262], [51, 262], [66, 262], [362, 262], [377, 262], [392, 262], [338, 252]]) {
      coil(k, x, z, 12.4);
      put(x - 1, z - 1, 15, 15);
      k.box("chip", x + 1, t, z - 9, 5, 1.2, 6, 0.2, 0);
      k.box("chip", x + 7, t, z - 9, 5, 1.2, 6, 0.2, 0);
    }
    for (const [x, z] of [
      [17, 253], [27, 256], [150, 247], [207, 251], [230, 254], [283, 262], [317, 270], [357, 246], [422, 250],
      [409, 262],
    ]) {
      can(k, x, z, 4, 8.6);
      put(x - 5, z - 5, 10, 10);
    }
    for (let i = 0; i < 5; i++) {
      can(k, 41 + i * 13, 435, 4.2, 9.6, t, "nickel");
      put(36 + i * 13, 430, 10, 10);
    }
    k.cyl("ivory", 150, t, 435, 5.6, 13, "y", 22, 5.4, 0.8);
    k.cyl("dark", 150, t + 13, 435, 1.4, 0.05, "y", 12);
    put(143, 428, 14, 14);
    // sockets of the five fans
    for (const x of FANS.map((q) => q + 11)) {
      k.box("black", x, t, 226, 13, 5, 13, 0.6);
      k.box("black", x + 2, t + 5, 228, 9, 1.6, 9, 0.5, 0);
      put(x - 2, 224, 18, 18);
    }
    // plugs along the front edge
    plug(k, "black", 46, t, 206, 46, 8, 9, 17, 2);
    plug(k, "ivory", 113, t, 207, 12, 7, 8, 4, 2);
    plug(k, "ivory", 184, t, 207, 14, 8, 8, 4, 2);
    plug(k, "black", 318, t, 206, 34, 8, 9, 12, 2);
    for (const [x, w] of [[45, 48], [112, 14], [183, 16], [317, 36]]) put(x, 204, w, 13);
    // power sockets of the two supplies
    for (const x of [16, 88]) {
      k.box("blackMat", x, t, 441, 66, 17, 19, 0.7);
      k.box("black", x + 3, t + 17, 443, 60, 2.6, 15, 0.6);
      for (let i = 0; i < 13; i++) k.chip("dark", x + 5 + i * 4.4, t + 2, 440.94, 2.6, 13, 0.1);
      for (let i = 0; i < 9; i++) k.chip("dark", x + 6 + i * 6.4, t + 19.58, 446, 3.6, 0.06, 9);
      put(x - 2, 438, 70, 26);
    }
    // sockets of the two risers
    for (const x of [161.8, 298.4]) {
      k.box("black", x, t, 501, 7.6, 9, 92, 0.5);
      k.chip("dark", x + 2.8, t + 8.96, 503, 2, 0.08, 88);
      put(x - 2, 498, 12, 98);
    }
    // SATA sockets
    for (const x of [296, 305]) {
      k.box("cableBlue", x, t, 428, 6.4, 8, 16, 0.5);
      k.chip("dark", x + 2.4, t + 7.96, 430, 1.6, 0.08, 12);
    }
    put(294, 426, 20, 20);
    // release of the board: blue pin on a spring
    k.cyl("nickel", 218, t, 580, 5.4, 3, "y", 24);
    k.cyl("blue", 218, t + 3, 580, 6.6, 8, "y", 28, 6.2, 1);
    k.cyl("blue", 218, t + 11, 580, 4.6, 0.8, "y", 24, 4);
    put(209, 571, 18, 18);
    // regulators and controllers behind the chipset
    coil(k, 212, 512, 13);
    coil(k, 236, 520, 10);
    coil(k, 262, 512, 10);
    coil(k, 192, 616, 12);
    for (const [x, z, w] of [[212, 512, 13], [236, 520, 10], [262, 512, 10], [192, 616, 12]]) put(x - 1, z - 1, w + 2, w + 2);
    for (const [x, z] of [[238, 550], [248, 545], [246, 556], [206, 636], [188, 604], [276, 540]]) {
      can(k, x, z, 3.8, 8.4, t, "nickel");
      put(x - 5, z - 5, 10, 10);
    }
    for (const [x, z] of [[232, 616], [276, 628]]) {
      k.box("pcb", x, t, z, 22, 1, 22, 0.2, 0);
      k.box("r7slate", x + 2.4, t + 1, z + 2.4, 17.2, 1.6, 17.2, 0.4, 0.6);
      put(x - 1, z - 1, 24, 24);
    }
    chipQ(k, 252, t, 574, 20, 9);
    chipQ(k, 186, t, 570, 9, 9);
    chipQ(k, 244, t, 246, 17, 17);
    chipQ(k, 108, t, 250, 10, 10);
    for (const [x, z, w, d] of [[252, 574, 20, 9], [186, 570, 9, 9], [244, 246, 17, 17], [108, 250, 10, 10]])
      put(x - 2, z - 2, w + 4, d + 4);
    k.label("top", 258, t + 0.06, 598, 16, 13, own.qr);
    put(249, 590, 18, 16);
    k.label("top", 294, t + 0.06, 276, 16, 13, own.qr);
    for (const [x, z] of [[268, 562], [282, 520], [262, 490]]) k.cyl("r7mint", x, t, z, 3, 0.15, "y", 20);
    // under and behind the storage controller
    chipQ(k, 330, t, 480, 20, 20);
    chipQ(k, 336, t, 540, 14, 20);
    chipQ(k, 366, t, 556, 12, 18);
    chipQ(k, 384, t, 556, 12, 18);
    for (const [x, z] of [[322, 616], [346, 624], [406, 620], [414, 640]]) coil(k, x, z, 11);
    for (const [x, z] of [[338, 648], [350, 650], [420, 608]]) can(k, x, z, 3.8, 8.4, t, "nickel");
    k.cyl("r7plate", 380, t, 616, 5, 7, "y", 22, 4.4, 1);
    screw(k, 380, t + 7, 616, "y", 1, 3.4);
    k.box("blue", 372, t, 612, 5, 12, 8, 0.8);
    plug(k, "ivory", 360, t, 636, 7, 6, 20, 2, 9);
    for (const [x, z, w, d] of [
      [320, 614, 15, 15], [344, 622, 15, 15], [404, 618, 15, 15], [412, 638, 15, 15], [332, 642, 24, 14],
      [414, 602, 12, 12], [370, 608, 18, 18], [358, 634, 11, 24],
    ])
      put(x, z, w, d);
    // card of the management controller, in the rear corner
    k.box("pcb", 372, t + 6, 632, 36, 1.4, 34, 0.2);
    chipQ(k, 380, t + 7.4, 638, 14, 14, 1.4);
    for (const [x, z] of [[375, 662], [405, 635]]) screw(k, x, t + 7.4, z, "y", 1, 2.4);
    put(368, 630, 42, 38);
    // small parts, scattered with a fixed seed, away from everything above
    const r = rng(5),
      free = (x, z) => !busy.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3]);
    for (let i = 0; i < 1500; i++) {
      const x = 12 + r() * 420,
        z = 208 + r() * 456,
        c = r(),
        w = 0.7 + r() * 1.5,
        a = r() < 0.5 ? w * 1.8 : w,
        b = r() < 0.5 ? w * 1.8 : w,
        h = 0.5 + r() * 0.7;
      if ((z > 458 && x < 172) || !free(x, z)) continue;
      k.chip(c < 0.45 ? "chip" : c < 0.62 ? "ivory" : c < 0.9 ? "grey" : "r7tan", x, t, z, a, h, b);
    }
    for (let i = 0; i < 60; i++) {
      const x = 176 + r() * 250,
        z = 212 + r() * 448,
        w = 2.6 + r() * 4;
      if (free(x, z) && free(x + w, z + w)) k.chip("chip", x, t, z, w, 1.1, w, 0.15);
    }
  },
  r7chipset(k, p) {
    const [W, H, D] = p.size,
      n = 26;
    k.box("chip", 16, 0, 14, W - 32, 3, D - 28, 0.3);
    k.box("blackMat", 0, 3, 0, W, 4, D, 0.4);
    for (let i = 0; i < n; i++) {
      const x = (i * (W - 1.1)) / (n - 1);
      if (Math.abs(i - (n - 1) / 2) < 1) {
        k.box("black", x, 7, 0, 1.1, H - 7, D / 2 - 5, 0, 0);
        k.box("black", x, 7, D / 2 + 5, 1.1, H - 7, D / 2 - 5, 0, 0);
      } else k.box("black", x, 7, 0, 1.1, H - 7, D, 0, 0);
    }
    k.solid(0, 7, 0, W, H - 8, D, 0.9);
    wire(k, [[4, 4, -4], [8, 9, -3], [16, 10, -3], [W - 16, 10, -3], [W - 8, 9, -3], [W - 4, 4, -4]], 1);
    for (const x of [1, W - 5]) k.box("black", x, 0, -7, 4, 6, 4, 0.4, 0);
  },
  // flat black heatsink held by a bent wire
  r7flatsink(k, p) {
    const [W, H, D] = p.size;
    k.box("blackMat", 3, 0, 3, W - 6, H - 4, D - 6, 0.4);
    k.box("blackSoft", 0, H - 5, 0, W, 5, D, 0.9);
    for (const [x, z] of [[2, 2], [W - 8, 2], [2, D - 8], [W - 8, D - 8]]) k.box("black", x, 1, z, 6, H - 5, 6, 0.4, 0);
    k.sheet("dark", "xz", rrect(4, 6, 4, 7, 0.6), [], H, 0.05, { solid: false });
    wire(
      k,
      [
        [-4, 5, 4], [-3, H + 1, 7], [6, H + 0.8, 9], [W / 2 - 4, H + 0.8, D / 2 - 6], [W / 2, H + 0.8, D / 2],
        [W / 2 + 4, H + 0.8, D / 2 + 6], [W - 6, H + 0.8, D - 9], [W + 3, H + 1, D - 7], [W + 4, 5, D - 4],
      ],
    );
    for (const [x, z] of [[-7, 1], [W + 1, D - 7]]) k.box("black", x, 0, z, 6, 6, 6, 0.4, 0);
  },
  // storage controller: a card lying over the board, in a blue carrier
  r7raid(k, p, uv) {
    const [W, , D] = p.size,
      y = 4,
      t = y + 1.6;
    k.sheet(
      "r7card", "xz",
      [[4, 3], [W - 4, 3], [W - 4, D - 6], [4, D - 6], [4, 122], [0.6, 122], [0.6, 66], [4, 66]],
      [circle(9, D - 14, 2, 12), circle(W - 9, 9, 2, 12)], y, 1.6,
    );
    // heatsink over its processor
    k.box("black", 22, t, 38, 46, 3, 46, 0.4);
    for (let i = 0; i < 13; i++) k.box("black", 22.4 + i * 3.7, t + 3, 38, 1.2, 13, 46, 0, 0);
    k.solid(22, t + 3, 38, 46, 13, 46, 0.85);
    k.label("top", 40, t + 0.05, 17, 60, 13, uv.own.raid);
    k.label("top", 32, t + 0.05, 104, 16, 13, uv.own.qr);
    coil(k, 50, 100, 13, t);
    coil(k, 56, 122, 8, t);
    for (let i = 0; i < 5; i++) k.box("chip", 72, t, 88 + i * 9, 5.4, 1.2, 7, 0.2, 0);
    for (let i = 0; i < 5; i++) k.box("chip", 78, t, 32 + i * 10.4, 9, 1.2, 8.6, 0.2, 0);
    for (const z of [12, 38]) {
      k.box("ivory", W - 15, t, z, 8, 5, 22, 0.5);
      k.chip("dark", W - 12.2, t + 4.96, z + 2, 2.4, 0.08, 18);
    }
    k.box("black", 78, t, D - 28, 9, 8, 9, 0.6);
    plug(k, "ivory", 58, t, D - 22, 8, 6, 9, 2, 3);
    can(k, 66, 112, 3.4, 7, t, "nickel");
    // plugs of the two cables to the drives
    for (const z of [78, 108]) {
      k.box("nickel", W - 28, t, z, 20, 9, 24, 0.6);
      k.box("black", W - 24, t + 1, z + 1.4, 26, 11, 21.4, 0.9);
      k.box("blackSoft", W - 20, t + 12, z + 5, 12, 1.4, 14, 0.4, 0);
      k.box("blue", W - 25, t + 9, z + 8, 3, 3.4, 8, 0.5, 0);
    }
    const r = rng(9);
    for (let i = 0; i < 170; i++) {
      const x = 7 + r() * (W - 20),
        z = 24 + r() * (D - 36);
      if ((x > 20 && x < 70 && z > 36 && z < 86) || (x > W - 30 && z > 8) || (x > 22 && x < 66 && z > 96 && z < 132) || (x > 69 && x < 90 && z < 136))
        continue;
      k.chip(r() < 0.55 ? "chip" : r() < 0.6 ? "grey" : "r7tan", x, t, z, 0.8 + r() * 2, 0.8, 0.8 + r() * 1.8);
    }
    // carrier
    k.box("blue", 1, 0, D - 6, W + 3, 9, 4, 0.8);
    k.box("blue", 6, 7, D - 11, 12, 2, 7, 0.6, 0);
    k.box("blue", W - 20, 7, D - 11, 12, 2, 7, 0.6, 0);
    k.box("black", 0, 0, -1, W, 8, 4.6, 0.8);
    k.box("black", 8, 7, -3, 40, 4, 6, 0.8);
    k.box("blue", W - 17, 6, -2, 10, 5, 7, 0.7);
    for (const x of [20, 58, 92]) k.box("blue", x, -9, D - 6, 5, 10, 4, 0.6, 0);
  },

  // ---------------------------------------------------------------- risers
  // Slots 1 and 2, and the one of the storage controller. The part starts 295, 12, 438
  r7riser1(k, p, uv) {
    const [, H, D] = p.size,
      x = 6.4,
      own = uv.own;
    k.sheet(
      "r7card",
      "zy",
      [[18, 8], [64, 8], [64, 3], [154, 3], [154, 8], [214, 8], [214, 12], [222, 12], [222, H - 6], [18, H - 6]],
      [circle(26, 14, 1.8, 12), circle(212, 20, 2.4, 14)],
      x,
      1.6,
    );
    k.box("gold", x + 0.1, 2.4, 66, 1.4, 4, 86, 0.1, 0);
    for (const [z, y] of [[62, 11.4], [128, 35], [128, 55]]) {
      k.box("black", x + 1.6, y - 3.8, z, 10.6, 7.6, 58, 0.5);
      k.chip("dark", x + 12.16, y - 1, z + 2, 0.1, 2, 54);
      k.box("black", x + 8, y - 3, z - 3.4, 4, 6, 4, 0.4, 0);
    }
    const r = rng(14);
    for (let i = 0; i < 90; i++)
      k.chip(r() < 0.5 ? "chip" : "r7tan", x + 1.6, 12 + r() * (H - 26), 22 + r() * 196, 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
    for (let i = 0; i < 60; i++)
      k.chip(r() < 0.5 ? "chip" : "grey", x - 0.7, 12 + r() * (H - 26), 22 + r() * 196, 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
    k.label("right", x + 1.66, 44, 92, 16, 13, own.qr);
    k.cyl("r7mint", x + 1.6, 40, 74, 3, 0.1, "x", 18);
    // black bar along the top: a narrow waist, wide ends
    const bar = [
      [3.6, 0], [11.4, 0], [12.4, 4], [12.4, 60], [11, 66], [11, 128], [13, 136], [13, 206], [10.4, 220], [10.4, D], [5, D], [5, 220],
      [2, 206], [2, 136], [4, 128], [4, 66], [2.6, 60], [2.6, 4],
    ];
    k.prism("black", "xz", bar, H - 7, 7, 1);
    k.box("black", x - 1.6, H - 14, 18, 1.6, 8, 204, 0.3, 0);
    k.sheet("black", "zy", [[20, H - 7], [64, H - 7], [50, H - 24], [44, H - 26], [38, H - 24]], [], x + 1.6, 1.4);
    screw(k, x + 3, H - 21, 44, "x", 1, 2.2);
    k.box("black", 4, H - 14, D - 5, 7, 8, 5, 0.6);
    k.box("black", 3, 6, 6, 9, H - 12, 5, 0.6);
    k.label("top", 7.5, H + 0.04, 170, 50, 5.8, own.riser1, 3);
    k.label("top", 7.5, H + 0.04, 34, 26, 6, own.release, 3);
  },
  // Slots 3 and 4, in a steel bracket with an arm that holds the cards. The part starts 152.6, 12, 464
  r7riser2(k, p, uv) {
    const [W, H, D] = p.size,
      x = 12,
      own = uv.own,
      S = "steelLight";
    k.sheet(
      "r7card", "zy",
      [[12, 6], [38, 6], [38, 3], [128, 3], [128, 6], [198, 6], [198, H - 7], [12, H - 7]],
      [circle(20, 50, 2.4, 14)], x, 1.6,
    );
    for (const y of [35, 55]) {
      k.box("black", x + 1.6, y - 3.8, 86, 10.6, 7.6, 90, 0.5);
      k.chip("dark", x + 12.16, y - 1, 88, 0.1, 2, 86);
    }
    k.box("black", x + 1.6, 12, 14, 9, 14, 9, 0.6);
    k.box("black", x + 1.6, 10, 184, 9, 22, 7, 0.6);
    const r = rng(15);
    for (let i = 0; i < 110; i++)
      k.chip(r() < 0.5 ? "chip" : "r7tan", x + 1.6, 9 + r() * (H - 20), 16 + r() * 178, 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
    k.label("right", x + 1.66, 26, 60, 16, 13, own.qr);
    k.cyl("r7mint", x + 1.6, 46, 70, 3.2, 0.1, "x", 18);
    // bracket
    k.sheet(S, "zy", rect(2, 2, D - 4, H - 3), [rrect(60, 20, 30, 12, 3)], x - 2.4, 1.2);
    const top = [[0, 0], [W, 0], [W, 12], [40, 12], ...arc(40, 32, 20, -PI / 2, -PI, 8), [20, D], [0, D]];
    k.sheet(S, "xz", top, [rrect(5, 24, 7, 15, 3), rrect(26, 3.4, 12, 5, 1), circle(34, 9.4, 0.9, 8)], H - 1.4, 1.4);
    // arm: a hanging frame with long openings
    k.sheet(
      S, "xy", rect(24, H - 38, W - 24, 38),
      [
        rrect(28, H - 12, 30, 6, 1), rrect(62, H - 12, W - 66, 6, 1), rrect(28, H - 23, 44, 7, 1),
        rrect(76, H - 23, W - 80, 7, 1), rrect(28, H - 34, 44, 7, 1), rrect(76, H - 34, W - 80, 7, 1),
      ],
      0, 1.2,
    );
    k.box(S, W - 1.2, H - 38, 0, 1.2, 38, 12, 0.3);
    k.box(S, 24, H - 38, 0, W - 24, 1.2, 10, 0.3);
    // black strip with the name and the round button
    k.prism(
      "black", "xz",
      [
        [2.4, 112], [8, 104], [17, 104], [17, 128], [13.6, 134], [13.6, 146], [17, 152], [17, 198], [12, 204],
        [2.4, 204],
      ],
      H - 0.4, 1.6, 0.4, 0,
    );
    k.label("top", 9.6, H + 1.24, 176, 40, 6.6, own.riser2, 3);
    k.cyl("blue", 4.6, H - 0.4, 126, 9.6, 3.4, "y", 30, 9, 0.8);
    k.cyl("blue", 4.6, H + 3, 126, 6.4, 0.5, "y", 26, 6);
  },

  // ---------------------------------------------------------------- power supplies
  r7psucage(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.sheet(
      S, "xz", rect(0, 0, W, D),
      [
        [[118, 88], [138, 88], [138, 106], [133, 112], [133, 120], [124, 120], [124, 112], [118, 106]],
        rrect(38, 32, 8, 3, 0.6), rrect(108, 32, 8, 3, 0.6),
      ],
      H - 1.2, 1.2,
    );
    k.box("dark", 116, H - 4, 86, 24, 0.4, 36, 0, 0);
    k.label("top", 61, H + 0.05, 109, 84, 66, uv.own.rating);
    k.sheet(S, "xz", rrect(8, 18, 134, 26, 13, 6), [rrect(10, 20, 130, 22, 11, 6)], H, 0.7, { solid: false, soft: 1 });
    for (const x of [12, 86])
      k.sheet(
        S, "xz", rrect(x, 178, 52, 12, 6, 6), [rrect(x + 1.6, 179.6, 48.8, 8.8, 4.4, 6)], H, 0.7,
        { solid: false, soft: 1 },
      );
    for (const [x, z] of [[76, 10], [76, 52], [60, 150], [98, 150], [14, 200], [76, 200], [138, 200]]) screw(k, x, H, z, "y", 1, 2.2);
    for (const x of [0, 73.6, W - 1.2]) k.box("steel", x, 0, 3, 1.2, H - 1, D - 3, 0.2);
    // lattice at the front end
    sieve(k, S, "xy", [0, 18, W, H - 19], [2, 20, W - 4, H - 23], 20, 7, 6, 0, 1.2);
    k.solid(0, 18, 0, W, H - 19, 1.2, 0.45);
    k.box(S, 0, H - 2.6, -1, W, 2.6, 4, 0.5);
  },
  r7psu(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.box("steel", 0, 0, 4, W, H, D - 16, 0.6);
    k.sheet("steel", "xy", rect(0, 0, W, H), [rect(1.2, 1.2, W - 2.4, H - 2.4)], D - 12.4, 12, { occ: 0.6 });
    // inner end: its own fan, and the plug that goes in the board
    k.sheet(S, "xy", rect(0, 14, W, H - 14), [circle(W / 2 + 2, 44, 26.6, 32)], 0, 4, { solid: false });
    k.cyl("dark", W / 2 + 2, 44, 3.6, 26.6, 0.3, "z", 32);
    for (let i = 0; i < 7; i++) {
      k.push({ at: [W / 2 + 2, 44, 2.6], rz: (i / 7) * PI * 2 });
      k.push({ at: [11, 0, 0], rx: 0.6 });
      k.box("blackSoft", 0, -5, -0.4, 14.4, 10, 0.8, 0.2, 0);
      k.pop();
      k.pop();
    }
    k.cyl("black", W / 2 + 2, 44, 0.4, 13, 3.4, "z", 30, 13);
    k.box("black", 4, 1, -20, W - 6, 15, 24, 0.7);
    for (let i = 0; i < 5; i++) k.box("blackSoft", 10 + i * 11, 16, -16, 7, 0.8, 15, 0.2, 0);
    // label and cooling slots
    k.label("top", W / 2, H + 0.05, 70, 66, 124, uv.own.psutop);
    for (let i = 0; i < 5; i++) {
      k.box("dark", 8 + i * 11.4, H, D - 32, 6.6, 0.05, 11, 0, 0);
      k.prism(S, "xz", rrect(8.4 + i * 11.4, D - 28, 5.8, 6, 2.6, 4), H - 0.2, 0.9, 0.5, 0);
    }
    // rear face, all holes
    sieve(k, S, "xy", [0, 0, W, H], [2, 2, W - 4, H - 4], 11, 12, 4.4, D - 0.6, 1.2, (x, y) => x > W - 35 && x < W - 6 && y > 13 && y < 50);
    k.solid(0, 0, D - 0.6, W, H, 1.2, 0.8);
    k.box("dark", 1.4, 1.4, D - 12, W - 2.8, H - 2.8, 0.4, 0, 0);
    // mains inlet
    k.box("black", W - 33, 15.6, D - 10, 22.6, 32, 12, 0.7);
    k.box("dark", W - 31, 18, D + 1.96, 18.6, 27, 0.1, 0, 0);
    k.sheet(
      "black", "xy", rrect(W - 33, 15.6, 22.6, 32, 1.4),
      [[[W - 30.6, 19], [W - 17, 19], [W - 12.8, 23.6], [W - 12.8, 39.6], [W - 17, 44.2], [W - 30.6, 44.2]]],
      D + 1.8, 2.6, { solid: false },
    );
    k.prism("blackSoft", "xy", rrect(W - 28.4, 22.4, 12, 18.4, 1), D + 1.4, 2, 0.3, 0);
    for (const [x, y] of [[W - 18.6, 31.6], [W - 25.4, 26.6], [W - 25.4, 36.6]])
      k.box("nickel", x - 1.8, y - 0.8, D + 3.2, 3.6, 1.6, 0.5, 0.1, 0);
    // orange release and the black loop with its strap
    k.prism("orange", "xy", rrect(W - 13.6, 19, 11.4, 16, 2, 3), D + 9, 5, 0.9);
    k.box("orange", W - 5.6, 21, D - 1, 3, 12, 12, 0.6);
    for (const [y, q] of [[17, 1], [44, -1]]) {
      k.box("blackSoft", W - 54.6, y - 3.4, D, 8.4, 6.8, 21, 1);
      k.box("blackSoft", W - 54.6, y - 3.4 + q * 3, D + 19, 8.4, 6.8, 8, 1.6);
      k.box("blackSoft", W - 56, y - 4.4, D, 14, 8.8, 2.4, 0.6);
    }
    const roll = Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * PI * 2,
        r = i % 2 ? 1 : 0.94;
      return [W - 50.6 + Math.cos(a) * 8.6 * r, D + 21 + Math.sin(a) * 6.4 * r];
    });
    k.prism("blackMat", "xz", roll, 20.4, 20.2, 1.2);
    k.solid(W - 58, 14, D + 14, 16, 33, 13, 0.6);
    k.cyl("ledGreen", 6.4, 30, D + 0.5, 1.7, 0.6, "z", 14);
  },

  // ---------------------------------------------------------------- rear
  r7rear(k, p, uv) {
    const T = 1.2,
      S = "steelLight",
      own = uv.own,
      slots = [[312.6, 64], [312.6, 44.4], [173, 64], [173, 44.4]].map(([x, y]) => ({ x, y, w: x > 300 ? 105 : 102, h: 15.4 }));
    const holes = [
      ...slots.map((s) => rect(s.x, s.y, s.w, s.h)),
      ...grid(309, 22.4, 130, 17, 23, 3, 4, 4, 0.4),
      ...grid(174.4, 26, 130, 16.6, 23, 3, 4, 4, 0.4),
      ...grid(427, 7.6, 11.6, 11.4, 2, 2, 4, 4, 0.4),
      ...grid(277, 8, 28, 16.6, 5, 3, 4, 4, 0.4),
      rrect(400.2, 3.2, 15.8, 13.4, 0.6, 2),
      rrect(396, 19, 26, 1.7, 0.6, 2),
      rect(260.4, 8.6, 13.8, 16.2),
      rect(192.4, 7.4, 63.6, 13.4),
      rrect(297.6, 46.6, 5.2, 11.4, 0.8, 2),
      rrect(297.6, 66.6, 5.2, 13, 0.8, 2),
    ];
    const tiles = [
      [394, 0, 425.6, 21.4], [425.6, 0, 444, 21.4], [306, 0, 394, 21.4], [275.4, 0, 306, 25.2], [152.4, 0, 275.4, 25.2],
      [306, 21.4, 354.2, 43], [354.2, 21.4, 399.4, 43], [399.4, 21.4, 444, 43],
      [152.4, 25.2, 219.6, 43], [219.6, 25.2, 264.8, 43], [264.8, 25.2, 306, 43],
      [152.4, 43, 171, 86.8], [171, 43, 277, 86.8], [277, 43, 310.6, 86.8], [310.6, 43, 420, 86.8], [420, 43, 444, 86.8],
    ];
    tiled(k, S, "xy", tiles, holes, 0, T);
    for (const [x, y, w, h] of [
      [152, 0, 292, 7], [152, 22, 292, 20], [152, 80, 292, 7], [152, 43, 20, 40], [276, 43, 34, 40],
      [420, 7, 24, 78], [306, 7, 88, 14],
    ])
      k.solid(x, y, 0, w, h, T, 0.75);
    k.box(S, 152, 85.6, -10, 291, 1.2, 10, 0.3, 0.6);
    // openings of the power supplies
    for (const [x, w] of [[0.4, 4.4], [76.2, 2.8], [149.8, 2.8]]) k.box(S, x, 0, 0, w, 81, T, 0.2);
    k.box(S, 0.4, 79.4, 0, 152, 7.4, T, 0.2);
    k.box(S, 0.4, 0, 0, 152, 2.4, T, 0.2);
    k.box(S, 0.4, 85.6, -8, 152, 1.2, 8, 0.3, 0);
    // slot covers: a pressed panel with a row of holes, two holes at the clamp end
    for (const s of slots) {
      const c = s.y + s.h / 2,
        e = s.x + s.w - 9;
      k.sheet(S, "xy", rect(s.x - 1.4, s.y - 1.4, s.w + 2.8, s.h + 2.8), [...grid(e, c - 5, 7, 10, 1, 2, 3.4, 3.4, 0.2), rrect(s.x + 4, c - 5, s.w - 16, 10, 2, 3)], -2.2, 1, {
        occ: 0.9,
      });
      k.sheet(
        "steel", "xy", rrect(s.x + 3.4, c - 5.6, s.w - 14.8, 11.2, 2.4, 3),
        [rrect(s.x + 4.6, c - 4.4, s.w - 17.2, 8.8, 1.6, 3)], -4, 2, { solid: false },
      );
      k.sheet(
        S, "xy", rrect(s.x + 3.6, c - 5.4, s.w - 15.2, 10.8, 2.2, 3),
        grid(s.x + 6, c - 2.4, s.w - 20, 4.8, 11, 1, 4.4, 4.4, 0.3), -4.6, 1, { solid: false, soft: 1 },
      );
    }
    for (const x of [296, 173.4]) k.cyl(S, x > 200 ? 306 : 168, 84, T, 3, 5, "z", 18, 2.6);
    k.box("dark", 296, 45, -2, 8.6, 37, 0.8, 0, 0);
    // clamps: a steel strip with two blue levers, a blue tab on top
    for (const [x, a, b] of [[420.6, 1, 2], [277.8, 3, 4]]) {
      k.sheet(S, "xy", rect(x, 43.4, 9.4, 42), [rect(x + 2.4, 47, 4.6, 11.4), rect(x + 2.4, 66.6, 4.6, 11.4)], T, 1, { solid: false });
      for (const y of [47.4, 67]) {
        k.box("r7deep", x + 2.8, y, T - 0.6, 3.8, 10.6, 1.2, 0.3, 0);
        k.prism("blue", "zy", [[T, y + 1], [T + 3.6, y + 3], [T + 3.8, y + 6], [T, y + 8.6]], x + 3.4, 2.6, 0.4, 0);
      }
      k.prism("blue", "xz", rrect(x - 2, -16, 14, 21, 1.6, 3), 84.8, 3, 0.9);
      k.box("blue", x + 0.4, 62, -13, 9, 23, 3.4, 0.7);
      k.box("blue", x + 0.4, 46, -13, 9, 12, 3.4, 0.7);
      k.label("back", x + 13.6, 73.4, T + 0.05, 6, 7, own["slot" + a]);
      k.label("back", x + 13.6, 53, T + 0.05, 6, 7, own["slot" + b]);
    }
    // printed strips under the ports
    k.label("back", 388.4, 12, T + 0.05, 6.6, 21.6, own.wrench);
    k.label("back", 366, 5, T + 0.05, 38, 8, own.serial);
    k.label("back", 326.6, 5, T + 0.05, 41, 8, own.video);
    k.label("back", 281.7, 4.2, T + 0.05, 48.6, 6.4, own.usb);
    k.label("back", 225.4, 4.2, T + 0.05, 64, 5.4, own.lan);
    k.label("back", 164.4, 57, T + 0.05, 15, 38, own.paper);
    k.box("cableBlue", 396.4, 19.1, -6, 25.2, 1.4, 5, 0, 0);
    k.cyl("screw", 159, 27, T, 2.6, 0.8, "z", 14);
    // a hole for a lock, a small jack, the button that identifies the server
    k.cyl("blackMat", 186, 13, T - 0.4, 4.6, 0.6, "z", 24);
    k.cyl("dark", 186, 13, T + 0.2, 3.8, 0.05, "z", 22);
    k.cyl("blackMat", 176.4, 13, T, 3, 1, "z", 20);
    k.cyl("dark", 176.4, 13, T + 1, 1.7, 0.05, "z", 16);
    k.cyl("nickel", 166.6, 13, T, 4, 1.2, "z", 26);
    k.sheet("ledBlue", "xy", circle(166.6, 13, 3.3, 26), [circle(166.6, 13, 2.5, 26)], T + 1.1, 0.4, { solid: false });
    k.cyl("nickel", 166.6, 13, T + 1, 2.4, 1.6, "z", 22, 2.1);
    k.label("back", 171.6, 19.6, T + 0.05, 3, 3, own.mgmt);
  },
  // network ports side by side, looking to the rear
  r7ports(k, p) {
    const [W, H, D] = p.size,
      n = p.opt.count;
    for (let i = 0; i < n; i++) rear(k, 7.9 + i * 15.9, H / 2, D, () => rj45(k));
    k.box("nickel", 0.6, 0.6, 0, W - 1.2, H - 1.2, D - 9.4, 0.3);
  },
  r7serial(k, p) {
    const [W, H] = p.size;
    rear(k, W / 2, H / 2, 0, () => dsub(k, p.opt.pins, p.opt.pins === 9 ? "teal" : "vga"));
  },
  // cable guide on the right side wall, with its blue clip
  r7guide(k, p) {
    const [W, H, D] = p.size;
    k.sheet(
      "blackMat", "zy", rect(0, 0, D, H),
      [rrect(20, 14, 40, 18, 3), rrect(80, 14, 40, 18, 3), rrect(150, 14, 50, 18, 3), rrect(220, 14, 50, 18, 3)],
      W - 1.6, 1.6,
    );
    k.box("blackMat", 0, 0, 0, W, 1.6, D, 0.3);
    k.box("blackMat", 0, H - 2, 0, W, 2, D, 0.4);
    for (let z = 6; z < D - 14; z += 62) k.box("blackMat", 0, H - 14, z, 1.8, 14, 12, 0.4);
    k.box("blue", -0.6, H - 12, 78, W, 14, 16, 0.9);
    k.box("blue", -3, H - 8, 74, 3, 5, 24, 0.7);
  },

  // ---------------------------------------------------------------- the lid
  r7cover(k, p, uv) {
    const [W] = p.size,
      { z, hooks, latch, window: win } = p.opt,
      [z0, z1] = z,
      y = 86.85,
      M = "coverSteel",
      own = uv.own;
    const flat = (a, b, holes = []) => k.sheet(M, "xz", rect(-1.5, a, W + 3, b - a), holes, y, 0.9, { solid: false });
    flat(z0, 300, [rrect(...latch, 2, 3)]);
    flat(300, 630, [rrect(...win, 5, 4)]);
    // two fields of holes over the cards
    k.sheet(M, "xz", rect(-1.5, 630, 176.5, z1 - 630), [], y, 0.9, { solid: false });
    sieve(k, M, "xz", [175, 630, 118, z1 - 630], [180, 633, 104, 42], 17, 7, 4, y, 0.9);
    sieve(k, M, "xz", [293, 630, W + 1.5 - 293, z1 - 630], [300, 633, 128, 42], 21, 7, 4, y, 0.9);
    k.solid(-1.5, y, z0, W + 3, 0.9, z1 - z0);
    // pressed frame around the window
    k.sheet(
      M, "xz", rrect(win[0] - 4, win[1] - 4, win[2] + 8, win[3] + 8, 7, 4), [rrect(...win, 5, 4)], y + 0.9, 0.5,
      { solid: false, soft: 1 },
    );
    for (const s of [0, 1]) {
      const x = s ? W + 0.5 : -1.5;
      k.box(M, x, 76.6, z0, 1, y - 76.4, z1 - z0, 0.3, 0.7);
      k.box(M, s ? W + 1.3 : -1.9, 79.6, z0 + 2, 0.6, 1, z1 - z0 - 4, 0.25, 0);
      for (const h of hooks) for (const a of [-5, 9]) k.chip("dark", s ? W + 1.46 : -1.54, 83.4, h + a, 0.08, 1.7, 3.6);
    }
    k.box(M, 0, 83.4, z1 - 0.4, W, y - 82.6, 1, 0.3, 0);
    k.box(M, -1.4, y - 1.6, z0 + 0.1, W + 2.8, 2.4, 0.9, 0.3, 0);
    // pressed corner with the safety label
    k.sheet(M, "xz", rrect(24, 27, 92, 62, 2, 3), [rrect(25.4, 28.4, 89.2, 59.2, 1.4, 3)], y + 0.9, 0.5, { solid: false, soft: 1 });
    k.label("top", 70, y + 0.96, 66, 82, 30, own.care);
    // latch: black tray, lever with its lock, round notch at the front for the finger
    const [x, a, w, d] = latch,
      c = x + w / 2;
    k.box("blackMat", x - 1, y - 6, a - 1, w + 2, 2, d + 2, 0.4, 0);
    k.prism(
      "black", "xz",
      [
        [x + 0.8, a + 0.8], [c - 9, a + 0.8],
        ...arc(c, a + 0.8, 8.4, PI, 0, 8).map(([u, v]) => [u, Math.max(v, a + 0.8)]), [c + 9, a + 0.8],
        [x + w - 0.8, a + 0.8], [x + w - 0.8, a + d - 13], [x + 0.8, a + d - 13],
      ],
      y - 2, 2.7, 0.6, 0,
    );
    for (const q of [x - 1, x + w]) k.box("blackMat", q, y - 5, a - 1, 1, 4.9, d + 2, 0, 0);
    for (const q of [a - 1, a + d]) k.box("blackMat", x - 1, y - 5, q, w + 2, 4.9, 1, 0, 0);
    k.box("nickel", x + 3, y - 4, a + d - 11, w - 6, 1, 9, 0.4, 0);
    k.cyl("blackSoft", c, y + 0.6, a + 30, 7, 0.5, "y", 28);
    k.cyl("black", c, y + 1, a + 30, 4.4, 0.7, "y", 24, 4.1);
    k.chip("dark", c - 3, y + 1.68, a + 29.5, 6, 0.06, 1);
    k.label("top", c, y + 0.74, a + 19, 26, 8, own.lock);
    for (const [q, r] of [[x - 5, a + 8], [x + w + 5, a + 8], [x - 5, a + d - 6], [x + w + 5, a + d - 6]])
      k.cyl(M, q, y + 0.8, r, 2, 0.5, "y", 14, 1.4);
    for (const [q, r] of [[338, 60], [344, 66], [350, 72], [96, 505], [104, 508], [112, 511]])
      k.cyl("dark", q, y + 0.88, r, 1.2, 0.05, "y", 10);
  },
  // ---------------------------------------------------------------- bezel
  // Security bezel, 2U and 1U: it stands between the ears. The two ends lean forward to a band in the
  // middle, and around the band the front of the server stays in sight. z 0 = the badge, the band is
  // just behind it; x and y from the lower left corner.
  r7bezel(k, p) {
    const [W, H, D] = p.size,
      M = "ear",
      B = "blackMat",
      tall = H > 60,
      F = 62, // where the ends meet the band
      rise = 12.5,
      z0 = 1.6,
      f = (x) => z0 + rise * Math.max(0, 1 - Math.min(x, W - x) / F),
      flip = (P) => P.map(([x, y]) => [W - x, y]).reverse(),
      up = tall ? 0 : 13,
      // outline of the metal, counterclockwise from the lower left corner
      P = tall
        ? [[0, 0], [28, 0], [F, 27], ...flip([[0, 0], [28, 0], [F, 27]]), ...[[0, H], [31, H], [F, 71]].map(([x, y]) => [W - x, y]), [F, 71], [31, H], [0, H]]
        : [
            [0, 0], [38, 0], [F, 4.4], [W - F, 4.4], [W - 38, 0], [W, 0], [W, H], [W - 25, H], [W - 25, 31], [W - 43, up], [W - F, up],
            [368, up], [364, H], [354, H], [358, up], [288, up], [288, H], [275, H], [275, up], [183, up], [183, H],
            [172.6, H], [172.6, 15.4], [85.6, 15.4], [85.6, H], [80, H], [80, up], [F, up], [43, up], [25, 31], [25, H], [0, H],
          ],
      I = inset(P, 1.4),
      /** The part of an outline between two vertical lines. */
      cut = (Q, a, b) => {
        for (const [u, s] of [[a, 1], [b, -1]]) {
          const out = [];
          Q.forEach((v, i) => {
            const w = Q[(i + 1) % Q.length],
              dv = (v[0] - u) * s,
              dw = (w[0] - u) * s;
            if (dv >= 0) out.push(v);
            if (dv * dw < 0) out.push([u, v[1] + ((w[1] - v[1]) * dv) / (dv - dw)]);
          });
          Q = out;
        }
        return Q;
      },
      strip = (mat, A, Z, a, z) =>
        A.forEach((v, i) => {
          const j = (i + 1) % A.length,
            at = new Map([[A[i], a], [A[j], a], [Z[j], z], [Z[i], z]]),
            depth = (x, y) => [...at].find(([q]) => q[0] === x && q[1] === y)[1];
          k.relief(mat, [A[i], A[j], Z[j], Z[i]], (x, y) => f(x) + depth(x, y));
        });
    for (const [a, b] of [[0, F], [F, W - F], [W - F, W]]) k.relief(M, cut(I, a, b), (x) => f(x));
    strip(M, I, P, 0, 1.1);
    k.loft(M, "xy", P, (x) => f(x) + 1.1, P, (x) => f(x) + 7);
    for (const s of [0, 1]) {
      const x = s ? W - 24 : 0;
      k.chip(M, s ? W - 1.6 : 0, 0, f(0) + 1, 1.6, H, D - f(0) - 1);
      k.chip(B, x + 0.8, 0.8, D - 4, 22, H - 1.6, 3.4);
      // the pins that hold it on the ear
      for (const y of [H * 0.28, H * 0.72]) k.cyl("nickel", s ? W - 6 : 6, y, D - 1, 1.8, 1, "z", 12);
      k.solid(x, 0, f(0), 24, H, D - f(0));
    }
    k.solid(24, tall ? 27 : 4, 2, W - 48, tall ? 44 : up - 4, 7);
    const ring = (Q, w, d) => {
      const q = inset(Q, w);
      strip(B, Q, q, 1.8, 1.8);
      k.loft(B, "xy", q, (x) => f(x) + 1.8, q, (x) => f(x) + 1.8 + d, true);
      k.loft(B, "xy", Q, (x) => f(x) + 1.8, Q, (x) => f(x) + 1.8 + d);
    };
    if (tall) {
      // black frames of the two long windows, and the ribs across them
      ring([[28, 0.1], [W - 28, 0.1], [W - F, 27], [F, 27]], 2.4, 5);
      ring([[31, H - 0.1], [F, 71], [W - F, 71], [W - 31, H - 0.1]], 2, 5);
      for (const x of [84, 169, 272, 357]) {
        const at = (x / 441) * W - 5;
        k.prism(B, "zy", [[0.7, 28.6], [1.4, 26], [f(28) - 1, 0], [f(28) + 4, 0], [6, 28.6]], at, 10, 0.7, 0);
        k.prism(B, "zy", [[0.7, 69.6], [1.4, 72], [f(31) - 1, H], [f(31) + 4, H], [6, 69.6]], at, 10, 0.7, 0);
      }
      k.sheet("blackSoft", "xy", [[46, 24], [W - 46, 24], [W - 46, 73], [46, 73]], [], 7.6, 1.2, { solid: false });
    } else {
      // thin black edge on top, that closes the windows
      k.box(B, 24, H - 2.2, 8.6, W - 48, 2.2, 7, 0.4, 0);
      for (const x of [82.8, 177.8, 281.5, 359]) k.box(B, x - 2, H - 2.6, 3, 4, 2.4, 7, 0.4, 0);
      k.sheet("blackSoft", "xy", [[40, 1.6], [W - 40, 1.6], [W - 40, up - 0.6], [40, up - 0.6]], [], 7.6, 1.2, { solid: false });
    }
    // key lock and its slide, in a black tongue on the left end
    const y = tall ? 48.6 : 15.6;
    k.push({ at: [0, y, f(0)], ry: Math.atan2(rise, F) });
    k.sheet(B, "xy", [[2.6, -11], [22, -11], ...arc(22, 0, 11, -PI / 2, PI / 2, 14), [22, 11], [2.6, 11]], [], -0.5, 0.8, { solid: false });
    k.cyl("black", 22, 0, -1.7, 8, 1.4, "z", 32, 7.6);
    k.cyl("nickel", 22, 0, -1.85, 5.2, 0.4, "z", 28);
    k.cyl("dark", 22, 0, -2, 4.2, 0.4, "z", 28);
    k.cyl("black", 22, 0, -2.1, 2.4, 0.4, "z", 20);
    k.chip("dark", 5, -8, -0.62, 5, 16, 0.3);
    for (let i = 0; i < 5; i++) k.chip("black", 5.4, -6.6 + i * 1.7, -1.3, 4.2, 0.9, 0.9);
    k.pop();
    // plain round badge
    const [bx, by, r] = tall ? [W / 2, 49, 14.4] : [W / 2, 14.6, 13];
    k.cyl(B, bx, by, 1.2, r - 1.4, 4, "z", 40);
    k.cyl("nickel", bx, by, 0.1, r, 1.4, "z", 48, r - 0.5);
    k.cyl("black", bx, by, -0.1, r - 1.6, 0.4, "z", 48, r - 1.9);
  },
};

export default {
  parts: PARTS,
  spin: { r7fan: { center: [35, 31, 0], build: SPIN.fan.build } },
  labels: r710Prints,
  board: r710Board,
  materials({ plastic, make, textures }) {
    make("ear", { color: "#6d7075", metalness: 0.55, roughness: 0.46, bumpMap: textures.pl, bumpScale: 0.5 });
    make("carrier", { color: "#918c85", metalness: 0.7, roughness: 0.38, bumpMap: textures.pl, bumpScale: 0.2 });
    make("fin", { color: "#cbc4ba", metalness: 0.75, roughness: 0.42, roughnessMap: textures.brush });
    make("r7plate", { color: "#c4c8cb", metalness: 0.35, roughness: 0.46, bumpMap: textures.pl, bumpScale: 0.2 });
    plastic(SHEET, "#1c1d20", 0.46, 0.7);
    plastic("blue", "#4c86d6", 0.5, 0.35); // the lighter blue of this generation
    plastic("r7deep", "#24479c", 0.5, 0.2);
    plastic("r7film", "#242629", 0.42, 0.1);
    plastic("r7slate", "#3a3e44", 0.5, 0.2);
    plastic("r7ribbon", "#b9b5aa", 0.6, 0.2);
    plastic("r7cream", "#d6d2c4", 0.6, 0);
    plastic("r7violet", "#8a7f9b", 0.4, 0);
    plastic("r7edge", "#a6a04a", 0.5, 0);
    plastic("r7mint", "#8ad0a0", 0.6, 0);
    plastic("r7tan", "#a98d5e", 0.6, 0);
    plastic("r7sata", "#1d6fc4", 0.45, 0);
    make("r7card", { color: "#1a7a50", roughness: 0.42, map: textures.tile2 });
  },
};
