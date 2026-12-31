// Parts that only the IBM System x servers (M4) have. Same rules as in ../builders.js: millimetres, x to
// the right seen from the front, y up, z towards the rear. The parts that belong to the whole server
// (sheet metal, board, riser cage) start at 0,0,0 and use the measures of the server itself.
import { circle, hexes, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import { boardFit, systemBoard, systemPrints } from "./system-x3650-art.js";

const TOP = 6; // upper face of the system board

// ---------------------------------------------------------------- small things
// strip of black fins that cools the voltage regulators
function finbar(k, x, z, w, d, h = 10) {
  k.box("black", x, TOP, z, w, 2, d, 0.3);
  const n = Math.round(w / 3.6);
  for (let i = 0; i < n; i++) k.chip("black", x + 3 + (i * (w - 7)) / (n - 1), TOP + 2, z, 1.1, h - 2, d);
  k.solid(x + 2, TOP, z, w - 4, h, d, 0.7);
}
// thumb screw one turns by hand to take the board out
const blueKnob = (k, x, z) => {
  k.cyl("xBlue", x, TOP, z, 7.4, 3, "y", 24, 6.8, 0.6);
  k.cyl("xBlue", x, TOP + 3, z, 5.2, 11, "y", 20, 4.8, 0.8);
  screw(k, x, TOP + 14, z, "y", 1, 3.6);
};
// tall capacitor with a mark on its top
const can = (k, x, z, r = 4, h = 9) => {
  k.cyl("nickel", x, TOP, z, r, h, "y", 14, r * 0.95, 0.7);
  k.chip("black", x + r * 0.35, TOP + h - 0.02, z - r * 0.7, r * 0.5, 0.06, r * 1.4);
};
// connector on the edge of a card, its slot looks up
function slotUp(k, x, z, w, d, h = 11) {
  k.box("black", x, TOP, z, w, h, d, 0.4);
  k.chip("dark", x + w / 2 - 0.9, TOP + h - 0.04, z + 3, 1.8, 0.08, d - 6);
  for (let q = z + 4; q < z + d - 5; q += 6) k.chip("gold", x + w / 2 - 1.8, TOP + h - 0.02, q, 0.6, 0.05, 3.6);
}
// tiny parts, wherever there is room. busy: what already takes a place, [x, z, width, depth]
function scatter(k, busy, areas, seed) {
  const r = rng(seed),
    free = (x, z) => !busy.some(([a, b, w, d]) => x > a - 2.6 && x < a + w + 0.4 && z > b - 2.6 && z < b + d + 0.4);
  for (const [a, b, w, d, n] of areas)
    for (let i = 0; i < n; i++) {
      const x = a + r() * w,
        z = b + r() * d,
        q = r(),
        turn = r() < 0.5;
      if (!free(x, z)) continue;
      if (q < 0.5) k.chip("chip", x, TOP, z, turn ? 2 : 1.1, 0.6, turn ? 1.1 : 2);
      else if (q < 0.8) k.chip("xTan", x, TOP, z, turn ? 1.9 : 1, 0.9, turn ? 1 : 1.9);
      else if (q < 0.93) k.chip("chip", x, TOP, z, 3.2, 1.1, 3.8, 0.1);
      else k.chip("nickel", x, TOP, z, 1.6, 0.8, 1);
      busy.push([x, z, 2.4, 2.4]);
    }
}
// row of round or six-sided holes
const row = (x, y, n, dx, dy, r, s = 6) =>
  Array.from({ length: n }, (_, i) => circle(x + i * dx, y + i * dy, r, s).map(([a, b]) => [a, b]));
// honeycomb panel [x, y, w, h] cut into strips that end between two rows of holes, so that no hole is cut in two.
// field: the holes, [x, y, w, h]; r must stay under 0.43 of the pitch, or the rows reach into each other
function comb(k, mat, plane, [x, y, w, h], field, pitch, r, w0, th) {
  const holes = hexes(...field, pitch, r),
    dy = pitch * 0.866,
    rows = Math.floor((field[3] - r) / dy + 0.5),
    ends = [y];
  for (let i = 4; i < rows; i += 4) ends.push(field[1] + i * dy);
  ends.push(y + h);
  tiled(
    k,
    mat,
    plane,
    ends.slice(1).map((e, i) => [x, ends[i], x + w, e]),
    holes,
    w0,
    th,
  );
}
// socket on a wall that looks to the rear
const port = (k, x, y, z, s, f) => {
  k.push({ at: [x, y, z], ry: PI });
  k.push({ s });
  f();
  k.pop();
  k.pop();
};
// SAS plug with its cable leaving upwards
const sasPlug = (k, mat = "blackSoft") => {
  k.box("nickel", -10, 0, -4.4, 20, 11, 8.8, 0.4);
  k.box(mat, -10.6, 10, -4.8, 21.2, 13, 9.6, 1);
  k.box("nickel", -3, 9, 4.7, 6, 13, 0.8, 0.2, 0);
};

const PARTS = {
  // ---------------------------------------------------------------- sheet metal
  xchassis(k, p) {
    const [W, H, D] = p.size,
      h = H - 3,
      { cuts, deep, studs } = p.opt;
    k.sheet("steel", "xz", rect(2, 0, W - 4, D), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 3.2 : 2,
        out = s ? W - 2 : 2,
        dir = s ? 1 : -1,
        edge = [
          [0, 0],
          [D, 0],
          [D, h],
        ];
      // upper edge, open where the hooks of the lid go in
      for (const [z, w] of [...cuts].reverse()) edge.push([z + w, h], [z + w - 2, h - deep], [z, h - deep], [z, h]);
      edge.push([0, h]);
      k.sheet("steel", "zy", edge, [circle(D * 0.42, h * 0.3, 2.2, 10), circle(D * 0.72, h * 0.3, 2.2, 10)], x, 1.2, {
        solid: false,
      });
      k.solid(x, 0, 0, 1.2, h, D);
      let from = 90;
      for (const [z, w] of [...cuts, [D, 0]]) {
        if (z > from) k.box("steelLight", s ? W - 8.4 : 2, h - 1, from, 6.4, 1.1, z - from, 0.3, 0.6);
        from = z + w;
      }
      // studs that hang in the rails of the rack
      for (const [z, y] of studs) {
        k.cyl("nickel", s ? out : out - 0.8, y, z, 4.6, 0.8, "x", 18);
        k.cyl("blackMat", s ? out + 0.8 : out - 2.4, y, z, 3.2, 1.6, "x", 14);
      }
      for (const z of [22, 88, D * 0.5, D - 14]) screw(k, out, h * 0.16, z, "x", dir, 2);
    }
  },
  // plate over the drives, with the label of the approvals
  xfrontcover(k, p, uv) {
    const [W, H, D] = p.size,
      { step, strip, at = [step * 0.46, 40] } = p.opt,
      whole = W - step < 9, // as wide as the case
      y = H - 1.4,
      o = uv.own;
    k.sheet("steelLight", "xz", rect(1, 14, step - 1, D - 10), [circle(step - 12, D - 12, 1.6, 10), circle(step - 12, 34, 1.6, 10)], y - 1.2, 1.2);
    if (!whole) k.box("steelLight", step - 0.4, y - 1.2, 14, W - step - 0.6, 1.2, 20, 0.3);
    for (const x of [1, W - 2.2]) k.box("steelLight", x, 0.6, 12, 1.2, y - 1, whole || x < 9 ? D - 12 : 17, 0.3, 0.7);
    k.prism("steelLight", "xz", rrect(26, D - 13.5, step - 50, 7, 3.5, 5), y - 0.1, 0.9, 0.8, 0, 1);
    for (const x of [14, step - 22]) k.cyl("steelLight", x, y, D - 26, 2.4, 0.35, "y", 14, 1.5);
    k.label("top", at[0], y + 0.04, at[1], 180, 44, o.agency);
    if (whole) k.label("top", at[0] + 101, y + 0.04, at[1], 20, 44, o.yellow);
    if (strip) k.label("top", at[0] - 40, y + 0.04, D - 19.4, 60, 5.2, o.strip);
  },
  // ear with the latch one presses to slide the server out. side -1 = left seen from the front, 1 = right
  xear(k, p, uv) {
    const [w, H] = p.size,
      { side: s, hole } = p.opt,
      // o = distance from the edge of the case, going outwards
      X = (o, a = 0) => (s > 0 ? w + o : -o - a),
      out = (P) => P.map(([o, y]) => [s > 0 ? w + o : -o, y]),
      low = hole - 11, // top of the lower block
      high = hole + 9;
    if (high < H - 4) k.prism("xBlack", "xy", out([[-1, high], [17.4, high], [18.8, high + 1.4], [18.8, H - 3], [16.6, H - 0.6], [-1, H - 0.6]]), 2, 13, 0.7);
    k.sheet("xBlack", "xy", out([[-1, 1], [18.4, 1], [18.4, H - 2], [-1, H - 2]]), [rrect(X(7, 8.6), hole - 3, 8.6, 6, 3, 5)], 10, 2);
    k.box("xBlack", X(-0.6, 2.4), low - 4, 2.4, 2.4, high - low + 6, 9, 0.5);
    // lower block, one presses it to free the latch behind it
    const plan = [
      [1.4, 11],
      [1.4, 1.5],
      [3.4, -1.6],
      [7, -3.4],
      [14, -3.4],
      [17.4, -1.8],
      [18.8, 1],
      [18.8, 11],
    ].map(([o, z]) => [s > 0 ? w + o : -o, z]);
    k.prism("xBlack", "xz", plan, 0.4, low - 2, 0.8);
    k.prism("xBlue", "xz", plan.map(([x, z]) => [x, z + 1.6]), low - 2, 1.5, 0.4, 0);
    k.box("steelLight", X(3, 2), 6, 12, 2, H - 14, 14, 0.4);
    if (s < 0 && H > 60) {
      k.label("front", X(9.6), H - 14.4, 1.96, 15, 18, uv.own.info);
      k.label("front", X(9.8), H - 30, 1.96, 13, 10, uv.own.xeon);
    } else if (s < 0) k.label("front", X(10.4), low / 2, -3.46, 7, 8.4, uv.own.info);
  },
  // black frame around everything on the front, with the numbers of the bays
  xfront(k, p, uv) {
    const [W, H] = p.size,
      o = uv.own,
      hole = [
        rect(13.2, 7.2, 283.4, 69.8),
        rect(307.8, 67.4, 29.2, 10.8),
        rect(302.4, 49.8, 130.4, 14),
        rect(306.4, 28.6, 6.8, 13.8),
        rect(306.4, 8.7, 6.8, 13.8),
        rect(323.2, 3.4, 108.4, 43),
      ];
    k.sheet("xBlack", "xy", rect(0, 0.6, W, H - 2.6), hole, 2, 2, { solid: false });
    k.solid(0, 77, 2, W, 9, 20);
    k.solid(296.6, 0.6, 2, W - 296.6, H - 2, 3);
    k.prism("xBlack", "zy", [[2, H - 2], [4.4, H], [24, H], [24, H - 2.2], [5, H - 2.2], [5, H - 5], [2, H - 5]], 0, W, 0.4, 0.8);
    k.box("xBlack", 0, 0, 2.6, W, 1.4, 20, 0.4);
    for (const x of [0, 11.4, 296.8, W - 1.8]) k.box("xBlack", x, 1, 3.8, 1.8, H - 4, 17, 0.2);
    k.box("xBlack", 13, 5.4, 3.8, 284, 1.8, 14, 0.2);
    k.box("xBlack", 224.7, 6, 5, 2, 72, 14, 0.2, 0);
    k.box("xBlack", 13, 77, 3.8, 284, 1.4, 14, 0.2);
    k.box("dark", 299, 2, 16, W - 301, 46, 1, 0, 0);
    // bright edge of the bay
    k.chip("nickel", 296.1, 8, 2.6, 0.5, 68, 6);
    for (let i = 0; i < 16; i++) k.label("front", 22.4 + i * 17.6, 80.8, 1.96, 5, 3.6, o["n" + i]);
    k.label("front", 416.8, 81, 1.96, 32, 4.8, o.name2);
    k.label("front", 301.4, 79.4, 1.96, 5, 4.4, o.mon);
    k.label("front", 303, 25.4, 1.96, 4.4, 8, o.usbv);
  },
  // the panel that slides out and says which part has failed; beside it the button that frees it
  xoperator(k, p, uv) {
    const [W, H] = p.size;
    k.box("panel", 0, 0, 0.6, W - 9.4, 7, 7, 0.3);
    k.label("front", 26, 3.5, 0.56, 52, 7, uv.own.operator);
    k.cyl("ledGreen", 9.6, 3.5, 0.3, 0.5, 0.4, "z", 10);
    k.chip("ledBlue", 38.6, 3, 0.4, 0.9, 0.9, 0.3);
    for (let i = 0; i < 2; i++) k.chip("ledGreen", 17.6 + i * 3.8, 1.5, 0.4, 0.9, 0.7, 0.3);
    k.box("xBlue", W - 8.6, H / 2 - 4.8, -0.6, 8.4, 9.6, 6, 0.5);
    k.chip("dark", W - 7, H / 2 - 0.5, -0.64, 5.2, 0.7, 0.1);
  },
  xvideo(k, p) {
    k.push({ at: [p.size[0] / 2, p.size[1] / 2, 6] });
    dsub(k, 15, "xVga");
    k.pop();
    k.solid(0, 0, 0, ...p.size);
  },
  // two USB ports: standing one over the other, or lying side by side
  xusb(k, p) {
    const [W, H] = p.size,
      { flat } = p.opt;
    for (const s of [0, 1]) {
      k.push(flat ? { at: [s ? W - 6.9 : 6.9, H / 2, 0.6] } : { at: [W / 2, s ? H - 6.9 : 6.9, 0.6], rz: PI / 2 });
      usbA(k, "black");
      k.pop();
    }
    k.solid(0, 0, 0.6, W, H, 11);
  },
  xoptical(k, p) {
    const [W, H, D] = p.size;
    k.box("xBlack", 0, 0, 0, W, H, 8, 0.5);
    k.chip("dark", 1, 3.2, -0.04, W - 2, 0.35, 0.2);
    k.box("xBlue", W * 0.6, 4, -0.7, 9.8, 3.8, 3, 0.4, 0);
    k.chip("dark", W * 0.86, 6.6, -0.05, 1.2, 1.2, 0.1);
    k.box("steelLight", 1, 0.4, 8, W - 2, H - 0.8, D - 8, 0.4);
    k.box("blackMat", 2, 0.6, D - 1, W - 4, H - 2, 1.4, 0.2, 0);
  },
  // cover of the empty tape bay, with the hollow for the finger
  xtape(k, p) {
    const [W, H] = p.size;
    k.sheet("xBlack", "xy", rect(0, 0, W, H), [[[105, 12], [105, 32.4], [84, 32.4], ...arc(84, 22.2, 10.2, PI / 2, PI * 1.5, 12), [84, 12]]], 0, 2.4);
    k.box("panel", 72, 10.6, 9, 35, 23, 1, 0, 0);
    k.loft("panel", "xy", [[84, 32.4], ...arc(84, 22.2, 10.2, PI / 2, PI * 1.5, 12), [84, 12]], 2.4, [[91, 30], ...arc(91, 22.2, 7.8, PI / 2, PI * 1.5, 12), [91, 14.4]], 9, true);
    k.box("xBlack", 1, 1, 2, W - 2, 1.4, 14, 0.2, 0);
    k.box("xBlack", 1, H - 2.4, 2, W - 2, 1.4, 14, 0.2, 0);
  },
  // drive on its carrier: orange strip, two lights, honeycomb, label. flat = it lies on its side
  xdrive(k, p, uv) {
    const flat = p.opt.flat,
      [w, h, D] = flat ? [p.size[1], p.size[0], p.size[2]] : p.size,
      o = uv.own,
      wy = 17.6,
      wh = h - 30.6; // window of the honeycomb
    if (flat) k.push({ at: [h, 0, 0], rz: PI / 2 });
    k.sheet("xBlack", "xy", rect(0, 0, w, h - 3.4), [rect(3.4, wy, w - 5.2, wh)], 0.4, 3);
    k.box("xOrange", 0.2, h - 3.2, 0, w - 0.4, 2.8, 4, 0.4);
    k.box("xBlack", 0.2, 0.2, 0, w - 0.4, 14.4, 1, 0.4, 0);
    k.chip("dark", 0.4, 15, 0.34, w - 0.8, 0.5, 0.2);
    k.chip("dark", 0.4, h - 11.4, 0.34, w - 0.8, 0.4, 0.2);
    k.box("dark", 3.2, wy - 0.4, 7, w - 4.8, wh + 0.8, 0.6, 0, 0);
    k.sheet("xMesh", "xy", rect(5.9, wy, w - 7.6, wh), hexes(5.9, wy + 0.3, w - 7.6, wh, 4.5, 2.32), 2.2, 0.5, { solid: false });
    for (const q of [0.33, 0.68]) k.box("xBlack", 5.8, wy + wh * q, 1.6, w - 7.4, 1.5, 1.2, 0.3, 0);
    k.box("black", 3.4, wy, 2.6, 2.6, wh, 3, 0.3, 0);
    for (const [m, y] of [
      ["ledGreen", 8.2],
      ["xAmber", 5.2],
    ])
      k.chip(m, 4.4, h - 11.4 - y, 2.4, 1, 1, 0.3);
    k.label("front", w / 2, h - 7.2, 0.36, 3, 2.4, o.tri);
    if (flat) k.label("front", w / 2, 7.5, -0.04, 12.6, 13, o.diskh);
    else k.label("front", w / 2, 7.5, -0.04, 13, 12.6, o.disk);
    // the drive behind it
    k.box("black", 0.6, 1.4, 4, w - 1.2, h - 4, 3, 0.3);
    k.box("alu", 1, 2, 8, w - 2, h - 4.4, D - 8, 0.6);
    if (flat) k.pop();
  },
  // panel over a group of empty bays: honeycomb, and a square hollow to pull it out
  xfiller(k, p) {
    const [W, H, D] = p.size,
      c = W / 2,
      pitch = 4.5,
      field = [5.2, 4.6, W - 10, H - 9.6],
      top = field[1] + 5 * pitch * 0.866; // above the hollow, between two rows of holes
    for (const [x, w] of [
      [0, c - 12],
      [c + 12, c - 12],
    ])
      comb(k, "xBlack", "xy", [x, 0, w, top], [x ? c + 13.4 : field[0], field[1], c - 18.6, 5 * pitch * 0.866], pitch, 1.9, 0.6, 1.6);
    comb(k, "xBlack", "xy", [0, top, W, H - top], [field[0], top, field[2], H - 5 - top], pitch, 1.9, 0.6, 1.6);
    k.sheet("xBlack", "xy", rect(c - 12, 0, 24, top), [rect(c - 11.4, 2.4, 22.8, top - 3)], 0.6, 1.6, { solid: false });
    for (const y of [0, H - 1.4]) k.box("xBlack", 0, y, 1, W, 1.4, D - 1, 0.3, 0);
    for (const x of [0, W - 1.4]) k.box("xBlack", x, 0, 1, 1.4, H, D - 1, 0.3, 0);
    k.box("blackMat", c - 12, 1.8, 12, 24, 23, 1, 0, 0);
    for (const x of [c - 12.4, c + 11.4]) k.box("xBlack", x, 2, 2, 1, top - 2, 11, 0.2, 0);
    k.box("xBlack", c - 12, top - 0.6, 2, 24, 1, 11, 0.2, 0);
    k.box("dark", 1.6, 1.6, D - 3, W - 3.2, H - 3.2, 1, 0, 0);
    k.solid(0, 0, 0.6, W, H, D);
  },
  // ---------------------------------------------------------------- behind the drives
  // beam over the drive cage with its blue latches, plates between the drives, tray over the DVD drive
  xcage(k, p) {
    const y = 78;
    k.sheet(
      "steelLight",
      "xz",
      [[3, 87], [300, 87], [300, 126], [286, 126], [280, 121], [238, 121], [230, 126], [152, 126], [142, 121], [92, 121], [84, 126], [3, 126]],
      [rrect(148, 104, 3, 12, 1, 2), rrect(160, 104, 3, 12, 1, 2), circle(150, 95, 2.2, 12), circle(161, 95, 2.2, 12), circle(16, 95, 1.8, 10), circle(292, 95, 1.8, 10)],
      y,
      1.2,
    );
    k.box("steelLight", 3, y - 14, 86.6, 297, 15, 1.2, 0.3);
    k.box("steelLight", 3, y - 5, 125.6, 80, 6, 1, 0.3, 0);
    for (const x of [46, 122, 188, 261]) {
      k.prism("xBlue", "xz", rrect(x - 19, 90, 38, 15, 1.6, 3), y + 1, 2.6, 0.5, 0.6);
      k.prism("xBlue", "xz", [[x - 10, 103], [x + 10, 103], [x + 10, 141], [x + 7, 144.6], [x + 3.4, 142], [x, 141], [x - 3.4, 142], [x - 7, 144.6], [x - 10, 141]], y + 1.4, 3.4, 0.5, 0.6);
      k.box("nickel", x - 4.6, y + 4.7, 118, 9.2, 0.3, 4.4, 0.1, 0);
      k.box("dark", x - 1.6, y + 4.9, 119.6, 3.2, 0.2, 2.8, 0, 0);
      for (const a of [-8, 8]) screw(k, x + a, y + 3.6, 97, "y", 1, 2.4);
      // foot that holds the backplane
      k.box("xBlue", x - 5, y - 12, 128, 10, 14, 3, 0.5, 0);
    }
    for (const x of [11.4, 154.8, 297.6]) k.box("steelLight", x, 1.2, 10, 1, y - 1.4, 114, 0.2);
    k.box("steelLight", 12, 3.6, 10, 285, 1, 112, 0.2);
    // on the right: plate over the DVD drive, a box for the tape drive, the notch for the cables
    k.sheet("steelLight", "xz", [[298.8, 14], [441, 14], [441, 152], [352, 152], [352, 140], [298.8, 140]], [circle(312, 60, 3, 14), circle(330, 122, 2.4, 12)], 65.4, 1.2);
    k.box("steelLight", 366, 66.6, 44, 74, 5.4, 92, 0.6);
    for (const [x, z] of [
      [382, 116],
      [418, 116],
      [428, 110],
    ]) {
      k.cyl("dark", x, 72, z, 2.6, 0.1, "y", 14);
      k.cyl("nickel", x, 72, z, 3.6, 0.2, "y", 14, 3.4);
    }
    k.box("steelLight", 299.6, 47.4, 12, 141, 1, 138, 0.2);
    k.box("steelLight", 439.6, 48, 12, 1.2, 24, 140, 0.2);
    k.box("blackMat", 342, 66.6, 62, 16, 9, 13, 1);
    // the bay under it is empty, its rear wall is open
    for (const x of [299.6, 438.4]) k.box("steelLight", x, 1.2, 12, 1.2, 46, 138, 0.2);
    // ribs of the floor
    for (const z of [160, 186]) k.prism("steelLight", "xz", rrect(60, z, 320, 5, 2.5, 4), 1.1, 0.9, 0.8, 0, 1);
  },
  // black block with openings that keeps the air of the empty bays even
  xairblock(k, p) {
    const [W, H, D] = p.size,
      holes = [];
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) holes.push(rrect(6 + i * 10.6, 6 + j * 10.2, 7.8, 7.4, 1, 1));
    tiled(k, "blackMat", "xy", [[0, 0, W / 2, H], [W / 2, 0, W, H]], holes, D - 2, 2);
    for (const x of [0, W - 1.6]) k.box("blackMat", x, 0, 0, 1.6, H, D, 0.3);
    k.box("blackMat", 0, H - 1.4, 0, W, 1.4, D, 0.3);
    k.box("dark", 1, 1, 1, W - 2, H - 2, 1, 0, 0);
  },
  xbackplane(k, p) {
    const [W, H] = p.size,
      { first, pitch, plugs, flat } = p.opt,
      n = 8;
    k.sheet("pcb", "xy", rect(0, 0, W, H), [rrect(W / 2 - 14, H - 9, 9, 5, 1), rrect(W / 2 + 26, H - 9, 9, 5, 1)], 0, 1.6);
    if (!flat) for (let i = 0; i < n; i++) k.box("black", first + i * pitch - 2.6, 10, -7, 5.2, 42, 7, 0.4);
    for (const x of plugs) {
      k.push({ at: [x, flat ? 4 : H - 28, 7], rx: 0 });
      sasPlug(k);
      k.pop();
    }
    k.box("ivory", W * 0.5 - 6, H - 18, 1.6, 14, 12, 9, 0.5);
    k.chip("dark", W * 0.5 - 4, H - 6.04, 3.4, 10, 0.08, 5);
    const r = rng(6);
    for (let i = 0; i < 44; i++) k.chip(r() < 0.6 ? "chip" : "xTan", 4 + r() * (W - 9), 3 + r() * (H - 9), 1.6, 2, 1.2, 0.7);
    k.box("chip", W * 0.3, H * 0.4, 1.6, 11, 11, 1.4, 0.2, 0);
    k.box("chip", W * 0.72, H * 0.3, 1.6, 9, 9, 1.4, 0.2, 0);
  },
  // ---------------------------------------------------------------- fans of the 2U server
  xfanframe(k, p, uv) {
    const { lefts, width, z, depth } = p.opt,
      last = lefts.length - 1,
      n = lefts.length;
    k.box("steelLight", 4, 1.2, z - 4, p.size[0] - 8, 1.2, depth + 8, 0.3);
    lefts.forEach((x, i) => {
      // the gap between two fans: a black post with the socket of the fan
      const from = i ? lefts[i - 1] + width : 3.4,
        w = x - from;
      k.box("blackSoft", i ? from + 0.8 : from, 2.4, z + 6, w - (i ? 1.6 : 0.8), 70, 9, 0.6);
      k.box("blackSoft", i ? from + 0.8 : from, 2.4, z + depth - 14, w - (i ? 1.6 : 0.8), 70, 9, 0.6);
      k.box("blackSoft", x - 3.4, 2.4, z + 15, 2.6, 74, depth - 29, 0.4);
      k.label("top", x - Math.min(w, 11) / 2, 72.45, z + 10.5, 8, 4, uv.own["f" + (n - i)]);
    });
    const e = lefts[last] + width;
    k.box("blackSoft", e + 0.8, 2.4, z + 6, 5, 70, depth - 12, 0.6);
  },
  xfan2(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      cy = 39,
      z0 = 8,
      z1 = D - 8;
    // walls
    for (const x of [0.6, W - 2.4]) k.box("xBlack", x, 0, z0, 1.8, H, z1 - z0, 0.4);
    for (const z of [z0, z1 - 1.8]) k.sheet("xBlack", "xy", rect(0.8, 0.4, W - 1.6, H - 0.8), [circle(c, cy, 37.4, 40)], z, 1.8, { solid: false });
    k.box("xBlack", 1, 0, z0, W - 2, 1.6, z1 - z0, 0.3);
    for (const z of [z0, z1 - 5]) k.box("xBlack", 1, H - 3.4, z, W - 2, 3.4, 5, 0.4);
    // orange lips one lifts the fan by
    const lip = (z, s) => [[2, z], ...Array.from({ length: 13 }, (_, i) => [2 + ((W - 4) * (i + 0.5)) / 13, z + s * 7.4 * Math.sin((PI * (i + 0.5)) / 13)]), [W - 2, z]];
    k.prism("xOrange", "xz", lip(z0 + 0.2, -1), H - 4.6, 4.2, 0.6);
    k.prism("xOrange", "xz", lip(z1 - 0.2, 1), H - 4.6, 4.2, 0.6);
    // round housing seen from above, with its ribs and the catch in the middle
    k.prism("blackSoft", "xy", arc(c, cy, 37.6, PI * 0.18, PI * 0.82, 16), z0 + 5, z1 - z0 - 10, 0.4, 0.8);
    k.solid(2, 2, z0 + 2, W - 4, 60, z1 - z0 - 4, 0.8);
    for (const s of [-1, 1])
      for (const z of [z0 + 10, z1 - 18]) {
        k.push({ at: [c + s * 25, cy + 27.4, z], rz: -s * 0.72 });
        k.box("blackSoft", -4.6, 0, 0, 9.2, 5.4, 1.2, 0.2, 0);
        k.pop();
      }
    k.box("grey", c - 20, H - 3.4, D / 2 - 0.5, 13, 1.4, 1, 0.2, 0);
    k.box("grey", c - 7.4, H - 2.4, D / 2 - 6, 1, 1, 6.4, 0.2, 0);
    k.box("grey", c + 7, H - 2.4, D / 2, 14, 1, 1, 0.2, 0);
    k.box("blackSoft", c - 7, cy + 36, D / 2 - 6, 15, H - cy - 37, 12, 0.4, 0);
    k.label("top", c + 1, H - 0.96, D / 2, 11.4, 10, uv.own.fan);
    k.box("black", 2, H - 13, D / 2 - 7, 8, 9, 13, 0.6, 0);
    for (const [m, q] of [
      ["cableBlue", 0],
      ["xBrown", 1.4],
      ["wire", 2.8],
    ])
      k.tube(m, [[4 + q, H - 8, D / 2 + 4], [5 + q, H - 5, D / 2 + 13], [4 + q, H - 9, z1 - 6]], 0.6, { seg: 5, step: 5, occ: 0 });
    // guard: hub, rings and bent spokes, on both sides
    for (const [z, hub] of [
      [z0 - 0.2, 19.6],
      [z1 - 1.6, 19.6],
    ]) {
      k.cyl("blackSoft", c, cy, z, hub, 1.8, "z", 34, hub);
      for (const r of [25.4, 31.4])
        k.sheet("blackSoft", "xy", circle(c, cy, r + 0.7, 32), [circle(c, cy, r - 0.7, 32)], z + 0.3, 1.2, { solid: false });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2;
        k.tube("blackSoft", [0, 0.5, 1].map((q) => [c + Math.cos(a + q * 0.5) * (19 + q * 18.8), cy + Math.sin(a + q * 0.5) * (19 + q * 18.8), z + 0.9]), 0.8, { seg: 4, step: 7, occ: 0 });
      }
    }
  },
  // ---------------------------------------------------------------- memory and processors
  xdimm(k, p, uv) {
    const [W, , D] = p.size,
      { color, filled } = p.opt,
      c = W / 2;
    k.box(color, 0.4, 0, 4, W - 0.8, 7.4, D - 8, 0.4);
    for (const s of [0, 1]) {
      const z = s ? D - 9 : 1;
      k.box(color, 0.5, 0, z, W - 1, 13, 8, 0.6);
      k.box(color, c - 2.2, 12, s ? D - 6.6 : 1.2, 4.4, 10.4, 5.4, 0.7, 0.7);
      k.box(color, c - 2.8, 20.4, s ? D - 7.4 : 0.4, 5.6, 4, 7, 0.8, 0.7);
    }
    if (!filled) {
      k.chip("dark", c - 0.9, 7.42, 10, 1.8, 0.06, D - 20);
      return;
    }
    const L = 133.35,
      z0 = (D - L) / 2;
    k.box("pcbDimm", c - 0.65, 3.6, z0, 1.3, 30.6, L, 0.12);
    for (const s of [-1, 1]) {
      const x = s < 0 ? c - 1.85 : c + 0.65;
      for (let i = 0; i < 9; i++) if (i !== 4) k.chip("chip", x, 13.4, z0 + 5 + i * 13.9, 1.2, 11.4, 9.6);
      k.chip("chip", x, 15, z0 + 60, 1.2, 8, 13);
      k.chip("gold", s < 0 ? c - 0.72 : c + 0.62, 7.4, z0 + 5, 0.1, 1.6, L - 10);
    }
    k.label("left", c - 1.95, 22.6, z0 + 36, 36, 12, uv.own.dimm);
  },
  // fins along the air, a big sticker on top, a steel frame with a lever that locks it
  xsink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      fins = p.opt.fins,
      a = 12,
      d = D - 24; // the block of fins
    k.sheet("nickel", "xz", rrect(-0.4, 0, W + 0.8, D, 2, 2), [rect(6, a + 4, W - 12, d - 8)], 1, 1.6);
    for (const z of [2, D - 9]) k.box("nickel", 6, 2.4, z, W - 12, 4.4, 7, 0.6);
    for (const x of [6.4, W - 6.4]) for (const z of [6, D - 6]) screw(k, x, 6.6, z, "y", 1, 3.4);
    k.box("nickel", 2, 2, a - 1, W - 4, 5, d + 2, 0.6);
    for (let i = 0; i < fins; i++) k.box("alu", 1.6 + (i * (W - 4.1)) / (fins - 1), 6.8, a, 0.9, H - 7, d, 0.2, 0);
    k.box("alu", 1, H - 1.2, a, W - 2, 1, 6, 0.2, 0);
    k.box("alu", 1, H - 1.2, a + d - 6, W - 2, 1, 6, 0.2, 0);
    k.box("nickel", 1, H * 0.45, a - 0.6, W - 2, 2, 1.6, 0.4, 0);
    k.solid(1, 6, a, W - 2, H - 6, d);
    k.label("top", c - 1, H + 0.06, a + d / 2 + 2, W - 9, d - 16, uv.own.push);
    // lever with the blue tip, along the right side
    k.tube("nickel", [[W - 8, 12, D - 6], [W + 0.6, 12, D - 8], [W + 1.2, 9, D * 0.5], [W + 0.4, 7, 4], [W - 3, 8, -10]], 1.3, { seg: 7, step: 9, tension: 0.2 });
    k.prism("xBlue", "xz", circle(0, 0, 1, 18).map(([x, z]) => [W - 6 + x * 9, -15 + z * 5]), 7, 2.6, 0.6, 0.5);
  },
  // black heatsink on the chipset
  xpins(k, p) {
    const [W, H, D] = p.size,
      { mat, nx, nz } = p.opt;
    k.box(mat, 0, 0, 0, W, 4, D, 0.4);
    const a = W / nx,
      b = D / nz;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        k.box(mat, i * a + a * 0.24, 4, j * b + (nz > 1 ? b * 0.16 : 0.5), a * 0.52, H - 4, nz > 1 ? b * 0.68 : D - 1, nz > 1 ? 0 : 0.2, 0);
    k.solid(0, 0, 0, W, H, D, 0.85);
    for (const [x, z] of p.opt.feet || []) {
      k.box(mat, x - 4, 0, z - 4, 8, 2.4, 8, 1.6, 0);
      k.cyl("nickel", x, 2.4, z, 2.4, 5, "y", 12);
    }
  },
  // blue handle one lifts the system board by
  xhandle(k, p) {
    const [W, H, D] = p.size,
      c = W / 2;
    k.cyl("nickel", c, 0, D / 2, 4, H - 6, "y", 14);
    k.box("xBlue", c - 5, 0, D / 2 - 5, 10, 4, 10, 0.8);
    k.prism("xBlue", "xz", [...arc(9, D / 2, 9, PI / 2, PI * 1.5, 8), [c - 6, D / 2 - 7], [c - 5, 0], [c + 5, 0], [c + 6, D / 2 - 7], ...arc(W - 9, D / 2, 9, -PI / 2, PI / 2, 8), [c + 5, D / 2 + 7], [c - 5, D / 2 + 7]], H - 6, 6, 1.6, 0.8);
    k.cyl("dark", c, H - 0.02, D / 2, 2.6, 0.06, "y", 14);
  },
  // the second handle of the 1U board, upright beside the fans
  xgrip(k, p) {
    const [W, H, D] = p.size;
    k.box("xBlue", W / 2 - 3, 0, D / 2 - 6, 6, H - 6, 12, 0.8);
    k.prism("xBlue", "xz", rrect(0, 0, W, D, 4, 5), H - 7, 7, 1.4, 0.8);
    k.cyl("dark", W / 2, H - 0.02, D / 2, 3.6, 0.06, "y", 18);
  },
  // coin battery that stands on its edge in a blue clip
  xbattery(k, p) {
    const [W, H, D] = p.size;
    k.box("black", 0, 0, 0, W, 8, D, 0.6);
    k.cyl("nickel", W / 2 - 1.7, 11.6, D / 2, 10, 3.2, "x", 30, 10, 1);
    k.box("xBlue", W - 1.6, 2, D / 2 - 4, 1.6, H - 2, 8, 0.5);
    k.box("xBlue", W / 2 - 2, H - 3, D / 2 - 4, W / 2 + 2, 2, 8, 0.5, 0);
  },
  // ---------------------------------------------------------------- expansion
  // cage of the first riser of the 2U server: black frame under the lid, the card with its three slots
  xriser(k, p, uv) {
    const o = uv.own,
      Y = 83.4;
    // riser card, standing in its socket
    k.sheet("pcb", "zy", [[553, 9], [702, 9], [702, 24], [712, 30], [712, 74], [553, 74]], [], 301.5, 1.6);
    for (const [y, d] of [
      [66, 90],
      [46, 90],
      [26, 90],
    ]) {
      k.box("black", 303.1, y - 4, 576, 11, 8, d, 0.5);
      k.chip("dark", 314.06, y - 0.9, 579, 0.08, 1.8, d - 6);
      k.box("ivory", 303.1, y - 3, 576 + d, 10, 6, 5, 0.6, 0);
    }
    for (const y of [36, 56]) k.box("chip", 303.1, y - 3, 690, 1.4, 8, 9, 0.2, 0);
    // plate towards the rear: black edge, honeycomb in the middle
    const win = rect(310, 680, 98, 40);
    k.sheet("xBlack", "xz", [[289, 669], [418, 669], [418, 724], [412, 729], [404, 729], [398, 726], [308, 726], [302, 729], [289, 729]], [win], Y, 1.2);
    comb(k, "steelLight", "xz", [309, 679, 100, 42], [311, 681, 96, 38], 6.3, 2.65, Y - 0.8, 0.8);
    k.solid(309, Y - 0.8, 679, 100, 0.8, 42);
    k.prism("xBlue", "xz", arc(353, 726, 8, PI, PI * 2, 12), Y + 1.1, 0.4, 0.1, 0);
    k.label("top", 300, Y + 1.24, 706, 22, 40, o.adapter);
    for (const z of [691.2, 699.6, 708]) k.cyl("dark", 298.6, Y + 1.2, z, 1.6, 0.06, "y", 12);
    // arm on the left with the slide for longer cards
    k.box("steelLight", 288, Y - 1, 566, 31, 1.6, 104, 0.3);
    k.label("top", 303.6, Y + 0.65, 615, 28, 100, o.length);
    k.prism("black", "xz", rrect(309, 574, 5.4, 22, 2.7, 5), Y + 0.5, 0.3, 0.1, 0);
    for (const z of [582, 650]) screw(k, 297, Y + 0.7, z, "y", 1, 3.6, "xBlue");
    // arm at the front, with the white arrow
    k.sheet("xBlack", "xz", [[288, 540], [434, 540], [437, 543], [437, 567], [434, 570], [326, 570], ...arc(326, 577, 7, PI * 1.5, PI, 5), [319, 584], [288, 584]].reverse(), [], Y, 1.2);
    k.prism("xBlue", "xz", arc(303, 540.4, 9, 0, PI, 12), Y + 1.1, 0.4, 0.1, 0);
    k.label("top", 420, Y + 1.24, 555, 12, 24, o.arrow);
    // walls of the cage: left one beside the card, front one with the blue catches
    k.sheet("steelLight", "zy", [[541, 40], [560, 20], [728, 20], [728, Y], [541, Y]], [rrect(570, 30, 40, 30, 3), rrect(630, 30, 50, 30, 3)], 289, 1);
    k.sheet("steelLight", "xy", rect(316, 60, 119, Y - 60.6), hexes(372, 68, 58, 14, 6, 2.5), 539.4, 1);
    k.box("steelLight", 316, 60, 518, 119, 1.2, 22, 0.3);
    k.box("steelLight", 316, 61, 518, 119, 7, 1, 0.3);
    k.box("xBlue", 332, 72, 536.6, 34, 7, 3, 0.7);
    for (const x of [322, 362]) k.box("xBlue", x, 63, 532, 9, 9, 7, 0.7);
    for (const x of [326, 352, 378]) k.box("dark", x, 63, 517.9, 8, 4, 0.2, 0, 0);
    k.box("steelLight", 434, 44, 541, 1.2, Y - 44, 32, 0.3);
    // brackets that close the slots
    for (const y of [72, 52, 32]) k.box("steelLight", 300, y - 8.6, 727, 118, 0.8, 2, 0.2, 0);
  },
  xpsucage(k, p, uv) {
    const [W, H, D] = p.size;
    k.sheet("xZinc", "xz", rect(0, 0, W, D), [circle(W - 12, D - 14, 2.4, 14), circle(12, 14, 1.8, 12)], H - 1.2, 1.2);
    for (const x of [0, W - 1.2]) k.box("xZinc", x, 0, 0, 1.2, H - 1, D, 0.3);
    k.box("xZinc", 1, H / 2 - 0.6, 0, W - 2, 1, D, 0.2);
    k.sheet("xZinc", "xy", rect(1, H - 8, W - 2, 7.4), Array.from({ length: 13 }, (_, i) => rect(4 + i * 6.4, H - 6.6, 4.4, 4)), 0, 1, { solid: false });
    k.label("top", W / 2, H + 0.05, D * 0.48, 60, 128, uv.own.remove);
  },
  // block behind the power supplies: it takes the current to the board and to the drives
  xpower(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("blackMat", 0, 0, 18, W, H, D - 18, 1);
    k.box("blackSoft", 2, 0, 0, W - 8, 20, 19, 0.8);
    for (let i = 0; i < 12; i++) k.chip("dark", 3.4 + i * 7.2, H - 0.02, 21, 4.6, 0.06, 6);
    for (let i = 0; i < 12; i++) k.chip("dark", 3.4 + i * 7.2, H - 0.02, 29, 4.6, 0.06, 2.6);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) k.chip("dark", 5 + i * 7.6, 26 + j * 10, 17.94, 4.6, 6, 0.1);
    for (let i = 0; i < 9; i++) k.chip("xBlue", 24 + i * 6, H, 25, 3, 1.4, 2.4, 0.3);
    screw(k, 34, H, 42, "y", 1, 3.4);
    screw(k, 26, 20, 9, "y", 1, 3);
    k.label("top", 54, H + 0.06, 39, 20, 7, uv.own.powerc);
    k.label("top", 62, 20.06, 9, 20, 7, uv.own.powerc);
  },
  xpsu(k, p, uv) {
    const [W, H, D] = p.size,
      o = uv.own;
    k.box("steelLight", 0.4, 0.4, 14, W - 0.8, H - 0.8, D - 38, 0.5);
    for (const y of [0.4, H - 1.4]) k.box("steelLight", 0.4, y, D - 25, W - 0.8, 1, 24.6, 0.2);
    for (const x of [0.4, W - 1.4]) k.box("steelLight", x, 0.4, D - 25, 1, H - 0.8, 24.6, 0.2);
    k.box("blackMat", 6, 6, 0, W - 12, 24, 14, 0.6);
    // from here on the face, seen from the rear: x from its left edge
    rear(k, W, 0, D, () => {
      const cx = 23.6,
        cy = H / 2;
      k.sheet("blackMat", "xy", rrect(0.4, 0.4, 47.6, H - 0.8, 0.8, 2), [circle(cx, cy, 18.4, 34)], 0, 1.4, { solid: false });
      k.sheet("steelLight", "xy", rrect(48, 0.4, W - 48.4, H - 0.8, 0.8, 2), [rect(51, 4, 19, 30.4)], 0, 1.4);
      for (const x of [51, 69]) k.box("blackMat", x, 4, 1, 1, 30.4, 10, 0, 0);
      k.box("dark", 1, 1, 22, W - 2, H - 2, 1, 0, 0);
      // fan, its hub with the power it gives
      for (let i = 0; i < 7; i++) {
        k.push({ at: [cx, cy, 5], rz: (i / 7) * PI * 2 });
        k.push({ at: [9, 0, 0], rx: 0.7 });
        k.chip("black", 0, -0.4, 0, 9, 0.8, 12);
        k.pop();
        k.pop();
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + 0.78;
        k.push({ at: [cx, cy, 0.4], rz: a });
        k.chip("blackMat", 10, -1.2, 0, 9, 2.4, 2);
        k.pop();
      }
      k.cyl("black", cx, cy, 0.2, 11.6, 14, "z", 30);
      k.label("front", cx, cy, 0.14, 22, 22, o.watt);
      for (const x of [5.4, 40.4]) for (const y of [4.6, H - 4.6]) screw(k, x, y, 0, "z", -1, 2.9);
      k.tube("red", [[33, 9, 2.4], [37, 7, 1.6], [41, 8, 2.4]], 0.6, { seg: 5, step: 3, occ: 0 });
      k.tube("yellow", [[33, 7.4, 2.4], [37, 5.4, 1.6], [41, 6.4, 2.4]], 0.6, { seg: 5, step: 3, occ: 0 });
      // handle
      for (const y of [3, H - 8]) k.box("blackMat", 43, y, -9, 4.6, 5, 9.4, 1);
      k.box("blackMat", 42.6, 3, -13.6, 5.4, H - 6, 5.4, 2);
      // inlet of the mains cable, standing
      k.sheet("black", "xy", rrect(50, 3, 21, 32.4, 0.8, 2), [[[53.6, 6], [66, 6], [68.6, 9], [68.6, 29.4], [66, 32.4], [53.6, 32.4]]], -2.2, 3.4);
      k.box("blackMat", 52, 5, 10, 18, 28.6, 1, 0, 0);
      for (const [x, y] of [
        [57, 11],
        [61.6, 18.4],
        [57, 25.8],
      ])
        k.box("nickel", x, y, 0.4, 4.6, 1.8, 9, 0.2, 0);
      // lights with their names, orange catch
      ["ledGreen", "ledGreen", "xAmber"].forEach((m, i) => {
        k.cyl("blackMat", 73.8, H - 7 - i * 6.6, -0.5, 1.9, 0.8, "z", 14);
        k.cyl(m, 73.8, H - 7 - i * 6.6, -0.7, 1.2, 0.4, "z", 12);
      });
      k.label("front", 79.6, H - 13.8, -0.04, 6.4, 18.6, o.acdc);
      k.prism("xOrange", "xy", rrect(71.8, 1.4, 5.6, 16.6, 1.2, 3), -7, 7.6, 0.6);
      k.box("grey", 77.8, 3, -0.8, 5.4, 11.6, 1.4, 0.4, 0);
    });
  },
  // ---------------------------------------------------------------- rear
  // sockets that look to the rear. ports: [kind, x, y], measured from the corner of the part
  xport(k, p) {
    const [W, H, D] = p.size;
    for (const [kind, x, y] of p.opt.ports)
      port(k, x, y, D, 1, () => {
        if (kind === "net") rj45(k);
        else if (kind === "usb") usbA(k, "black");
        else dsub(k, kind === "video" ? 15 : 9, kind === "video" ? "xVga" : "black");
      });
    k.box("nickel", 0.6, 0, 0, W - 1.2, H, D - (p.opt.ports[0][0] === "usb" ? 11 : 15), 0.4);
    k.solid(0, 0, 0, W, H, D);
  },
  xrear2(k, p, uv) {
    const o = uv.own,
      Z = p.size[2],
      z0 = Z - 1.2,
      e = Z + 0.05,
      m = "xZinc",
      top = 84.6;
    // strip with the ports of the board
    k.sheet(
      m,
      "xy",
      rect(122.6, 0, 319.4, 21),
      [
        rect(397.6, 2.4, 33.6, 14.2),
        rect(342.6, 2.4, 33.6, 14.2),
        rect(319, 2.4, 16.8, 14.2),
        rect(277.4, 5.9, 29.2, 10.6),
        rect(236.4, 4.5, 29.2, 10.6),
        rect(163.4, 5.4, 32.4, 11.6),
        ...row(387.4, 5, 3, 0, 4.4, 1.7),
        ...row(217, 6, 4, 3.8, 0, 1.6),
        ...row(217, 14.6, 4, 3.8, 0, 1.6),
        ...hexes(125, 3, 14, 17, 4.6, 1.9),
      ],
      z0,
      1.2,
      { solid: false },
    );
    k.solid(122.6, 0, z0, 319.4, 21, 1.2);
    k.box("dark", 124, 1, Z - 5, 316, 19, 0.6, 0, 0);
    // opening of the 10 Gb card, closed
    k.sheet(m, "xy", rect(161, 4, 37, 14.4), hexes(164, 5.6, 31, 11.4, 3.8, 1.5), Z - 0.1, 0.7, { solid: false });
    k.cyl("grey", 207, 11, Z, 3.4, 0.4, "z", 18);
    k.cyl("xBlue", 151.6, 11, Z, 5.2, 5, "z", 22, 4.8);
    screw(k, 151.6, 11, Z + 5, "z", 1, 3);
    // column with the USB ports, and the vent beside the power supplies
    k.sheet(m, "xy", rect(92.6, 0, 30, top), [...hexes(93.4, 4, 15, 28, 4.9, 2), ...hexes(100, 56, 14, 26, 4.9, 2), rect(110.4, 4.4, 11.6, 33.6), ...row(118.4, 46, 3, 0, 12.6, 2.2, 14)], z0, 1.2);
    k.label("back", 95.6, 44, e, 9.4, 21, o.order);
    // slots of the first riser: three plates in a steel frame
    k.sheet(m, "xy", rect(298, 21, 125, top - 21), [rect(302, 24, 117, 58)], z0, 1.2, { solid: false });
    k.solid(298, 21, z0, 125, top - 21, 1.2);
    for (const y of [72, 52, 32]) {
      k.sheet(m, "xy", rect(302, y - 9.4, 117, 18.6), hexes(319, y - 6.4, 72, 13, 5.2, 2.15), Z - 2.4, 1, { solid: false });
      k.prism(m, "xy", rrect(313, y - 8.2, 84, 1.6, 0.8, 3), Z - 1.5, 0.7, 0.4, 0);
      k.prism(m, "xy", rrect(313, y + 6.6, 84, 1.6, 0.8, 3), Z - 1.5, 0.7, 0.4, 0);
      k.box("nickel", 303, y - 6.6, Z - 1.4, 9.6, 13.4, 1.8, 0.4, 0);
      k.chip("dark", 306, y - 5, Z + 0.4, 0.5, 10, 0.05);
    }
    for (const y of [62, 42]) k.box(m, 302, y - 0.7, Z - 1.6, 117, 1.4, 1.6, 0.3, 0);
    k.box("xZinc", 417, 24, Z - 0.4, 6, 59, 1.6, 0.4);
    k.box("xBlue", 414.4, 34, Z - 0.6, 3, 7, 1.4, 0.4, 0);
    k.sheet(m, "xy", rect(423, 21, 19, top - 21), [...row(437.6, 34, 4, 0, 12.8, 2.3, 14), ...row(428.6, 24.6, 3, 4.6, 0, 1.9)], z0, 1.2);
    k.label("back", 429.4, 58, e, 7, 38, o.slots123);
    // middle column
    k.sheet(m, "xy", rect(257, 21, 41, top - 21), [...row(290, 46, 3, 0, 12.8, 2.3, 14), ...row(276, 46, 3, 0, 12.8, 2.3, 14), ...hexes(269, 23, 26, 17, 4.9, 2)], z0, 1.2);
    k.label("back", 262.4, 58, e, 7, 38, o.slots456);
    // large honeycomb where the second riser would be
    const x0 = 130,
      x1 = 257;
    k.sheet(m, "xy", rect(122.6, 21, x0 - 122.6, top - 21), row(126.4, 30, 5, 0, 12, 1.9, 12), z0, 1.2);
    k.sheet(m, "xy", rect(x0, 21, x1 - x0, top - 21), [rect(136, 23, 113, 59)], z0, 1.2, { solid: false });
    k.solid(x0, 21, z0, x1 - x0, top - 21, 1.2);
    comb(k, m, "xy", [135, 22, 115, 61], [137, 23.6, 111, 58], 5.35, 2.25, Z - 2.2, 1);
    k.box(m, x0, top - 1, Z - 20, x1 - x0, 1, 20, 0.3);
    k.prism("xBlue", "xz", arc(193.5, Z - 1, 8, PI, PI * 2, 12), top, 0.4, 0.1, 0);
    // frame around the power supplies
    k.box(m, 1.4, 0, z0, 2.4, top, 1.2, 0.3);
    k.box(m, 90, 0, z0, 2.8, top, 1.2, 0.3);
    k.box(m, 2, 42, z0, 90, 1.2, 1.2, 0.3);
    k.box(m, 2, 83.6, z0, 90, 1, 1.2, 0.3);
    k.box(m, 2, 0, z0, 90, 1, 1.2, 0.3);
    for (const [x, y] of [
      [438, 80],
      [262, 80],
      [294, 80],
      [126.4, 80],
      [438, 17.6],
    ])
      screw(k, x, y, Z, "z", 1, 2.4);
  },
  // ---------------------------------------------------------------- the 1U server
  // black frame of the front: its upper edge slopes up to the lid and is all holes
  xfront1(k, p, uv) {
    const [W, H, D] = p.size,
      o = uv.own,
      F = 38.4, // height of the face
      hole = [
        rect(6.2, 2, 286.8, 32.4),
        rect(298.4, 16, 29.2, 10.8),
        rect(343.2, 28.6, 13.6, 6.6),
        rect(363.2, 28.6, 13.6, 6.6),
        rect(341.4, 16, 81, 8.2),
        rect(295.4, 2.8, 130.2, 12.4),
        ...hexes(329.4, 17.4, 11.4, 18.6, 4.5, 1.85),
      ];
    k.sheet("xBlack", "xy", rect(0, 0.6, W, F - 0.6), hole, 2, 2, { solid: false });
    k.solid(0, F - 3, 2, W, 3, 20);
    k.solid(293, 0.6, 2, W - 293, F, 3);
    k.push({ at: [0, F - 1.2, 2.6], rx: -Math.atan((H - F) / (D - 4)) });
    comb(k, "xBlack", "xz", [0, 0, W, D - 2.6], [7, 0.8, W - 14, 19], 5.6, 2.35, 0, 1.2);
    for (const x of [6, 148, 292, 408]) {
      k.cyl("blackMat", x, 1.2, D - 7, 2.6, 0.2, "y", 18);
      k.cyl("dark", x, 1.4, D - 7, 1.3, 0.04, "y", 6);
    }
    k.pop();
    k.box("xBlack", 0, 0, 2.6, W, 1.4, D - 4, 0.4);
    for (const x of [0, W - 1.8]) k.box("xBlack", x, 1, 3.8, 1.8, F - 2.4, D - 6, 0.2);
    k.box("xBlack", 4.4, 1, 3.8, 1.8, F - 3, 18, 0.2);
    // nothing shines through the holes from inside
    k.box("dark", 2, F - 3.4, 6, W - 4, 0.6, D - 10, 0, 0);
    k.box("dark", 295, 1.6, 18, W - 297, F - 5.4, 1, 0, 0);
    k.chip("nickel", 293, 3, 2.6, 0.6, 31, 10);
    for (let i = 0; i < 4; i++) k.label("front", 13.6 + i * 71.6, 36.3, 1.96, 12, 3.2, o["b" + i * 2]);
    k.label("front", 311.4, 31.2, 1.96, 32, 4.8, o.name1);
    k.label("front", 295.3, 17.2, 1.96, 2.6, 2.3, o.mon);
    k.label("front", 360, 26.2, 1.96, 8, 3.4, o.usbh);
    k.label("front", 419.6, 31.2, 1.96, 10.6, 8.6, o.xeon);
  },
  // two backplanes behind the drives, each under a steel beam with its latch; black trays for the cables
  xbeam1(k, p, uv) {
    const y = 40;
    for (const x of [4, 150.4]) {
      k.sheet(
        "steelLight",
        "xz",
        [[0, 104], [145, 104], [145, 116], [139, 116], [139, 122], [131, 122], [131, 125], [14, 125], [14, 122], [6, 122], [6, 116], [0, 116]].map(([a, z]) => [x + a, z]),
        [circle(x + 9, 110, 2, 12), circle(x + 136, 110, 2, 12), rect(x + 70, 108.6, 6, 6)],
        y,
        1,
      );
      k.box("steelLight", x, y - 6, 104, 145, 6, 1, 0.2, 0);
      k.box("steelLight", x + 14, y - 5, 124.2, 117, 5, 0.8, 0.2, 0);
      k.prism("steelLight", "xz", rrect(x + 82, 111, 46, 5, 2.5, 4), y + 0.9, 0.7, 0.5, 0);
      k.prism("steelLight", "xz", rrect(x + 18, 111, 38, 5, 2.5, 4), y + 0.9, 0.7, 0.5, 0);
      k.prism("xBlue", "xz", arc(x + 58, 125, 7.4, PI, PI * 2, 14), y + 0.9, 0.5, 0.2, 0);
      k.box("dark", x + 70.6, y - 3, 109.2, 4.8, 1, 4.8, 0, 0);
      // hooks towards the rear
      for (const a of [20, 122]) {
        k.box("steelLight", x + a, 22, 124.6, 7, 14, 6, 0.3, 0.4);
        k.box("nickel", x + a + 1, 33, 130, 5, 3, 5, 0.6, 0);
      }
    }
    // plates between the drives and the floor of the bay
    for (const x of [5.2, 77.8, 149.4, 221, 293.4]) k.box("steelLight", x, 1.2, 4, 0.8, 32.8, 100, 0.2);
    k.box("steelLight", 294.4, 15.6, 14, 131, 0.8, 100, 0.2, 0);
    k.sheet("steelLight", "xz", [[294.4, 98], [424, 98], [424, 116], [410, 124], [300, 124], [294.4, 118]], [rrect(352, 104, 26, 10, 3, 4), circle(306, 112, 3, 14)], 30, 1);
    k.box("steelLight", 294.4, 16, 98, 1, 14, 24, 0.2, 0);
    // trays for the cables, with an arch over them
    for (const x of [24, 171]) {
      k.box("blackMat", x, 1.2, 139, 78, 3, 45, 0.8);
      k.box("blackMat", x + 4, 4.2, 142, 22, 7, 39, 1);
      k.box("blackMat", x + 54, 4.2, 146, 20, 5, 35, 1);
      k.box("blackMat", x + 28, 4.2, 162, 5, 20, 9, 0.8);
      k.box("blackMat", x + 47, 4.2, 162, 5, 12, 9, 0.8);
      k.box("blackMat", x + 26, 23, 160, 30, 3, 13, 1);
      k.box("xBlue", x + 53, 22, 163, 7, 4.4, 7, 0.8, 0.5);
      for (const [a, z] of [[14, 148], [64, 175]]) screw(k, x + a, 11.2 - (a > 40 ? 2 : 0), z, "y", 1, 3);
    }
    k.prism("steelLight", "xz", rrect(258, 144, 118, 6, 3, 4), 1.1, 0.8, 0.6, 0, 1);
    k.prism("steelLight", "xz", rrect(258, 176, 118, 6, 3, 4), 1.1, 0.8, 0.6, 0, 1);
    for (const [x, z] of [[300, 160], [340, 164], [392, 150], [14, 132], [118, 160]]) k.cyl("steelLight", x, 1.2, z, 3.4, 0.9, "y", 14, 2.6);
  },
  // steel wall in front of the fans, the partitions, the block the lid locks into
  xfanwall1(k, p, uv) {
    const { lefts, width, z, depth, gap } = p.opt;
    k.box("steelLight", 4, 1.2, z - 4, 382, 0.8, depth + 6, 0.2);
    k.sheet("steelLight", "xy", rect(4, 2, 384, 38), lefts.map((x) => circle(x + width / 2, 20.6, 18.4, 30)), z - 5.4, 1.2, { solid: false });
    k.solid(4, 2, z - 5.4, 384, 38, 1.2);
    k.box("steelLight", 4, 1.2, z - 12, 384, 1.2, 8, 0.3);
    lefts.forEach((x, i) => {
      for (const a of [x - 1.6, x + width + 0.6]) k.box("steelLight", a, 2, z - 4, 1, 30, depth - 2, 0.2, 0.7);
      for (const q of [z + 3, z + depth - 12]) for (const a of [x - 2.2, x + width + 0.2]) k.cyl("nickel", a + 1, 31.8, q, 1.5, 1.6, "y", 10, 1.1);
      k.box("blackMat", x + width / 2 - 6, 2, z - 13.6, 12, 0.6, 6, 0.2, 0);
      k.label("top", x + width / 2, 2.65, z - 10.6, 11, 5.4, uv.own["f" + (6 - i)]);
    });
    // between two fans that stand apart: a floor with the direction of the air and a blue stop
    for (const [a, b] of p.opt.floors) {
      k.box("steelLight", a + 1, 6, z - 3, b - a - 2, 0.8, depth - 6, 0.2, 0);
      const c = (a + b) / 2;
      k.prism("steelLight", "xz", [[c - 3, z + 6], [c + 3, z + 6], [c + 3, z + 28], [c + 7, z + 28], [c, z + 38], [c - 7, z + 28], [c - 3, z + 28]], 6.7, 0.7, 0.3, 0);
      k.box("steelLight", c - 9, 6.8, z + 45, 18, 12, 12, 0.4, 0.5);
      k.prism("xBlue", "xz", [[c - 10, z + 45], [c - 8, z + 48.4], [c + 8, z + 48.4], [c + 10, z + 45], [c + 10, z + 55], [c + 8, z + 52.6], [c - 8, z + 52.6], [c - 10, z + 55]], 18.6, 3, 0.5, 0.5);
      k.cyl("dark", c + 2, 7, z + 41, 1.8, 0.1, "y", 12);
    }
    const [g, w] = gap;
    k.box("steelLight", g + 1, 2, z - 3, w - 2, 28, 30, 0.4);
    k.sheet("nickel", "xz", rrect(g + 4, z - 1, w - 8, 27, 1.6, 2), [], 29.9, 1);
    for (const [a, b] of [[0.26, 5], [0.74, 5], [0.26, 20], [0.74, 20]]) k.cyl("dark", g + w * a, 30.86, z - 1 + b, 2.2, 0.1, "y", 16);
    k.cyl("nickel", g + w / 2, 30.8, z + 12, 3, 4.6, "y", 18, 2.4);
    k.box("steelLight", g + 1, 2, z + 28, w - 2, 3, 30, 0.3);
    for (const a of [g + 1, g + w - 2]) k.box("steelLight", a, 2, z + 26, 1, 20, 32, 0.2, 0);
  },
  // fan with two rotors one behind the other, held between two orange lips
  xfan1(k, p, uv) {
    const [W, H] = p.size,
      c = W / 2,
      cy = 19.2,
      R = 18;
    for (const [z, d] of [
      [9, 26],
      [37, 27],
    ]) {
      for (const q of [z, z + d - 3]) k.sheet("black", "xy", rrect(0.2, 0, W - 0.4, H - 1, 1.6, 2), [circle(c, cy, R, 34)], q, 3, { solid: false });
      // barrel between the two flanges
      for (const x of [1.4, W - 2.6]) k.box("black", x, 1, z + 2, 1.2, H - 4, d - 4, 0.3, 0);
      k.box("black", 1.6, H - 4, z + 2, W - 3.2, 1.6, d - 4, 0.4, 0.6);
      k.box("blackSoft", 6, H - 2.8, z + 5, W - 12, 1.2, d - 10, 0.3, 0);
      k.box("black", 1.6, 0.4, z + 2, W - 3.2, 1.2, d - 4, 0.3, 0);
      for (const x of [4, W - 4]) k.cyl("grey", x, H - 1.2, z + d - 7, 1.2, 6, "z", 10);
    }
    k.box("blackSoft", 1, 1, 35, W - 2, H - 3, 2, 0, 0);
    k.solid(1, 1, 9, W - 2, H - 3, 55, 0.8);
    k.label("top", c - 7.4, H - 1.52, 24, 11.4, 10, uv.own.fan, 1);
    k.label("top", c + 3, H - 1.52, 50, 25, 12, uv.own.fanlab, 1);
    // orange: a lip at the front, a frame at the rear, the arm that brings the plug to the board
    const lip = (z, s) => [[c - 11, z], [c - 9, z + s * 8], ...[-6, -3, 0, 3, 6].map((x) => [c + x, z + s * (6.6 + Math.abs(x) * 0.12)]), [c + 9, z + s * 8], [c + 11, z]];
    k.sheet("xOrange", "xy", rrect(0.4, 0.4, W - 0.8, H - 1, 1.4, 2), [circle(c, cy, R - 0.4, 34)], 6.4, 2.6, { solid: false });
    k.prism("xOrange", "xz", lip(7, -1), H - 4.4, 3, 0.7);
    k.sheet("xOrange", "xy", rrect(0.4, 0.4, W - 0.8, H - 0.4, 1.4, 2), [circle(c, cy, R - 0.4, 34)], 64, 5, { solid: false });
    k.prism("xOrange", "xz", lip(68.4, 1), H - 4.4, 3.6, 0.8);
    k.prism("xOrange", "xz", [[2, 68], [20, 68], [20, 98], [18, 100], [4, 100], [2, 98]], H - 10, 3.4, 0.6);
    for (const x of [2, 18.4]) k.box("xOrange", x, H - 7, 68, 1.6, 4, 30, 0.4, 0);
    k.box("black", 5, H - 20, 77, 11, 14, 21, 0.8, 0.6);
    for (let i = 0; i < 4; i++) k.chip("dark", 6.4 + i * 2.2, H - 6.55, 88, 1.2, 0.1, 6);
    ["cableBlue", "xTeal", "wire", "xBrown"].forEach((m, i) =>
      k.tube(m, [[c + 6, H - 2.6, 46 + i * 5], [c + 1 - i * 1.4, H - 0.9, 56 + i * 2], [12 - i, H - 1.6, 68], [7.4 + i * 2.2, H - 3.4, 80], [7.4 + i * 2.2, H - 7, 91]], 0.75, { seg: 5, step: 5, occ: 0 }),
    );
    // guard in front of the first rotor
    k.cyl("blackSoft", c, cy, 6.6, 8.2, 1.2, "z", 26, 8.2);
    k.sheet("blackSoft", "xy", circle(c, cy, 13.8, 30), [circle(c, cy, 12.6, 30)], 6.8, 1, { solid: false });
    for (let i = 0; i < 6; i++) {
      k.push({ at: [c, cy, 6.8], rz: (i / 6) * PI * 2 });
      k.chip("blackSoft", 7.6, -0.6, 0, 10.4, 1.2, 1);
      k.pop();
    }
    // struts of the motors
    for (const z of [32, 61])
      for (let i = 0; i < 5; i++) {
        k.push({ at: [c, cy, z], rz: (i / 5) * PI * 2 + 0.3 });
        k.chip("blackMat", 8, -0.9, 0, 10.4, 1.8, 1.8);
        k.pop();
      }
  },
  // ServeRAID card, lying in the connector made for it
  xraid1(k, p, uv) {
    const [W, , D] = p.size;
    k.sheet("pcb", "xz", rect(0, 0, W, D), [circle(6, 6, 2.6, 14), circle(W - 6, D - 4, 1.8, 12)], 0, 1.6);
    k.box("xBlue", W - 0.6, -5, -3, 3.4, 8, D + 4, 0.6, 0.6);
    for (const z of [4, 38]) k.box("xBlue", W - 4, 1.2, z, 5, 2.4, 9, 0.6, 0);
    // heatsink
    k.box("alu", W - 45, 1.6, 15, 40, 3, 39, 0.4);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) k.box("alu", W - 44.4 + i * 3.6, 4.6, 15.8 + j * 3.9, 2, 11, 2.4, 0, 0);
    k.solid(W - 45, 1.6, 15, 40, 14, 39, 0.8);
    // SAS plug in its cage
    k.box("nickel", 7, 1.6, 22, 19, 8, 20, 0.5);
    k.box("black", 8, 1.6, 41, 17, 6, 6, 0.4, 0);
    k.box("blackSoft", 7.6, 2.6, 6, 17.8, 9, 17, 1);
    k.box("nickel", 12, 11.4, 12, 9, 1, 13, 0.3, 0);
    for (const [x, z, w, d] of [
      [4, 48, 7, 6],
      [28, 6, 9, 7],
      [44, 4, 12, 8],
      [60, 3, 9, 9],
      [30, 40, 6, 8],
      [14, 50, 9, 5],
    ])
      chipQ(k, x, 1.6, z, w, d, 1.1);
    const r = rng(31);
    for (let i = 0; i < 40; i++) {
      const x = 2 + r() * 30,
        z = 1 + r() * (D - 4);
      if (x > 5 && x < 27 && z > 4 && z < 48) continue;
      k.chip(r() < 0.5 ? "chip" : "xTan", x, 1.6, z, 1.2, 0.8, 2);
    }
  },
  // black guide that sends the air to the power supplies, with the steps to take the board out
  xduct1(k, p, uv) {
    const o = uv.own,
      y = 32;
    k.sheet("blackMat", "xz", [[4, 482], [30, 480], [30, 466], [62, 465], [84, 466], [173, 508], [173, 520], [4, 520]], [circle(20, 496, 4.6, 18), circle(166, 513, 2.6, 14), ...[0, 1, 2, 3].map((i) => rrect(33 + i * 7.4, 468, 4, 9, 1.4, 2))], y, 1.4);
    k.prism("blackMat", "xz", [[62, 464], [86, 464], [174, 507], [174, 511], [168, 511], [62, 468]], 7, 32.6, 0.6);
    k.box("blackMat", 34, y, 478, 24, 7, 5, 0.6);
    k.box("blackMat", 4, 8, 517, 168, 24, 2.4, 0.4);
    k.box("blackMat", 4, 8, 482, 1.6, 24, 36, 0.3);
    // the sticker follows the slope
    k.label("top", 71, y + 1.45, 501.4, 81 * 0.94, 34 * 0.94, o.board1);
    k.label("top", 131, y + 1.46, 512.4, 26, 9, o.powerc);
  },
  // steel plate over the two supplies, with windows on their labels
  xpsucage1(k, p, uv) {
    const [W, , D] = p.size,
      o = uv.own,
      y = 40.5,
      wins = [
        [38, 16, 48, 54],
        [38, 106, 48, 50],
        [146, 40, 18, 20],
      ];
    k.sheet("xZinc", "xz", rect(0, 0, W, D), [...wins.map((w) => rect(...w)), circle(98, 24, 3, 16), circle(98, 142, 2.6, 16)], y, 0.7);
    // pressed areas
    const rise = (P) => k.prism("xZinc", "xz", P, y + 0.6, 0.35, 0.3, 0);
    rise(rrect(6, 16, 26, 142, 4, 5));
    rise([[90, 16], [106, 16], [110, 20], [110, 66], [106, 70], [90, 70]]);
    rise([[90, 100], [106, 100], [110, 104], [110, 154], [106, 158], [90, 158]]);
    rise([[116, 20], [120, 16], [136, 16], [140, 20], [140, 60], [146, 66], [160, 66], [164, 70], [164, 128], [160, 132], [140, 136], [136, 158], [120, 158], [116, 154]]);
    for (const x of [0, W - 1]) k.box("xZinc", x, 0.6, 0, 1, y - 0.4, D, 0.2);
    k.box("xZinc", W / 2 - 0.4, 0.6, 2, 0.8, y - 0.6, D - 4, 0.2);
    // comb of openings towards the board
    const slot = [];
    for (let i = 0; i < 27; i++) for (let j = 0; j < 5; j++) slot.push(rect(4 + i * 6.1, 3 + j * 7.2, 4.4, 5.6));
    tiled(k, "blackMat", "xy", [[1, 1, 58, 40], [58, 1, 113, 40], [113, 1, W - 1, 40]], slot, -4, 4);
    k.box("dark", 2, 1, 5, W - 4, 39, 0.6, 0, 0);
    // what one reads through the windows and across the plate
    k.label("top", 52, y + 0.02, 41, 48, 12, o.fanlab, 1);
    k.label("top", 74, y + 0.02, 55, 27, 14, o.powerc, 1);
    k.label("top", 51, y + 0.02, 131, 46, 18, o.fanlab, 1);
    k.box("dark", 78, y + 0.01, 126, 5, 0.04, 9, 0, 0);
    k.label("top", 152, y + 0.02, 53, 14, 8, o.powerc, 1);
    k.label("top", 94, y + 1.02, 72, 132, 6.4, o.when1, 1);
    k.label("top", 128, y + 1.02, 38, 28, 13, o.fanlab, 1);
  },
  // cage of slot 2, for one card of full height
  xriser2(k, p, uv) {
    const Y = 40.3,
      m = "xZinc";
    // the card stands beside the power supplies, the adapter lies in it
    k.sheet("pcb", "zy", [[553, 9], [681, 9], [681, 16], [694, 20], [694, 37], [553, 37]], [], 181.9, 1.6);
    k.box("black", 183.5, 21, 584, 11, 8.6, 92, 0.5);
    k.chip("dark", 194.46, 24.2, 587, 0.08, 2, 86);
    const win = rect(181, 681, 101, 28);
    k.sheet(m, "xz", [[174, 505], [178, 501], [220, 501], [224, 505], [224, 652], ...arc(240, 660, 16, PI, PI / 2, 7).map(([x, z]) => [x, z - 0]), [283, 676], [287, 680], [287, 712], [174, 712]], [win, circle(180, 566, 2.6, 16), circle(180, 652, 2.4, 16), circle(183, 666, 1.8, 14)], Y, 0.8);
    comb(k, m, "xz", [180, 680, 103, 30], [182, 682, 99, 26], 6.3, 2.65, Y - 0.6, 0.6);
    k.solid(180, Y - 0.6, 680, 103, 0.6, 30);
    for (const x of [191, 205]) k.prism(m, "xz", rrect(x, 514, 6, 160, 3, 5), Y + 0.7, 0.5, 0.4, 0);
    k.prism("xBlue", "xz", arc(199, 501.2, 8.4, 0, PI, 14), Y + 0.72, 0.25, 0.1, 0);
    k.label("top", 183, Y + 0.84, 594, 27, 12, uv.own.fanlab, 1);
    // flanges, blue handle, blue clip on the board
    k.box(m, 174, 20, 560, 0.8, Y - 19.6, 152, 0.2);
    k.box(m, 176, 26, 501, 46, Y - 25.6, 0.8, 0.2);
    k.box("xBlue", 186, 27, 497.4, 26, 9, 3.6, 0.8, 0.6);
    k.tube("xBlue", [[173.4, 36, 616], [170.6, 40.2, 621], [170, 40.6, 632], [170.6, 40.2, 643], [173.4, 36, 648]], 1, { seg: 8, step: 4, occ: 0 });
    for (const z of [608, 656]) screw(k, 178, Y + 0.8, z, "y", 1, 2.6);
    k.box(m, 196, 24, 709, 90, Y - 24, 0.8, 0.2);
  },
  // cage of slot 1, for a low card
  xriser1(k, p, uv) {
    const Y = 40.3,
      m = "xZinc";
    k.sheet("pcb", "zy", [[562, 9], [660, 9], [660, 16], [690, 18], [690, 38.6], [562, 38.6]], [], 418.2, 1.6);
    k.box("black", 406.6, 23, 584, 11.6, 8.6, 74, 0.5);
    k.chip("dark", 406.5, 26.4, 587, 0.08, 2, 68);
    for (let i = 0; i < 34; i++) k.chip("nickel", 419.9, 24 + (i % 2) * 4, 586 + i * 2, 1, 0.8, 0.7);
    k.sheet(m, "xz", [[385, 553], [389, 548], [413, 548], [415, 550], [415, 684], [422, 684], [422, 722], [343, 722], [343, 698], [347, 694], [364, 694], ...arc(369, 678, 16, PI / 2, 0, 7), [385, 672]], [rect(348, 699, 58, 18), rrect(410, 690, 5, 22, 2.4, 4), circle(390, 576, 2.6, 16)], Y, 0.8);
    comb(k, m, "xz", [347, 698, 60, 20], [349, 700, 56, 16], 6.3, 2.65, Y - 0.6, 0.6);
    k.solid(347, Y - 0.6, 698, 60, 0.6, 20);
    for (const x of [390, 401]) k.prism(m, "xz", rrect(x, 560, 5.4, 124, 2.7, 5), Y + 0.7, 0.5, 0.4, 0);
    k.prism("xBlue", "xz", arc(400, 548.2, 8, 0, PI, 14), Y + 0.72, 0.25, 0.1, 0);
    k.label("top", 396, Y + 1.26, 622, 26, 12, uv.own.fanlab, 1);
    k.box(m, 385, 28, 548, 28, Y - 27.6, 0.8, 0.2);
    k.box("xBlue", 408, 12, 543, 12, 18, 5, 1, 0.6);
    k.box(m, 422.4, 18, 562, 0.8, Y - 17.6, 158, 0.2);
    for (const z of [566, 704]) screw(k, 419, Y + 0.8, z, "y", 1, 2.6);
  },
  // rear of the 1U server
  xrear1(k, p, uv) {
    const o = uv.own,
      Z = p.size[2],
      z0 = Z - 1.2,
      e = Z + 0.05,
      m = "xZinc",
      top = 41.2;
    // slot 1 over the two network ports and the port of the management
    k.sheet(m, "xy", rect(346.6, 0, 80.4, top), [rect(357, 28, 50, 11.4), ...[360, 379, 398].map((x) => rect(x - 8.5, 6.6, 17, 14.2)), ...Array.from({ length: 9 }, (_, i) => rect(358.4 + i * 5.4, 22.9, 3.4, 3)), ...hexes(410.6, 8, 13, 31, 4.9, 2.05)], z0, 1.2, { solid: false });
    k.solid(346.6, 0, z0, 80.4, top, 1.2);
    k.box("nickel", 357, 28, Z - 2.6, 50, 11.4, 0.8, 0.2, 0);
    k.prism("nickel", "xy", rrect(361, 32.2, 42, 3, 1.5, 4), Z - 1.9, 0.6, 0.4, 0);
    // two ports over four USB ports
    k.sheet(m, "xy", rect(304.4, 0, 42.2, top), [...[314, 336].flatMap((x) => [rect(x - 8.5, 26.8, 17, 13.8), rect(x - 7.3, 19.5, 14.6, 6), rect(x - 7.3, 11.4, 14.6, 6.6)]), ...[14.6, 22.4, 31].map((y) => rrect(323.4, y - 1.4, 3.2, 2.8, 0.6, 1)), rect(305, 14, 1, 2)], z0, 1.2, { solid: false });
    k.solid(304.4, 0, z0, 42.2, top, 1.2);
    for (const [x, s] of [
      [351, "pci1"],
      [296.6, "pci2"],
    ]) {
      k.box("blackMat", x - 4.2, 17, Z - 0.4, 8.4, 23.6, 2, 0.4);
      k.label("back", x, 28.8, Z + 1.64, 7.8, 21.6, o[s]);
    }
    // slot 2 over the serial port, the opening of the 10 Gb card and the video port
    k.sheet(m, "xy", rect(172.6, 0, 131.8, 23.6), [rect(273.4, 9.8, 29.2, 10.6), rect(220, 8.4, 43, 13.4), rect(179.4, 9.8, 29.2, 10.6), ...row(266.6, 10, 3, 0, 4.4, 1.6)], z0, 1.2, { solid: false });
    k.sheet(m, "xy", rect(172.6, 23.6, 131.8, top - 23.6), [rect(193, 25, 97, 11.6), ...Array.from({ length: 17 }, (_, i) => rect(194 + i * 5.6, 37.6, 3.7, 2.5)), ...hexes(174.6, 24.6, 17, 14.6, 4.9, 2.05)], z0, 1.2, { solid: false });
    k.solid(172.6, 0, z0, 131.8, top, 1.2);
    k.sheet(m, "xy", rect(219, 7.6, 45, 15), hexes(222.6, 10, 38, 10.6, 3.8, 1.5), Z - 2.6, 0.8, { solid: false });
    k.box("dark", 219, 7.6, Z - 5, 45, 15, 0.6, 0, 0);
    k.box("nickel", 193, 25, Z - 2.4, 97, 11.6, 0.8, 0.2, 0);
    k.prism("nickel", "xy", rrect(199, 30, 84, 3, 1.5, 4), Z - 1.7, 0.6, 0.4, 0);
    // blue bar that holds the card
    k.box("xBlue", 192, 24.4, Z - 0.2, 98, 2.6, 2.8, 0.5, 0.6);
    for (const x of [190.6, 288]) k.box("xBlue", x, 24.4, Z - 0.2, 3.4, 11.4, 2.8, 0.5, 0.6);
    k.cyl("xBlue", 214.4, 12, Z, 4.2, 5, "z", 22, 3.9);
    screw(k, 214.4, 12, Z + 5, "z", 1, 2.6);
    // names along the lower edge
    k.label("back", 363.6, 3.2, e, 117, 5.8, o.ports);
    k.label("back", 287.4, 3.2, e, 33, 5.8, o.serial1);
    k.label("back", 194, 3.2, e, 38, 5.8, o.video1);
    // frame of the power supplies
    k.box(m, 1.6, 0, z0, 171, 0.9, 1.2, 0.2);
    k.box(m, 1.6, 40.5, z0, 171, 0.8, 1.2, 0.2);
    k.box(m, 86.6, 0.6, z0, 0.8, 40.4, 1.4, 0.2, 0);
    k.box(m, 171.4, 0.4, z0, 1.4, 40.8, 2.4, 0.3);
    for (const [x, y] of [
      [324.8, 38],
      [422.6, 4],
    ])
      screw(k, x, y, Z, "z", 1, 2.6);
  },
  // ---------------------------------------------------------------- lid
  xcover(k, p, uv) {
    const [W, H, D] = p.size,
      { edge, step, latch: q, ribs, labels, vents, lip = 5 } = p.opt,
      // the part starts at the front edge of the lid
      z = p.pos[2],
      far = z + D,
      Z = (a) => a - z;
    const outline = [[0.3, Z(edge)], [step, Z(edge)], [step, 0], [W - 0.3, 0], [W - 0.3, D], [0.3, D]],
      notch = rrect(q.x, Z(q.z), q.w, q.d, 1.6, 2);
    // the rear part is a panel of its own: it has the vents
    const back = Math.min(...vents.map((v) => v[1])) - 6;
    k.sheet("coverSteel", "xz", [...outline.slice(0, 4), [W - 0.3, Z(back)], [0.3, Z(back)]], [notch], H - 1.2, 1.2);
    k.sheet("coverSteel", "xz", rect(0.3, Z(back), W - 0.6, far - back), vents.flatMap(([a, b, w, d, nx, nz]) => rowsOf(a, Z(b), w, d, nx, nz)), H - 1.2, 1.2);
    k.box("coverSteel", 0.3, 0, Z(edge), 1.2, H - 0.6, D - Z(edge), 0.4);
    k.box("coverSteel", W - 1.5, 0, 0, 1.2, H - 0.6, D, 0.4);
    k.box("coverSteel", 0.6, H - lip - 0.4, D - 1.2, W - 1.2, lip, 1.2, 0.4);
    for (const [a, b, w, d] of ribs) k.prism("coverSteel", "xz", rrect(a, Z(b), w, d, d / 2, 6), H - 0.1, 1.5, 1.4, 0, 1);
    // black lever, blue at the end one lifts
    k.box("blackMat", q.x - 1, H - 9, Z(q.z) - 1, q.w + 2, 1.4, q.d + 2, 0.4, 0.6);
    k.prism("xBlack", "xz", [[q.x + 0.5, Z(q.z) + 7], [q.x + q.w - 0.5, Z(q.z) + 7], [q.x + q.w - 0.5, Z(q.z) + q.d - 0.5], [q.x + 0.5, Z(q.z) + q.d - 0.5]], H - 6, 6.6, 0.8, 0.6);
    k.prism("xBlue", "xz", rrect(q.x + 0.8, Z(q.z) + 0.8, q.w - 1.6, 7, 1.4, 3), H - 7, 6.6, 0.7, 0.5);
    for (const s of [-1, 1]) for (const a of [6, q.d - 6]) k.cyl("nickel", q.x + q.w / 2 + s * (q.w / 2 + 5), H, Z(q.z) + a, 1.8, 0.4, "y", 12);
    for (const [name, a, b, w, d] of labels) k.label("top", a, H + 0.05, Z(b), w, d, uv.own[name]);
  },
};
// small slots in rows
const rowsOf = (x, z, w, d, nx, nz) => {
  const o = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) o.push(rrect(x + (i * w) / nx, z + (j * d) / nz, (w / nx) * 0.62, (d / nz) * 0.56, 0.6, 1));
  return o;
};

// ---------------------------------------------------------------- system boards with what is soldered on them
const BOARDS = {
  // 2U server
  x3650(k, uv, put) {
    const t = TOP,
      o = uv.own;
    // regulators of the processors and of the memory, along the front
    for (const [x, z, w, d] of [
      [76.8, 337, 74, 14],
      [282, 337, 74, 14],
      [31, 304, 44, 13],
      [141, 304, 58, 13],
      [240, 304, 45, 13],
      [364, 304, 45, 13],
      [141.5, 529, 30, 12],
    ]) {
      finbar(k, x, z, w, d, 9);
      put(x, z, w, d);
    }
    // sockets of the fans and of the drives
    for (const x of [31, 132.5, 230, 331]) {
      k.box("black", x - 3, t, 283, 6.4, 8, 19, 0.5);
      k.chip("dark", x - 1.4, t + 7.96, 285, 3.2, 0.08, 15);
      put(x - 4, 282, 9, 21);
    }
    plug(k, "ivory", 90, t, 287, 10.4, 13, 31, 2, 6);
    plug(k, "black", 81, t, 288, 6, 7, 24, 2, 8);
    plug(k, "black", 107, t, 285, 18, 9, 10, 4, 2);
    plug(k, "black", 289, t, 304, 7.4, 8, 18, 2, 4);
    plug(k, "black", 300, t, 301, 9, 8, 26, 2, 8);
    plug(k, "ivory", 312, t, 285, 8, 7, 21, 2, 7);
    plug(k, "black", 411, t, 293, 8.6, 8, 24, 2, 8);
    put(80, 284, 46, 36);
    put(288, 284, 33, 45);
    put(410, 292, 11, 27);
    for (const [x, z] of [
      [104, 326],
      [66, 326],
      [150, 292],
      [206, 318],
      [215, 318],
      [246, 292],
      [256, 292],
      [266, 292],
      [348, 294],
      [358, 294],
      [368, 294],
      [390, 292],
      [44, 292],
      [54, 292],
    ]) {
      can(k, x, z, 3.6, 8);
      put(x - 4, z - 4, 8, 8);
    }
    for (const [x, z] of [
      [80, 322],
      [128, 322],
      [138, 322],
      [272, 322],
      [336, 322],
      [346, 322],
      [174, 288],
      [188, 288],
      [380, 326],
    ]) {
      k.box("grey", x, t, z, 9, 5, 9, 0.7, 0.6);
      put(x - 1, z - 1, 11, 11);
    }
    // power: the 24-pole plug, the one of the video card
    plug(k, "black", 107.5, t, 528, 11, 13, 53, 2, 12);
    plug(k, "black", 103, t, 654, 19, 12, 12, 4, 2);
    put(105, 526, 16, 57);
    put(102, 652, 21, 16);
    // USB port for a system that starts from a memory stick
    k.box("xBlue", 107.4, t, 592, 13, 3, 28, 0.5);
    k.box("xBlue", 107.4, t + 3, 594, 13, 15, 24, 0.8);
    k.box("nickel", 110.6, t + 18, 599, 6.6, 0.3, 14, 0, 0);
    k.box("dark", 111.4, t + 18.2, 600, 5, 0.2, 12, 0, 0);
    put(106, 590, 16, 32);
    // sockets of the two risers
    slotUp(k, 137, 551, 8.6, 152, 17);
    slotUp(k, 298, 551, 8.6, 152, 11);
    k.box("nickel", 138, t, 703, 6.6, 10, 7, 0.5, 0);
    k.label("left", 136.96, t + 9, 627, 104, 4.4, o.when2);
    put(135, 549, 13, 164);
    put(296, 549, 13, 157);
    // connector of the 10 Gb network card
    k.box("black", 156.8, t, 618, 6, 9, 46, 0.4);
    k.chip("dark", 158.4, t + 8.96, 621, 2.8, 0.08, 40);
    for (const z of [610, 672]) {
      k.cyl("nickel", 159.8, t, z, 2.8, 9, "y", 6);
      k.cyl("screw", 159.8, t + 9, z, 3, 1.2, "y", 14);
    }
    put(155, 606, 10, 70);
    // SAS ports of the controller on the board, their plugs in place
    for (const x of [327, 347]) {
      k.box("nickel", x - 5.6, t, 509, 11.4, 9, 21, 0.4);
      k.push({ at: [x, t + 8, 519.6], ry: PI / 2 });
      sasPlug(k);
      k.pop();
      put(x - 7, 508, 14, 24);
    }
    // where a card adds functions to that controller
    k.box("black", 387, t, 601, 43, 8, 12, 0.5);
    k.chip("dark", 390, t + 7.96, 605, 37, 0.08, 4);
    for (const x of [383.4, 430.2]) k.box("xBlue", x, t, 602, 4.4, 12, 9, 0.8, 0.7);
    put(382, 599, 53, 16);
    for (const [x, z, w, d] of [
      [380, 498, 5.4, 28],
      [397, 492, 5, 17],
      [412, 490, 7.4, 36],
    ]) {
      plug(k, "black", x, t, z, w, 7, d, 2, Math.round(d / 3));
      put(x - 1, z - 1, w + 2, d + 2);
    }
    // blue clips and thumb screws
    for (const [x, z] of [
      [210, 598],
      [156, 568],
    ]) {
      k.box("xBlue", x - 5, t, z - 5, 11, 3, 10, 0.8);
      k.cyl("xBlue", x - 2, t + 3, z, 4.2, 8, "y", 16, 3.4);
      put(x - 7, z - 7, 15, 15);
    }
    for (const [x, z] of [
      [110, 682],
      [412.6, 676],
      [210, 291],
    ]) {
      blueKnob(k, x, z);
      put(x - 9, z - 9, 18, 18);
    }
    // management processor, its memory, clocks
    for (const [x, z, w, d] of [
      [252, 594, 24, 24],
      [228, 658, 15, 15],
      [230, 630, 12, 14],
      [262, 648, 13, 17],
      [216, 500, 10, 14],
      [178, 640, 13, 9],
      [186, 512, 1, 1],
      [178, 520, 12, 12],
      [230, 610, 9, 9],
      [270, 676, 11, 12],
      [404, 552, 12, 12],
      [404, 574, 9, 9],
      [356, 634, 12, 12],
      [392, 520, 9, 9],
      [330, 636, 9, 8],
      [20, 292, 7, 7],
      [276, 292, 8, 8],
      [262, 524, 9, 12],
    ]) {
      if (w < 2) continue;
      chipQ(k, x, t, z, w, d);
      put(x - 1.4, z - 1.4, w + 2.8, d + 2.8);
    }
    k.box("xTeal", 257, t + 1.6, 599, 14, 1, 14, 0.2, 0);
    for (const [x, z] of [
      [235, 662],
      [235.6, 634],
      [219, 504],
    ])
      k.label("top", x + 1, t + 1.66, z + 3, 7, 7, o.bios);
    for (const [x, z] of [
      [280, 646],
      [286, 664],
      [284, 632],
    ]) {
      k.box("orange", x, t, z, 4, 1.6, 3, 0.2, 0);
      put(x - 1, z - 1, 6, 5);
    }
    // printed labels behind the memory
    for (const [x, z] of [
      [172, 487],
      [205, 487],
      [235, 487],
      [235, 495.4],
      [268, 487],
      [268, 495.4],
      [300, 497],
      [364, 487],
    ]) {
      k.label("top", x, t + 0.05, z, 28, 6.4, o.code);
      put(x - 15, z - 4, 30, 8);
    }
    return [
      [14, 284, 416, 46, 330],
      [156, 486, 140, 238, 620],
      [308, 534, 122, 150, 330],
      [150, 482, 280, 26, 90],
      [100, 584, 38, 80, 60],
    ];
  },
  // 1U server
  x3550(k, uv, put) {
    const t = TOP,
      o = uv.own;
    for (const [x, z, w, d] of [
      [71, 291, 72, 13],
      [274, 291, 72, 13],
      [36, 291, 30, 11],
      [150, 291, 46, 11],
      [212, 291, 50, 11],
      [368, 291, 40, 11],
    ]) {
      finbar(k, x, z, w, d, 9);
      put(x, z, w, d);
    }
    // sockets of the fans
    for (const x of [26, 92.4, 139.8, 226.6, 297.4, 344.4]) {
      k.box("black", x - 3.4, t, 270, 7, 8, 20, 0.5);
      k.chip("dark", x - 1.6, t + 7.96, 272, 3.4, 0.08, 16);
      put(x - 5, 268, 10, 23);
    }
    // operator panel, front USB, front video, current and control of the drives
    plug(k, "black", 172.5, t, 272, 33, 9, 7, 16, 2);
    plug(k, "black", 413.6, t, 280, 6.4, 9, 22, 2, 9);
    plug(k, "black", 404, t, 271.4, 19, 9, 6.4, 8, 2);
    plug(k, "black", 414, t, 499, 7.4, 10, 24, 2, 6);
    plug(k, "black", 414.8, t, 473, 6.4, 8, 24, 2, 10);
    put(171, 270, 37, 11);
    put(403, 270, 22, 33);
    put(412, 471, 12, 54);
    for (const [x, z] of [
      [66, 285],
      [112, 277],
      [160, 284],
      [215, 284],
      [252, 277],
      [318, 280],
      [366, 280],
      [384, 279],
      [330, 567],
      [321, 567],
    ]) {
      can(k, x, z, 3.6, 8);
      put(x - 4, z - 4, 8, 8);
    }
    for (const [x, z] of [
      [46, 276],
      [56, 276],
      [120, 284],
      [160, 272],
      [246, 284],
      [326, 284],
      [374, 283],
      [394, 279],
      [262, 618],
      [262, 632],
    ]) {
      k.box("grey", x, t, z, 9, 5, 9, 0.7, 0.6);
      put(x - 1, z - 1, 11, 11);
    }
    // blades that take the current from the two power supplies
    for (const x of [9.4, 91.8]) {
      k.box("black", x, t, 503, 70.4, 20, 24, 0.6);
      for (let i = 0; i < 14; i++) k.chip("dark", x + 3 + i * 4.8, t + 19.98, 519, 2.6, 0.06, 6);
      put(x - 1, 502, 73, 26);
    }
    // sockets of the two risers
    slotUp(k, 178.4, 553, 8.6, 128, 11);
    slotUp(k, 414.6, 567, 8.8, 91, 11);
    put(177, 551, 12, 132);
    put(413, 565, 12, 95);
    // connector of the network card, posts beside it
    k.box("black", 212.4, t, 603, 7.4, 9, 46, 0.4);
    k.chip("dark", 214.6, t + 8.96, 606, 3, 0.08, 40);
    for (const z of [597, 655]) k.cyl("nickel", 216, t, z, 2.8, 9, "y", 6);
    put(210, 592, 12, 68);
    // where the ServeRAID card plugs in
    k.box("black", 305.8, t, 540.4, 56, 9, 18.6, 0.5);
    k.box("ivory", 307.6, t + 7.6, 552, 52.4, 1.8, 5.4, 0.2, 0);
    k.chip("dark", 332, t + 9.4, 552, 0.8, 0.06, 5.4);
    put(304, 536, 60, 25);
    // DVD drive with its cable, SATA, supply for a card, USB for a system that starts from a memory stick
    plug(k, "black", 336.2, t, 575, 6.4, 9, 33, 2, 10);
    put(334, 573, 11, 37);
    plug(k, "grey", 303.8, t, 620, 12, 9, 20, 3, 3);
    plug(k, "black", 301.8, t, 641, 11, 11, 17, 2, 3);
    put(300, 618, 18, 42);
    k.box("xBlue", 320, t, 661, 24, 3, 23, 0.5);
    k.box("xBlue", 322, t + 3, 663, 20, 8, 19, 0.8);
    k.box("dark", 324.6, t + 10.98, 664, 14.8, 0.06, 8, 0, 0);
    put(318, 659, 28, 27);
    // blue clips, the screw one turns by hand, copper eyes the board hangs by
    for (const [x, z] of [
      [266, 584],
      [213, 556],
    ]) {
      k.box("xBlue", x - 4, t, z - 7, 9, 3, 14, 0.8);
      k.cyl("xBlue", x, t + 3, z - 2, 4.4, 8, "y", 16, 3.6);
      put(x - 6, z - 9, 13, 18);
    }
    for (const [x, z] of [
      [125, 280],
      [203, 522],
    ]) {
      k.cyl("xBlue", x, t, z, 6.6, 4, "y", 24, 6.2, 0.6);
      screw(k, x, t + 4, z, "y", 1, 4.4);
      put(x - 8, z - 8, 16, 16);
    }
    for (const [x, z, s] of [
      [13.4, 482, 1],
      [10.4, 283, 1],
      [212, 283, 1],
      [208, 678, -1],
      [305, 672, -1],
      [406, 554, 1],
    ]) {
      k.sheet("copper", "xz", circle(x, z + s * 3, 6, 20), [circle(x, z + s * 3, 3.6, 16)], t, 0.7, { solid: false });
      k.box("ivory", x - 3, t, z - s * 5 - 4, 6, 3, 9, 0.6, 0);
      put(x - 7, z - 10, 14, 20);
    }
    // long blue lever that lies on the board
    k.box("xBlue", 231, t, 474, 11, 5, 58, 0.8);
    k.box("xBlue", 233.6, t + 5, 480, 5.8, 4, 44, 0.8, 0.5);
    put(229, 472, 15, 62);
    // management processor with its bare die, memory, clocks
    chipQ(k, 352, t, 584, 25, 25);
    k.box("xTeal", 353.6, t + 1.5, 585.6, 21.8, 0.5, 21.8, 0.1, 0);
    k.box("nickel", 360.4, t + 1.9, 593, 8, 0.8, 8, 0.1, 0);
    put(350, 582, 29, 29);
    for (const [x, z, w, d] of [
      [336, 632, 14, 14],
      [368, 660, 17, 17],
      [356, 632, 9, 17],
      [262, 556, 16, 8],
      [242, 580, 9, 9],
      [286, 536, 11, 13],
      [250, 500, 13, 13],
      [278, 506, 9, 9],
      [390, 640, 9, 9],
      [322, 644, 8, 8],
      [268, 652, 9, 12],
      [232, 562, 8, 8],
      [60, 284, 0, 0],
      [104, 272, 8, 8],
      [192, 283, 0, 0],
      [312, 292, 0, 0],
      [230, 656, 11, 9],
      [282, 606, 9, 9],
      [324, 626, 7, 7],
      [382, 616, 9, 9],
      [236, 598, 8, 11],
    ]) {
      if (!w) continue;
      chipQ(k, x, t, z, w, d);
      put(x - 1.4, z - 1.4, w + 2.8, d + 2.8);
    }
    k.label("top", 343, t + 1.66, 639, 11, 11, o.bios);
    // stack of printed labels behind the memory
    for (let i = 0; i < 10; i++) k.label("top", 157.6 + i * 7.6, t + 0.05, 477, 28, 6.4, o.code, 1);
    put(153, 462, 76, 31);
    return [
      [10, 270, 414, 24, 240],
      [6, 460, 140, 40, 90],
      [228, 462, 90, 74, 170],
      [222, 536, 190, 122, 620],
      [262, 658, 150, 44, 150],
      [190, 536, 30, 120, 60],
    ];
  },
};

PARTS.xboard = function xboard(k, p, uv) {
  const { art, outline, screws, keep } = p.opt,
    t = TOP,
    fit = boardFit(outline),
    busy = keep.map((q) => [...q]);
  k.sheet("pcbMain", "xz", outline, [], t - 1.6, 1.6, { fit, solid: false });
  for (const [x, z, w, d] of p.opt.solid) k.solid(x, t - 1.6, z, w, 1.6, d);
  for (const [x, z] of screws) k.cyl("nickel", x, 1.2, z, 3.4, t - 2.8, "y", 10);
  const put = (x, z, w, d) => busy.push([x, z, w, d]);
  scatter(k, busy, BOARDS[art](k, uv, put), 12);
};

// ---------------------------------------------------------------- moving part of the fans: origin on its axis
function rotor(k, N, R0, R1, z0, z1, twist) {
  const n = 5,
    b = k.buf("blade");
  const P = (i, r, t) => {
    const u = (r - R0) / (R1 - R0),
      a = (i / N) * PI * 2 + t * twist - u * 0.6;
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
}

export default {
  parts: PARTS,
  spin: {
    xfan1: {
      center: [20.5, 19.2, 0],
      build(k) {
        for (const z of [12, 40]) {
          rotor(k, 7, 8.8, 17.4, z, z + 17, 0.8);
          k.cyl("black", 0, 0, z - 1, 9, 19, "z", 24, 9);
        }
      },
    },
    xfan2: {
      center: [44, 39, 0],
      build(k) {
        rotor(k, 7, 18.6, 36.4, 18, 42, 0.9);
        k.cyl("black", 0, 0, 14, 19, 34, "z", 32, 19);
      },
    },
  },
  labels: systemPrints,
  board: systemBoard,
  materials({ plastic, make, textures }) {
    plastic("xBlack", "#1b1c1f", 0.5, 0.5);
    plastic("xOrange", "#cf5a26", 0.5, 0.3); // may be touched while the server is on
    plastic("xBlue", "#4c74c8", 0.5, 0.3); // may be touched once it is off
    plastic("xVga", "#2d86c9", 0.5, 0.2);
    plastic("xAmber", "#6d4c12", 0.45, 0);
    plastic("xMesh", "#a39c8f", 0.45, 0);
    plastic("xTan", "#a58f6c", 0.55, 0);
    plastic("xTeal", "#1c5a48", 0.4, 0);
    plastic("xBrown", "#6b2b20", 0.5, 0);
    make("xZinc", { color: "#d3d8db", metalness: 0.8, roughness: 0.55, roughnessMap: textures.sr, map: textures.sc });
  },
};
