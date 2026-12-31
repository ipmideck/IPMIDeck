// Parts that only the Supermicro servers in the 4U case with 24 drives have. Same rules as in ../builders.js:
// millimetres, x to the right seen from the front, y up, z towards the rear. The parts that belong to the
// whole server (sheet metal, walls, board, lid) start at 0,0,0 and use the measures of the server itself.
import { circle, grid, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import { BOARD, HOLES, SLOTS, smBoard, smLabels, smPrints } from "./supermicro-846-art.js";

const TOP = 176; // upper edge of the sheet metal, under the lid
const Z = 660; // outer face of the rear wall
const TUNNEL = 353.6; // from here to the right: the power supplies

// ---------------------------------------------------------------- small things
// round guard punched out of a sheet: disc in the middle, rings, arms that bend a little
function web(k, mat, cx, cy, z, th, { hub, rings, reach, arms, bend = 0.35, w = 2, seg = 28 }) {
  if (hub) k.cyl(mat, cx, cy, z, hub, th, "z", seg);
  for (const r of rings)
    k.sheet(mat, "xy", circle(cx, cy, r + w / 2, seg), [circle(cx, cy, r - w / 2, seg)], z, th, { solid: false });
  const r0 = hub ? hub - 0.5 : rings[0];
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * PI * 2 + 0.2,
      side = (s) =>
        [0, 1, 2, 3].map((j) => {
          const r = r0 + ((reach - r0) * j) / 3,
            q = a + (bend * j) / 3 + (s * w) / 2 / r;
          return [cx + Math.cos(q) * r, cy + Math.sin(q) * r];
        });
    k.sheet(mat, "xy", [...side(1), ...side(-1).reverse()], [], z + 0.02, th - 0.04, { solid: false });
  }
}
// fan opening: a square with round sides and cut corners
const opening = (cx, cy, r = 42, s = 38, n = 40) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * PI * 2,
      q = Math.min(r, s / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))));
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });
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
// sunk screw in the sheet of the lid or of the front cover
const dimple = (k, x, y, z) => {
  k.cyl("steelLight", x, y, z, 3.6, 0.25, "y", 16, 3);
  k.cyl("nickel", x, y + 0.2, z, 2.1, 0.12, "y", 14);
  k.chip("dark", x - 1.1, y + 0.31, z - 0.25, 2.2, 0.04, 0.5);
  k.chip("dark", x - 0.25, y + 0.31, z - 1.1, 0.5, 0.04, 2.2);
};

// front of a drive carrier: how far it bends back at its two ends
const CARRIER = 106.6;
const bow = (x) => 5 * ((x - CARRIER / 2) / (CARRIER / 2)) ** 2;
const slope = (x) => (10 * (x - CARRIER / 2)) / (CARRIER / 2) ** 2;
// bar that follows the front of the carrier: from a to b deeper than it
function bar(k, mat, x0, x1, y, h, a, b, bev, n = 8) {
  const at = (i) => x0 + ((x1 - x0) * i) / n,
    line = Array.from({ length: n + 1 }, (_, i) => at(i));
  k.prism(mat, "xz", [...line.map((x) => [x, bow(x) + a]), ...line.reverse().map((x) => [x, bow(x) + b])], y, h, bev, 0);
}

// ---------------------------------------------------------------- bezel
// The front of the bezel is bent: its middle stands out, its back edge (at depth DEEP) is straight.
const DEEP = 30;
const EDGE = 0.8;
// how far back the front lies at x: bent over the width, round at both ends
const skin = (x) => {
  const e = Math.min(x, 437 - x) - EDGE;
  return 9 * ((x - 218.5) / 218.5) ** 2 + (e < 3 ? 3 - Math.sqrt(Math.max(9 - (3 - e) ** 2, 0)) : 0);
};
const lean = (x) => Math.max(-4, Math.min(4, (skin(Math.min(x + 0.3, 437 - EDGE)) - skin(Math.max(x - 0.3, EDGE))) / 0.6));
// outline [y, z] carried along the bent front through the given x
function sweep(k, mat, P, xs) {
  const b = k.buf(mat),
    turn = P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0) > 0 ? 1 : -1;
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      ny = ((q[1] - p[1]) / l) * turn,
      nz = (-(q[0] - p[0]) / l) * turn,
      at = b.count;
    for (const x of xs) for (const [y, z] of [p, q]) k.vert(b, x, y, z + skin(x) * (1 - z / DEEP), -lean(x) * nz, ny, nz, x, y + z);
    for (let j = 0; j < xs.length - 1; j++) {
      const a = at + 2 * j;
      k.face(b, a, a + 1, a + 3, [0, ny, nz]);
      k.face(b, a, a + 3, a + 2, [0, ny, nz]);
    }
  });
}
// what `draw` makes of this material follows the bent front
function bent(k, mat, draw) {
  const b = k.buf(mat),
    from = b.count;
  draw();
  for (let i = from; i < b.count; i++) {
    b.n[3 * i] -= lean(b.p[3 * i]) * b.n[3 * i + 2];
    b.p[3 * i + 2] += skin(b.p[3 * i]) * (1 - b.p[3 * i + 2] / DEEP);
  }
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

const PARTS = {
  // Front grille between the two ears, with key lock and catch: 4U with eleven gaps, 2U with five.
  // Its middle is at z = 0; the ears with grips, button and lights stay free.
  smbezel(k, p) {
    const [W, H] = p.size,
      { gaps, first, pitch, gap, left, right, ribs } = p.opt,
      m = "smBezel",
      low = gaps < 8,
      x0 = EDGE,
      x1 = W - EDGE,
      y0 = 0.6,
      y1 = H - 0.6,
      ym = H / 2,
      R = 11.6,
      a = x0 + 9,
      z = x1 - 9,
      lock = right + 6 + R,
      top = (i) => first - pitch * i, // upper edge of a gap
      foot = top(gaps - 1) - gap,
      ends = [0, 0.3, 0.9, 1.8, 3, 9],
      xs = [...ends.map((e) => x0 + e), ...steps(a, z, 22).slice(1, -1), ...ends.map((e) => x1 - e).reverse()];
    // band above and below, folded back
    const band = (y, e, s) => [[y, 0], [e - 3 * s, 0], [e - 1.5 * s, 0.4], [e - 0.4 * s, 1.5], [e, 3], [e, DEEP], [e - 2 * s, DEEP], [e - 2 * s, 4.4], [e - 3.6 * s, 2.4], [y, 2.4]];
    sweep(k, m, band(first, y1, 1), xs);
    sweep(k, m, band(foot, y0, -1), xs);
    // louvres: a rounded edge in front, from there up towards the rear
    for (let i = 0; i < gaps; i++) {
      const b = i < gaps - 1 ? top(i + 1) : foot - 3,
        t = top(i) - gap;
      sweep(k, m, [[b + 0.6, 0.5], [t - 1.6, 0.3], [t - 0.3, 1.1], [t + gap - 1.6, 11], [t + gap - 2.8, 12.4], [t - 2, 3], [b + 0.6, 2.6]], steps(left, right, 16));
    }
    // plain fields at both ends, cut out for the finger (2U) and for the lock, and the rounded ends beside them
    const strip = (x, b, t) => sweep(k, m, [[b, 0], [t, 0], [t, 2.4], [b, 2.4]], x);
    const x0s = ends.map((e) => x0 + e),
      x1s = ends.map((e) => x1 - e).reverse(),
      halves = [[foot, ym - R], [ym + R, first]];
    for (const [b, t] of low ? halves : [[foot, first]]) strip(x0s, b, t);
    for (const [b, t] of halves) strip(x1s, b, t);
    bent(k, m, () => {
      const cut = low ? [[a, ym - R], ...arc(a, ym, R, -PI / 2, PI / 2, 16).slice(1, -1), [a, ym + R]] : [];
      k.sheet(m, "xy", [[a, foot], ...cut, [a, first], [left, first], [left, foot]], [], 0, 2.4, { solid: false });
      k.sheet(m, "xy", [[z, first], [z, ym + R], ...arc(lock, ym, R, PI / 2, PI * 1.5, 16), [z, ym - R], [z, foot], [right, foot], [right, first]], [], 0, 2.4, { solid: false });
      // walls and floor of the hollows
      k.sheet(m, "xy", [...arc(lock, ym, R + 1.4, PI / 2, PI * 1.5, 16), ...arc(lock, ym, R, PI * 1.5, PI / 2, 16)], [], 1, 7, { solid: false });
      for (const y of [ym + R, ym - R - 1.4]) k.box(m, lock, y, 1, x1 - lock - 2.4, 1.4, 7, 0, 0);
      k.sheet(m, "xy", rect(right + 4, ym - R - 0.6, x1 - right - 5.4, 2 * R + 1.2), [], 7.6, 1.4, { solid: false });
      if (low) {
        k.sheet(m, "xy", [...arc(a, ym, R + 1.4, PI / 2, -PI / 2, 16), ...arc(a, ym, R, -PI / 2, PI / 2, 16)], [], 1, 11, { solid: false });
        for (const y of [ym + R, ym - R - 1.4]) k.box(m, x0 + 2.4, y, 1, 6.6, 1.4, 11, 0, 0);
        k.sheet(m, "xy", rect(x0 + 1.4, ym - R - 0.6, 20.2, 2 * R + 1.2), [], 11.6, 1.4, { solid: false });
      }
      for (const x of [left - 1.4, right]) k.box(m, x, foot, 2, 1.4, first - foot, 11, 0, 0);
    });
    // side walls, open where a hollow reaches the edge
    for (const s of [0, 1]) {
      const f = skin(x0),
        depth = !s ? (low ? 17.8 : 0) : 15,
        open = depth ? [[f, ym - R], [depth, ym - R], [depth, ym + R], [f, ym + R]] : [];
      k.sheet(m, "zy", [[f + 1.6, y0], [f + 0.2, y0 + 1.4], [f, y0 + 3], ...open, [f, y1 - 3], [f + 0.2, y1 - 1.4], [f + 1.6, y1], [DEEP, y1], [DEEP, y0]], [], s ? x1 - 1.6 : x0, 1.6, { solid: false });
    }
    k.solid(x0, y0, 0, x1 - x0, H - 1.2, 12);
    // ribs behind the louvres, the closed piece behind the middle of the tall one
    for (const x of ribs) k.chip(m, x - 0.7, foot, skin(x) + 3, 1.4, first - foot, 9);
    if (!low) k.chip(m, 204, foot, 10, 30, first - foot, 2);
    // plain badge; the low one has a square field over its louvres too
    if (low) {
      k.box("black", 197.6, first + 2, -0.7, 42, 7.6, 1.4, 0.3, 0);
      k.push({ at: [53, ym - 1, skin(53) - 1], ry: -lean(53) });
      k.box(m, -15, -15, 0, 30, 30, 2.6, 0.5, 0);
      k.pop();
    } else k.box("black", 195, ym - 13.4, -1, 48, 27, 2.6, 0.7, 0);
    // key lock and the catch beside it
    const zl = skin(lock + 4);
    k.cyl("smLock", lock + 4, ym, zl + 2, 6, 6, "z", 32);
    k.cyl("smLock", lock + 4, ym, zl + 1.4, 4.4, 0.7, "z", 24, 5);
    k.chip("black", lock + 3.4, ym - 2.6, zl + 1.3, 1.2, 5.2, 0.12);
    k.push({ at: [x1 - 10, ym, skin(x1 - 10) + 0.4], ry: -lean(x1 - 10) });
    k.prism("smWine", "xy", [[9.2, -10.4], [9.2, 10.4], [-10, 10.4], ...arc(-18, 0, 13.1, 0.92, -0.92, 14), [-10, -10.4]], 0, 7, 0.4, 0);
    k.pop();
    // pins that enter the ears
    for (const y of low ? [12, H - 12] : [27, H - 35]) k.cyl("black", x0 - 1.6, y, 17, 2.2, 1.8, "x", 12);
    for (const y of low ? [12, H - 12] : [51, 127]) k.cyl("smWine", x1 - 0.2, y, 17, 2.2, 1.8, "x", 12);
  },

  // ---------------------------------------------------------------- sheet metal
  smchassis(k, p) {
    const [W, , D] = p.size;
    k.sheet("steel", "xz", rect(0, -4, W, D + 3.9), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 1.2 : 0,
        out = s ? W : 0,
        dir = s ? 1 : -1;
      k.sheet("steel", "zy", rect(-4, 1.2, D + 3.8, TOP - 1.2), [], x, 1.2, { solid: false });
      k.solid(x, 1.2, 0, 1.2, TOP - 1.2, D);
      // edge the lid rests on
      if (!s) k.box("steelLight", 1.2, TOP - 1.4, 187, 8, 1.2, D - 189, 0.3, 0.6);
      // slots for the hooks of the rails, studs, screws
      const o = s ? W + 0.01 : -0.06;
      for (const z of [58, 172, 262, 404, 520, 610])
        for (const y of [24, 60, 96, 132]) {
          if ((z + y) % 3 === 0) continue;
          k.chip("dark", o, y, z, 0.05, 9, 2.6);
          k.box("steelLight", s ? W - 0.1 : -0.5, y + 1, z + 2.6, 0.6, 7, 5, 0.2, 0);
        }
      for (const [z, y] of [
        [92, 88],
        [330, 88],
        [566, 88],
      ]) {
        k.cyl("nickel", s ? out : out - 0.7, y, z, 5, 0.7, "x", 20);
        k.cyl("nickel", s ? out + 0.7 : out - 0.9, y, z, 3.4, 0.2, "x", 16);
      }
      for (const [z, y] of [
        [14, 160],
        [14, 90],
        [14, 12],
        [140, 160],
        [140, 12],
        [212, 150],
        [212, 30],
        [270, 160],
        [640, 160],
        [640, 14],
      ])
        screw(k, out, y, z, "x", dir, 2);
      // inside: the slots are seen here too
      for (const z of [404, 520, 610]) k.chip("dark", s ? W - 1.26 : 1.21, 132, z, 0.05, 9, 2.6);
    }
    // front edge, and the bright walls between the four columns of drives
    k.box("steelLight", 1.2, 1.2, -4, W - 2.4, 3.8, 9, 0.5);
    for (const x of [1.3, 109.5, 217.8, 326.1, 434.4]) k.box("steelLight", x, 5, -5, 1.2, 167.4, 150, 0.3, 0.8);
    k.box("blackMat", 2, 4, 151, W - 4, 171.7, 1, 0, 0); // no light comes through beside the drives
    // rear end of the drive cage: strip with screws, folded down
    k.sheet(
      "steelLight",
      "xz",
      rect(1.4, 154, W - 2.8, 32),
      [...[52, 166, 271, 385].map((x) => rrect(x - 7, 180.4, 14, 5.4, 1)), ...[30, 110, 218, 326, 408].map((x) => rrect(x - 2, 160, 4, 9, 1.6))],
      TOP - 6.4,
      1.2,
    );
    k.box("steelLight", 1.4, TOP - 30, 184.8, W - 2.8, 24, 1.2, 0.3, 0.8);
    for (const x of [16, 84, 138, 192, 246, 300, 354, 421]) screw(k, x, TOP - 5.2, 173, "y", 1, 2.4);
    // profile that carries the board of the drives
    k.box("steelLight", 6, TOP - 15, 189, W - 12, 11, 9, 0.8);
    for (const x of [58, 176, 292, 396]) {
      k.box("blackMat", x - 6, TOP - 5, 187, 16, 2.4, 11, 0.6, 0);
      screw(k, x + 14, TOP - 4, 193.5, "y", 1, 2.6);
    }
    // floor: long ribs, screw posts, hooks
    for (const z of [372, 494]) k.prism("steelLight", "xz", rrect(30, z, 268, 12, 6, 5), 1.1, 1.3, 1.1, 0, 1);
    for (const [x, z] of [
      [332, 392],
      [332, 526],
      [332, 616],
    ]) {
      k.cyl("steelLight", x, 1.1, z, 9, 1.2, "y", 26, 7.6);
      k.cyl("dark", x, 2.31, z, 4.4, 0.05, "y", 20);
      k.cyl("nickel", x, 2.32, z, 2.8, 0.9, "y", 16);
    }
    for (const [x, z] of HOLES) k.cyl("nickel", BOARD.x + x, 1.2, BOARD.z + z, 3.2, BOARD.y - 2.8, "y", 6);
    for (const [x, z] of [
      [326, 306],
      [340, 340],
      [346, 446],
      [326, 470],
      [340, 580],
      [30, 306],
      [120, 306],
      [220, 306],
    ])
      k.cyl("dark", x, 1.2, z, 1.6, 0.05, "y", 12);
  },
  smfrontcover(k, p, uv) {
    const [W, , D] = p.size,
      sm = smLabels(uv),
      y = TOP - 0.2;
    // small windows at the rear edge, where the lid locks
    const cut = (x) => [
      [x + 5, D],
      [x + 5, D - 5],
      [x - 5, D - 5],
      [x - 5, D],
    ];
    k.sheet("coverSteel", "xz", [[0, -4.6], [W, -4.6], [W, D], ...cut(385), ...cut(52), [0, D]], [], y, 1.2);
    k.box("coverSteel", 0, y - 2.8, -4.8, W, 3, 1, 0.4, 0.5);
    for (const [x, z] of [
      [58, 92],
      [58, 51],
      [58, 122],
      [151, 92],
      [151, 51],
      [151, 21],
      [258, 92],
      [258, 51],
      [379, 122],
      [379, 92],
      [379, 51],
      [377, 8],
      [424, 8],
      [13, 8],
    ])
      dimple(k, x, y + 1.2, z);
    k.label("top", 215, y + 1.24, 136, 162, 23, sm.caution);
  },
  // painted ear with its grip. side -1 = left seen from the front, 1 = right
  smear(k, p, uv) {
    const s = p.opt.side,
      W = p.size[0],
      sm = smLabels(uv),
      // o = distance from the outer edge, going towards the drives
      X = (o, w = 0) => (s > 0 ? W + 22.8 - o - w : o - 22.8),
      out = (P) => P.map(([o, y]) => [X(o), y]);
    k.prism("smPaint", "xy", out(rrect(0, 0.6, 21.6, 175, 1.6, 3)), 0, 13, 0.9);
    // channel between the ear and the case
    k.box("steelLight", X(21.6, 1.6), 1, 4, 1.6, 174, 14, 0.3);
    for (const y of [14, 88, 162]) screw(k, X(22.4), y, 11, "x", s < 0 ? 1 : -1, 1.6);
    // grip
    const g = [
      [0.4, 165.6],
      ...arc(-14, 147.6, 18, PI / 2, PI, 14),
      ...arc(-14, 95.4, 18, PI, PI * 1.5, 14),
      [0.4, 77.4],
      [0.4, 87],
      ...arc(-13, 97, 10, PI * 1.5, PI, 9),
      ...arc(-13, 146, 10, PI, PI / 2, 9),
      [0.4, 156],
    ];
    k.prism("smPaint", "zy", g, X(2.9, 12.4), 12.4, 1.5);
    // pod under it: a cup for the finger with the catch, and the plate
    k.prism("smPaint", "xy", out(rrect(1.4, 1.6, 18.8, 57, 2, 3)), -6.4, 7, 1);
    for (const o of [1.4, 17.4]) k.prism("smPaint", "xy", out([[o, 56], [o + 2.8, 56], [o + 2.8, 72], [o + 1.4, 74], [o, 72]]), -6, 6.6, 0.8);
    k.prism("smPaint", "zy", [[-6, 56], [0.4, 56], [0.4, 62], [-1.6, 59.8], [-4.4, 59]], X(4, 13.6), 13.6, 0.2, 0);
    k.prism("dark", "xy", out(rrect(5.4, 63, 10.8, 6.4, 3.2, 5)), -0.12, 0.2, 0.04, 0);
    k.box("nickel", X(7, 7.6), 65, -0.8, 7.6, 1.8, 0.8, 0.3, 0);
    // left: buttons and lights are a part of their own; right: the name
    if (s > 0) k.label("front", X(10.8), 29.6, -6.44, 16.4, 55, sm.name);
  },
  smcontrol(k, p, uv) {
    const H = p.size[1],
      sm = smLabels(uv),
      cx = -12; // on the ear, outside the case
    k.label("front", cx, H / 2, 0.36, 16.4, H, sm.panel);
    k.solid(cx - 8.2, 0, 0, 16.4, H, 8);
    // round button, light and dark lamps
    k.sheet("sticker", "xy", circle(cx, H - 6, 4, 28), [circle(cx, H - 6, 3.4, 28)], -0.1, 0.4, { solid: false });
    [1, 0, 1, 1, 0, 0].forEach((on, i) => {
      const y = H - 21.8 - i * 5.5;
      k.box("blackMat", cx + 1.8, y - 0.9, 0, 4, 2, 0.6, 0.2, 0);
      k.box(on ? "ledGreen" : "grey", cx + 2.1, y - 0.6, -0.14, 3.4, 1.4, 0.4, 0.2, 0);
    });
  },
  // ---------------------------------------------------------------- drives
  smdrive(k, p, uv) {
    const [W, H, D] = p.size,
      sm = smLabels(uv);
    // face with two rows of holes, flat first and then bent
    const n0 = k.buf("smCarrier").count,
      line = Array.from({ length: 11 }, (_, i) => 0.5 + ((W - 1) * i) / 10),
      holes = grid(3.4, 10.6, 92.6, 13.8, 15, 2, 5.1, 5.3, 1.2).map((h) => (h.length > 8 ? h.filter((_, i) => i % 3 !== 1) : h));
    k.sheet("smCarrier", "xy", [...line.map((x) => [x, 9.4]), ...line.reverse().map((x) => [x, 25.4])], holes, 0, 1.6, {
      solid: false,
    });
    const b = k.buf("smCarrier");
    for (let i = n0; i < b.count; i++) {
      const x = b.p[3 * i];
      b.p[3 * i + 2] += bow(x);
      b.n[3 * i] -= slope(x) * b.n[3 * i + 2];
    }
    // rounded lips above and below, one box behind that makes the holes dark
    bar(k, "black", 0, W, H - 2, 2, -1.7, 5, 0.7);
    bar(k, "black", 0, W, 0, 1.5, -1.2, 5, 0.5);
    k.box("blackMat", 0.3, 0.4, 7.4, W - 0.6, H - 0.8, 7, 0, 0);
    bar(k, "blackMat", 0.6, W - 0.6, 1.2, 8.6, 3, 5, 0.1, 6);
    k.solid(0, 0, 0, W, H, D);
    // lever with its button
    bar(k, "smLever", 8, 84.4, 1.7, 7.2, -2.4, 3.4, 1, 9);
    for (const x of [11, 39.5, 68]) k.chip("dark", x, 2.6, bow(x + 0.15) - 2.44, 0.3, 5.4, 0.1);
    for (const x of [3, 5.6]) k.box("black", x, 1.7, bow(x) + 0.8, 1.6, 7.2, 3, 0.4, 0);
    k.push({ at: [83, 0, bow(88) - 3.4], ry: -0.09 });
    k.prism("smPink", "xy", [[0.4, 1.3], [12, 1.3], [12, 9.3], [0.4, 9.3], [1.8, 7], [2.2, 5.3], [1.8, 3.6]], 0, 6, 1, 0);
    k.pop();
    // two lights: at work, failed
    for (const [y, lamp] of [
      [20.4, "ledBlue"],
      [14.6, "maroon"],
    ]) {
      const z = bow(101.8);
      k.cyl("black", 101.8, y, z - 0.5, 2.2, 1, "z", 14);
      k.cyl(lamp, 101.8, y, z - 0.7, 1.3, 0.4, "z", 12);
    }
    k.push({ at: [97.6, 17.5, bow(97.6) - 0.05], ry: -0.16 });
    k.label("front", 0, 0, 0, 3.2, 8.8, sm.disk);
    k.pop();
    // tray and drive
    for (const x of [0.2, W - 1.4]) k.box("steelLight", x, 2, 14, 1.2, 12, D - 18, 0.2, 0);
    k.box("alu", 2.6, 1.6, 18, W - 5.2, 24, D - 26, 0.6, 0);
    k.box("blackMat", 6, 25.4, 24, W - 12, 0.6, D - 60, 0.2, 0);
  },
  // the board of the drives stands across the case, with its expander and the sockets of the cables
  smbackplane(k, p, uv) {
    const [W, H] = p.size,
      slots = [];
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 6; r++) {
        slots.push(rrect(8 + c * 108.3, 8 + r * 27.94, 52, 8, 3, 2));
        k.box("black", 62 + c * 108.3, 6 + r * 27.94, -8, 32, 6, 8, 0.4, 0);
      }
    k.sheet("pcb", "xy", rect(0, 0, W, H), slots, 0, 2);
    k.chip("steelLight", 0.4, H, 0.2, W - 0.8, 0.4, 1.6);
    // expander under its heatsink
    k.box("alu", 196, 96, 2, 44, 44, 2.4, 0.3);
    for (let i = 0; i < 12; i++) k.box("alu", 196.4 + i * 3.8, 96.4, 4.2, 1.2, 43.2, 7, 0.2, 0);
    k.solid(196, 96, 4, 44, 44, 7, 0.7);
    // three SAS sockets, power along the top
    for (const x of [252, 272, 292]) {
      k.box("nickel", x, 118, 2, 14, 24, 9, 0.5);
      k.chip("dark", x + 2, 120, 10.96, 10, 20, 0.1);
    }
    for (const x of [24, 92, 160, 322, 378]) {
      k.box("ivory", x, H - 22, 2, 22, 11, 10, 0.6);
      for (let i = 0; i < 4; i++) k.cyl("dark", x + 3.6 + i * 5, H - 16.5, 12, 1.7, 0.06, "z", 10);
    }
    const r = rng(3);
    for (let i = 0; i < 90; i++) k.chip(r() < 0.6 ? "chip" : "grey", 6 + r() * (W - 16), H - 42 + r() * 38, 2, 2.2, 1.4, 1);
    for (const x of [10, 118, 226, 334, W - 10]) screw(k, x, H - 5, 2, "z", 1, 2.6);
    k.label("back", 134, H - 9, 2.05, 30, 9, smLabels(uv).blank1);
  },
  // ---------------------------------------------------------------- fans
  smfan(k, p, uv) {
    const [W, H, D] = p.size,
      sm = smLabels(uv),
      cx = W / 2,
      cy = H / 2 - 1;
    // black fan
    k.sheet("black", "xy", rrect(cx - 40, cy - 40, 80, 80, 3, 3), [circle(cx, cy, 38.4, 36)], 3, D - 3, { solid: false });
    for (const [a, b, c, d] of [
      [-40, -40, 80, 3],
      [-40, 37, 80, 3],
      [-40, -37, 3, 74],
      [37, -37, 3, 74],
    ])
      k.solid(cx + a, cy + b, 3, c, d, D - 3);
    k.box("black", cx - 34, cy + 39.6, 8, 68, 1.4, D - 14, 0.5, 0);
    // light frame around it, with the guard in front of the blades
    k.sheet("smTan", "xy", rrect(0, 0, W, H - 3, 3, 3), [circle(cx, cy, 39, 36)], 0, 3.2, { solid: false });
    web(k, "smTan", cx, cy, 0.2, 2.4, { hub: 0, rings: [15, 23, 31], reach: 39.6, arms: 10, bend: 0.75, w: 1.8, seg: 24 });
    for (const x of [0, W - 2.6]) {
      k.box("smTan", x, 2, 3, 2.6, H - 6, D - 3, 0.6, 0);
      // ears one squeezes to lift it out
      k.box("smTan", x ? x - 5.4 : 0, H - 5, 0, 8, 5, 10, 1, 0.6);
      k.box("smTan", x ? x - 5.4 : 5, H - 9, 6, 3, 8, 12, 0.8, 0);
      k.box("smTan", x ? x - 1 : 0, H - 12, D - 10, 3.6, 10, 9, 0.8, 0);
    }
    k.prism("smTan", "xz", [[2, 0], [W - 2, 0], [W - 2, 4], [W - 12, 8], [12, 8], [2, 4]], H - 4.6, 2.4, 0.5, 0.5);
    k.box("smTan", 2, H - 6, D - 3.4, W - 4, 3, 3.2, 0.6, 0);
    for (const a of [-35.4, 35.4])
      for (const c of [-35.4, 35.4]) {
        k.cyl("nickel", cx + a, cy + c, -0.7, 2.6, 0.8, "z", 14);
        k.cyl("dark", cx + a, cy + c, D, 2, 0.06, "z", 12);
      }
    // rear: motor on four arms, label, wires, plug at the foot
    for (let i = 0; i < 4; i++) {
      k.push({ at: [cx, cy, 0], rz: (i * PI) / 2 + 0.5 });
      k.box("black", 14, -2, D - 5, 25, 4, 4.4, 0.6, 0);
      k.pop();
    }
    k.cyl("black", cx, cy, D - 9, 17, 9, "z", 30, 17, 1);
    k.label("back", cx, cy, D + 0.05, 27, 27, sm.hub);
    loom(k, FAN_WIRES, [
      [cx + 10, cy - 12, D - 2],
      [cx + 19, cy - 24, D - 3.6],
      [cx + 24, cy - 34, D - 3],
      [cx + 26, 3, D - 8],
    ]);
    k.box("smTan", cx + 16, -5, D - 18, 22, 7, 14, 0.8, 0);
  },
  // wall across the case with an opening for each fan, rail on top, blue holder of the cables
  smwall(k, p, uv) {
    const [W] = p.size,
      sm = smLabels(uv),
      { fans, y } = p.opt,
      z = 262.6,
      x1 = TUNNEL - 0.4,
      m = "steelLight";
    const windows = [
      rrect(8, 118, 34, 34, 3, 3),
      rrect(318, 96, 28, 62, 3, 3),
      ...fans.map((c) => opening(c, y)),
      ...[24, 92, 182, 274].map((c) => rrect(c - 9, 14, 18, 12, 2, 2)),
    ];
    k.sheet(m, "xy", rect(1.4, 1.2, x1 - 1.4, TOP - 5), windows, z, 1.2, { solid: false });
    k.solid(1.4, 1.2, z, x1 - 1.4, y - 42, 1.2);
    k.solid(1.4, y + 40, z, x1 - 1.4, TOP - y - 46, 1.2);
    for (const c of fans) web(k, m, c, y, z + 0.1, 1, { hub: 15, rings: [23, 31], reach: 41.4, arms: 8, bend: 0, w: 2.2 });
    // rail, with a lip on both sides
    k.box(m, 1.4, TOP - 2.4, 261, W - 2.8 - (W - x1) + 1.4, 1.4, 14, 0.4);
    k.box(m, 1.4, TOP - 12, 260.4, x1 - 1.4, 10, 1.1, 0.4, 0.6);
    k.box(m, 1.4, TOP - 12, 274, x1 - 1.4, 10, 1.1, 0.4, 0.6);
    for (const x of [18, 138, 222, 316, 340]) {
      k.cyl(m, x, TOP - 1, 268, 3.4, 0.3, "y", 18, 2.8);
      k.cyl("nickel", x, TOP - 0.7, 268, 1.9, 0.2, "y", 14);
    }
    k.label("top", 181, TOP - 0.94, 268, 30, 11, sm.moving);
    // shelf under the fans and the walls between them
    const y0 = y - 47;
    k.box(m, 1.4, y0 - 1.4, 214, x1 - 1.4, 1.2, 48.6, 0.3);
    k.box(m, 1.4, y0 - 22, 213.4, x1 - 1.4, 21, 1, 0.3);
    for (const c of [fans[0] - 46.2, ...fans.map((q) => q + 46)]) {
      k.box(m, c - 0.6, y0, 218, 1, TOP - y0 - 9, 44, 0.3, 0.8);
      k.box("smTan", c - 1.6, TOP - 20, 217, 3, 14, 6, 0.6, 0);
    }
    // blue holder: a shelf with seven gaps and a tooth on each side of them
    const pitch = 16.3,
      edge = [[8, 275.4]];
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * pitch;
      edge.push([x, 292], [x + 6.4, 292], [x + 6.4, 284.6], [x + 14, 284.6], [x + 14, 292], [x + pitch, 292]);
    }
    edge.push([8 + 7 * pitch, 275.4]);
    k.prism("smBlue", "xz", edge.filter((q, i) => !i || q[0] !== edge[i - 1][0] || q[1] !== edge[i - 1][1]), TOP - 8, 6.4, 0.6);
    k.box("smBlue", 8, TOP - 34, 275.4, 7 * pitch, 27, 2, 0.5, 0.8);
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * pitch;
      k.box("smBlue", x + 1, TOP - 30, 277, 1.6, 23, 13, 0.4, 0);
      k.box("smBlue", x + 14.4, TOP - 30, 277, 1.6, 23, 13, 0.4, 0);
      k.box("smBlue", x + 2.4, TOP - 30, 286, 4, 4, 4, 0.6, 0);
    }
  },
  // closed channel of the two supplies. In front the cables come out
  smtunnel(k, p, uv) {
    const [W, H, D] = p.size,
      sm = smLabels(uv),
      m = "steelLight";
    // front part with its vent
    const vents = [];
    for (let i = 0; i < 7; i++) for (const z of [10, 31]) vents.push(rrect(15 + i * 7.4, z, 3.6, 13, 1.8, 3));
    k.sheet(m, "xz", rrect(0, 0, W, 50, 1.5, 2), vents, H - 1.2, 1.2);
    k.box("dark", 8, H - 20, 4, W - 16, 0.4, 44, 0, 0);
    k.box(m, 0.2, H - 24, 0.2, 1.2, 23, 49.6, 0.3);
    k.box(m, 0, H - 24, 0, W, 23, 1.2, 0.3);
    k.label("top", W / 2, H + 0.04, 47, 32, 4.6, sm.code);
    // long plate with its pressed frames
    k.sheet(m, "xz", rect(0, 50.4, W, D - 50.4), [], H - 1.4, 1.2);
    const frame = (x, z, w, d, r, h) => k.prism(m, "xz", rrect(x, z, w, d, r, 5), H - 0.3, h, h * 0.9, 0, 1);
    frame(9, 58, 65, 200, 8, 1);
    frame(23, 72, 36, 172, 5, 1.7);
    for (const x of [9, 44]) frame(x, 304, 28, 8, 4, 1);
    // side wall towards the board, with pressed marks
    k.box(m, 0, 0, 50, 1.2, H - 1.6, D - 50.4, 0.3);
    k.sheet(m, "zy", [[1, 0], [50, 0], [50, H - 24], [34, H - 24], [34, H - 66], [1, H - 66]], [], 0, 1.2);
    for (const [z, y] of [
      [84, 120],
      [170, 120],
      [256, 120],
      [330, 120],
      [120, 56],
      [240, 56],
    ])
      k.prism(m, "zy", rrect(z, y, 22, 9, 4.5, 5), -0.6, 0.8, 0.5, 0, -1);
    // board that joins the two supplies: the cables start from it
    k.box("pcb", 2, 3, 46, W - 5, H - 28, 1.8, 0.2);
    k.box("black", 9, H - 58, 40, 30, 26, 6, 0.6);
    for (const y of [22, 62, 88]) k.box("ivory", 12, y, 38, 24, 12, 8, 0.6);
    for (const [x, y] of [
      [52, 24],
      [66, 24],
      [52, 44],
      [66, 44],
      [52, 92],
      [66, 92],
    ]) {
      k.cyl("smDark", x, y, 30, 5.4, 16, "z", 16, 5.4, 0.8);
      k.cyl("alu", x, y, 29.9, 4.4, 0.12, "z", 16);
    }
    for (const y of [12, H - 34]) for (const x of [6, W - 7]) screw(k, x, y, 46, "z", -1, 2.4);
    // shelf between the supplies
    k.box("steel", 1.2, H / 2 - 1, 60, W - 2.6, 1.2, D - 66, 0.2, 0.5);
    k.label("left", -0.05, 150, 300, 9, 8, sm.heat);
  },
  // supply standing on its side: origin at the lower front corner
  smpsu(k, p, uv) {
    const [W, H, D] = p.size,
      sm = smLabels(uv);
    k.box("steelLight", 0.6, 0.6, 14, W - 1.2, H - 1.2, D - 40, 0.6);
    for (const x of [0.6, W - 1.6]) k.box("steelLight", x, 0.6, D - 27, 1, H - 1.2, 26.4, 0.2, 0);
    for (const y of [0.6, H - 1.6]) k.box("steelLight", 0.6, y, D - 27, W - 1.2, 1, 26.4, 0.2, 0);
    k.box("blackMat", 6, 8, 0, 9, 46, 15, 0.5);
    for (let i = 0; i < 12; i++) k.chip("gold", 5.9, 11 + i * 3.4, 1, 0.2, 2, 12);
    k.label("left", 0.55, 44, 150, 38, 26, sm.power);
    // the face, seen from the rear: x from its left edge
    rear(k, W, 0, D, () => {
      const fx = 20,
        fy = 22,
        r = 17.6;
      const eight = [
        [fx - r, fy - 8],
        [fx - 9, fy - r],
        [fx + 9, fy - r],
        [fx + r, fy - 8],
        [fx + r, fy + 8],
        [fx + 9, fy + r],
        [fx - 9, fy + r],
        [fx - r, fy + 8],
      ];
      k.sheet("steelLight", "xy", rrect(0.4, 0.4, W - 0.8, H - 0.8, 1, 2), [eight, rrect(3.4, 44, 24.4, 29, 1, 2)], 0, 1);
      k.box("dark", 1.6, 1.6, 24, W - 3.2, H - 3.2, 1, 0, 0);
      // square guard in front of the fan
      for (const a of [-10.4, -3.5, 3.5, 10.4]) {
        k.chip("steelLight", fx + a - 0.7, fy - r, 0.05, 1.4, r * 2, 0.9);
        k.chip("steelLight", fx - r, fy + a - 0.7, 0.05, r * 2, 1.4, 0.88);
      }
      k.cyl("black", fx, fy, 6, 9, 14, "z", 22);
      k.label("front", fx, fy, 5.94, 16, 16, sm.hub);
      for (let i = 0; i < 7; i++) {
        k.push({ at: [fx, fy, 8], rz: (i / 7) * PI * 2 });
        k.push({ at: [8, 0, 0], rx: 0.7 });
        k.chip("black", 0, -0.4, 0, 9, 0.8, 11);
        k.pop();
        k.pop();
      }
      for (const [x, y] of [
        [fx - 15.4, fy + 15.6],
        [fx + 15.6, fy + 15.6],
        [fx - 15.4, fy - 15.6],
        [fx + 15.6, fy - 15.6],
      ])
        screw(k, x, y, 0, "z", -1, 2.2);
      // inlet of the mains cable, on its side
      k.sheet(
        "black",
        "xy",
        rrect(2.6, 43.2, 26, 30.6, 1, 2),
        [[[8, 47], [19, 47], [24.6, 51.6], [24.6, 65.4], [19, 70], [8, 70], [6.4, 68.4], [6.4, 48.6]]],
        -1.8,
        2.8,
      );
      k.box("blackMat", 4, 45, 10, 23, 27, 1, 0, 0);
      for (const [x, y] of [
        [11, 51.4],
        [16.4, 58.5],
        [11, 65.6],
      ])
        k.box("nickel", x - 2.4, y - 1, 1, 5, 2, 9, 0.2, 0);
      // light, red catch in the corner
      k.cyl("blackMat", 34, 58.6, -0.7, 2.7, 1, "z", 18);
      k.cyl("ledGreen", 34, 58.6, -1, 1.7, 0.5, "z", 14);
      k.box("steelLight", 31, 62.6, -0.8, 9, 11.6, 1.2, 0.3, 0);
      k.prism("smPink", "xy", [[32.4, 63.6], [39.4, 63.6], [39.4, 74.6], [34, 74.6], [32.4, 72]], -4.6, 4, 0.8, 0);
      // bail that turns down along the left side
      const y0 = 1.6,
        y1 = H - 3;
      k.box("smPaint", 0.2, y0, -13.6, 2, y1 - y0, 2.6, 0.7, 0);
      for (const y of [y0, y1 - 1.6]) {
        k.box("nickel", 0.2, y, -13, 2, 1.6, 14, 0.5, 0);
        k.box("nickel", 0.4, y, -1.2, 21, 1.6, 1.3, 0.4, 0);
      }
    });
  },
  // ---------------------------------------------------------------- rear wall
  smrearwall(k, p, uv) {
    const [W] = p.size,
      sm = smLabels(uv),
      z0 = Z - 1.2,
      m = "steelLight",
      { fans, y, shield, slots } = p.opt,
      [sx, sy, sw, sh] = shield;
    const plate = (x, yy, w, h, holes = []) => k.sheet(m, "xy", rect(x, yy, w, h), holes, z0, 1.2, { solid: false });
    k.solid(1.2, 1.2, z0, W - 2.4, TOP - 2, 1.2);

    // --- over the ports: two fans blow out
    const mid = fans.map((f) => f + 47.3),
      xa = 151;
    plate(xa, sy + sh, TUNNEL - xa, TOP - sy - sh, fans.map((c) => opening(c, y)));
    for (const c of fans) web(k, m, c, y, z0 + 0.1, 1, { hub: 15, rings: [22, 29, 36], reach: 42, arms: 12, bend: 0.45, w: 2 });
    for (const x of [fans[0] - 47.3, ...mid]) {
      screw(k, x, y + 22.4, Z, "z", 1, 2.6);
      k.cyl("dark", x, y + 9, Z, 1.7, 0.05, "z", 14);
      k.box("ivory", x - 3, y - 27, Z - 0.4, 6, 9, 1.4, 0.4, 0);
    }
    plate(xa, 1.2, TUNNEL - xa, sy - 1.2);
    plate(xa, sy, sx - xa, sh);
    plate(sx + sw, sy, TUNNEL - sx - sw, sh);

    // --- shield with the ports of the board
    const cut = [];
    for (const q of p.opt.ports) cut.push(rrect(q[0] - q[2] / 2, q[1] - q[3] / 2, q[2], q[3], 0.4, 1));
    k.sheet("smShield", "xy", rect(sx, sy, sw, sh), cut, z0 + 0.4, 0.8, { solid: false });
    for (const [a, b, w, h] of [
      [sx - 1.6, sy + sh - 1, sw + 3.2, 2.4],
      [sx - 1.6, sy - 1.4, sw + 3.2, 2.4],
      [sx - 1.6, sy - 1.4, 2.4, sh + 2.8],
      [sx + sw - 0.8, sy - 1.4, 2.4, sh + 2.8],
    ])
      k.box("smShield", a, b, Z - 0.4, w, h, 1.6, 0.7, 0);
    const back = (x, yy, w, h, u) => k.label("back", x, yy, Z + 0.05, w, h, u);
    back(262, 48.4, 9, 3, sm.ipmi);
    back(224.4, 31.2, 9, 3, sm.lan1);
    back(206.6, 31.2, 9, 3, sm.lan2);
    back(161, 30, 9, 3, sm.uid);
    k.cyl("blackMat", 161, 25, Z - 0.6, 2.3, 1, "z", 18);
    k.cyl("ledBlue", 161, 25, Z + 0.2, 1.5, 0.4, "z", 14);

    // --- the seven slots and the mesh over them
    const pitch = slots.pitch,
      n = slots.count,
      c = (i) => slots.first + pitch * i,
      yb = 118;
    plate(1.2, 1.2, xa - 1.2, 8.6);
    plate(1.2, 9.8, c(0) - 7.3 - 1.2, yb - 9.8);
    plate(c(n - 1) + 7.3, 9.8, xa - c(n - 1) - 7.3, yb - 9.8);
    for (let i = 0; i < n - 1; i++) plate(c(i) + 7.3, 9.8, pitch - 14.6, yb - 9.8);
    for (let i = 0; i <= n; i++) {
      const x = c(i) - pitch / 2;
      k.prism(m, "xy", rrect(x - 2.2, 7, 4.4, 110, 2.2, 5), Z - 0.1, 1.7, 1.2, 0, 1);
      for (let j = 0; j < 9; j++) k.chip("dark", x - 1.1, 14 + j * 11.6, Z + 1.6, 2.2, 3.2, 0.06);
    }
    for (let i = 0; i < n; i++) {
      if (slots.used.includes(i)) continue;
      const x = c(i);
      const ovals = Array.from({ length: 5 }, (_, j) => rrect(x - 2.3, 16 + j * 20.6, 4.6, 14, 2.3, 4));
      k.sheet("nickel", "xy", rrect(x - 7.2, 9.9, 14.4, yb - 10, 0.6, 1), ovals, z0 - 0.4, 1, { solid: false });
    }
    // ledge the brackets are screwed to, seen from above
    k.box(m, 1.4, yb - 1.2, 640, xa - 1.4, 1.2, 18.6, 0.3);
    k.box(m, 1.4, yb - 9, 639.4, xa - 1.4, 8.6, 1, 0.3, 0);
    for (let i = 0; i < n; i++) {
      k.box("nickel", c(i) - 9, yb, 645, 17.4, 1, 13.6, 0.3, 0);
      screw(k, c(i) + 3, yb + 1, 651, "y", 1, 2.8);
    }
    const holes = grid(9, yb + 6, 128, 45.6, 20, 7, 5.1, 5.1);
    tiled(
      k,
      m,
      "xy",
      [
        [1.2, yb, 73, TOP - 0.6],
        [73, yb, xa, TOP - 0.6],
      ],
      holes,
      z0,
      1.2,
    );
    k.sheet(m, "xy", rrect(139, yb + 3, 19, 50, 3, 3), [], Z, 1, { solid: false });
    for (const x of [144, 153]) for (const yy of [yb + 10, yb + 46]) screw(k, x, yy, Z + 1, "z", 1, 2.6);

    // --- the two supplies, a strip with slots, the closed place of two small drives
    const [px, py, pw, ph] = p.opt.supplies;
    plate(px + pw, 1.2, W - 1.2 - px - pw, TOP - 1.4);
    plate(px, 1.2, pw, py - 1.2);
    plate(px, py + ph, pw, TOP - 0.2 - py - ph);
    plate(TUNNEL, 1.2, px - TUNNEL, TOP - 1.4, [
      ...[20, 38, 56, 74, 92, 110, 128, 146].map((a) => rrect(379.6, a, 2, 10, 1, 3)),
    ]);
    k.box(m, px - 0.4, py + ph / 2 - 0.8, Z - 14, pw + 0.8, 1.6, 14.4, 0.4, 0);
    for (const yy of [68.6, 136]) screw(k, 380.6, yy, Z, "z", 1, 2.2);
    k.prism(m, "xy", rrect(358.6, 6.4, 17.6, 160, 1.4, 3), Z - 0.1, 1.2, 0.5, 0);
    for (const yy of [16, 34, 52, 102, 120, 138]) for (const x of [362.4, 369]) k.prism("dark", "xy", rrect(x, yy, 3.6, 12, 1.8, 4), Z + 1.06, 0.1, 0.02, 0);
    for (const yy of [84, 160]) screw(k, 367.4, yy, Z + 1.1, "z", 1, 2);
    // folded edge under the lid
    k.box(m, 1.4, TOP - 1.5, 646, W - 2.8, 1.2, 13, 0.3, 0.6);
  },
  // one connector of the board, looking to the rear
  smport(k, p) {
    const [W, H, D] = p.size,
      { kind } = p.opt;
    k.solid(0, 0, 0, W, H, D);
    rear(k, W / 2, H / 2, D, () => {
      if (kind === "com") dsub(k, 9, "smDark");
      if (kind === "vga") dsub(k, 15, "vga");
      if (kind === "lan") {
        k.push({ rz: PI });
        rj45(k);
        k.pop();
        k.chip("nickel", -8.1, 6.6, 0.2, 16.2, 0.4, D - 0.4);
        for (const x of [-8.1, 7.8]) k.chip("nickel", x, -6.8, 0.2, 0.3, 13.4, D - 0.4);
      }
      if (kind === "usb" || kind === "usb3")
        for (const y of [-3.9, 3.9]) {
          k.push({ at: [0, y, 0] });
          usbA(k, kind === "usb3" ? "blue" : "black");
          k.pop();
        }
      else k.box("nickel", -W / 2 + 0.4, -H / 2 + 0.2, 11, W - 0.8, H - 0.6, D - 11.4, 0.5, 0);
    });
  },
  // ---------------------------------------------------------------- memory and processors
  smdimm(k, p, uv) {
    const [W, , D] = p.size,
      { color, filled } = p.opt,
      c = W / 2,
      m = color === "black" ? "socket" : color;
    k.box(m, 0.5, 0, 4, W - 1, 7.6, D - 8, 0.4);
    for (const z of [3, D - 12]) k.box(m, 0.6, 0, z, W - 1.2, 12, 9, 0.6, 0);
    for (const s of [0, 1]) {
      const tilt = filled ? 0.04 : 0.5;
      k.push({ at: [c, 6, s ? D - 4 : 4], rx: s ? tilt : -tilt });
      k.box("ivory", -2.6, -2, -2.8, 5.2, 16.4, 5.4, 0.7, 0.7);
      k.box("ivory", -3, 13, s ? -1.8 : -4.2, 6, 4.4, 6, 0.8, 0.7);
      k.pop();
    }
    if (!filled) {
      k.chip("dark", c - 0.9, 7.62, 12, 1.8, 0.06, D - 24);
      for (let i = 0; i < 20; i++) k.chip("gold", c - 1.7, 7.62, 14 + i * 6.2, 0.7, 0.05, 3.4);
      return;
    }
    const L = 133.35,
      z0 = (D - L) / 2;
    k.box("pcbDimm", c - 0.65, 3.6, z0, 1.3, 30.4, L, 0.12);
    for (const s of [-1, 1]) {
      const x = s < 0 ? c - 1.85 : c + 0.65;
      for (let i = 0; i < 9; i++) if (i !== 4) k.chip("chip", x, 13.4, z0 + 5 + i * 13.9, 1.2, 11.4, 9.6, 0.15);
      k.chip("chip", x, 15, z0 + 60, 1.2, 8, 13, 0.15);
      for (let i = 0; i < 20; i++) k.chip("grey", s < 0 ? c - 1.1 : c + 0.65, 27.6, z0 + 6 + i * 6.2, 0.5, 0.8, 1.5);
      k.chip("gold", s < 0 ? c - 0.72 : c + 0.62, 7.6, z0 + 5, 0.1, 1.6, L - 10);
    }
    k.label("left", c - 1.95, 22.4, z0 + 36, 36, 12, smLabels(uv).dimm);
  },
  // block of thin plates along the air, with or without its own fan in front
  smsink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      fan = p.opt.fan,
      z0 = fan ? 27 : 4,
      sm = smLabels(uv);
    k.box("steel", c - 34, -4, D / 2 - 53, 68, 4, 106, 0.6, 0.6);
    k.prism("nickel", "xz", rrect(1, 1, W - 2, D - 2, 6, 3), 0, 3.4, 0.6);
    k.box("nickel", 4, 3.2, z0, W - 8, 2.4, D - z0 - 3, 0.4, 0);
    // two grooves across, a step at the rear edge
    const z1 = D - 3,
      cut = (z, w, h) => [
        [z, H],
        [z, H - h],
        [z + w, H - h],
        [z + w, H],
      ],
      span = z1 - z0,
      shape = [[z0, 5.4], [z0, H - 3], [z0 + 3, H - 3], [z0 + 3, H], ...cut(z0 + span * 0.27, 2.6, 5), ...cut(z0 + span * 0.66, 2.6, 5), [z1 - 9, H], [z1 - 9, H - 4], [z1, H - 4], [z1, 5.4]];
    const n = 38;
    for (let i = 0; i <= n; i++) {
      const x = 2 + ((W - 4.6) * i) / n;
      k.sheet("smFin", "zy", shape, [], x, i % n ? 0.55 : 0.9, { solid: false });
    }
    k.solid(6, 3, z0 + 5, W - 12, H - 10, z1 - z0 - 10, 0.7);
    for (const f of [0.27, 0.66]) {
      k.box("dark", 3, H - 9, z0 + span * f + 0.4, W - 6, 0.4, 1.8, 0, 0);
      // heat pipes, their ends show on both sides
      for (const x of [1.2, W - 3]) k.box("nickel", x, 8, z0 + span * f - 3, 1.8, 26, 5, 0.9, 0);
    }
    // sprung screws
    for (const x of [6.4, W - 6.4])
      for (const z of [6.4, D - 6.4]) {
        if (!fan && z < D / 2) k.cyl("nickel", x, 3, z, 3.6, 3, "y", 14);
        for (let i = 0; i < 4; i++) k.cyl("nickel", x, 4 + i * 2.6, z, 3.7, 1.2, "y", 14);
        k.cyl("nickel", x, 14, z, 4.4, 5, "y", 18, 4.1, 0.6);
        k.cyl("dark", x, 18.96, z, 2.2, 0.08, "y", 6);
      }
    if (!fan) return;
    const fy = 33;
    k.sheet("black", "xy", rrect(c - 31, fy - 30, 62, 61, 3, 3), [circle(c, fy, 28.4, 32)], 1.4, 24.6, { solid: false });
    k.solid(c - 31, fy - 30, 1.4, 62, 61, 24.6);
    web(k, "black", c, fy, 0.6, 1.6, { hub: 12, rings: [20], reach: 29.6, arms: 6, bend: 0, w: 2 });
    for (const a of [-26, 26]) for (const b of [-26, 26]) k.cyl("blackSoft", c + a, fy + b, 0.4, 2.6, 1.2, "z", 14);
    k.box("blackSoft", c - 27, fy + 30, 5, 54, 1.4, 18, 0.6, 0);
    k.label("top", c, fy + 31.5, 14, 20, 14, sm.flow);
    loom(k, FAN_WIRES, [
      [c - 20, fy - 14, 0.4],
      [c - 30, fy - 20, -1],
      [c - 38, 12, 4],
      [c - 41, 2, 12],
    ]);
  },

  // ---------------------------------------------------------------- system board with what is soldered on it
  smboard(k, p, uv) {
    const { w, d } = BOARD,
      sm = smLabels(uv),
      busy = p.opt.keep.map((q) => [...q]),
      put = (x, z, a, b) => busy.push([x, z, a, b]);
    k.push({ at: [BOARD.x, BOARD.y, BOARD.z] });
    k.sheet("pcbMain", "xz", rect(0, 0, w, d), [], -1.8, 1.8, { fit: [0, 0, w, d] });
    for (const [x, z] of HOLES) {
      screw(k, x, 1.5, z, "y", 1, 3);
      put(x - 5, z - 5, 10, 10);
    }
    // slots for cards, open at their front end
    for (const [x, lanes] of SLOTS) {
      const L = lanes === 16 ? 89 : 57;
      k.box("black", x - 3.8, 0, 289 - L, 7.6, 11, L, 0.5);
      k.chip("dark", x - 0.9, 10.96, 291 - L, 1.8, 0.08, L - 4);
      for (let z = 292 - L; z < 286; z += 4.6) k.chip("gold", x - 1.9, 10.98, z, 0.6, 0.05, 2.8);
      k.chip("black", x - 1.7, 10.9, 276, 3.4, 0.3, 2.6);
      if (lanes === 16) {
        k.box("black", x - 2.6, 0, 289 - L - 8, 5.2, 14, 8, 0.8, 0.6);
        k.box("black", x - 1.6, 9, 289 - L - 14, 3.2, 5, 7, 0.8, 0);
      }
      put(x - 5, 272 - L, 11, L + 18);
    }
    // voltage regulators: a finned bar and its coils, one for each processor
    for (const [x, z, a, b, cx, cz] of [
      [199, 286, 63, 20, 206, 272],
      [150, 8, 67, 16, 157, 25.4],
    ]) {
      k.box("alu", x, 1, z, a, 4, b, 0.5);
      const n = Math.floor(a / 3.4);
      for (let i = 0; i < n; i++) k.box("alu", x + 0.8 + i * ((a - 2.4) / (n - 1)), 4.6, z + 0.4, 0.9, 14, b - 0.8, 0.2, 0);
      k.solid(x, 4, z, a, 14.6, b, 0.8);
      for (const e of [x - 3, x + a + 3]) k.cyl("ivory", e, 0, z + b / 2, 3, 7, "y", 12, 2.4);
      put(x - 7, z - 1, a + 14, b + 2);
      for (let i = 0; i < 5; i++) {
        k.box("grey", cx + i * 10.4, 0, cz, 7.8, 6, 11, 0.7, 0.8);
        k.chip("chip", cx + 1 + i * 10.4, 5.96, cz + 2, 5.8, 0.1, 7);
      }
      put(cx - 1, cz - 1, 54, 13);
    }
    // network controller
    k.box("pcb", 100, 0, 294.6, 24, 1, 24, 0.2, 0);
    k.box("dieTop", 100.8, 1, 295.4, 22.4, 1.6, 22.4, 0.5, 0.6);
    k.label("top", 112, 2.64, 306.6, 18, 18, sm.chipnet);
    put(98, 292, 28, 28);
    // power: 24 pins and twice 8
    for (const [z, n] of [
      [12, 12],
      [65, 4],
      [115, 4],
    ]) {
      plug(k, "ivory", 293.6, 0, z, 10.6, 12.6, n * 4.3 + 0.6, 2, n);
      k.box("ivory", 304, 3, z + n * 2.1 - 4, 1.8, 8, 8, 0.4, 0);
      put(290, z - 2, 15, n * 4.3 + 5);
    }
    plug(k, "black", 299, 0, 102, 5.6, 8, 10.6, 1, 4);
    put(297, 100, 9, 15);
    // fans of the case and of the processors: a white plug with four pins
    for (const [x, z, turn] of [
      [283.6, 6, 0],
      [251, 4.6, 0],
      [209, 5, 0],
      [164, 5, 0],
      [184.7, 312, 1],
      [139, 306.6, 1],
      [69.4, 5.4, 0],
      [3.6, 238, 1],
    ]) {
      const [a, b] = turn ? [6.4, 10.4] : [10.4, 6.4];
      k.box("ivory", x - a / 2, 0, z - b / 2, a, 3.2, b, 0.3, 0);
      k.box("ivory", turn ? x + 1.6 : x - a / 2 + 1, 0, turn ? z - b / 2 + 1 : z + 1.6, turn ? 1.4 : a - 2, 11, turn ? b - 2 : 1.4, 0.3, 0);
      for (let i = 0; i < 4; i++) k.chip("nickel", x - 0.3 + (turn ? 0 : -3.8 + i * 2.54), 3, z - 0.3 + (turn ? -3.8 + i * 2.54 : 0), 0.6, 6, 0.6);
      put(x - a / 2 - 1, z - b / 2 - 1, a + 2, b + 2);
    }
    // SATA sockets
    const sata = (m, x, z, a, b) => {
      k.box(m, x - a / 2, 0, z - b / 2, a, 8.4, b, 0.5);
      k.chip("dark", x - a / 2 + 1.4, 8.36, z - b / 2 + 1.4, a - 2.8, 0.1, b - 2.8);
      k.chip(m, x - (a > b ? a / 2 - 2.4 : 0.5), 8.2, z - (a > b ? 0.5 : b / 2 - 2.4), a > b ? a - 5 : 1, 0.3, a > b ? 1 : b - 5);
      put(x - a / 2 - 1, z - b / 2 - 1, a + 2, b + 2);
    };
    for (const x of [67, 58, 49.4, 40.8]) sata("ivory", x, 8.4, 6.6, 16.4);
    for (const x of [32.4, 23.6]) sata("orange", x, 12.6, 6.6, 16.4);
    for (const x of [13.6, 4]) for (const z of [50, 31]) sata("ivory", x, z, 6.6, 16.4);
    // sockets and pins along the left edge
    k.box("smCyan", 0.6, 0, 60, 9, 9, 22, 0.5);
    k.chip("dark", 2, 8.98, 61.4, 6.2, 0.06, 19.2);
    for (let i = 0; i < 10; i++) for (const x of [3.4, 6.2]) k.chip("nickel", x, 5, 62.4 + i * 1.8, 0.5, 4.6, 0.5);
    put(0, 58, 12, 26);
    k.box("nickel", -1, 0, 84, 14, 7, 13.4, 0.4);
    k.box("blue", -1.1, 1.8, 85.6, 4, 2, 10, 0.2, 0);
    put(0, 82, 15, 17);
    const pins = (x, z, nx, nz, m = "black") => {
      k.box(m, x, 0, z, nx * 2.54, 2.6, nz * 2.54, 0.2, 0);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) k.chip("nickel", x + 1 + i * 2.54, 2.5, z + 1 + j * 2.54, 0.6, 5.4, 0.6);
      put(x - 1, z - 1, nx * 2.54 + 2, nz * 2.54 + 2);
    };
    pins(1, 172, 2, 10);
    pins(1, 147, 2, 10);
    pins(1, 108, 2, 13);
    pins(284, 15, 2, 8);
    k.box("black", 0.6, 0, 246, 9, 9, 21, 0.5);
    k.chip("dark", 2, 8.98, 247.6, 6.2, 0.06, 17.8);
    put(0, 244, 12, 25);
    for (const z of [209, 216, 223, 291, 298, 308]) {
      pins(0.8, z, 1, 2, "blue");
      k.box("blue", 0.6, 3, z, 3, 5.6, 5, 0.3, 0);
    }
    // capacitors with their blue tops
    for (const [x, z] of [
      [135, 261],
      [129, 241],
      [141, 216.5],
      [141, 185],
      [97.8, 102],
      [94, 89.6],
      [84.8, 69],
      [97.2, 43],
      [30, 39],
      [46.6, 28.6],
      [98, 17.4],
      [229, 325],
      [237, 325],
      [245, 325],
      [265, 298.6],
      [280, 77.6],
      [285, 51],
      [280, 144.6],
      [287, 144.6],
      [29.2, 286],
      [29.2, 279],
      [49.4, 286],
      [49.4, 279],
      [10.8, 286],
      [26, 226.4],
      [12, 101],
      [51, 95],
    ]) {
      if (busy.some(([a, b, q, e]) => x > a - 3 && x < a + q + 3 && z > b - 3 && z < b + e + 3)) continue;
      k.cyl("alu", x, 0, z, 3.4, 8.4, "y", 18, 3.3, 0.7);
      k.cyl("smCyan", x, 8.4, z, 2.9, 0.12, "y", 16);
      k.chip("alu", x - 2.4, 8.5, z - 0.6, 4.8, 0.08, 3.4);
      put(x - 4, z - 4, 8, 8);
    }
    // buzzer, switch controller, small chips
    k.cyl("blackSoft", 68, 0, 25, 5.4, 8.6, "y", 24, 5.2, 0.8);
    k.cyl("dark", 68, 8.6, 25, 1, 0.06, "y", 10);
    put(62, 19, 12, 12);
    k.box("nickel", 23.4, 0, 72, 4.4, 3.4, 11, 1.6, 0);
    put(22, 70, 8, 15);
    for (const [x, z, a, b] of [
      [36, 119.6, 17, 17],
      [69, 168, 9.4, 9.4],
      [15, 296, 9, 14],
      [82, 118, 7, 7],
      [84, 88, 6, 6],
      [128, 251, 8, 8],
      [172, 137, 7, 6],
      [186, 5, 7, 7],
      [262, 262, 7, 9],
      [16, 220, 9, 9],
      [276, 130, 7, 7],
      [230, 137, 8, 6],
      [130, 110, 5, 8],
    ]) {
      chipQ(k, x, 0, z, a, b);
      put(x - 1.4, z - 1.4, a + 2.8, b + 2.8);
    }
    // coils of the memory supply
    for (const [x, z] of [
      [131, 230],
      [131, 219],
      [131, 207],
      [131, 196],
      [86, 77],
      [86, 58],
      [86, 48],
      [276, 102],
      [276, 88],
      [276, 60],
      [276, 48],
      [276, 36],
      [92, 120],
    ]) {
      if (busy.some(([a, b, q, e]) => x > a - 8 && x < a + q && z > b - 8 && z < b + e)) continue;
      k.box("grey", x, 0, z, 7.4, 4.4, 7.4, 0.7, 0.6);
      put(x - 1, z - 1, 9.4, 9.4);
    }
    // printed labels
    for (const [name, x, z, a, b, turn] of [
      ["blank1", 200, 162, 24, 6.4, 0],
      ["blank1", 200, 147, 24, 6.4, 0],
      ["blank1", 41, 156.6, 17, 6, 0],
      ["blank1", 65.6, 212, 24, 6, 1],
      ["bios", 134, 161, 13, 13, 0],
      ["qc", 121, 171, 7.6, 7.6, 0],
    ]) {
      k.label("top", x, 0.06, z, a, b, sm[name], turn);
      put(x - (turn ? b : a) / 2, z - (turn ? a : b) / 2, turn ? b : a, turn ? a : b);
    }
    put(38, 137, 62, 18); // the name of the board stays readable
    put(36, 164, 82, 24);
    // tiny parts, wherever there is room
    const r = rng(17),
      free = (x, z) => !busy.some(([a, b, q, e]) => x > a - 2.4 && x < a + q && z > b - 2 && z < b + e);
    for (const [a, b, q, e, n] of [
      [12, 190, 120, 100, 300],
      [12, 290, 86, 34, 110],
      [72, 14, 32, 130, 130],
      [20, 88, 50, 46, 80],
      [146, 137, 100, 40, 90],
      [184, 266, 90, 60, 90],
      [140, 24, 100, 12, 40],
      [274, 14, 22, 130, 90],
    ])
      for (let i = 0; i < n; i++) {
        const x = a + r() * q,
          z = b + r() * e,
          t = r(),
          turn = r() < 0.5;
        if (!free(x, z)) continue;
        if (t < 0.5) k.chip("chip", x, 0, z, turn ? 2 : 1.1, 0.6, turn ? 1.1 : 2);
        else if (t < 0.85) k.chip("grey", x, 0, z, turn ? 1.9 : 1, 0.9, turn ? 1 : 1.9);
        else k.chip("chip", x, 0, z, 3.2, 1.1, 3.8, 0.1);
        put(x, z, 2.4, 2.4);
      }
    k.pop();
  },
  // heatsink of the chipset: a field of square pins, two sprung feet
  smpch(k, p) {
    const [W, H, D] = p.size;
    k.box("chip", 6, 0, 6, W - 12, 2, D - 12, 0.2, 0);
    k.box("alu", 0, 2, 0, W, 3, D, 0.4);
    const n = 13,
      a = W / n,
      b = D / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k.box("alu", i * a + 0.5, 4.8, j * b + 0.5, a - 1.2, H - 4.8, b - 1.2, 0, 0);
    k.solid(0, 2, 0, W, H - 2, D, 0.8);
    for (const [x, z] of [
      [10, -3.4],
      [W - 10, D + 3.4],
    ]) {
      k.cyl("alu", x, 2, z, 4.6, 3, "y", 18);
      k.cyl("ivory", x, 5, z, 2.8, 5, "y", 14, 2.2);
    }
  },
  smbmc(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("pcb", 0, 0, 0, W, 0.8, D, 0.2, 0);
    k.box("chip", 0.4, 0.8, 0.4, W - 0.8, H - 0.8, D - 0.8, 0.4, 0.6);
    k.label("top", W / 2, H + 0.04, D / 2, 15, 15, smLabels(uv).chipbmc);
  },
  // ---------------------------------------------------------------- card in a slot: the parts look to the left, seen from the front
  smcard(k, p, uv) {
    const [W, H, D] = p.size,
      sm = smLabels(uv),
      t = 1.6,
      x = W - t, // the board of the card, on the right
      { kind, bracket } = p.opt;
    const h = kind === "sas" ? H : H - 2;
    k.sheet("pcb", "zy", [[0, 8.6], [D - 108, 8.6], [D - 108, 0], [D - 50, 0], [D - 50, 8.6], [D - 1, 8.6], [D - 1, h], [0, h]], [], x, t);
    k.chip("gold", x - 0.05, 0.4, D - 107, t + 0.1, 5, 56);
    // bracket with its vents, screwed to the ledge
    const bx = bracket - 7.2;
    const holes = [];
    for (let i = 0; i < 9; i++) for (const a of [3.4, 8.6]) holes.push(rrect(bx + a - 0.4, 14 + i * 9.4, 3.2, 6.6, 1.4, 2));
    k.sheet("nickel", "xy", rrect(bx, -7, 14.4, 108, 0.6, 1), kind === "sas" ? holes : [rect(bx + 1.4, 10, 11.6, 34)], D - 1, 1);
    for (const y of [h - 12, 14]) k.box("nickel", x - 5, y, D - 9, 6, 6, 8, 0.4, 0);
    // chip under a black heatsink
    const s = kind === "sas" ? [70, 16, 44, 44, 11] : [56, 14, 50, 40, 9];
    k.box("finDark", x - 4, s[1], s[0], 4, s[3], s[2], 0.4);
    for (let i = 0; i < 12; i++) k.box("black", x - 4 - s[4], s[1] + 0.6 + i * ((s[3] - 2) / 11.4), s[0] + 0.6, s[4] + 0.6, 1.2, s[2] - 1.2, 0.2, 0);
    k.solid(x - 4 - s[4], s[1], s[0], s[4], s[3], s[2], 0.8);
    const r = rng(kind === "sas" ? 4 : 6);
    for (let i = 0; i < 70; i++) {
      const z = 6 + r() * (D - 30),
        y = 9 + r() * (h - 14);
      if (z > s[0] - 4 && z < s[0] + s[2] + 2 && y > s[1] - 3 && y < s[1] + s[3] + 2) continue;
      k.chip(r() < 0.6 ? "chip" : "grey", x - 1, y, z, 1, 1.6, 2);
    }
    for (const [z, y, a, b] of [
      [118, 40, 9, 12],
      [118, 22, 9, 12],
      [132, 30, 8, 8],
      [40, 14, 12, 7],
    ])
      k.box("chip", x - 1.3, y, z, 1.4, b, a, 0.2, 0);
    if (kind === "sas") {
      // two sockets at the front end, the cables leave from here
      for (const [i, y] of [20, 42].entries()) {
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
    for (const y of [h - 5, 11]) k.cyl("gold", x - 0.1, y, D - 6, 2.4, 0.1, "x", 14);
  },
  // ---------------------------------------------------------------- cables
  smloom(k, p) {
    for (const { m, points, r, row, gap } of p.opt.runs) loom(k, m === "fan" ? FAN_WIRES : m, points, r, gap, row);
    for (const [x, y, z, w, h, d, turn, mat] of p.opt.tags || []) {
      k.push({ at: [x, y, z], ry: turn });
      k.box(mat, -w / 2, -h / 2, -d / 2, w, h, d, Math.min(w, h) * 0.2, 0.6);
      k.pop();
    }
  },
  // wires of the supplies: out of the channel, then to the three plugs of the board
  smpower(k) {
    const x = BOARD.x + 296.2,
      y = BOARD.y + 12.4,
      z = BOARD.z;
    const COL = ["smOrange", "smOrange", "wire", "red", "wire", "red", "wire", "grey", "cableBlue", "yellow", "yellow", "smOrange"];
    const run = (n, i, m, end, over, r = 0.95) => {
      const a = (i % 7) * 2.1,
        b = Math.floor(i / 7) * 2.1,
        [ex, ey, ez] = end;
      k.tube(
        m,
        [
          [366 + a * 1.6, 120 + b * 1.8, 316],
          [361 + a * 0.6, 125 + b, 294 + a * 1.2],
          [350, 127 + b, 283 + a * 1.6],
          [335 - b * 0.5, 112 + b * 0.8, 296 + a],
          [326 + (i % 5) * 1.6 - over, 74 + b, (296 + ez) / 2 + a * 0.6],
          [ex + 9 + (i % 4), ey + 17 + (i % 3) * 1.5, ez - 3],
          [ex, ey + 6, ez],
          [ex, ey - 2, ez],
        ],
        r,
        { seg: 5, step: 11, occ: i % 5 ? 0 : 0.6 },
      );
    };
    for (let i = 0; i < 24; i++) run(24, i, COL[(i * 5) % 12], [x + (i % 2) * 5.2, y, z + 14.2 + Math.floor(i / 2) * 4.3], 0);
    for (let q = 0; q < 2; q++)
      for (let i = 0; i < 8; i++)
        run(8, 24 + i + q * 8, i % 2 ? "wire" : "yellow", [x + (i % 2) * 5.2, y, z + (q ? 117 : 67) + Math.floor(i / 2) * 4.3], -5 - q * 4);
    // the plugs
    k.box("ivory", x - 2.4, y - 1.4, z + 12.2, 10, 7.4, 51.4, 0.6, 0.6);
    for (const a of [65, 115]) k.box("black", x - 2.4, y - 1.4, z + a, 10, 7.4, 17.6, 0.6, 0.6);
  },
  // ---------------------------------------------------------------- lid
  smcover(k, p) {
    const [W, , D] = p.size,
      m = "coverSteel";
    k.sheet(m, "xz", rect(0, 0.4, W, D - 0.4), [circle(52.9, 12, 5.4, 24), circle(385.9, 12, 5.4, 24)], 0, 1.2);
    for (const x of [0, W - 0.8]) k.box(m, x, -9, 0.6, 0.8, 9.4, D - 1, 0.3);
    k.box(m, 0.4, -7, D - 1, W - 0.8, 7.4, 1, 0.3);
    // two round buttons that free it
    for (const x of [52.9, 385.9]) {
      k.cyl("blackMat", x, 0.4, 12, 7.4, 1.5, "y", 26, 6.8);
      k.cyl("nickel", x, 1.6, 12, 5, 1.2, "y", 24, 4.6);
      k.box(m, x - 4, -1.6, -5, 8, 1.2, 9, 0.3, 0);
    }
    // pressed ribs along the sides
    for (const x of [22, W - 28]) k.prism(m, "xz", rrect(x, 40, 6, D - 90, 3, 5), 1.1, 0.8, 0.7, 0, 1);
  },
};

// ---------------------------------------------------------------- moving part of the fan: origin on its axis
const SPIN = {
  smfan: {
    center: [43, 42.6, 0],
    build(k) {
      const N = 7,
        R0 = 16.6,
        R1 = 37.6,
        z0 = 8,
        z1 = 31,
        n = 6,
        b = k.buf("blade");
      const P = (i, r, t) => {
        const u = (r - R0) / (R1 - R0),
          a = (i / N) * PI * 2 + t * 0.95 - u * 0.55;
        return [Math.cos(a) * r, Math.sin(a) * r, z0 + t * (z1 - z0) + u * 2 * (1 - t)];
      };
      for (let i = 0; i < N; i++) {
        const base = b.count;
        for (let u = 0; u <= n; u++)
          for (let v = 0; v <= n; v++) {
            const r = R0 + ((R1 - R0) * u) / n,
              t = v / n,
              q = P(i, r, t),
              e = P(i, r + 0.1, t).map((c, j) => c - q[j]),
              f = P(i, r, t + 0.02).map((c, j) => c - q[j]),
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
      k.cyl("black", 0, 0, 6.4, 16.8, 25, "z", 30, 16.8);
      k.cyl("blackMat", 0, 0, 5.8, 11, 0.7, "z", 24, 12);
    },
  },
};

export default {
  parts: PARTS,
  spin: SPIN,
  labels: smPrints,
  board: smBoard,
  materials({ plastic, make, textures }) {
    make("smPaint", { color: "#d9dad9", metalness: 0.12, roughness: 0.42, bumpMap: textures.pl, bumpScale: 0.15 }); // ears and grips
    make("smShield", { color: "#c9c6bf", metalness: 0.95, roughness: 0.3 }); // plate around the ports
    make("smFin", { color: "#dcd7cb", metalness: 0.78, roughness: 0.34 }); // nickel plated plates of the heatsinks
    plastic("smCarrier", "#505054", 0.42, 0.35);
    plastic("smLever", "#5c5b5f", 0.34, 0.2);
    plastic("smPink", "#ad656e", 0.4, 0.25); // what one may touch while the server is on
    plastic("smTan", "#cfc6b2", 0.5, 0.4);
    plastic("smBlue", "#2e66c9", 0.46, 0.3);
    plastic("smCyan", "#2f97cf", 0.46, 0.2);
    plastic("smDark", "#17181a", 0.5, 0.2);
    plastic("smOrange", "#d5642a", 0.5, 0);
    plastic("smBezel", "#4e5054", 0.44, 0.3); // front grille
    plastic("smWine", "#76414c", 0.36, 0.1);
    plastic("smLock", "#b7b4a8", 0.3, 0.1);
  },
};
