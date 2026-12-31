// Parts that only the Supermicro storage servers with 12 drives (2U) and 36 drives (4U, 12 of them at the back) have.
// Drive carriers, supplies, board and ports are the ones of the case with 24 drives. Same rules as in ../builders.js:
// millimetres, x to the right seen from the front, y up, z towards the rear. The parts that belong to the whole
// server start at 0,0,0; "up" is the floor of the half where the board lies, "top" the upper edge of the sheet metal.
import { circle, grid, rect, rng, rrect } from "../kit.js";
import { PI, arc, screw, tiled } from "../pieces.js";
import base from "./supermicro-846.js";
import { BOARD, HOLES, smBoard, smPrints } from "./supermicro-846-art.js";
import { lowPrints } from "./supermicro-826-art.js";

const TUNNEL = 353.6; // from here to the right: the power supplies
const M = "steelLight";

// ---------------------------------------------------------------- small things
// round guard: rings and arms that bend a little
function web(k, mat, cx, cy, z, th, { rings, reach, arms, bend, w, seg = 26 }) {
  for (const r of rings)
    k.sheet(mat, "xy", circle(cx, cy, r + w / 2, seg), [circle(cx, cy, r - w / 2, seg)], z, th, { solid: false });
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * PI * 2 + 0.2,
      side = (s) =>
        [0, 1, 2, 3].map((j) => {
          const r = rings[0] + ((reach - rings[0]) * j) / 3,
            q = a + (bend * j) / 3 + (s * w) / 2 / r;
          return [cx + Math.cos(q) * r, cy + Math.sin(q) * r];
        });
    k.sheet(mat, "xy", [...side(1), ...side(-1).reverse()], [], z + 0.02, th - 0.04, { solid: false });
  }
}
// wires that run side by side, each with its own colour
const loom = (k, colours, pts, r = 0.65, gap = 1.35, row = 3) =>
  colours.forEach((m, i) =>
    k.tube(
      m,
      pts.map(([x, y, z]) => [x + (i % row) * gap * 0.7, y + Math.floor(i / row) * gap, z + (i % row) * gap * 0.7]),
      r,
      { seg: 5, step: 8, occ: i ? 0 : 0.5 },
    ),
  );
const FAN_WIRES = ["wire", "red", "yellow", "cableBlue"];
// sunk screw in the sheet of the front cover
const dimple = (k, x, y, z) => {
  k.cyl(M, x, y, z, 3.4, 0.25, "y", 16, 2.8);
  k.cyl("nickel", x, y + 0.2, z, 1.9, 0.12, "y", 14);
  k.chip("dark", x - 1, y + 0.31, z - 0.25, 2, 0.04, 0.5);
  k.chip("dark", x - 0.25, y + 0.31, z - 1, 0.5, 0.04, 2);
};
// band of constant width along a line of points
const strip = (P, w) => {
  const side = (s) =>
    P.map(([x, y], i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(P.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / l) * s, y + ((b[0] - a[0]) / l) * s];
    });
  return [...side(w / 2), ...side(-w / 2).reverse()];
};
// pressed frame in the plate over the supplies
const frame = (k, x, z, w, d, r, y, h) => k.prism(M, "xz", rrect(x, z, w, d, r, 5), y - 0.3, h, h * 0.9, 0, 1);

const PARTS = {
  // the drives of the rear look the other way
  smdriveback(k, p, uv) {
    const [W, , D] = p.size;
    base.parts.smdrive(k, p, uv);
    // turned when it is finished: its face is bent after drawing, so a push() would bend it the wrong way
    for (const b of k.bufs.values())
      for (let i = 0; i < b.p.length; i += 3) {
        b.p[i] = W - b.p[i];
        b.p[i + 2] = D - b.p[i + 2];
        b.n[i] *= -1;
        b.n[i + 2] *= -1;
      }
    k.solids = k.solids.map(([x0, y0, z0, x1, y1, z1, o]) => [W - x1, y0, D - z1, W - x0, y1, D - z0, o]);
  },
  // the board, moved from its place in the case with 24 drives
  smboard(k, p, uv) {
    k.push({ at: p.opt.at });
    base.parts.smboard(k, p, uv);
    k.pop();
  },
  // the same supply, lying on its side
  smlowpsu(k, p, uv) {
    const [W, H, D] = p.size;
    k.push({ at: [0, H, 0], rz: -PI / 2 });
    base.parts.smpsu(k, { ...p, size: [H, W, D] }, uv);
    k.pop();
    // the bail lies across the foot of the face; vent hole beside the light
    k.prism("smPaint", "xy", rrect(0.4, 0, W - 0.8, 5, 2.4, 4), D + 11, 3, 1);
    for (const x of [0.4, W - 2.6]) k.prism("smPaint", "zy", [[D, 16], [D + 4, 16], [D + 11, 2], [D + 14, 2], [D + 13.6, 6], [D + 7, 23], [D + 3, 25], [D, 25]], x, 2.2, 0.5, 0);
    k.cyl("dark", W - 25.4, H - 6.6, D + 0.02, 2, 0.1, "z", 16);
  },
  // the ear of the 4U case, with the name of this one
  smtallear(k, p, uv) {
    base.parts.smear(k, p, { ...uv, own: { ...uv.own, name: uv.own.name847 } });
  },

  // ---------------------------------------------------------------- sheet metal
  smlowchassis(k, p) {
    const [W, , D] = p.size,
      { top, up, cage, wall, at } = p.opt,
      floor = up ? up : 0;
    k.sheet("steel", "xz", rect(0, -4, W, D + 3.9), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 1.2 : 0,
        out = s ? W : 0,
        dir = s ? 1 : -1;
      if (up) {
        // two fields of holes beside the first row of fans
        const a = cage + 34,
          b = cage + 90,
          holes = [...grid(a + 2, up + 6, b - a - 4, 68, 9, 11, 4.6), ...grid(a + 2, 24, b - a - 4, 37, 9, 6, 4.6)];
        k.sheet("steel", "zy", rect(-4, 1.2, a + 4, top - 1.2), [], x, 1.2, { solid: false });
        k.sheet("steel", "zy", rect(a, 1.2, b - a, top - 1.2), holes, x, 1.2, { solid: false });
        k.sheet("steel", "zy", rect(b, 1.2, D - 0.2 - b, top - 1.2), [], x, 1.2, { solid: false });
      } else k.sheet("steel", "zy", rect(-4, 1.2, D + 3.8, top - 1.2), [], x, 1.2, { solid: false });
      k.solid(x, 1.2, 0, 1.2, top - 1.2, D);
      // edge the lid rests on
      if (!s) k.box(M, 1.2, top - 1.4, cage + 34, 7, 1.2, D - cage - 36, 0.3, 0.6);
      // slots for the hooks of the rails, studs, screws
      const o = s ? W + 0.01 : -0.06;
      for (const z of [58, 172, 296, 404, 520, 610])
        for (const y of up ? [24, 60, 104, 140] : [22, 58]) {
          if ((z + y) % 3 === 0) continue;
          k.chip("dark", o, y, z, 0.05, 9, 2.6);
          k.box(M, s ? W - 0.1 : -0.5, y + 1, z + 2.6, 0.6, 7, 5, 0.2, 0);
        }
      for (const z of [92, 330, 566]) {
        k.cyl("nickel", s ? out : out - 0.7, up ? 88 : 43, z, 5, 0.7, "x", 20);
        k.cyl("nickel", s ? out + 0.7 : out - 0.9, up ? 88 : 43, z, 3.4, 0.2, "x", 16);
      }
      for (const z of [14, 140, D - 18]) for (const y of [11, top - 14]) screw(k, out, y, z, "x", dir, 2);
    }
    // front edge, the bright walls between the columns of drives
    k.box(M, 1.2, 0.4, -4, W - 2.4, up ? 4.6 : 1.4, 9, 0.4);
    const columns = [1.3, 109.5, 217.8, 326.1, 434.4],
      y0 = up ? 5 : 1.6;
    for (const x of columns) k.box(M, x, y0, -5, 1.2, top - y0 - 0.8, cage - 5, 0.3, 0.8);
    k.box("blackMat", 2, y0, cage - 4, W - 4, top - y0 - 0.6, 1, 0, 0); // no light comes through beside the drives
    if (up) {
      // half way up: the tray of the board, over the drives of the rear
      k.sheet("steel", "xz", rect(1.2, cage + 34, W - 2.4, D - cage - 34.2), [], up, 1.2);
      k.box(M, 1.2, up - 1.4, D - 1.2, W - 2.4, 2.6, 1.2, 0.3, 0);
      for (const x of columns) k.box(M, x, 1.2, 520, 1.2, up - 2.4, D - 517, 0.3, 0.8);
      k.box(M, 1.2, 0.4, D - 5, W - 2.4, 2.6, 7, 0.4);
      k.box("blackMat", 2, 1.4, 514, W - 4, up - 2, 1, 0, 0);
    }
    // floor under the board: long ribs, screw posts, hooks
    const [dx, , dz] = at,
      f = floor + 1.1;
    for (const z of [372, 494]) k.prism(M, "xz", rrect(30, z + dz, 268, 12, 6, 5), f, 1.3, 1.1, 0, 1);
    for (const z of [392, 526, 604]) {
      k.cyl(M, 332, f, z + dz, 9, 1.2, "y", 26, 7.6);
      k.cyl("dark", 332, f + 1.21, z + dz, 4.4, 0.05, "y", 20);
      k.cyl("nickel", 332, f + 1.22, z + dz, 2.8, 0.9, "y", 16);
    }
    for (const [x, z] of HOLES) k.cyl("nickel", BOARD.x + x + dx, f, BOARD.z + z + dz, 3.2, BOARD.y + at[1] - floor - 2.8, "y", 6);
    // step of the floor behind the rear wall
    for (const x of [40, 118, 206, 300]) screw(k, x, floor + 1.2, wall + 4.5, "y", 1, 2);
  },
  smlowfront(k, p) {
    const [W, , D] = p.size,
      y = p.opt.top - 0.2,
      // small windows at the rear edge, where the lid locks
      cut = (x) => [
        [x + 4, D],
        [x + 4, D - 4.4],
        [x - 4, D - 4.4],
        [x - 4, D],
      ];
    k.sheet("coverSteel", "xz", [[0, -4.6], [W, -4.6], [W, D], ...cut(384), ...cut(51), [0, D]], [], y, 1.2);
    k.box("coverSteel", 0, y - 0.8, -4.8, W, 1.9, 1, 0.4, 0.5);
    k.box("dark", 40, y - 5, D - 7, 356, 0.4, 7, 0, 0);
    for (const x of [109, 218.5, 328]) for (const z of [24, 84, 134]) dimple(k, x, y + 1.2, z);
  },
  // painted ear of the 2U case with its grip. side -1 = left seen from the front, 1 = right
  smlowear(k, p, uv) {
    const s = p.opt.side,
      [W, H] = p.size,
      // o = distance from the outer edge, going towards the drives
      X = (o, w = 0) => (s > 0 ? W + 22.8 - o - w : o - 22.8),
      out = (P) => P.map(([o, y]) => [X(o), y]);
    k.prism("smPaint", "xy", out(rrect(0, 0.6, 21.6, H - 1.4, 1.6, 3)), 0, 13, 0.9);
    // channel between the ear and the case
    k.box(M, X(21.6, 1.6), 1, 4, 1.6, H - 3, 14, 0.3);
    for (const y of [14, H - 14]) screw(k, X(22.4), y, 11, "x", s < 0 ? 1 : -1, 1.6);
    // grip
    const g = [
      [0.4, 84.4],
      ...arc(-15, 67.4, 17, PI / 2, PI, 14),
      ...arc(-15, 57.6, 17, PI, PI * 1.5, 14),
      [0.4, 40.6],
      [0.4, 49.4],
      ...arc(-15, 58.4, 9, PI * 1.5, PI, 9),
      ...arc(-15, 66.6, 9, PI, PI / 2, 9),
      [0.4, 75.6],
    ];
    k.prism("smPaint", "zy", g, X(4, 11), 11, 1.5);
    // pod under it, with the plate; the catch above the plate
    k.prism("smPaint", "xy", out(rrect(1.4, 1.4, 18.8, 38, 2, 3)), -6.4, 7, 1);
    for (const o of [1.6, 17.4]) k.prism("smPaint", "xy", out([[o, 38], [o + 2.6, 38], [o + 2.6, 44], [o + 1.3, 46], [o, 44]]), -5, 5.6, 0.7);
    k.box("nickel", X(7, 7.6), 41.4, -0.8, 7.6, 1.8, 0.8, 0.3, 0);
    // left: buttons and lights are a part of their own; right: the name
    if (s > 0) k.label("front", X(10.8), 20.4, -6.44, 16.4, 36, uv.own.name826);
  },
  smlowcontrol(k, p, uv) {
    const H = p.size[1],
      cx = -12; // on the ear, outside the case
    k.label("front", cx, H / 2, 0.36, 16.4, H, uv.own.panel2);
    k.solid(cx - 8.2, 0, 0, 16.4, H, 8);
    k.sheet("sticker", "xy", circle(cx, H - 5.2, 4, 28), [circle(cx, H - 5.2, 3.4, 28)], -0.1, 0.4, { solid: false });
    // six lights in two columns
    [1, 0, 1, 1, 0, 0].forEach((on, i) => {
      const y = H - 20 - Math.floor(i / 2) * 5.6,
        x = cx + (i % 2 ? 4.8 : -4.9);
      k.box("blackMat", x - 1.5, y - 1, 0, 3, 2, 0.6, 0.2, 0);
      k.box(on ? "ledGreen" : "grey", x - 1.2, y - 0.7, -0.14, 2.4, 1.4, 0.4, 0.2, 0);
    });
  },

  // ---------------------------------------------------------------- boards of the drives
  // 2U: between bright brackets in front of it and closed boxes behind it, one of each for every column
  smlowbackplane(k, p, uv) {
    const [W, H] = p.size,
      slots = [];
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) slots.push(rrect(8 + c * 108.3, 6 + r * 27.94, 52, 8, 3, 2));
    k.sheet("pcb", "xy", rect(0, 0, W, H), slots, 20, 2);
    k.chip(M, 0.4, H, 20.2, W - 0.8, 0.4, 1.6);
    for (let c = 0; c < 4; c++) {
      const x = 2 + c * 108.3;
      // bracket: a plate with holes, folded down towards the drives
      const plate = [[x + 1, 0], [x + 101, 0], [x + 101, 14], [x + 95, 19], [x + 8, 19], [x + 1, 14]];
      k.sheet(M, "xz", plate, [circle(x + 9, 7, 2.6, 14), circle(x + 93, 7, 2.6, 14), rrect(x + 22, 3, 14, 6, 3, 3), rrect(x + 66, 3, 14, 6, 3, 3)], H - 3.4, 1.2);
      k.box(M, x + 1, H - 16, 0, 100, 13, 1.2, 0.3, 0);
      for (const a of [15, 87]) screw(k, x + a, H - 2.2, 13, "y", 1, 2);
      // box behind the board
      k.box(M, x + 3, 5, 22.2, 97, H - 6, 12.4, 0.9, 0.9);
      k.chip("dark", x + 50, 20, 34.55, 34, 22, 0.1);
      k.box("chip", x - 4, H - 18, 22, 5, 12, 5, 0.4, 0);
    }
    // power comes in here
    for (const x of [262, 300, 352, 396]) {
      k.box("ivory", x, H - 27, 34.6, 22, 11, 13, 0.7);
      k.box("ivory", x + 2, H - 25.4, 47, 18, 8, 5, 0.6, 0);
    }
    k.label("back", 60, H - 20, 34.68, 30, 9, uv.own.blank1);
  },
  // 4U: the board stands at the end of the cage, a steel beam with wide openings holds it
  smtallbackplane(k, p, uv) {
    const [W, H] = p.size,
      half = p.opt.up - 4,
      z = 28,
      slots = [];
    for (let c = 0; c < 4; c++) for (let r = 0; r < 6; r++) slots.push(rrect(8 + c * 108.3, 8 + r * 27.94, 52, 8, 3, 2));
    k.sheet("pcb", "xy", rect(0, 0, W, H), slots, 2, 2);
    k.chip(M, 0.4, H, 2.2, W - 0.8, 0.4, 1.6);
    // expander under a field of square pins, small parts
    k.box("alu", 236, half + 26, 4, 62, 40, 2.4, 0.3);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) k.chip("alu", 237 + i * 5.1, half + 27 + j * 4.9, 6.2, 3.6, 3.4, 8);
    k.solid(236, half + 26, 4, 62, 40, 10, 0.7);
    const r = rng(5);
    for (let i = 0; i < 130; i++) {
      const x = 8 + r() * (W - 18),
        y = half + 14 + r() * 58;
      if (x > 230 && x < 300) continue;
      k.chip(r() < 0.6 ? "chip" : "grey", x, y, 4, 2.6, 1.8, 1.1);
    }
    for (const x of [24, 58, 330, 364]) {
      k.box("ivory", x, half + 12, 4, 22, 11, 14, 0.6);
      k.chip("dark", x + 1.6, half + 13.4, 17.96, 18.8, 8, 0.1);
    }
    for (const x of [188, 210]) k.box("nickel", x, half + 18, 4, 14, 22, 10, 0.5);
    // the beam: face with openings, flange on top with a black clip over each gap between the columns
    const hole = (a, b) => {
      const y0 = half + 9,
        y1 = H - 14;
      return [[a + 6, y0], [b - 6, y0], [b, y0 + 6], [b, y1 - 12], [b - 9, y1 - 11], [b - 16, y1], [a + 16, y1], [a + 9, y1 - 11], [a, y1 - 12], [a, y0 + 6]];
    };
    const holes = [hole(12, 96), hole(116, 208), hole(224, 316), hole(332, 418)];
    k.sheet(M, "xy", rect(0, 4, W, H - 3), holes, z, 1.2, { solid: false });
    k.solid(0, 4, z, W, half, 1.2);
    for (const h of holes) {
      const c = h.map(([x, y]) => [x, y]);
      k.sheet(M, "xy", c, [c.map(([x, y]) => [x + (x < (h[0][0] + h[1][0]) / 2 ? 1 : -1), y + (y < H - 60 ? 1 : -1)])], z + 1, 2.2, { solid: false });
    }
    const notch = (x) => arc(x, 30.4, 6, PI * 2, PI, 8);
    k.sheet(M, "xz", [[0, 9], [W, 9], [W, 30.4], ...[330, 222, 114].flatMap(notch), [0, 30.4]], [], H + 0.4, 1.4);
    k.box(M, 0, H - 9, 8.6, W, 10, 1, 0.3, 0);
    for (const x of [330, 222, 114]) {
      k.box("blackMat", x - 6, H - 6, 23, 12, 7, 7.6, 0.8, 0);
      screw(k, x, H + 1, 27, "y", 1, 2.4);
    }
    for (const x of [56, 168, 276, 384]) screw(k, x, H + 1.8, 14, "y", 1, 2.4);
  },
  // board of the drives at the back, under the tray
  smrearbackplane(k, p) {
    const [W, H] = p.size;
    k.sheet("pcb", "xy", rect(0, 0, W, H), [], 0, 2);
    k.box("alu", 196, 20, -12, 44, 44, 12, 0.4);
    for (const x of [24, 330]) k.box("ivory", x, 10, -10, 22, 11, 10, 0.6);
  },

  // ---------------------------------------------------------------- fans
  // 80 mm fan in a light frame, its grip bends inwards so that a finger fits beside it
  smlowfan(k, p, uv) {
    const [W, H, D] = p.size,
      cx = 42,
      cy = 41;
    const body = [[cx - 39, cy - 39], [cx + 39, cy - 39], [cx + 39, cy + 22], [cx + 31, cy + 25], [cx + 28, cy + 39], [cx - 39, cy + 39]];
    k.sheet("black", "xy", body, [circle(cx, cy, 38.2, 36).map(([x, y]) => [x, Math.min(y, cy + 37.4)])], 3, D - 3, { solid: false });
    for (const [a, b, c, d] of [
      [-39, -39, 78, 3],
      [-39, 36, 66, 3],
      [-39, -36, 3, 72],
      [36, -36, 3, 56],
    ])
      k.solid(cx + a, cy + b, 3, c, d, D - 3);
    // seen from above the housing is waisted
    k.prism("black", "xz", [[4, 4], [70, 4], [66, 10], [66, D - 9], [70, D - 1], [4, D - 1], [8, D - 9], [8, 10]], cy + 38.6, 1.6, 0.5, 0);
    for (const z of [6.4, D - 4]) k.cyl("dark", 64, cy + 40.2, z, 1.2, 0.05, "y", 10);
    // frame: front with the guard, sides, the bent grip
    k.sheet("smTan", "xy", rrect(0, 0, W, H - 1, 3, 3), [circle(cx, cy, 39, 36)], 0, 3, { solid: false });
    k.solid(0, 0, 0, W, 3, D);
    web(k, "smTan", cx, cy, 0.2, 2.4, { rings: [14, 22.6, 31], reach: 39.6, arms: 9, bend: 0.8, w: 1.9, seg: 24 });
    k.box("smTan", 0, 0, 3, 2.4, H - 2, D - 3, 0.6, 0);
    k.box("smTan", W - 2.4, 0, 3, 2.4, H - 26, D - 3, 0.6, 0);
    k.box("smTan", 2, H - 3, D - 2.6, W - 18, 2.4, 2.4, 0.6, 0);
    const line = [[W - 1.4, 1], [W - 1.6, 6], [W - 4, 8.6], [W - 9, 9], [W - 12.4, 11.4], [W - 13.4, 16], [W - 13.4, D - 15], [W - 12.4, D - 10.6], [W - 9, D - 8.4], [W - 4, D - 8], [W - 1.6, D - 5.4], [W - 1.4, D]];
    k.prism("smTan", "xz", strip(line, 2.5), H - 22, 22, 0.7, 0.6);
    k.box("smTan", W - 12, H - 24, 9, 10, 2.2, D - 17, 0.5, 0);
    for (const a of [-35, 35])
      for (const c of [-35, 35]) {
        k.cyl("nickel", cx + a, cy + c, -0.7, 2.6, 0.8, "z", 14);
        k.cyl("dark", cx + a, cy + c, -0.74, 1.1, 0.06, "z", 6);
      }
    // rear: motor on four arms, label, wires, plug at the foot
    for (let i = 0; i < 4; i++) {
      k.push({ at: [cx, cy, 0], rz: (i * PI) / 2 + 0.5 });
      k.box("black", 14, -2, D - 5, 25, 4, 4.4, 0.6, 0);
      k.pop();
    }
    k.cyl("black", cx, cy, D - 9, 17, 9, "z", 30, 17, 1);
    k.label("back", cx, cy, D + 0.05, 27, 27, uv.own.hub);
    loom(k, FAN_WIRES, [
      [cx + 10, cy - 12, D - 2],
      [cx + 19, cy - 24, D - 3.6],
      [cx + 24, cy - 32, D - 4],
      [cx + 26, 5, D - 9],
    ]);
  },
  // the rows of fans: for each a sheet across the case with round openings and wire guards, and a beam on top
  smlowwall(k, p, uv) {
    const { top, up, rows, sticker } = p.opt,
      cy = up + 42.6;
    for (const { x0, x1, z, fans, guard, knobs, deep } of rows) {
      const y0 = up + 1.2,
        h = top - y0 - 0.8;
      k.sheet(M, "xy", rect(x0, y0, x1 - x0, h), fans.map((c) => circle(c, cy, 38.6, 36)), z, 1.2, { solid: false });
      k.solid(x0, y0, z, x1 - x0, 5, 1.2);
      k.solid(x0, top - 5, z, x1 - x0, 4, 1.2);
      if (guard)
        for (const c of fans) {
          // wire guard towards the board, screwed at its four corners
          for (const r of [10, 17, 24, 31, 37.4]) k.tube("nickel", circle(c, cy, r, 20).map(([x, y]) => [x, y, z + 2.4]), 0.8, { seg: 5, step: 7, occ: 0, closed: true });
          for (const s of [1, -1]) {
            k.push({ at: [c, cy, z + 3.4], rz: (s * PI) / 4 });
            k.box("nickel", -47, -0.8, -0.8, 37, 1.6, 1.6, 0.6, 0);
            k.box("nickel", 10, -0.8, -0.8, 37, 1.6, 1.6, 0.6, 0);
            k.pop();
          }
          for (const a of [-33, 33]) for (const b of [-33, 33]) screw(k, c + a, cy + b, z + 3, "z", 1, 3);
        }
      // beam: a flat strip folded down on both sides
      k.box(M, x0, top - 2, z - 0.4, x1 - x0, 1.4, deep, 0.4);
      k.box(M, x0, top - 11, z + deep - 1.4, x1 - x0, 9.4, 1, 0.3, 0.6);
      for (const x of knobs) {
        k.cyl("blackMat", x, top - 0.6, z + deep / 2 - 0.4, 3.4, 0.7, "y", 18, 3);
      }
      if (!knobs.length)
        for (const x of [x0 + 10, (fans[0] + fans[1]) / 2, (fans[1] + fans[2]) / 2, x1 - 12]) screw(k, x, top - 0.6, z + deep / 2 - 0.4, "y", 1, 1.8);
      // catches between the fans
      for (let i = 0; i <= fans.length; i++) {
        const x = (fans[i] ?? fans[i - 1] + (fans[1] - fans[0])) - 45.6;
        k.box("smTan", x, top - 24, z - 13, 3, 16, 12.6, 0.6, 0);
        k.box("smTan", x - 2.4, top - 14, z - 9, 7, 5, 7, 0.6, 0);
      }
    }
    k.label("top", sticker[0], top - 0.54, sticker[1], 50, 7, uv.own.strip);
  },

  // ---------------------------------------------------------------- power
  // closed channel over the two supplies; in the 2U case with the vented box of the cables in front
  smlowtunnel(k, p, uv) {
    const [W, H, D] = p.size,
      { box, press, ribs, slant } = p.opt,
      z0 = box || 0;
    if (box) {
      const vents = [];
      for (let i = 0; i < 7; i++) for (const z of [14, 35]) vents.push(rrect(14 + i * 8, z, 3.8, 15, 1.9, 3));
      k.sheet(M, "xz", [[4, 0], [W - 4, 0], [W, 4], [W, box - 0.6], [0, box - 0.6], [0, 4]], vents, H - 1.2, 1.2);
      k.box("dark", 8, H - 16, 8, W - 16, 0.4, 48, 0, 0);
      k.box(M, 3, H - 22, 0, W - 6, 21, 1.2, 0.3);
      k.box(M, 0, H - 20, 4, 1.2, 19, box - 5, 0.3);
      for (let i = 0; i < 8; i++) k.chip("dark", 10 + i * 8, H - 15, -0.05, 4, 9, 0.1);
      k.sheet(M, "xz", rrect(W / 2 - 8, -7, 18, 9, 2, 3), [circle(W / 2 + 1, -2.6, 2, 14)], H - 2.4, 1, { solid: false });
      for (const x of [7, W - 7]) screw(k, x, H, 8, "y", 1, 2);
      k.label("top", W / 2, H + 0.04, box - 7, 34, 4.8, uv.own.code);
      // plugs of the wires that come out in front
      k.box("dark", 4, 2, 10, W - 8, H - 26, 1, 0, 0);
    }
    // plate, a little higher than the box
    k.sheet(M, "xz", [[0, z0 + (slant || 0)], [W, z0 + (slant ? slant * 2 : 0)], [W, D], [0, D]], [], H - 1.2, 1.4);
    const y = H + 0.2;
    frame(k, 8, press[0], W - 16, press[1], 9, y, 1);
    frame(k, 21, press[0] + 14, W - 42, press[1] - 28, 6, y, 1.7);
    for (const x of [11, 46]) frame(k, x, ribs, 25, 7, 3.5, y, 1);
    k.label("top", W - 23, H + 0.24, D - 34, 34, 15, uv.own.supply, 1);
    // wall towards the board, with pressed marks; the wires pass in front of it
    const a = z0 + (slant || 0);
    k.box(M, 0, 0, a, 1.2, H - 1.4, D - a, 0.3);
    for (const z of [a + 60, a + 150, a + 240]) for (const b of [20, 56]) k.prism(M, "zy", rrect(z, b, 22, 8, 4, 5), -0.6, 0.8, 0.5, 0, -1);
    // shelf between the supplies, posts beside them
    k.box("steel", 1.2, H / 2 - 0.6, a + 30, W - 2.6, 1, D - a - 34, 0.2, 0.5);
    k.box(M, 0, 0, D - 16, 2.4, H - 1.4, 15.8, 0.3, 0);
    k.box(M, W - 1.8, 0, D - 16, 1.6, H - 1.4, 15.8, 0.3, 0);
    k.box("dark", 2, 1, a + 8, W - 4, H - 4, 1, 0, 0);
  },
  // 4U: the box where the power is shared out, between the fans and the supplies
  smpowerbox(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("pcb", 2, H - 12, 4, W - 4, 1.8, D - 8, 0.2, 0.7);
    k.sheet(M, "xz", [[0, 0], [W - 3, 0], [W, 3], [W, D], [16, D], [16, D - 14], [0, D - 14]], [], H - 1.4, 1.4);
    k.prism(M, "xz", rrect(8, 7, W - 22, D - 26, 6, 5), H - 0.3, 0.7, 0.6, 0, 1);
    k.box(M, W - 1.4, 2, 2, 1.2, H - 3.6, D - 3, 0.3);
    k.box(M, 14, H - 24, D - 1.4, W - 14, 22.6, 1.2, 0.3);
    for (const [x, z] of [[6, 6], [6, D - 21]]) {
      k.cyl("pcb", x, H, z, 3.6, 0.25, "y", 18);
      screw(k, x, H + 0.2, z, "y", 1, 2.6);
    }
    for (const x of [30, W - 8]) k.cyl("blackMat", x, H - 0.2, D - 1, 4, 0.4, "y", 16);
    k.label("top", W - 34, H + 0.04, 42, 34, 5, uv.own.code, 1);
    // plugs on the side of the fans and of the board
    for (let i = 0; i < 4; i++) k.box("black", 1, H - 26, 6 + i * 13, 12, 13, 11, 0.6, 0.6);
    k.box("blackMat", 8, 4, 6, W - 12, H - 34, D - 12, 1, 0.8);
  },
  // wires of the supplies: out beside the channel, then to the three plugs of the board
  smlowpower(k, p) {
    const { at, from } = p.opt,
      x = BOARD.x + 296.2 + at[0],
      y = BOARD.y + 12.4 + at[1],
      z = BOARD.z + at[2],
      [fx, fy, fz] = from;
    const COL = ["smOrange", "smOrange", "wire", "red", "wire", "red", "wire", "grey", "cableBlue", "yellow", "yellow", "smOrange"];
    const run = (i, m, end, r = 0.95) => {
      const a = (i % 8) * 2.1,
        b = Math.floor(i / 8) * 2.1,
        [ex, ey, ez] = end,
        up = Math.min(ey + 24, fy + 34);
      k.tube(
        m,
        [
          [fx + 8, fy + b, fz + a],
          [fx - 1, fy + b + 1, fz + a],
          [fx - 9 - b, fy + 9 + b, fz + 3 + a],
          [fx - 16 + (i % 4) * 2.2, up + (i % 3) * 1.8, (fz + ez) / 2 + a * 0.8 + 4],
          [ex + 12 + (i % 4) * 1.4, ey + 18 + (i % 3) * 1.4, ez - 4],
          [ex, ey + 7, ez],
          [ex, ey - 2, ez],
        ],
        r,
        { seg: 5, step: 10, occ: i % 5 ? 0 : 0.6 },
      );
    };
    for (let i = 0; i < 24; i++) run(i, COL[(i * 5) % 12], [x + (i % 2) * 5.2, y, z + 14.2 + Math.floor(i / 2) * 4.3]);
    for (let q = 0; q < 2; q++)
      for (let i = 0; i < 8; i++) run(24 + i + q * 8, i % 2 ? "wire" : "yellow", [x + (i % 2) * 5.2, y, z + (q ? 117 : 67) + Math.floor(i / 2) * 4.3]);
    // the plugs
    k.box("ivory", x - 2.4, y - 1.4, z + 12.2, 10, 7.4, 51.4, 0.6, 0.6);
    for (const a of [65, 115]) k.box("black", x - 2.4, y - 1.4, z + a, 10, 7.4, 17.6, 0.6, 0.6);
  },

  // ---------------------------------------------------------------- rear wall of the 2U half
  smlowrear(k, p, uv) {
    const [W] = p.size,
      sm = uv.own,
      { top, up, wall, shield, slots, ports, at } = p.opt,
      [sx, sy, sw, sh] = shield,
      z0 = wall - 1.2,
      y0 = up + 1.2,
      y1 = top - 0.6;
    const plate = (x, y, w, h, holes = []) => k.sheet(M, "xy", rect(x, y, w, h), holes, z0, 1.2, { solid: false });
    k.solid(1.2, y0, z0, TUNNEL - 1.2, y1 - y0, 1.2);

    // --- seven low slots: covers with square holes, long holes between them
    const c = (i) => slots.first + slots.pitch * i,
      n = slots.count,
      ya = up + 13,
      yb = up + 79,
      xa = 151;
    plate(1.2, y0, xa - 1.2, ya - y0);
    plate(1.2, yb, xa - 1.2, y1 - yb);
    plate(1.2, ya, c(0) - 7.3 - 1.2, yb - ya);
    plate(c(n - 1) + 7.3, ya, xa - c(n - 1) - 7.3, yb - ya);
    for (let i = 0; i < n - 1; i++) {
      const x = c(i) + slots.pitch / 2;
      plate(c(i) + 7.3, ya, slots.pitch - 14.6, yb - ya, [0, 1, 2, 3].map((j) => rrect(x - 0.9, ya + 1.6 + j * 16.4, 1.8, 13.4, 0.9, 3)));
    }
    for (let i = 0; i < n; i++) {
      k.box("dark", c(i) - 7.4, up + 6.6, wall - 0.2, 14.8, 2.6, 0.3, 0, 0);
      k.box(M, c(i) - 5, up + 5, wall, 10, 3, 1.2, 0.4, 0);
      if (slots.used.includes(i)) continue;
      k.sheet(M, "xy", rrect(c(i) - 7.2, ya + 0.1, 14.4, yb - ya - 0.2, 0.5, 1), grid(c(i) - 6.2, ya + 1, 12.4, yb - ya - 3, 2, 11, 5, 4.9), z0 - 0.5, 1, { solid: false });
    }
    // ledge the brackets are screwed to
    k.box(M, 1.4, yb + 1.2, wall - 19, xa - 1.4, 1.2, 18, 0.3);
    for (let i = 0; i < n; i++) {
      k.box("nickel", c(i) - 8.8, yb + 2.4, wall - 15.4, 17, 0.8, 13, 0.3, 0);
      screw(k, c(i) + 3, yb + 3.2, wall - 9, "y", 1, 2.4);
    }

    // --- shield with the ports of the board, square holes above it
    plate(xa, y0, 313 - xa, sy - y0);
    plate(xa, sy, sx - xa, sh);
    plate(sx + sw, sy, 313 - sx - sw, sh);
    const squares = grid(xa + 1.4, sy + sh + 6.4, 158.2, 27.9, 17, 3, 7.2);
    tiled(k, M, "xy", [[xa, sy + sh, 236.2, y1], [236.2, sy + sh, 313, y1]], squares, z0, 1.2);
    k.sheet(M, "xz", rect(xa, wall - 15, 313 - xa, 13.8), grid(xa + 1.4, wall - 11.6, 158.2, 9.3, 17, 1, 7.2, 6), y1 - 1, 1, { solid: false });
    k.sheet(M, "xy", rrect(sx - 3.4, sy - 3, sw + 6.8, sh + 6.6, 4, 4), [rect(sx - 0.4, sy - 0.4, sw + 0.8, sh + 0.8)], wall - 0.1, 0.8, { solid: false, soft: 1 });
    k.sheet("smShield", "xy", rect(sx, sy, sw, sh), ports.map((q) => rrect(q[0] - q[2] / 2, q[1] - q[3] / 2, q[2], q[3], 0.4, 1)), z0 + 0.4, 0.8, { solid: false });
    for (const [a, b, w, h] of [
      [sx - 1.2, sy + sh - 1, sw + 2.4, 2],
      [sx - 1.2, sy - 1, sw + 2.4, 2],
      [sx - 1.2, sy - 1, 2, sh + 2],
      [sx + sw - 0.8, sy - 1, 2, sh + 2],
    ])
      k.box("smShield", a, b, wall - 0.4, w, h, 1.7, 0.7, 0);
    const back = (x, y, u) => k.label("back", x, y + at[1], wall + 0.05, 9, 3, u);
    back(262, 48.4, sm.ipmi);
    back(224.4, 31.2, sm.lan1);
    back(206.6, 31.2, sm.lan2);
    back(161, 30, sm.uid);
    k.cyl("blackMat", 161, 25 + at[1], wall - 0.6, 2.3, 1, "z", 18);
    k.cyl("ledBlue", 161, 25 + at[1], wall + 0.2, 1.5, 0.4, "z", 14);

    // --- fine mesh beside the supplies
    const xm = 313,
      wm = TUNNEL - xm;
    tiled(k, M, "xy", [[xm, y0, xm + wm, up + 44], [xm, up + 44, xm + wm, y1]], grid(xm + 1.8, up + 5, wm - 3.6, 76.8, 7, 14, 4.3), z0, 1.2);
    for (const x of [xm + 0.2, xm + wm - 1.4]) k.box(M, x, y0, wall - 0.2, 1.2, y1 - y0, 1.4, 0.4, 0);
    k.box(M, xm, y1 - 1, wall - 24, wm, 1, 23, 0.3, 0.5);
    for (const x of [xm + 8, xm + wm - 8]) for (const z of [wall - 7, wall - 18]) screw(k, x, y1, z, "y", 1, 2);
    screw(k, 312, up + 71, wall, "z", 1, 1.8);
    screw(k, 312, up + 22, wall, "z", 1, 1.8);
    k.box(M, W - 1.4, y0, wall - 4, 0.2, 4, 4, 0, 0);
  },

  // ---------------------------------------------------------------- card of half height: the parts look to the left, seen from the front
  smlowcard(k, p, uv) {
    const [W, H, D] = p.size,
      sm = uv.own,
      t = 1.6,
      x = W - t, // the board of the card, on the right
      { kind, bracket } = p.opt,
      sas = kind === "sas",
      h = H;
    k.sheet("pcb", "zy", [[0, 8.6], [D - 108, 8.6], [D - 108, 0], [D - 50, 0], [D - 50, 8.6], [D - 1, 8.6], [D - 1, h - 8], [D - 20, h - 8], [D - 20, h], [0, h]], [], x, t);
    k.chip("gold", x - 0.05, 0.4, D - 107, t + 0.1, 5, 56);
    // bracket with its vents, bent over the ledge
    const bx = bracket - 7.2,
      by = p.opt.ledge;
    const holes = [];
    for (let i = 0; i < 6; i++) for (const a of [3.4, 8.6]) holes.push(rrect(bx + a - 0.4, 8 + i * 9, 3.2, 6.4, 1.4, 2));
    k.sheet("nickel", "xy", rrect(bx, -5, 14.4, by + 5, 0.6, 1), sas ? holes : [rect(bx + 1.4, 10, 11.6, 34)], D - 1, 1);
    for (const y of [h - 20, 14]) k.box("nickel", x - 5, y, D - 9, 6, 6, 8, 0.4, 0);
    // chip under a black heatsink
    const s = sas ? [70, 14, 42, 42, 11] : [56, 13, 46, 40, 9];
    k.box("finDark", x - 4, s[1], s[0], 4, s[3], s[2], 0.4);
    for (let i = 0; i < 12; i++) k.box("black", x - 4 - s[4], s[1] + 0.6 + i * ((s[3] - 2) / 11.4), s[0] + 0.6, s[4] + 0.6, 1.2, s[2] - 1.2, 0.2, 0);
    k.solid(x - 4 - s[4], s[1], s[0], s[4], s[3], s[2], 0.8);
    const r = rng(sas ? 4 : 6);
    for (let i = 0; i < 60; i++) {
      const z = 6 + r() * (D - 34),
        y = 9 + r() * (h - 14);
      if (z > s[0] - 4 && z < s[0] + s[2] + 2 && y > s[1] - 3 && y < s[1] + s[3] + 2) continue;
      k.chip(r() < 0.6 ? "chip" : "grey", x - 1, y, z, 1, 1.6, 2);
    }
    for (const [z, y, a, b] of [
      [118, 38, 9, 12],
      [118, 20, 9, 12],
      [40, 14, 12, 7],
    ])
      k.box("chip", x - 1.3, y, z, 1.4, b, a, 0.2, 0);
    if (sas) {
      // two sockets at the front end, the cables leave from here
      for (const [i, y] of [18, 40].entries()) {
        k.box("nickel", x - 9, y, 0, 9, 19, 17, 0.5);
        k.box("black", x - 9.4, y - 0.6, -13, 9.8, 20, 14, 0.9);
        k.box("blackSoft", x - 10.6, y + 5, -10, 1.6, 9, 12, 0.5, 0);
        k.label("left", x - 9.05, y + 9.4, 9.4, 14, 6, i ? sm.sas : sm.sas2);
      }
      k.label("right", W + 0.05, h - 14, 92, 34, 8, sm.card);
    } else {
      // two cages for network modules
      for (const y of [11, 28]) {
        k.box("nickel", x - 11, y, D - 48, 11, 14.6, 48.4, 0.4);
        k.chip("dark", x - 9.8, y + 1.4, D + 0.42, 8.6, 11.8, 0.1);
      }
      k.label("right", W + 0.05, h - 12, 70, 30, 9, sm.blank1);
    }
  },

  // ---------------------------------------------------------------- lid
  smlowcover(k, p) {
    const [W, , D] = p.size,
      m = "coverSteel",
      { press } = p.opt;
    k.sheet(m, "xz", rect(0, 0.4, W, D - 0.4), [], 0, 1.2);
    for (const x of [0, W - 0.8]) k.box(m, x, -8, 0.6, 0.8, 8.4, D - 1, 0.3);
    k.box(m, 0.4, -4, D - 1, W - 0.8, 4.4, 1, 0.3);
    // two round buttons that free it, of the same steel
    for (const x of [52.2, 384.8]) {
      k.cyl(m, x, 1, 15, 11, 0.8, "y", 30, 9.8);
      k.cyl("dark", x, 1.78, 15, 8, 0.06, "y", 28);
      k.cyl("nickel", x, 1.7, 15, 7.6, 0.8, "y", 28, 7);
      for (const a of [-4, 4]) k.chip("dark", x - 2.4, 2.48, 15 + a - 0.25, 4.8, 0.06, 0.5);
      k.box(m, x - 3.6, -1.4, -4, 7.2, 1.2, 9, 0.3, 0);
    }
    // field pressed into the sheet
    const [a, b, w, d] = press;
    k.prism(m, "xz", rrect(a, b, w, d, 10, 6), 0.9, 1.1, 1, 0, 1);
    for (const [x, z] of [[8, D - 9], [W - 8, D - 9], [W / 2, D - 9]]) dimple(k, x, 1.2, z);
  },
};

export default {
  parts: { ...base.parts, ...PARTS },
  spin: { ...base.spin, smlowfan: { center: [42, 41, 0], build: base.spin.smfan.build } },
  labels(add) {
    smPrints(add);
    lowPrints(add);
  },
  // the picture of the board is drawn for its place in the other case
  board(spec) {
    const own = spec.parts.find((p) => p.type === "smboard");
    if (!own) return null;
    const [dx, dy, dz] = own.opt.at;
    return smBoard({
      ...spec,
      parts: spec.parts.map((p) => (p.type === "smdimm" ? { ...p, pos: [p.pos[0] - dx, p.pos[1] - dy, p.pos[2] - dz] } : p)),
    });
  },
  materials: base.materials,
};
