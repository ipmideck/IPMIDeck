// Parts that only the PowerEdge R510 and R610 have. Same rules as in ../builders.js: millimetres, x to
// the right seen from the front, y up, z towards the rear. What is the same on the PowerEdge R710 (drive
// carriers, display, labels, bezel) comes from there. Parts that start at 0,0,0 use the measures of the
// server itself.
import { BUILD, SPIN } from "../builders.js";
import { circle, grid, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import { board, labels } from "./poweredge-r510-art.js";
import r620 from "./poweredge-r620.js";
import r710 from "./poweredge-r710.js";
import { boardFit } from "./poweredge-r710-art.js";

const TOP = 6.4, // upper face of the system boards
  LID = 41.9; // lower face of the lid of the 1U server
const R7 = r710.parts;

// ---------------------------------------------------------------- small things
// Draws a common part with other materials, by name.
const repaint = (k, other, draw) => {
  const own = k.buf;
  k.buf = (mat) => own.call(k, other[mat] ?? mat);
  draw();
  delete k.buf;
};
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
  const holes = grid(fx, fy, fw, fh, nx, ny, a, a, 0.4).filter((q) => {
    const c = [0, 1].map((i) => q.reduce((s, v) => s + v[i], 0) / q.length);
    return !skip(...c);
  });
  tiled(k, mat, plane, tiles, holes, w0, th);
}
// capacitor with a flat metal top
const can = (k, x, z, r = 4, h = 9, y = TOP, top = "r7violet") => {
  k.cyl("nickel", x, y, z, r, h - 0.3, "y", 14, r, 0.7);
  k.cyl(top, x, y + h - 0.3, z, r * 0.9, 0.3, "y", 14);
};
// coil of a voltage regulator
const coil = (k, x, z, s = 11, y = TOP) => {
  k.box("grey", x, y, z, s, 6, s, 0.7);
  k.chip("blackSoft", x + s * 0.24, y + 5.98, z + s * 0.3, s * 0.52, 0.06, s * 0.4);
};
// steel wire that holds something down
const wire = (k, pts, r = 1.1) => k.tube("nickel", pts, r, { seg: 7, step: 3, occ: 0.3 });
// small parts of a board, scattered with a fixed seed, away from what already takes a place
const strew = (k, seed, [x0, z0, x1, z1], n, busy, y = TOP) => {
  const r = rng(seed),
    free = (x, z) => !busy.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3]);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0),
      z = z0 + r() * (z1 - z0),
      c = r(),
      w = 0.7 + r() * 1.5,
      a = r() < 0.5 ? w * 1.8 : w,
      b = r() < 0.5 ? w * 1.8 : w,
      h = 0.5 + r() * 0.7,
      big = 2.6 + r() * 4;
    if (!free(x, z)) continue;
    if (i % 26) k.chip(c < 0.45 ? "chip" : c < 0.62 ? "ivory" : c < 0.9 ? "grey" : "r7tan", x, y, z, a, h, b);
    else if (free(x + big, z + big)) k.chip("chip", x, y, z, big, 1.1, big, 0.15);
  }
};
// The bare board with its screws. Gives back the list of the places taken, and what adds to it.
const bare = (k, o) => {
  const busy = o.keep.map((q) => [...q]);
  k.sheet("pcbMain", "xz", o.outline, [], TOP - 1.6, 1.6, { fit: boardFit(o.outline), solid: false });
  for (const [x, z, w, d] of o.under) k.solid(x, TOP - 1.6, z, w, 1.6, d);
  for (const [x, z] of o.screws) {
    k.cyl("nickel", x, 1.2, z, 3, TOP - 2.8, "y", 6);
    screw(k, x, TOP, z, "y", 1, 3.2);
    busy.push([x - 5, z - 5, 10, 10]);
  }
  return { busy, put: (x, z, w, d) => busy.push([x, z, w, d]) };
};
// The same on an upright board, seen from the front.
const strewUp = (k, seed, W, H, z) => {
  const r = rng(seed);
  for (let i = 0; i < 70; i++) {
    const x = 6 + r() * (W - 14),
      y = 23 + r() * (H - 36);
    if (x > 30 && x < 70 && y > 23 && y < 45) continue;
    k.chip(r() < 0.6 ? "chip" : "grey", x, y, z - 0.7, 0.8 + r() * 3, 0.8 + r() * 2.4, 0.7);
  }
};
// Heatsink of a processor: fins from front to back, lower at the corners.
// low: height of the corners, cut: their width and depth
const fins = (k, W, H, D, n, low, [cw, cd]) => {
  const s = W / n;
  k.box("nickel", W / 2 - 22, 0, D / 2 - 22, 44, 5, 44, 0.4, 0.8);
  k.box("copper", 2, 5, 3, W - 4, 2.4, D - 6, 0.4, 0.8);
  for (let i = 0; i < n; i++) {
    const x = i * s + (s - 0.5) / 2,
      edge = x < cw || x > W - cw,
      a = edge ? cd : 0;
    k.chip("fin", x, 7.4, a, 0.5, H - 7.4, D - 2 * a);
    k.chip("fin", x - 0.6, H - 0.4, a, Math.min(1.7, s - 0.4), 0.4, D - 2 * a);
    if (edge)
      for (const z of [0, D - cd]) {
        k.chip("fin", x, 7.4, z, 0.5, low - 7.4, cd);
        k.chip("fin", x - 0.6, low - 0.4, z, Math.min(1.7, s - 0.4), 0.4, cd);
      }
  }
  k.solid(cw, 7, 0, W - 2 * cw, H - 7, D, 0.96);
  k.solid(0, 7, cd, W, H - 7, D - 2 * cd, 0.96);
  k.solid(0, 7, 0, W, low - 7, D, 0.96);
  // pressed lines that tie the fins together
  for (const z of [cd + 4, D / 2 - 8, D / 2 + 8, D - cd - 5]) k.box("nickel", 0.3, H - 0.1, z, W - 0.6, 0.45, 1.1, 0.15, 0);
  for (const z of [5, D - 6]) k.box("nickel", cw + 0.4, H - 0.1, z, W - 2 * cw - 0.8, 0.45, 1.1, 0.15, 0);
};
// Latch of the lid: black tray, lever with its lock, round notch for the finger. at: [x, z, width, depth]
const latch = (k, uv, [x, a, w, d], y) => {
  const c = x + w / 2;
  k.box("blackMat", x - 1, y - 3.4, a - 1, w + 2, 0.8, d + 2, 0.2, 0);
  k.prism(
    "black", "xz",
    [
      [x + 0.8, a + 0.8], [c - 9, a + 0.8],
      ...arc(c, a + 0.8, 8.4, PI, 0, 8).map(([u, v]) => [u, Math.max(v, a + 0.8)]), [c + 9, a + 0.8],
      [x + w - 0.8, a + 0.8], [x + w - 0.8, a + d - 13], [x + 0.8, a + d - 13],
    ],
    y - 1.8, 2.5, 0.6, 0,
  );
  for (const q of [x - 1, x + w]) k.box("blackMat", q, y - 3, a - 1, 1, 2.9, d + 2, 0, 0);
  for (const q of [a - 1, a + d]) k.box("blackMat", x - 1, y - 3, q, w + 2, 2.9, 1, 0, 0);
  k.box("nickel", x + 3, y - 2.6, a + d - 11, w - 6, 1, 9, 0.4, 0);
  k.cyl("blackSoft", c, y + 0.6, a + 30, 7, 0.5, "y", 28);
  k.cyl("black", c, y + 1, a + 30, 4.4, 0.7, "y", 24, 4.1);
  k.chip("dark", c - 3, y + 1.68, a + 29.5, 6, 0.06, 1);
  k.label("top", c, y + 0.74, a + 19, 26, 8, uv.own.lock);
  for (const [q, r] of [[x - 5, a + 8], [x + w + 5, a + 8], [x - 5, a + d - 6], [x + w + 5, a + d - 6]])
    k.cyl("coverSteel", q, y + 0.8, r, 2, 0.5, "y", 14, 1.4);
};
// pressed frame on a flat sheet
const press = (k, mat, x, y, z, w, d, r = 3) =>
  k.sheet(mat, "xz", rrect(x, z, w, d, r, 4), [rrect(x + 1.3, z + 1.3, w - 2.6, d - 2.6, Math.max(0.4, r - 1.3), 4)], y, 0.5, {
    solid: false,
    soft: 1,
  });

const PARTS = {
  // ---------------------------------------------------------------- both servers
  chassis(k, p, uv) {
    const [W, H, D] = p.size,
      o = p.opt,
      tall = H > 60,
      top = tall ? H : 41.2,
      [a, b] = tall ? [5, 9] : [4.2, 8.2];
    k.sheet("steel", "xz", rect(0, 0, W, D), [], 0, 1.2);
    k.box("steelLight", 0, 0, 0, W, 2.2, 6, 0.4);
    for (const s of [0, 1]) {
      const edge = [[0, 0], [D, 0], [D, top]],
        out = s ? W : 0;
      for (const z of [...o.hooks].reverse())
        edge.push([z + 16, top], [z + 16, top - a], [z + 4, top - a], [z + 4, top - b], [z - 6, top - b], [z - 6, top]);
      edge.push([0, top]);
      const holes = [];
      for (let z = 122; z < D - 24; z += 45) holes.push(circle(z, tall ? 9 : 7, 1.6, 10));
      for (const z of [150, 252, 366, 430, 610]) holes.push(rrect(z, tall ? 66 : 23, 9, 3.2, 1.5, 3));
      k.sheet("steel", "zy", edge, holes, s ? W - 1.2 : 0, 1.2);
      // folded rim along the top, interrupted where the lid hooks in
      const cuts = [o.rim, ...o.hooks.flatMap((z) => [z - 6, z + 16]), D - 2];
      for (let i = 0; i < cuts.length; i += 2)
        k.box("steelLight", s ? W - 4.4 : 0, top - 1, cuts[i], 4.4, 1, cuts[i + 1] - cuts[i], 0.3, 0.6);
      const y = tall ? 43 : 21.4;
      for (const z of o.pins) {
        k.cyl("nickel", s ? out : out - 1, y, z, 3.1, 1, "x", 14);
        k.cyl("nickel", s ? out + 1 : out - 2.2, y, z, tall ? 5.2 : 4.6, 1.2, "x", 18);
      }
      for (const [z, v] of tall ? [[96, 76], [196, 20], [330, 70], [470, 18], [560, 70], [650, 72], [650, 14]] : [[92, 29], [128, 9], [286, 29], [462, 9], [690, 29]])
        screw(k, out, v, z, "x", s ? 1 : -1, 2.4);
    }
    const [y1, z1, k1] = tall ? [40, 322, 1] : [16, 330, 0.72];
    k.label("left", -0.08, y1, z1, 82 * k1, 34 * k1, uv.side2);
    k.label("left", -0.08, y1, z1 + 170, 80 * k1 * 0.9, 40 * k1 * 0.9, uv.side1);
  },
  ear(k, p, uv) {
    const [w, H] = p.size,
      s = p.opt.side,
      X = (x, d = 0) => (s < 0 ? x : w - x - d),
      m = (q) => q.map(([x, z]) => [X(x), z]);
    if (H > 60) {
      // black block with the name and the buttons on the left, the ports on the right
      repaint(k, { ear: "blackMat", blackMat: "black" }, () => BUILD.ear(k, p, { ...uv, pexd: uv.own.name510 }));
      k.box("blackMat", X(19.2, 6), 0.4, 13, 6, 86.4, 1.6, 0.4, 0);
      k.box("blackMat", X(24.4, 1), 0.4, 13, 1, 86.4, 6, 0.3, 0);
      if (s > 0) {
        k.box("cableBlue", X(6, 11), 4, -0.04, 11, 12, 0.2, 0.1, 0);
        k.box("sticker", X(7.4, 8), 10, -0.1, 8, 1, 0.1, 0, 0);
        k.box("sticker", X(7.4, 6), 7.6, -0.1, 6, 0.8, 0.1, 0, 0);
      }
      return;
    }
    // 1U: block in front of the rack flange, with its upper part that is the release button
    k.prism("ear", "xz", m([[0, 1.6], [1.6, 0], [18.2, 0], [19.6, 1.2], [19.6, 18], [0, 18]]), 0, 33.4, 0.7);
    k.prism("ear", "zy", [[18, 34.2], [1.2, 34.2], [0.2, 35.2], [2.8, 42.6], [18, 42.6]], X(0.1, 19.4), 19.4, 0.5);
    k.box("blackMat", X(1.4, 16.8), 33.2, 1.6, 16.8, 1.4, 15, 0, 0);
    k.box("ear", X(19.4, 10), 0.6, 13, 10, 41.4, 1.6, 0.3);
    k.box("ear", X(28.2, 1), 0.6, 13, 1, 41.4, 8, 0.3, 0);
    k.box("ear", X(19.4, 2.4), 0.8, 8, 2.4, 41, 7, 0.6);
    k.sheet("ear", "zy", [[17, 1], [40, 1], [40, 30], [30, 41], [17, 41]], [], X(27.6, 1.4), 1.4);
    k.box("grey", X(6, 9), 9, 17.8, 9, 17, 0.8, 0.3, 0);
    if (s > 0) {
      k.box("cableBlue", X(4.4, 11), 4, -0.06, 11, 13, 0.2, 0.1, 0);
      k.box("sticker", X(5.6, 8.6), 10, -0.12, 8.6, 1, 0.1, 0, 0);
      k.box("sticker", X(5.6, 6), 7.8, -0.12, 6, 0.8, 0.1, 0, 0);
    }
  },
  // battery of the storage controller in its holder, standing along the left wall
  r5cell(k, p, uv) {
    k.push({ rz: -PI / 2 });
    k.push({ ry: -PI / 2 });
    R7.r7cell(k, { ...p, size: [90, 17, 46] }, uv);
    k.pop();
    k.pop();
  },

  // ================================================================ R510
  // ---------------------------------------------------------------- front
  // fixed plate over the drives, with their numbers and the warnings
  r5top(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      M = "coverSteel",
      f = -4,
      y = H - 1.1,
      t = H + 0.06;
    k.sheet(M, "xz", rect(-0.7, f, W + 1.4, 33 - f), [], y, 1.1, { solid: false });
    k.sheet(M, "xz", rect(-0.7, 60, W + 1.4, D - 60), [], y, 1.1, { solid: false });
    k.solid(-0.7, y, f, W + 1.4, 1.1, D - f);
    const q = (W + 1.4) / 4;
    for (let i = 0; i < 4; i++) sieve(k, M, "xz", [-0.7 + i * q, 33, q, 27], [10 + i * q, 35.4, q - 21, 22], 17, 4, 3.8, y, 1.1);
    k.box("dark", 4, y - 1.4, 30, W - 8, 0.4, 32, 0, 0);
    k.box("blackMat", -0.4, y - 0.7, f - 0.9, W + 0.8, 1.9, 1.6, 0.4, 0);
    for (const x of [-0.7, W - 0.5]) k.box(M, x, 62, f, 1.2, H - 62.6, D - f, 0.3, 0.6);
    k.box(M, 1, 66, D - 1.4, W - 2, H - 66.6, 1.2, 0.3);
    press(k, M, 8, t - 0.16, 78, W - 16, 38);
    press(k, M, 8, t - 0.16, 126, W - 16, 74);
    for (const x of [110.6, 222, 334]) k.box(M, x - 5, t - 0.2, 6, 10, 0.4, 0.9, 0.1, 0);
    k.label("top", 66, t, 97, 104, 25, own.bays);
    k.label("top", 182, t, 97, 118, 25, own.inside);
    k.label("top", 290, t, 97, 80, 30.4, own.reg1);
    k.label("top", 387, t, 97, 72, 25, own.hazard);
    k.label("top", 62, t, 163, 78, 30, own.reg2);
    k.label("top", 190, t, 163, 84, 32, own.reg1);
    k.label("top", 318, t, 163, 78, 30, own.reg2);
    for (const [x, z] of [[14, 14], [222, 14], [431, 14], [14, 206], [160, 206], [285, 206], [431, 206]]) k.cyl("dark", x, t - 0.08, z, 1.3, 0.05, "y", 12);
  },

  // ---------------------------------------------------------------- cooling
  // steel walls that hold the row of four fans, and the box of the fifth one
  r5cage(k, p, uv) {
    const S = "steelLight",
      row = [122, 201.6, 281.2, 360.8],
      wall = (x0, x1, z, holes) => {
        k.sheet(S, "xy", rect(x0, 8, x1 - x0, 68), holes, z, 1, { solid: false });
        k.solid(x0, 8, z, x1 - x0, 6, 1, 0.8);
        k.solid(x0, 72, z, x1 - x0, 5, 1, 0.8);
      };
    const open = (xs) => xs.map((x) => circle(x + 39, 44, 29.4, 34));
    wall(120.6, 441, 266, open(row));
    wall(120.6, 441, 331, open(row));
    wall(2, 81, 220, open([2]));
    wall(2, 81, 285, open([2]));
    for (const [z, x, w] of [[265.4, 120.6, 320.4], [330.8, 120.6, 320.4], [219.4, 2, 79], [284.8, 2, 79]]) k.box(S, x, 75.6, z, w, 5.6, 1.4, 0.3);
    for (const x of [120.8, 200.4, 280, 359.6, 439.6]) k.box(S, x, 8, 266, 1, 73, 66, 0.2, 0.8);
    k.box(S, 120.6, 7, 265.4, 320, 1, 67, 0.2, 0.5);
    k.box(S, 2, 7, 219.4, 79, 1, 67, 0.2, 0.5);
    k.box(S, 80.4, 8, 219.4, 1, 73, 66, 0.2, 0.8);
    // plate beside the fifth fan, with a slot and a sliding catch
    k.sheet(S, "xz", rrect(80.6, 222, 38, 63, 2), [rect(86, 246, 4.4, 34), rrect(103, 227, 9, 16, 4, 4)], 79.4, 1.2);
    k.box(S, 117.6, 40, 222, 1, 39.6, 63, 0.2, 0.7);
    k.box(S, 81, 60, 222, 37, 20, 1, 0.2, 0.5);
    k.box("dark", 84, 77, 226, 30, 0.6, 56, 0, 0);
    k.prism("nickel", "xz", rrect(104.4, 230, 6.2, 9, 2.4, 3), 79.6, 1.6, 0.4, 0);
    k.box("dark", 106, 81.2, 233, 3, 0.1, 1, 0, 0);
    k.label("top", 101, 80.66, 263, 11, 6, uv.own.side5);
    // rail at the rear end of the wide fans, for the cables
    for (const x of [205, 285, 364]) k.box("black", x, 74, 332.2, 8, 7, 4, 0.6);
  },
  // 60 mm fan in a black module: flat lid with a catch on the left and a hole for the finger on the right
  r5fan(k, p, uv) {
    const [W, , D] = p.size,
      cx = W / 2,
      cy = 31,
      y = 64.6;
    k.prism(
      "blackMat", "xz",
      [
        [2, 1.4], [W - 2, 1.4], [W - 2, 34], ...arc(W - 1, 44, 10, -PI / 2, -PI * 1.5, 12), [W - 2, 54], [W - 2, D - 2], [2, D - 2],
        [2, 54], [6, 53], [6, 35], [2, 34],
      ],
      y, 2.2, 0.5, 0,
    );
    k.solid(2, y, 1.4, W - 4, 2, D - 3);
    k.box("dark", W - 13, y - 0.6, 33, 12, 0.1, 22, 0, 0);
    k.tube("black", arc(W - 1, 44, 10.4, -PI * 0.55, -PI * 1.45, 12).map(([a, b]) => [a, y + 1.6, b]), 0.7, { seg: 6, step: 2, occ: 0 });
    k.prism("blue", "xz", rrect(0.4, 35.6, 6.4, 17, 1.6, 3), y - 6, 9.4, 0.9);
    k.label("top", cx - 1, y + 2.24, 21, 26, 38, uv.own.airflow);
    k.chip("dark", cx + 8, y + 2.2, 47, 7, 0.05, 0.8);
    k.chip("dark", cx + 8, y + 2.2, 51, 7, 0.05, 0.8);
    for (const x of [18, W - 26]) k.box("black", x, y - 2, 0.2, 9, 3.4, 2, 0.3, 0);
    // body, rounded where the air comes in
    const body = rrect(2, 1, W - 4, 62.4, 4, 4),
      bore = circle(cx, cy, 28.2, 34);
    k.sheet("blackSoft", "xy", body, [bore], 3, 8, { solid: false });
    k.sheet("black", "xy", rrect(cx - 31, 1, 62, 62, 4, 4), [bore], 11, 38, { solid: false });
    k.sheet("blackSoft", "xy", body, [bore], 49, 9, { solid: false });
    for (const [a, b, w, h] of [[2, 1, W - 4, 3], [2, 58, W - 4, 5], [2, 4, 8, 54], [W - 10, 4, 8, 54]]) k.solid(a, b, 3, w, h, 54);
    // steel guard in front and behind: rings, and arms that turn
    for (const [z, dir] of [[1.2, 1], [59.6, -1]]) {
      for (const [r, t] of [[27, 1.1], [18.6, 1]])
        k.tube("nickel", circle(cx, cy, r, 26).map(([a, b]) => [a, b, z]), t, { seg: 6, step: 6, occ: 0, closed: true });
      for (let i = 0; i < 6; i++)
        k.tube(
          "nickel",
          Array.from({ length: 6 }, (_, j) => {
            const a = (i * PI) / 3 + (j / 5) * 1.3 * dir,
              r = 27 - (j / 5) * 15;
            return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
          }),
          1,
          { seg: 6, step: 5, occ: 0 },
        );
      k.sheet("nickel", "xy", circle(cx, cy, 12.6, 26), [circle(cx, cy, 8, 20)], z - 0.5, 1, { solid: false });
    }
    k.cyl("black", cx, cy, 3, 12.6, 4, "z", 26, 13.2, 1);
    // rear: vanes, motor, wires
    for (let i = 0; i < 6; i++) {
      k.push({ at: [cx, cy, 0], rz: (i / 6) * PI * 2 });
      k.chip("black", 12.8, -0.7, 42, 15.6, 1.4, 7);
      k.pop();
    }
    k.cyl("black", cx, cy, 42, 14.4, 7.2, "z", 26, 14.4, 1);
    ["red", "yellow", "cableBlue", "wire"].forEach((m, q) =>
      k.tube(m, [[14 + q * 1.4, 56, 57], [13 + q * 1.4, 64, 61], [16 + q * 1.4, 67.6, 63.6], [21 + q, 60, 65], [22 + q, 40, 65.4]], 0.6, { seg: 5, step: 5, occ: 0 }),
    );
  },

  // ---------------------------------------------------------------- the two drives inside
  r5nest(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.box(S, 0, 0, 0, W, 1.2, D, 0.2);
    for (const x of [0, W - 1.1]) k.sheet(S, "zy", [[0, 0], [D, 0], [D, H - 1], [26, H - 1], [20, H - 6], [0, H - 6]], [circle(16, 18, 2, 10), circle(D - 12, 18, 2, 10)], x, 1.1);
    k.box(S, 0, 0, D - 1.2, W, H - 1, 1.2, 0.2);
    k.box(S, 0, 20.4, 4, W, 0.8, D - 6, 0.2, 0.5);
    // the end that carries the label, and a row of dimples behind it
    k.sheet(S, "xz", rect(0, 86, W, D - 86), Array.from({ length: 6 }, (_, i) => circle(8 + i * 11.8, D - 5, 1.6, 10)), H - 1.2, 1.2);
    k.label("top", W / 2, H + 0.06, 97, 70, 12, uv.own.up12);
    // black strap across the front end, with its blue grip
    k.prism("blackMat", "xz", [[-2, 6], [W + 2, 6], [W + 2, 20], [W - 6, 24], [W * 0.62, 15], [W * 0.3, 15], [6, 24], [-2, 20]], H - 2, 2.2, 0.6);
    k.box("blackMat", -2, H - 18, 4, 2, 17, 16, 0.5);
    k.box("blackMat", W, H - 18, 4, 2, 17, 16, 0.5);
    k.box("blue", W / 2 - 13, H - 0.2, 8.6, 26, 1.4, 3, 0.5, 0);
    // plugs of the two drives
    for (const y of [4, 24]) {
      k.box("black", 8, y, -6, 44, 9, 9, 0.7);
      k.prism("blue", "xz", [[54, -5], [60, -5], [60, 0], [57, 3], [54, 0]], y + 2, 6, 0.5, 0);
    }
    k.label("top", 30, 33.05, -2, 22, 5, uv.own.hdd12);
  },
  r5sff(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("steelLight", 0, 1, 0, W, H - 1, D, 1.2);
    k.box("blackSoft", 3, 0, 3, W - 6, 1.2, D - 6, 0.4);
    k.box("black", 10, 3, -1, 40, 5, 3, 0.4);
    k.label("top", W / 2, H + 0.05, D / 2 + 2, 64, 76, uv.own.sff);
    for (const [x, z] of [[3, 4], [W - 3, 4], [3, D - 4], [W - 3, D - 4]]) screw(k, x, H, z, "y", 1, 1.6);
  },
  // upright board that feeds the server from the two supplies
  r5power(k, p, uv) {
    const [W, H] = p.size;
    k.sheet("pcb", "xy", rect(0, 0, W, H), [rrect(34, 26, 34, 16, 1.4), circle(4, H - 5, 1.8, 10), circle(W - 4, H - 5, 1.8, 10)], 4, 1.8);
    for (let i = 0; i < 26; i++) for (const y of [H - 7, H - 10.4, 17, 20.4]) k.chip("nickel", 9 + i * 3.2, y, 3.3, 1.1, 1.1, 0.7);
    k.label("front", 18, 33, 3.94, 16, 13, uv.own.qr);
    for (const y of [2, 43]) {
      k.box("black", 8, y + 2, 5.8, 74, 15, 24, 0.8);
      for (let i = 0; i < 12; i++) k.chip("dark", 11 + i * 5.8, y + 17, 9, 3.6, 0.06, 16);
    }
    // big plugs that go down to the system board
    k.box("black", 78, 4, -12, 20, 26, 16, 0.8);
    k.box("blackSoft", 80, 30, -11, 16, 3, 14, 0.5);
    k.box("black", 6, 48, -7, 26, 9, 11, 0.7);
    for (const [x, y] of [[74, 30], [82, 40], [90, 34], [72, 48], [92, 50]]) k.cyl("nickel", x, y, -5, 3.6, 9, "z", 14);
    strewUp(k, 23, W, H, 4);
  },
  // steel shelf over the supplies
  r5shelf(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.sheet(S, "xz", rect(0, 0, W, D), [], H - 1, 1);
    k.box(S, W - 1, 1.2, 0, 1, H - 2, D, 0.2, 0.8);
    k.box(S, 0, H / 2 - 0.4, 2, W - 1, 0.8, D - 4, 0.2, 0.6);
    k.box(S, 0, H - 5, -1, W, 5, 1.2, 0.3, 0.4);
    press(k, S, 5, H - 0.05, 8, W - 10, 14, 5);
    k.label("top", 24, H + 0.05, D - 24, 42, 26, uv.own.reg2);
    for (const [x, z] of [[8, 30], [W - 8, 30], [8, D - 8], [W - 8, D - 8]]) screw(k, x, H, z, "y", 1, 2.1);
  },
  psu(k, p, uv) {
    repaint(k, { clear: "blackMat" }, () => BUILD.psu(k, { ...p, opt: { plain: true } }, uv));
    // round wire guard in front of its fan
    const D = p.size[2];
    for (const r of [8.4, 15.4]) k.tube("nickel", circle(24.6, 20, r, 28).map(([x, y]) => [x, y, D + 2.2]), 0.8, { seg: 6, step: 4, occ: 0, closed: true });
  },

  // ---------------------------------------------------------------- cards
  // Steel wall with the riser board on it, and a folded rail on top with two catches for the cards.
  // The part starts 106, 8, 333
  r5riser(k, p, uv) {
    const [, H, D] = p.size,
      S = "steelLight",
      own = uv.own;
    k.sheet(
      S, "zy", [[0, 0], [8, 0], [8, 24], [66, 24], [66, 0], [D, 0], [D, H], [0, H]],
      [rrect(84, 48, 22, 12, 2), rrect(150, 30, 12, 26, 2), rrect(262, 40, 26, 14, 2), circle(20, 60, 3, 12), circle(130, 60, 3, 12), circle(300, 20, 3, 12)],
      0, 1.1,
    );
    k.sheet(S, "xz", [[0, 0], [15, 0], [15, 12], [12.4, 20], [12.4, D], [0, D]], [rrect(4, 88, 12, 22, 3), rrect(4, 276, 12, 22, 3)], H, 1.1);
    k.box(S, 11.4, H - 7, 20, 1, 7, D - 20, 0.2, 0.6);
    k.box(S, 14, H - 40, 0, 1, 40, 12, 0.2, 0.7);
    k.label("top", 6.2, H + 1.16, 226, 24, 7, own.riser, 3);
    k.label("top", 7.4, H + 1.16, 6, 11, 6, own.side4);
    for (const z of [99, 287]) {
      k.cyl("blackMat", 8, H - 9, z, 8.6, 9.6, "y", 26, 8.6, 0.5);
      k.sheet("blue", "xz", [...arc(8, z, 7.4, -2.4, 1.2, 14), ...arc(8, z, 5.6, 1.2, -2.4, 14)], [], H + 0.8, 1.2, { solid: false });
      k.box("black", 5, H + 0.4, z - 1.6, 9, 2, 3.2, 0.6, 0);
    }
    k.prism("steelLight", "xz", [[0, 188], [14, 192], [14, 204], [0, 208]], H + 1.1, 1.2, 0.3, 0);
    // riser board with its sockets
    k.sheet("r7card", "zy", [[8, 26], [64, 26], [64, 1], [104, 1], [104, 6], [258, 6], [258, 1], [306, 1], [306, H - 10], [8, H - 10]], [circle(16, 62, 2, 10), circle(296, 60, 2, 10)], 2, 1.6);
    for (const [z, y, d] of [[24, 42, 88], [160, 66, 60], [160, 46.6, 88], [160, 27.2, 88]]) {
      k.box("black", 3.6, y - 3.8, z, 9, 7.6, d, 0.5);
      k.chip("dark", 12.56, y - 1, z + 2, 0.1, 2, d - 4);
    }
    const r = rng(31);
    for (let i = 0; i < 80; i++) k.chip(r() < 0.5 ? "chip" : "r7tan", 3.6, 10 + r() * 50, 118 + r() * 38, 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
    k.label("right", 3.66, 40, 136, 16, 13, own.qr);
  },
  // storage controller lying in its own slot: processor under a silver heatsink, cache module flat in its socket
  r5raid(k, p, uv) {
    const [W, , D] = p.size,
      t = 1.6;
    k.sheet("r7card", "xz", [[0, 26], [3, 26], [3, 0], [W, 0], [W, D], [3, D], [3, 112], [0, 112]], [circle(8, 7, 2, 10), circle(W - 6, 7, 2, 10), circle(8, D - 6, 2, 10)], 0, t);
    k.box("alu", 14, t, 54, 42, 3, 42, 0.4);
    for (let i = 0; i < 11; i++) k.box("alu", 14.4 + i * 4.06, t + 3, 54, 1.2, 9.6, 42, 0.1, 0);
    k.solid(14, t + 3, 54, 42, 9.4, 42, 0.85);
    // module
    k.box("socket", 62, t, 14, 8, 6.4, 88, 0.5);
    for (const z of [10, 100]) k.box("ivory", 62, t, z, 10, 5, 5, 0.6);
    k.box("pcbDimm", 68, t + 3.4, 18, 32, 1.3, 80, 0.15);
    for (let i = 0; i < 5; i++) k.box("chip", 77, t + 4.7, 21 + i * 15.4, 14, 1.2, 11, 0.2, 0);
    for (let i = 0; i < 16; i++) k.chip("grey", 95, t + 4.7, 21 + i * 4.7, 1.5, 0.6, 0.9);
    chipQ(k, 26, t, 26, 15, 15);
    k.label("top", 33.5, t + 1.5, 33.5, 9, 7, uv.own.qr);
    k.label("top", 54, t + 0.05, 8, 16, 11, uv.own.qr);
    k.box("black", 14, t, 6, 12, 8, 9, 0.6);
    coil(k, 40, 14, 9, t);
    // plugs of the two cables
    for (const [i, z] of [[0, 106], [1, 124]].entries()) {
      k.box("nickel", 58, t, z[1], 20, 9, 16, 0.5);
      k.box("black", 72, t + 0.6, z[1] + 0.6, 30, 11, 14.8, 0.9);
      k.box("gold", 62, t + 9, z[1] + 5, 8, 0.6, 6, 0.1, 0);
      k.label("top", 88, t + 11.66, z[1] + 8, 16, 4, uv.own["ctrl" + i]);
    }
    for (const x of [26, 40]) plug(k, "ivory", x, t, D - 16, 9, 7, 8, 3, 1);
    const r = rng(9);
    for (let i = 0; i < 160; i++) {
      const x = 6 + r() * (W - 14),
        z = 4 + r() * (D - 10);
      if ((x > 12 && x < 58 && z > 52 && z < 98) || (x > 58 && z > 8) || (x > 24 && x < 44 && z > 24 && z < 44)) continue;
      k.chip(r() < 0.55 ? "chip" : r() < 0.6 ? "grey" : "r7tan", x, t, z, 0.8 + r() * 2, 0.8, 0.8 + r() * 1.8);
    }
    k.box("blue", W - 12, t, D - 6, 10, 14, 4, 0.9);
    k.box("blue", W - 14, t, 2, 12, 5, 4, 0.8);
    for (const [x, z] of [[8, 7], [W - 6, 40]]) k.cyl("nickel", x, -20, z, 2.4, 20, "y", 10);
  },

  // ---------------------------------------------------------------- system board
  r5sink(k, p) {
    const [W, H, D] = p.size;
    // steel plate with four spring screws
    k.sheet("steelLight", "xz", rrect(6, -4, W - 12, D + 8, 3), [], 3, 1.4, { occ: 0.6 });
    for (const [x, z] of [[11, 1.6], [W - 11, 1.6], [11, D - 1.6], [W - 11, D - 1.6]]) {
      k.cyl("nickel", x, 4.4, z, 3.4, 14, "y", 14, 3);
      screw(k, x, 18.4, z, "y", 1, 4);
    }
    fins(k, W, H, D, 42, 34, [22, 20]);
  },
  r5board(k, p, uv) {
    const o = p.opt,
      own = uv.own,
      t = TOP,
      { busy, put } = bare(k, o);
    // regulators of the processors and of the memory
    for (const [x, z, n] of [[303, 340, 6], [256, 490, 6], [336, 490, 2]])
      for (let i = 0; i < n; i++) {
        const q = x + i * 13;
        coil(k, q, z, 11);
        k.box("chip", q + 0.4, t, z + 13, 4.6, 1.2, 6, 0.2, 0);
        k.box("chip", q + 6, t, z + 13, 4.6, 1.2, 6, 0.2, 0);
        put(q - 1, z - 1, 14, 23);
      }
    for (const [x, z] of [[232, 520], [232, 534], [232, 548], [414, 420], [414, 434], [414, 448], [160, 616], [176, 616], [196, 474]]) {
      coil(k, x, z, 11.4);
      put(x - 1, z - 1, 14, 14);
    }
    for (const [x, z] of [
      [296, 352], [410, 364], [420, 364], [414, 376], [424, 376], [238, 496], [246, 502], [224, 528], [224, 540], [224, 552], [408, 466],
      [418, 466], [196, 610], [206, 610], [234, 600], [242, 608], [178, 470], [186, 470], [150, 600], [366, 474], [376, 474],
    ]) {
      can(k, x, z, 4, 8.6, t, (x + z) % 3 ? "r7violet" : "nickel");
      put(x - 5, z - 5, 10, 10);
    }
    // sockets of the fans
    for (const x of [183, 216, 319, 356]) {
      k.box("black", x, t, 336, 13, 6, 8, 0.6);
      k.chip("dark", x + 2, t + 6, 338, 9, 0.05, 4);
      put(x - 2, 334, 18, 12);
    }
    // power, control panel and drive sockets along the riser
    plug(k, "black", 112, t, 337, 10, 12, 54, 2, 12);
    plug(k, "black", 156, t, 337, 12, 12, 18, 2, 4);
    k.box("black", 139, t, 356, 7, 9, 64, 0.5);
    for (let i = 0; i < 24; i++) k.chip("gold", 141, t + 9, 359 + i * 2.5, 2.6, 0.2, 0.8);
    plug(k, "ivory", 126, t, 372, 6, 7, 18, 1, 5);
    for (const z of [434, 446, 458, 470, 482]) {
      k.box("cableBlue", 116, t, z - 3, 20, 8, 6.4, 0.5);
      k.chip("dark", 119, t + 7.96, z - 0.6, 14, 0.08, 1.6);
    }
    for (const [z, d] of [[428, 88], [590, 40]]) k.box("black", 107, t, z, 5.6, 8, d, 0.5);
    for (const q of [[106, 334, 64, 60], [136, 350, 14, 74], [106, 426, 34, 94], [106, 586, 10, 50]]) busy.push(q);
    // chips
    for (const [x, z, w, d] of [[170, 540, 17, 17], [205, 640, 12, 12], [325, 606, 20, 20], [130, 540, 14, 20], [128, 596, 12, 18], [408, 640, 14, 9], [216, 452, 14, 14]]) {
      chipQ(k, x, t, z, w, d);
      put(x - 2, z - 2, w + 4, d + 4);
    }
    // sockets of the two management cards
    k.box("black", 304, t, 612, 22, 5, 6, 0.5);
    k.box("black", 122, t, 622, 6, 5, 22, 0.5);
    k.box("ivory", 114, t, 576, 14, 5, 5, 0.5);
    for (const q of [[302, 610, 26, 10], [120, 620, 10, 26], [112, 574, 18, 9]]) busy.push(q);
    k.label("top", 190, t + 0.06, 580, 16, 13, own.qr);
    k.label("top", 424, t + 0.06, 480, 16, 13, own.qr);
    put(181, 572, 18, 16);
    put(415, 472, 18, 16);
    for (const [x, z] of [[176, 600], [250, 630], [340, 474]]) k.cyl("r7mint", x, t, z, 3, 0.15, "y", 18);
    strew(k, 5, [94, 338, 434, 650], 1300, busy);
  },

  // ---------------------------------------------------------------- rear
  r5rear(k, p, uv) {
    const [W, H] = p.size,
      T = 1.2,
      S = "steelLight",
      own = uv.own,
      slots = [77.4, 57.8, 38.2];
    const holes = [
      ...grid(91, 4, 15, 78, 2, 11, 4.6, 4.6, 0.4),
      ...slots.map((c) => rect(127, c - 7, 98, 14)),
      ...[67.8, 48.2, 28.6].flatMap((y) => grid(132, y - 2.4, 88, 4.8, 13, 1, 4.6, 3, 1)).filter((q) => Math.abs(q[0][0] - 176) > 7),
      ...grid(128, 7, 92, 18, 14, 3, 4.4, 4.4, 0.4).filter((q) => !(q[0][0] > 136 && q[0][0] < 168 && q[0][1] < 20) && !(Math.abs(q[0][0] - 193) < 7)),
      rect(230.6, 4, 17, 78),
      rect(253.4, 2.8, 16.4, 13.8),
      rect(253.4, 17.4, 16.4, 13.8),
      rect(276.4, 5.4, 13.8, 17),
      ...grid(300, 6, 9, 20, 1, 3, 4.6, 4.6, 0.4),
      rect(327, 7.4, 16.2, 13.8),
    ];
    const tiles = [
      [89.4, 0, 108, 46.5], [89.4, 46.5, 108, H], [108, 0, 126, H], [126, 0, 226, 26], [126, 26, 226, 45.5], [126, 45.5, 226, 65.2], [126, 65.2, 226, H],
      [226, 0, 252.4, H], [252.4, 0, 272, 34], [272, 0, 299, 34], [299, 0, 349, 34], [349, 0, W, 22],
    ];
    tiled(k, S, "xy", tiles, holes, 0, T);
    // the wide field of holes
    sieve(k, S, "xy", [252.4, 34, W - 252.4, H - 34], [257, 36.4, 184, 46], 30, 8, 4.4, 0, T, (x, y) => Math.abs(x - 354) < 11 && y > 70);
    sieve(k, S, "xy", [349, 22, W - 349, 12], [352, 22.6, 88, 11.4], 14, 2, 4.4, 0, T);
    k.sheet("dark", "xy", [...arc(354, 75, 6, PI, 2 * PI, 12), [360, 81], [348, 81]], [], T, 0.06, { solid: false });
    for (const [x, y, w, h] of [[89, 0, 37, H], [126, 0, 100, 28], [126, 84, 100, 2.8], [226, 0, 27, H], [252, 34, W - 252, H - 34], [349, 0, W - 349, 34], [299, 0, 50, 34]]) k.solid(x, y, 0, w, h, T, 0.75);
    k.box(S, 1, H - 1, -9, W - 2, 1, 10, 0.3, 0.6);
    k.box(S, 0.4, 0, 0, 2, H, T, 0.2);
    k.box(S, 0.4, 84, 0, 89, 2.8, T, 0.2);
    k.box(S, 0.4, 0, 0, 89, 1.6, T, 0.2);
    // slot covers: a pressed panel with a row of holes
    for (const c of slots) {
      k.sheet(S, "xy", rect(126, c - 8.4, 100, 16.8), [...grid(217, c - 5, 7, 10, 1, 2, 3.4, 3.4, 0.2), rrect(131, c - 5, 84, 10, 2, 3)], -2.2, 1, { occ: 0.9 });
      k.sheet("steel", "xy", rrect(130.4, c - 5.6, 85.2, 11.2, 2.4, 3), [rrect(131.6, c - 4.4, 82.8, 8.8, 1.6, 3)], -3.2, 1.2, { solid: false });
      k.sheet(S, "xy", rrect(130.6, c - 5.4, 84.8, 10.8, 2.2, 3), grid(133, c - 2.4, 80, 4.8, 11, 1, 4.4, 4.4, 0.3), -3.8, 1, { solid: false, soft: 1 });
      k.box("dark", 131, c - 5, -4.6, 84, 10, 0.4, 0, 0);
    }
    [67.8, 48.2, 28.6].forEach((y, i) => k.label("back", 172.6, y, T + 0.05, 5, 6, own["slot" + (i + 1)]));
    // folded strip with two columns of holes, that holds the cards
    k.sheet(S, "xy", rect(228, 1.6, 23, 84), grid(230.6, 4, 17, 78, 2, 13, 4.6, 4.2, 0.4), T + 2, 1, { occ: 0.8 });
    for (const x of [228, 250]) k.box(S, x, 1.6, T, 1, 84, 2.4, 0.2, 0);
    for (const y of [80, 8]) screw(k, 256, y > 40 ? 80 : 33.4, T, "z", 1, 1.8);
    screw(k, 115, 9, T, "z", 1, 3.2);
    k.label("back", 116, 48, T + 0.05, 17, 44, own.strip);
    // hole for a lock, small jack, button that identifies the server
    k.cyl("blackMat", 193.6, 15, T - 0.4, 4.4, 0.7, "z", 22);
    k.cyl("dark", 193.6, 15, T + 0.3, 3.4, 0.05, "z", 20);
    k.cyl("blackMat", 158, 13.4, T, 3.2, 1, "z", 20);
    k.cyl("dark", 158, 13.4, T + 1, 1.8, 0.05, "z", 16);
    k.cyl("nickel", 146, 13.4, T, 4, 1.2, "z", 26);
    k.sheet("ledBlue", "xy", circle(146, 13.4, 3.3, 26), [circle(146, 13.4, 2.5, 26)], T + 1.1, 0.4, { solid: false });
    k.cyl("r7plate", 146, 13.4, T + 1, 2.4, 1.6, "z", 22, 2.1);
    k.label("back", 152.4, 13.4, T + 0.05, 3, 3, own.mgmt);
    // signs of the ports
    k.label("back", 263.6, 33, T + 0.05, 9, 3.4, own.gb1);
    k.label("back", 262, 1.4, T + 0.05, 6, 2.3, own.gb2);
    k.sheet("black", "xy", rrect(273.6, 1.6, 19.4, 25, 1), [rect(276.4, 5.4, 13.8, 17)], T, 0.4, { solid: false });
    k.label("back", 283.3, 24.6, T + 0.46, 8, 4, own.usbs);
    k.label("back", 391, 11, T + 0.05, 82, 14, own.ports2);
    // numbers of the supplies, pressed at the edge
    k.label("back", 1.4, 64, T + 0.05, 2, 2.4, own.slot1);
    k.label("back", 1.4, 22, T + 0.05, 2, 2.4, own.slot2);
  },
  // two network ports, one over the other
  r5lan(k, p) {
    const [W, , D] = p.size;
    for (const y of [6.7, 21.3]) rear(k, W / 2, y, D, () => rj45(k));
    k.box("nickel", 0.6, 0.6, 0, W - 1.2, 26.8, D - 9.4, 0.3);
  },
  // port of the management card in its black frame, with the slot of the memory card
  r5mgmt(k, p, uv) {
    const [W, H, D] = p.size;
    k.sheet("blackMat", "xy", rrect(0, 0, W, H, 1.4, 3), [rect(18, 3.4, 16.2, 13.8), rect(4, 21, 14, 3)], D - 3, 3);
    k.box("blackSoft", 6, H, D - 3, 14, 4.6, 2.6, 0.8, 0);
    k.box("dark", 3, 19, D - 4, 16, 7, 0.6, 0, 0);
    rear(k, 26.1, 10.3, D - 0.6, () => rj45(k));
    k.box("nickel", 18.6, 4, 0, 15, 12.6, D - 10, 0.3);
    k.label("back", 27, 25, D + 0.05, 9, 12.6, uv.own.key);
  },

  // ---------------------------------------------------------------- the lid
  r5cover(k, p, uv) {
    const [W, H] = p.size,
      { z, hooks, latch: l } = p.opt,
      [z0, z1] = z,
      y = H + 0.05,
      M = "coverSteel",
      flat = (a, b, holes = []) => k.sheet(M, "xz", rect(-1.5, a, W + 3, b - a), holes, y, 0.9, { solid: false });
    // three fields of holes over the cables, one over the cards
    for (const [a, b, n] of [[-1.5, 152, 24], [152, 352, 32], [352, W + 1.5, 12]])
      sieve(k, M, "xz", [a, z0, b - a, 24], [a + 9, z0 + 4, b - a - 18, 17], n, 3, 3.9, y, 0.9);
    k.box("dark", 6, y - 1.8, z0 + 3, W - 12, 0.4, 19, 0, 0);
    flat(z0 + 24, 634, [rrect(...l, 2, 3)]);
    k.sheet(M, "xz", rect(-1.5, 634, 149.5, z1 - 634), [], y, 0.9, { solid: false });
    k.sheet(M, "xz", rect(262, 634, W + 1.5 - 262, z1 - 634), [], y, 0.9, { solid: false });
    sieve(k, M, "xz", [148, 634, 114, z1 - 634], [152, 637, 106, 22], 18, 4, 3.8, y, 0.9);
    k.solid(-1.5, y, z0, W + 3, 0.9, z1 - z0);
    for (const s of [0, 1]) {
      const x = s ? W + 0.5 : -1.5;
      k.box(M, x, 76.6, z0, 1, y - 76.4, z1 - z0, 0.3, 0.7);
      for (const h of hooks) for (const a of [-5, 9]) k.chip("dark", s ? W + 1.46 : -1.54, 83, h + a, 0.08, 1.7, 3.6);
    }
    k.box(M, 0, 83.4, z1 - 0.4, W, y - 82.6, 1, 0.3, 0);
    k.box(M, -1.4, y - 1.6, z0 + 0.1, W + 2.8, 2.4, 0.9, 0.3, 0);
    latch(k, uv, l, y);
    for (const [q, r] of [[300, 262], [304, 270], [226, 330], [96, 330]]) k.cyl("dark", q, y + 0.88, r, 1.2, 0.05, "y", 10);
  },

  // ================================================================ R610
  // ---------------------------------------------------------------- front
  // black front with the perforated strip on top. z 0 = its front face
  r6front(k, p, uv) {
    const [W, H] = p.size,
      F = "r7front",
      own = uv.own;
    // strip in front of the lid, three rows of holes in four groups
    k.box(F, 0.3, H - 3.4, 0, W - 0.6, 3.4, 1.6, 0.6, 0.6);
    const groups = [[2.4, 158, 26], [170, 80, 13], [256, 80, 13], [342, 79, 13]];
    let from = 0.4;
    for (const [i, [x, w, n]] of groups.entries()) {
      const to = i < 3 ? groups[i + 1][0] - 2 : W - 0.4;
      sieve(k, F, "xz", [from, 1, to - from, 21.4], [x, 3.4, w, 15.6], n, 3, 4, H - 1.3, 1.2);
      from = to;
    }
    for (const x of [166, 252, 338]) k.box("grey", x, H - 0.12, 8, 0.6, 0.12, 6, 0, 0);
    k.box("dark", 2, H - 5, 3, W - 4, 0.4, 18, 0, 0);
    for (const x of [0.3, W - 1.8]) k.box(F, x, 0.4, 0, 1.5, H - 1.4, 5, 0.3, 0.6);
    // left part: power button, two USB ports standing up, monitor, holes, the bay of the optical drive
    k.sheet(
      F, "xy", rect(0.4, 0.4, 165, H - 3.6),
      [rect(22.7, 21, 6.6, 13.8), rect(32.1, 21, 6.6, 13.8), rect(29, 3.6, 135, 12.8), ...grid(5.6, 4.6, 21, 10.6, 4, 2, 4, 4, 0.4)],
      0, 1.2, { occ: 0.7 },
    );
    k.box("dark", 4, 3, 4, 23, 13, 0.6, 0, 0);
    k.cyl("blackMat", 10.8, 27, -0.9, 6, 1, "z", 30, 6.3);
    k.cyl("panel", 10.8, 27, -1.5, 4.8, 0.8, "z", 28);
    k.label("front", 10.8, 27, -1.53, 4.8, 4.8, uv.pwr);
    k.sheet("ledGreen", "xy", circle(10.8, 27, 5.6, 28), [circle(10.8, 27, 5.1, 28)], -1, 0.2, { solid: false });
    k.cyl("blackMat", 19.4, 24.6, -0.3, 1.3, 0.5, "z", 14);
    k.label("front", 19.4, 28, -0.03, 2.2, 2.2, uv.idi);
    for (const x of [26, 35.4]) {
      k.push({ at: [x, 27.9, -0.4], rz: PI / 2 });
      usbA(k);
      k.pop();
    }
    k.label("front", 30.7, 18.6, -0.03, 6, 2.5, uv.usb);
    k.push({ at: [59, 27, 0] });
    dsub(k, 15, "blackMat");
    k.pop();
    k.label("front", 59, 36.2, -0.03, 5, 2.8, uv.moni);
    k.label("front", 59, 18.4, -0.03, 9, 2.7, own.est);
    // posts between the columns of drives, with the numbers of the bays
    for (const [x, w] of [[165.2, 5.8], [249.6, 7.4], [335.6, 7.4], [421.4, 1.2]]) k.box(F, x, 0.4, 0, w, H - 3.4, 6, 0.3, 0.7);
    [171.5, 257.5, 343.5].forEach((x, i) => {
      for (const q of [x - 1, x + 77.2]) k.box("dark", q, 2, 11, 1.6, 34, 0.4, 0, 0);
      k.box(F, x - 0.6, 0.4, 0, 78.8, 2.4, 6, 0.3, 0.7);
      k.box("steelLight", x - 0.6, 18.2, 2, 78.8, 1.2, 9, 0.2);
      k.box(F, x - 0.6, 34.8, 1, 78.8, 4.6, 6, 0.3, 0.7);
      for (let j = 0; j < 13; j++) k.chip("dark", x + 2 + j * 5.9, 36.2, 0.96, 3.6, 1.8, 0.06);
      k.label("front", x - 3.2, 27, -0.03, 4.8, 3.2, own["bay" + i * 2]);
      k.label("front", x - 3.2, 10.2, -0.03, 4.8, 3.2, own["bay" + (i * 2 + 1)]);
    });
  },
  // what lies behind the front: plate over the drives, board of the controls, film over the optical drive
  r6deck(k, p, uv) {
    const [W] = p.size,
      own = uv.own,
      S = "steelLight",
      wins = [210.3, 296.3, 382.3];
    k.box(S, 1.4, 38.6, 17.6, W - 2.8, 1.2, 4, 0.3);
    k.box(S, 1.4, 30, 20.6, 166, 9, 1, 0.2, 0.6);
    // walls of the drive cage
    for (const x of [167.4, 253, 339, 421]) k.box(S, x, 1.4, 20, 1, x > 250 && x < 400 ? 34 : 37, 103, 0.2, 0.8);
    k.box("nickel", 1.6, 39.4, 40, 1, 1, 80, 0.2, 0);
    // black plate with a window over each column, crossed by thin bars
    const y = 38.4;
    k.sheet("r7film", "xz", rect(168, 27, 254, 91), [...wins.map((x) => rrect(x - 33, 47, 66, 56, 3)), rrect(334, 30, 8, 16, 3.6)], y, 0.8, { occ: 0.8 });
    k.box(S, 168, y - 1, 118, 254, 1.8, 1, 0.2, 0);
    for (const x of wins) {
      k.box("r7film", x - 1.6, y, 47, 3.2, 0.8, 56, 0, 0);
      k.box("r7film", x - 33, y, 73.4, 66, 0.8, 3.2, 0, 0);
      k.label("top", x, 34.72, 75, 66, 56, own.drives);
      k.box("nickel", x - 34, 33.9, 45, 68, 0.7, 60, 0.3, 0);
    }
    for (const x of [252, 338]) k.label("top", x, y + 0.84, 111, 40, 5, own.bprel);
    screw(k, 338, y - 2, 38, "y", 1, 2.6);
    // film over the optical drive, with a drawing of how it comes off
    k.box("r7film", 26, 19.4, 52, 139, 0.8, 74, 0.2, 0.8);
    k.label("top", 100, 20.26, 76, 46, 26, own.sdcard);
    k.label("top", 145, 20.26, 88, 8, 22, own.slide);
    k.box(S, 128, 20.2, 66, 1, 9, 16, 0.3, 0);
    // board of the controls
    const c = 27;
    k.box("pcb", 7, c - 1.6, 22, 157, 1.6, 27, 0.2);
    for (const [x, z] of [[12, 44], [160, 44], [96, 26], [118, 44]]) screw(k, x, c, z, "y", 1, 2.6);
    k.box("r7slate", 26, c, 36, 46, 8, 9, 0.6);
    k.box("r7slate", 29, c + 2, 43, 40, 8, 10, 0.8);
    for (let i = 0; i < 22; i++) k.chip("nickel", 28 + i * 1.9, c + 0.4, 31.4, 0.8, 3, 4.8);
    const bend = [[52, 6], [60, 9.6], [72, 11], [84, 9], [98, 2], [112, -4], [128, -8]];
    k.sheet("r7ribbon", "zy", [...bend.map(([z, q]) => [z, c + q]), ...[...bend].reverse().map(([z, q]) => [z, c + q - 1])], [], 33, 32, { occ: 0.5 });
    for (let i = 1; i < 14; i++) k.tube("r7cream", bend.map(([z, q]) => [33 + i * 2.28, c + q + 0.05, z]), 0.28, { seg: 4, step: 9, occ: 0 });
    plug(k, "ivory", 78, c, 38, 13, 7, 8, 5, 1);
    plug(k, "ivory", 122, c, 38, 18, 6, 9, 7, 1);
    k.push({ at: [152, c + 5, 48], ry: PI });
    usbA(k);
    k.pop();
    k.solid(145, c, 37, 14, 8, 11);
    const r = rng(17);
    for (let i = 0; i < 70; i++) {
      const x = 10 + r() * 150,
        z = 23 + r() * 23;
      if ((x > 24 && x < 74 && z > 30) || (x > 76 && z > 35)) continue;
      k.chip(r() < 0.5 ? "chip" : "grey", x, c, z, 0.8 + r() * 2.4, 0.7, 0.8 + r() * 2);
    }
  },
  r6cell(k, p, uv) {
    k.push({ rz: -PI / 2 });
    k.push({ ry: -PI / 2, s: 0.8 });
    R7.r7cell(k, { ...p, size: [90, 17, 46] }, uv);
    k.pop();
    k.pop();
  },
  // backplane of the six drives. The plugs of its two cables are named on top
  r6plane(k, p, uv) {
    const [W, H, T] = p.size,
      x0 = p.pos[0];
    k.sheet("pcb", "xy", rect(0, 0, W, H), [30, 74, 118, 162, 206].map((x) => rrect(x, 9, 22, 6, 1.2, 3)), 0, T);
    for (const x of [171.5, 257.5, 343.5]) for (const y of [9.2, 26]) k.box("black", x - x0 + 18, y - 3.4, -7, 42, 6.4, 7, 0.4);
    for (const [n, x] of [["sasA", 240], ["sasB", 334]]) {
      k.box("black", x - x0, H - 13, T, 46, 12, 11, 0.7);
      k.label("top", x - x0 + 23, H - 0.95, T + 5.6, 15, 3.6, uv.own[n]);
    }
    plug(k, "ivory", 14, H - 13, T, 20, 10, 8, 5, 2);
    for (const x of [44, 134]) {
      k.box("blue", x, H - 11, -1.6, 9, 13.4, 1.4, 0.4);
      k.prism("blue", "xz", [[x, -8], [x + 9, -8], [x + 9, 3], [x, 3]], H + 0.8, 1.6, 0.5);
    }
    const r = rng(6);
    for (let i = 0; i < 50; i++) k.chip(r() < 0.6 ? "chip" : "grey", 6 + r() * (W - 12), H - 5 + r() * 4, T, 1 + r() * 2.4, 0.8 + r() * 1.2, 0.7);
  },

  // ---------------------------------------------------------------- cooling
  // steel tray of the fans with what fills the gaps between them
  r6cage(k, p, uv) {
    const [W] = p.size,
      S = "steelLight",
      own = uv.own;
    k.box(S, 2, 2.6, 134, W - 4, 1, 90, 0.2, 0.8);
    for (const x of [21.6, 69.7, 117.7, 141.9, 190.7, 240.4, 288.8, 312.3, 360.6, 408.7]) k.box(S, x - 0.3, 3, 140, 0.6, 35, 76, 0.1, 0.8);
    for (const z of [134, 223]) {
      k.box(S, 2, 3, z, W - 4, 8, 1, 0.2, 0.8);
      for (const [x, w] of [[118, 24], [191, 49.4], [289, 23.4]]) k.box(S, x, 3, z, w, 34, 1, 0.2, 0.8);
    }
    // black blocks at the ends
    k.box("blackMat", 409, 3.4, 138, W - 411, 36, 80, 0.8);
    k.box("black", 410.4, 39.2, 142, W - 413.8, 0.8, 72, 0.3, 0);
    // the left one has a groove for the power cable of the drives
    k.box("blackMat", 2, 3.4, 138, 19.4, 28, 80, 0.8);
    for (const [x, w] of [[2, 7.4], [18.4, 3]]) k.box("blackMat", x, 31, 138, w, 8.4, 80, 0.6);
    // ducts that say which way the air goes, blue at the end one pulls
    for (const x of [118.3, 289.2]) {
      k.box("blackMat", x, 34, 135.4, 23.2, 4.6, 87, 0.8);
      k.box("blue", x + 0.4, 38, 138, 22.4, 1.2, 14, 0.5, 0);
      k.box("blue", x + 0.4, 28, 133.2, 22.4, 11, 2.4, 0.6, 0);
      k.box("blue", x + 0.4, 38, 214, 22.4, 1, 5, 0.4, 0);
      k.label("top", x + 11.6, 38.66, 183, 21.6, 59, own.flow);
    }
    // empty box between the third and the fourth fan
    for (const x of [191, 239.4]) k.box(S, x, 4, 135, 1, 34.6, 88, 0.2, 0.8);
    k.box(S, 191, 37.8, 133.6, 49.4, 0.9, 4, 0.2, 0);
    k.box(S, 191, 37.8, 219, 49.4, 0.9, 5, 0.2, 0);
    for (const x of [204, 226]) screw(k, x, 3.6, 160, "y", 1, 2);
    // number on the front clip of every fan
    p.opt.fans.forEach((x, i) => k.label("top", x + 23.7, 41.44, 147, 12, 6, own["fan" + (i + 1)]));
  },
  // two 40 mm rotors one behind the other, in a black module
  r6fan(k, p, uv) {
    const [W, , D] = p.size,
      own = uv.own,
      cx = W / 2,
      cy = 19.6,
      bore = (r) => circle(cx, cy, r, 32),
      body = (mat, w, z, d) => k.sheet(mat, "xy", rrect(cx - w / 2, 0.8, w, 37.4, 3, 4), [bore(18.3)], z, d, { solid: false });
    // round mouths at the two ends
    for (const [z, d] of [[0, 14], [D - 14, 14]]) {
      k.sheet("black", "xy", bore(19.7), [bore(18.3)], z, d, { solid: false });
      k.sheet("blackSoft", "xy", bore(20.4), [bore(18.3)], z ? D - 3 : 0, 3, { solid: false });
    }
    body("blackSoft", W - 1.6, 12, 6);
    body("black", 40, 18, 24);
    body("blackSoft", W - 2, 42, 4);
    body("black", 40, 46, 24);
    body("blackSoft", W - 1.6, 70, 6);
    k.solid(1, 1, 10, W - 2, 37, D - 20);
    // plate on top with rounded cuts on its sides, steel and blue tags at the two ends
    k.prism("blackMat", "xz", [[1.6, 9], [W - 1.6, 9], [W - 1.6, 26], [W - 6, 31], [W - 6, 57], [W - 1.6, 62], [W - 1.6, 79], [1.6, 79], [1.6, 62], [6, 57], [6, 31], [1.6, 26]], 38, 1.8, 0.5, 0);
    for (const s of [0, 1]) {
      k.prism("blue", "xz", rrect(13, s ? 77 : 4.6, 22, 6.4, 1, 3), 38.4, 1.6, 0.4, 0);
      k.prism("nickel", "xz", rrect(15, s ? 73.4 : 9.6, 18, 5.4, 1, 3), 38.6, 1.7, 0.3, 0);
    }
    k.box("black", 17, 39.6, 9.8, 14, 0.8, 6.4, 0.2, 0);
    k.label("top", cx + 2, 39.86, 35, 13, 24, own.hand, 1);
    k.box("sticker", cx - 3.6, 39.7, 52, 11, 0.12, 8, 0, 0);
    k.label("top", cx + 1.9, 39.86, 56, 9, 7, own.qr);
    // wires of the two motors
    ["red", "yellow", "cableBlue", "orange"].forEach((m, q) =>
      k.tube(m, [[8 + q, 37, 30], [7.4 + q * 1.1, 39.7, 36], [9.6 + q, 39.9, 46], [8 + q, 39.6, 56], [10 + q, 37, 62]], 0.55, { seg: 5, step: 4, occ: 0 }),
    );
    k.tube("wire", [[W - 9, 37, 66], [W - 8, 37.6, 76], [W - 8, 36, 86], [W - 9, 24, 92], [W - 9.4, 15, 95]], 1.9, { seg: 7, step: 4, occ: 0 });
    // hubs and the arms that hold them
    for (const [z, d] of [[13, 3], [40, 7], [67, 5]]) {
      for (let i = 0; i < 6; i++) {
        k.push({ at: [cx, cy, z], rz: (i / 6) * PI * 2 + z });
        k.chip("black", 8, -0.5, 0, 10.4, 1, d);
        k.pop();
      }
      k.cyl("blackMat", cx, cy, z, 9, d, "z", 24, 9, 0.8);
    }
    k.cyl("gold", cx, cy, D - 16, 3, 0.4, "z", 18);
  },

  // ---------------------------------------------------------------- system board
  r6sink(k, p) {
    const [W, H, D] = p.size;
    k.sheet("steelLight", "xz", rrect(10, -5, W - 20, D + 10, 2), [], 1.4, 1.4, { occ: 0.6 });
    fins(k, W, H, D, 50, 9, [25, 13]);
    // a clip on each side, with its blue lever over a corner
    for (const s of [0, 1]) {
      k.push(s ? { at: [W, 0, D], ry: PI } : {});
      k.box("steelLight", 14, 2, -7, W - 30, 5, 1.2, 0.3, 0.6);
      k.box("steelLight", 4, 0, -7, 14, 18, 8, 0.6);
      k.box("steelLight", W - 20, 0, -8, 11, 11, 8, 0.6);
      wire(k, [[14, 9, -7], [34, 7, -8.6], [60, 6, -8.8], [W - 26, 8, -8.4], [W - 14, 12, -7]], 1.2);
      k.prism("blue", "xz", rrect(3, -8, 15, 15, 1.4, 3), 18, 2.8, 0.8);
      k.pop();
    }
  },
  r6board(k, p, uv) {
    const o = p.opt,
      own = uv.own,
      t = TOP,
      { busy, put } = bare(k, o);
    // regulators in front of the processors, beside the memory and behind it
    for (const [x, z, n] of [[104, 252, 5], [226, 252, 6], [380, 396, 2], [28, 396, 4]])
      for (let i = 0; i < n; i++) {
        const q = x + i * 13.4;
        coil(k, q, z, 11);
        k.box("chip", q + 0.4, t, z + 12.6, 4.6, 1.2, 6, 0.2, 0);
        k.box("chip", q + 6, t, z + 12.6, 4.6, 1.2, 6, 0.2, 0);
        put(q - 1, z - 1, 14, 22);
      }
    for (const [x, z] of [
      [104, 240], [130, 242], [176, 246], [252, 242], [276, 240], [318, 246], [330, 262], [300, 244], [94, 268], [388, 420], [400, 418],
      [394, 432], [26, 432], [40, 434], [54, 432], [68, 434], [84, 432], [312, 404],
    ]) {
      can(k, x, z, 4, 9, t, (x + z) % 3 ? "nickel" : "r7violet");
      put(x - 5, z - 5, 10, 10);
    }
    k.cyl("ivory", 112, t, 428, 5.6, 14, "y", 22, 5.4, 0.8);
    put(105, 421, 14, 14);
    // sockets of the fans, white with a blue plug
    for (const x of [58, 106, 179, 277, 349, 392]) {
      k.box("ivory", x - 6, t, 228, 12, 6, 9, 0.5);
      k.box("cableBlue", x - 5, t + 5.6, 229, 10, 4, 7, 0.6, 0);
      put(x - 8, 226, 16, 13);
    }
    // sockets of the supplies
    for (const x of [7, 76]) {
      k.box("blackMat", x, t, 450, 62, 17, 19, 0.7);
      k.box("black", x + 3, t + 17, 452, 56, 2.6, 15, 0.6);
      for (let i = 0; i < 12; i++) k.chip("dark", x + 5 + i * 4.5, t + 2, 449.94, 2.6, 13, 0.1);
      for (let i = 0; i < 9; i++) k.chip("dark", x + 5 + i * 6, t + 19.58, 455, 3.6, 0.06, 9);
      put(x - 2, 447, 66, 26);
    }
    // bar that frees the board
    k.prism("blue", "xz", [[166, 384], [214, 384], [220, 380], [236, 380], [242, 384], [290, 384], [290, 390], [240, 390], [234, 396], [222, 396], [216, 390], [166, 390]], t + 7, 5, 1);
    for (const x of [170, 282]) k.box("blackMat", x, t, 384, 5, 8, 6, 0.4);
    put(164, 378, 128, 20);
    // sockets of the risers
    for (const x of [146.4, 291.4]) {
      k.box("black", x, t, 520, 7.6, 7, 92, 0.5);
      put(x - 3, 496, 14, 196);
    }
    // plugs along the edges
    plug(k, "black", 9, t, 392, 8, 9, 46, 2, 17);
    plug(k, "black", 9, t, 300, 8, 9, 20, 2, 7);
    plug(k, "black", 300, t, 404, 9, 9, 24, 2, 9);
    k.box("cableBlue", 322, t, 424, 6.4, 8, 16, 0.5);
    put(6, 296, 13, 146);
    put(298, 400, 34, 44);
    put(160, 400, 134, 146);
    // network chips under steel lids, management processor, south bridge
    for (const [x, z] of [[184, 620], [232, 620]]) {
      k.box("chip", x, t, z, 22, 1.6, 22, 0.3, 0);
      k.cyl("nickel", x + 11, t + 1.6, z + 11, 9.4, 0.5, "y", 30);
      put(x - 2, z - 2, 26, 26);
    }
    for (const [x, z, w, d] of [[318, 540, 27, 27], [346, 592, 20, 20], [356, 520, 14, 9], [390, 512, 12, 18], [190, 580, 14, 14], [262, 590, 12, 16], [170, 660, 9, 9], [310, 470, 14, 14], [346, 450, 10, 10], [310, 620, 14, 14]]) {
      chipQ(k, x, t, z, w, d);
      put(x - 2, z - 2, w + 4, d + 4);
    }
    // black module of the lifecycle memory
    k.box("blackMat", 368, t, 556, 42, 7, 44, 0.9);
    k.box("blackSoft", 374, t + 7, 562, 30, 0.7, 30, 0.4, 0);
    put(366, 554, 46, 48);
    // card of the management controller, under a black film with two blue clips
    k.box("pcb", 317, t + 6, 640, 70, 1.4, 66, 0.2);
    k.box("r7film", 319, t + 7.4, 652, 66, 2.6, 52, 0.4);
    k.label("top", 352, t + 10.06, 676, 40, 12, own.idrac6);
    for (const x of [326, 366]) k.box("blue", x, t + 4, 636, 11, 7, 8, 0.7);
    k.box("nickel", 390, t, 650, 22, 5, 26, 0.4);
    put(314, 634, 100, 76);
    k.label("top", 215, t + 0.06, 596, 16, 13, own.qr);
    k.label("top", 370, t + 0.06, 486, 16, 13, own.qr);
    put(206, 588, 18, 16);
    put(361, 478, 18, 16);
    k.cyl("cableBlue", 196, t, 606, 4.6, 4, "y", 20, 4.2);
    for (const [x, z] of [[300, 660], [400, 474], [100, 392]]) k.cyl("r7mint", x, t, z, 3, 0.15, "y", 18);
    strew(k, 15, [10, 230, 414, 720], 1500, [...busy, [0, 474, 150, 260]]);
  },
  // storage controller, a card lying over the board
  r6raid(k, p, uv) {
    const [W, , D] = p.size,
      own = uv.own,
      t = 1.6;
    k.sheet("r7card", "xz", rect(0, 0, W, D), [circle(5, 5, 2, 10), circle(W - 5, D - 5, 2, 10), circle(5, D - 5, 2, 10)], 0, t);
    k.box("black", 66, t, 76, 40, 2.6, 40, 0.4);
    for (let i = 0; i < 12; i++) k.box("black", 66.4 + i * 3.46, t + 2.6, 76, 1.1, 9, 40, 0, 0);
    k.solid(66, t + 2.6, 76, 40, 9, 40, 0.85);
    wire(k, [[60, t, 82], [66, t + 12, 86], [86, t + 12.2, 96], [106, t + 12, 106], [112, t, 110]], 0.9);
    k.label("top", 78, t + 0.05, D - 9, 60, 13, own.raid);
    k.label("top", 62, t + 0.05, 60, 16, 13, own.qr);
    k.label("top", 36, t + 0.05, 44, 40, 9, own.perc);
    // plug of the cable to the drives, beside the white socket
    k.box("ivory", 34, t, 82, 8, 6, 42, 0.5);
    k.box("black", 8, t, 86, 26, 12, 34, 0.9);
    k.box("blackSoft", 12, t + 12, 91, 18, 0.8, 24, 0.3, 0);
    k.box("nickel", 30, t, 90, 6, 9, 26, 0.4, 0);
    for (let i = 0; i < 5; i++) k.box("chip", 112, t, 60 + i * 14, 8, 1.2, 10, 0.2, 0);
    for (let i = 0; i < 4; i++) k.box("chip", 76 + i * 11, t, 24, 8.6, 1.2, 12, 0.2, 0);
    coil(k, 12, 60, 11, t);
    plug(k, "ivory", 92, t, 4, 12, 6, 7, 4, 1);
    k.box("black", 104, t, 40, 9, 8, 9, 0.6);
    const r = rng(19);
    for (let i = 0; i < 150; i++) {
      const x = 4 + r() * (W - 10),
        z = 4 + r() * (D - 24);
      if ((x > 64 && x < 108 && z > 74) || (x < 46 && z > 78) || (x > 108 && z > 36) || (x > 14 && x < 72 && z > 36 && z < 70) || (x > 74 && z < 40)) continue;
      k.chip(r() < 0.55 ? "chip" : r() < 0.6 ? "grey" : "r7tan", x, t, z, 0.8 + r() * 2, 0.8, 0.8 + r() * 1.8);
    }
    for (const [x, z] of [[5, 5], [W - 5, D - 5], [5, D - 5]]) k.cyl("nickel", x, -14, z, 2.4, 14, "y", 8);
  },
  // riser: an upright board with one slot, in black posts with blue tabs
  r6riser(k, p, uv) {
    const [, H, D] = p.size;
    k.sheet("r7card", "zy", [[10, 6], [30, 6], [30, 1], [122, 1], [122, 6], [D - 6, 6], [D - 6, H - 3], [10, H - 3]], [circle(18, 12, 1.6, 10), circle(D - 14, 12, 1.6, 10)], 3, 1.6);
    k.box("black", 4.6, 17, 34, 9, 7.6, 90, 0.5);
    k.chip("dark", 13.56, 20, 37, 0.1, 2, 84);
    k.box("black", 2, H - 4, 8, 4, 4, D - 14, 0.5);
    for (const z of [0, D - 12]) {
      k.box("blackMat", 0, 0, z, 8, H - 1, 12, 0.8);
      k.box("blue", 0.6, H - 5, z + 2, 9, 5.4, 8, 0.8);
    }
    k.box("blackMat", 0.4, 8, 128, 3, H - 11, 10, 0.5);
    const r = rng(14);
    for (let i = 0; i < 60; i++) k.chip(r() < 0.5 ? "chip" : "r7tan", 4.6, 26 + r() * 6, 14 + r() * (D - 30), 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
    for (let i = 0; i < 60; i++) k.chip(r() < 0.5 ? "chip" : "grey", 2.3, 9 + r() * 20, 14 + r() * (D - 30), 0.7, 0.8 + r() * 1.6, 0.8 + r() * 2.2);
  },

  // ---------------------------------------------------------------- power supplies
  // cage of the two supplies, under the black sheet with the map of the system board
  r6shelf(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.sheet(S, "xz", rect(0, 0, W, D), [], H - 0.8, 0.8);
    for (const x of [0, 70, W - 1]) k.box(S, x, 1.2, 0, 1, H - 2, D, 0.2, 0.8);
    k.box("r7film", 3, H, 3, W - 6, 0.3, D - 6, 0.1, 0);
    k.label("top", W / 2, H + 0.36, D / 2, 128, D - 14, uv.own.map6);
    k.box("blackMat", 0, H - 4, -2, W, 4.6, 2.4, 0.5, 0);
  },
  r6psu(k, p, uv) {
    const [W, H, D] = p.size,
      S = "steelLight";
    k.box("steel", 0, 0, 4, W, H, D - 16, 0.6);
    k.sheet("steel", "xy", rect(0, 0, W, H), [rect(1.2, 1.2, W - 2.4, H - 2.4)], D - 12.4, 12, { occ: 0.6 });
    // inner end: its fan and the plug
    k.sheet(S, "xy", rect(0, 0, W, H), [circle(46, 20, 17, 26)], 0, 4, { solid: false });
    k.cyl("dark", 46, 20, 3.6, 17, 0.3, "z", 26);
    k.cyl("black", 46, 20, 0.4, 8, 3.4, "z", 22, 8);
    k.box("black", 4, 3, -26, W - 8, 18, 28, 0.7);
    // rear face, all holes
    sieve(k, S, "xy", [0, 0, W, H], [2, 2.4, W - 4, H - 5], 11, 6, 4.3, D - 0.6, 1.2, (x, y) => (x > W - 33 && x < W - 6 && y > 4 && y < 34) || (x < 10 && y > 13 && y < 25));
    k.solid(0, 0, D - 0.6, W, H, 1.2, 0.8);
    k.box("dark", 1.4, 1.4, D - 12, W - 2.8, H - 2.8, 0.4, 0, 0);
    k.box("black", W - 31, 4.6, D - 10, 22, 29, 12, 0.7);
    k.box("dark", W - 29, 7, D + 1.96, 18, 24, 0.1, 0, 0);
    k.sheet(
      "black", "xy", rrect(W - 31, 4.6, 22, 29, 1.4),
      [[[W - 28.6, 7.4], [W - 15.6, 7.4], [W - 11.6, 11.6], [W - 11.6, 26.6], [W - 15.6, 30.8], [W - 28.6, 30.8]]], D + 1.8, 2.6, { solid: false },
    );
    k.prism("blackSoft", "xy", rrect(W - 26.6, 10.4, 11.6, 17.4, 1), D + 1.4, 2, 0.3, 0);
    for (const [x, y] of [[W - 17, 19.1], [W - 23.6, 14.4], [W - 23.6, 23.8]]) k.box("nickel", x - 1.8, y - 0.8, D + 3.2, 3.6, 1.6, 0.5, 0.1, 0);
    // orange release at the side, black loop with its strap
    k.prism("orange", "xy", rrect(W - 9.6, 5, 9, 16, 2, 3), D + 9, 5, 0.9);
    k.box("orange", W - 4.6, 7, D - 1, 3, 12, 12, 0.6);
    for (const [y, q] of [[34, -1], [5, 1]]) {
      k.box("blackSoft", 17, y - 3, D, 8, 6, 20, 1);
      k.box("blackSoft", 17, y - 3 + q * 2.6, D + 18, 8, 6, 8, 1.6);
    }
    const roll = Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * PI * 2,
        r = i % 2 ? 1 : 0.94;
      return [21 + Math.cos(a) * 8 * r, D + 20 + Math.sin(a) * 6 * r];
    });
    k.prism("blackMat", "xz", roll, 9, 19, 1.2);
    k.solid(13, 4, D + 14, 16, 32, 12, 0.6);
    k.cyl("nickel", 6, 19, D + 0.6, 2.6, 0.5, "z", 18);
    k.cyl("ledGreen", 6, 19, D + 1, 1.6, 0.5, "z", 14);
    k.label("back", 6, 26, D + 0.65, 3, 3, uv.act);
  },

  // ---------------------------------------------------------------- rear
  r6rear(k, p, uv) {
    const [W, H] = p.size,
      T = 1.2,
      S = "steelLight",
      own = uv.own,
      slots = [[301.6, 98], [161, 99]];
    const holes = [
      ...slots.map(([x, w]) => rect(x, 28.4, w, 12.6)),
      ...grid(283, 22.2, 109, 4.6, 19, 1, 3.8, 3.2, 0.4),
      ...grid(405.6, 3.6, 14, 12.4, 3, 3, 3.6, 3.4, 0.4),
      ...grid(240.6, 21, 18.6, 4.4, 4, 1, 3.2, 3.4, 0.4),
      ...grid(161, 21, 14, 4.4, 3, 1, 3.2, 3.4, 0.4),
      ...grid(179, 22.4, 58, 2, 4, 1, 9.6, 1.4, 0.3),
      rrect(369.6, 3.2, 16.6, 14, 0.6, 2),
      rrect(367, 20.2, 25, 1.7, 0.6, 2),
      rect(262.2, 9, 14.2, 7),
      rect(242.4, 9, 14.2, 7),
      rect(177.4, 7, 64, 13.6),
      ...[34.4, 29, 23.6].flatMap((y) => [rect(404, y, 8.4, 3.6), rect(265.6, y, 8.4, 3.6)]),
    ];
    const tiles = [
      [400.8, 20, W, H], [400.8, 0, W, 20], [280.6, 27.6, 400.8, H], [280.6, 22, 400.8, 27.6], [366, 0, 400.8, 22], [280.6, 0, 366, 22],
      [261, 20.6, 280.6, H], [261, 0, 280.6, 20.6], [142, 27.6, 261, H], [142, 20.8, 261, 27.6], [242, 0, 261, 20.8], [176.4, 0, 242, 20.8], [142, 0, 176.4, 20.8],
    ];
    tiled(k, S, "xy", tiles, holes, 0, T);
    for (const [x, y, w, h] of [[142, 0, W - 142, 6], [142, 20, W - 142, 8], [142, 40, W - 142, 2.6], [400, 0, W - 400, H], [260, 0, 41, H], [286, 0, 80, 22]]) k.solid(x, y, 0, w, h, T, 0.75);
    k.box(S, 142, H - 1.2, -14, W - 144, 1, 14.4, 0.3, 0.6);
    // openings of the supplies, with a black lip over them
    for (const [x, w] of [[0.4, 2], [70, 3], [140.6, 2]]) k.box(S, x, 0, 0, w, 40, T, 0.2);
    k.box("blackMat", 0.4, 40.4, -3, 142, 2, 5, 0.4, 0);
    // slot covers
    for (const [x, w] of slots) {
      const c = 34.6,
        e = x + w - 8;
      k.sheet(S, "xy", rect(x - 1, c - 7, w + 2, 14), [...grid(e, c - 5, 6, 10, 1, 2, 3.4, 3.4, 0.2), rrect(x + 3, c - 4.8, w - 14, 9.6, 2, 3)], -2.2, 1, { occ: 0.9 });
      k.sheet("steel", "xy", rrect(x + 2.4, c - 5.4, w - 12.8, 10.8, 2.4, 3), [rrect(x + 3.6, c - 4.2, w - 15.2, 8.4, 1.6, 3)], -3.2, 1.2, { solid: false });
      k.sheet(S, "xy", rrect(x + 2.6, c - 5.2, w - 13.2, 10.4, 2.2, 3), grid(x + 5, c - 2.4, w - 18, 4.8, 12, 1, 4, 4.4, 0.3), -3.8, 1, { solid: false, soft: 1 });
      k.box("dark", x + 3, c - 5, -4.8, w - 14, 10, 0.4, 0, 0);
    }
    // clamps of the slots: blue behind the openings, blue tab on top
    for (const [x, n] of [[403.6, 1], [265.2, 2]]) {
      k.box("r7deep", x, 23, -1.6, 9.2, 15.6, 1.4, 0.2, 0);
      for (const y of [34.4, 29, 23.6]) k.prism("blue", "zy", [[0, y + 0.4], [2, y + 1], [2.2, y + 2.6], [0, y + 3.2]], x + 1, 7, 0.3, 0);
      k.prism("blue", "xz", rrect(x - 2, -14, 13, 17, 1.4, 3), H - 2.4, 2.4, 0.7);
      k.label("back", x - 1.5, 32, T + 0.05, 3.2, 3.8, own["slot" + n]);
    }
    // printed strips
    k.label("back", 361.6, 11.8, T + 0.05, 7, 20, own.wrench);
    k.label("back", 339.8, 4.4, T + 0.05, 31, 5, own.com6);
    k.label("back", 303, 4.4, T + 0.05, 34, 5, own.vga6);
    k.label("back", 259.6, 4.4, T + 0.05, 41, 4, own.usb6);
    k.label("back", 209.4, 3.8, T + 0.05, 56, 4.4, own.lan6);
    k.label("back", 151, 21.6, T + 0.05, 15, 9, own.note);
    k.cyl("blackMat", 170.6, 13, T - 0.4, 4.4, 0.7, "z", 22);
    k.cyl("dark", 170.6, 13, T + 0.3, 3.5, 0.05, "z", 20);
    k.cyl("blackMat", 162, 12.4, T, 2.8, 1, "z", 18);
    k.cyl("dark", 162, 12.4, T + 1, 1.6, 0.05, "z", 14);
    k.cyl("nickel", 153.6, 12.4, T, 3.4, 1.2, "z", 24);
    k.sheet("ledBlue", "xy", circle(153.6, 12.4, 2.9, 24), [circle(153.6, 12.4, 2.2, 24)], T + 1.1, 0.4, { solid: false });
    k.cyl("r7plate", 153.6, 12.4, T + 1, 2.1, 1.5, "z", 20, 1.8);
    k.label("back", 153.6, 6, T + 0.05, 3, 3, own.mgmt);
  },
  r6usb(k, p) {
    const [W, , D] = p.size;
    for (const x of [7, W - 7]) {
      rear(k, x, 3.4, D, () => usbA(k));
      k.box("nickel", x - 6.6, 0, 0, 13.2, 6.8, D - 11, 0.2);
    }
  },

  // ---------------------------------------------------------------- the lid
  r6cover(k, p, uv) {
    const [W] = p.size,
      { z, hooks, latch: l } = p.opt,
      [z0, z1] = z,
      y = LID,
      M = "coverSteel",
      own = uv.own,
      flat = (a, b, holes = []) => k.sheet(M, "xz", rect(-1, a, W + 2, b - a), holes, y, 0.8, { solid: false });
    flat(z0, 172, [rrect(...l, 2, 3)]);
    // three rows of holes across, over the fans
    sieve(k, M, "xz", [-1, 172, W + 2, 21], [9, 174.6, W - 18, 16], 52, 3, 3.4, y, 0.8);
    flat(193, 676);
    // field of holes over the first slot
    k.sheet(M, "xz", rect(-1, 676, 297, 46), [], y, 0.8, { solid: false });
    sieve(k, M, "xz", [296, 676, W + 1 - 296, 46], [303, 680, 114, 39], 20, 7, 3.6, y, 0.8);
    // the rear edge: longer over the supplies than over the slots
    k.sheet(M, "xz", rect(-1, 722, 151, z1 - 722), [], y, 0.8, { solid: false });
    k.sheet(M, "xz", rect(278, 722, 22, z1 - 730), [], y, 0.8, { solid: false });
    k.solid(-1, y, z0, W + 2, 0.8, z1 - z0);
    k.box(M, -1, 40, z1 - 0.4, 151, 2.7, 0.8, 0.2, 0);
    for (const s of [0, 1]) {
      const x = s ? W + 0.2 : -1;
      k.box(M, x, 33, z0, 0.8, y - 32.6, z1 - z0, 0.2, 0.7);
      for (const h of hooks) for (const a of [-5, 9]) k.chip("dark", s ? W + 0.96 : -1.06, 38, h + a, 0.1, 1.7, 3.6);
    }
    k.box(M, -1, y - 1, z0 + 0.1, W + 2, 1.8, 0.9, 0.3, 0);
    // labels in the pressed corner, latch and its warning
    press(k, M, 14, y + 0.7, 26, 108, 66, 3);
    k.label("top", 68, y + 0.84, 73, 84, 24, own.paper6);
    k.label("top", 68, y + 0.84, 45, 84, 26, own.reg6);
    k.label("top", 156, y + 0.84, 100, 60, 11, own.open);
    latch(k, uv, l, y - 0.1);
    k.label("top", 62, y + 0.84, 700, 78, 30, own.reg2);
    for (const [q, r] of [[150, 640], [156, 646], [350, 84], [214, 330]]) k.cyl("dark", q, y + 0.78, r, 1.2, 0.05, "y", 10);
  },
};

export default {
  parts: { ...R7, ...PARTS },
  spin: {
    r5fan: { center: [39, 31, 0], build: SPIN.fan.build },
    r6fan: { center: [23.7, 19.6, 0], build: r620.spin.slimfan.build },
  },
  labels,
  board,
  materials: r710.materials,
};
