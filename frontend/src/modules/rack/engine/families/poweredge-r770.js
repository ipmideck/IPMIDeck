// Parts that only the PowerEdge R770 has. Same rules as in ../builders.js.
import { BUILD } from "../builders.js";
import { rect, rrect, circle, grid, rng, inset } from "../kit.js";
import { PI, arc, screw, rj45, usbA, rear, chipQ, dShape } from "../pieces.js";
import { prints, board, SCREWS } from "./poweredge-r770-art.js";

/** A part written with the coordinates of the whole server instead of its own corner. */
const placed = (f) => (k, p, uv) => {
  k.push({ at: p.pos.map((q) => -q) });
  f(k, uv.own, p, uv);
  k.pop();
};

// silver capacitor with the blue mark on top
const can = (k, x, y, z, r, h) => {
  k.box("black", x - r, y, z - r, r * 2, 0.8, r * 2, 0.2, 0);
  k.cyl("alu", x, y + 0.8, z, r, h - 0.8, "y", 14, r * 0.97, 0.8);
  k.sheet("blue", "xz", arc(x, z, r * 0.86, 0.2, PI - 0.2, 7), [], y + h, 0.05, { solid: false });
};
// outline with every corner rounded
const soften = (P, r, n = 3) =>
  P.flatMap((b, i) => {
    const a = P[(i + P.length - 1) % P.length],
      c = P[(i + 1) % P.length],
      to = (q) => {
        const l = Math.hypot(q[0] - b[0], q[1] - b[1]),
          m = Math.min(r, l * 0.45) / l;
        return [b[0] + (q[0] - b[0]) * m, b[1] + (q[1] - b[1]) * m];
      },
      s = to(a),
      e = to(c);
    return Array.from({ length: n + 1 }, (_, j) => {
      const t = j / n,
        u = 1 - t;
      return [0, 1].map((q) => u * u * s[q] + 2 * u * t * b[q] + t * t * e[q]);
    });
  });
// plate with rounded edges around its outline and its openings
const lattice = (k, mat, out, holes, w0, th, e) => {
  k.sheet(mat, "xy", inset(out, e), holes.map((h) => inset(h, -e)), w0, 0.2, { solid: false });
  k.loft(mat, "xy", inset(out, e), w0, out, w0 + e);
  for (const h of holes) k.loft(mat, "xy", h, w0 + e, inset(h, -e), w0, true);
  k.sheet(mat, "xy", out, holes, w0 + e, th - e, { solid: false });
};
// blue screw one turns by hand; the axis points to the rear or up
const thumb = (k, x, y, z, axis, r = 6) => {
  const o = (d) => (axis === "z" ? [x, y, z + d] : [x, y + d, z]);
  k.cyl("steelLight", ...o(-3), r * 0.62, 3, axis, 20);
  k.cyl("knob", ...o(0), r, 6.4, axis, 30, r * 0.97, 1);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2,
      u = Math.cos(a) * r,
      v = Math.sin(a) * r;
    if (axis === "z") k.chip("cableBlue", x + u - 0.3, y + v - 0.3, z + 0.8, 0.6, 0.6, 4.8);
    else k.chip("cableBlue", x + u - 0.3, y + 0.8, z + v - 0.3, 0.6, 4.8, 0.6);
  }
  k.cyl("screw", ...o(6.4), r * 0.56, 0.5, axis, 20, r * 0.5);
  for (const q of [0, 1]) {
    const a = q ? 2.2 : 0.45,
      b = q ? 0.45 : 2.2;
    if (axis === "z") k.chip("dark", x - a, y - b, z + 6.88, a * 2, b * 2, 0.05);
    else k.chip("dark", x - a, y + 6.88, z - b, a * 2, 0.05, b * 2);
  }
};
const TINY = ["chip", "ivory", "grey", "gold"];
/** Small parts scattered with a fixed seed, away from the zones in `bad`: [x, z, w, d]. */
const scatter = (k, y, seed, n, x, z, w, d, bad = []) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = x + r() * (w - 3),
      c = z + r() * (d - 3),
      m = r(),
      s = 0.7 + r() * 1.4,
      long = r() < 0.5,
      h = 0.5 + r() * 0.7;
    if (bad.some((q) => a > q[0] - 2.6 && a < q[0] + q[2] && c > q[1] - 2.6 && c < q[1] + q[3])) continue;
    k.chip(TINY[m < 0.45 ? 0 : m < 0.62 ? 1 : m < 0.9 ? 2 : 3], a, y, c, long ? s * 1.8 : s, h, long ? s : s * 1.8);
  }
};

const VGA = (k) => {
  k.sheet("nickel", "xy", rrect(-15.4, -5.6, 30.8, 11.2, 5, 5), [dShape(17, 8.4, 1.3)], -0.9, 0.9, { solid: false });
  k.sheet("nickel", "xy", dShape(18.6, 10, 1.3), [dShape(17, 8.4, 1.3)], -4.6, 4, { solid: false });
  k.sheet("vga", "xy", dShape(17.2, 8.6, 1.3), [], -4, 1, { solid: false });
  for (let q = 0; q < 3; q++)
    for (let i = 0; i < 5; i++) k.cyl("dark", (i - 2) * 2.4 + (q === 1 ? -0.6 : 0.5), 2.2 - q * 2.2, -4.06, 0.55, 0.1, "z", 6);
  for (const s of [-1, 1]) {
    k.cyl("nickel", s * 12.4, 0, -4.4, 2.6, 3.8, "z", 6);
    k.cyl("dark", s * 12.4, 0, -4.46, 1.3, 0.1, "z", 10);
  }
};

const PARTS = {
  // ---------------------------------------------------------------- front
  ear(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      L = p.opt.side < 0,
      X = (x, w = 0) => (L ? x : W - x - w); // measured from the outer side
    const q = (a) => a.map(([x, z]) => [X(x), z]);
    // steel around the plastic: top and bottom plate, side, flange on the post of the rack
    k.sheet("steelLight", "xz", q([[0, 0.4], [W, 0.4], [W, D], [22, D], [0, 21]]), [circle(X(7), 12, 2, 12)], H - 1.2, 1.2);
    k.sheet("steelLight", "xz", q([[0, 0.4], [W, 0.4], [W, D], [22, D], [0, 21]]), [], 0, 1.2);
    k.box("steelLight", X(0, 0.9), 1, 0.6, 0.9, H - 2, 20, 0.2, 0.8);
    k.sheet("steelLight", "zy", [[21, 1], [26, 1], [26, H - 1], [21, H - 1]], [], X(1, 1), 1, { solid: false });
    k.box("steel", X(1, 22), 1.2, D - 2, 22, H - 2.4, 1.4, 0.2, 0.8);
    // outer column: a block above, the release lever below
    k.box("silver", X(1, 11.6), 38.6, 0.4, 11.6, 46.4, 18, 0.5);
    k.prism("latch", "zy", [[0.6, 2], [-0.5, 5], [-0.5, 32.6], [0.1, 35.2], [1.6, 36.8], [3.4, 37.4], [16, 37.4], [16, 2]], X(1, 11.6), 11.6, 0.4);
    // inner column: a face with the holes of the ports, the body behind it
    const x0 = 13,
      w = L ? W - x0 : 10.6;
    const holes = L
      ? [rrect(X(20, 0) - 3.3, 64.7, 6.6, 14.2, 0.5, 2), rrect(X(20) - 3.2, 51.7, 6.4, 9.2, 1.4, 3)]
      : [rrect(X(19) - 1.7, 60, 3.4, 9.4, 1.7, 4), rrect(X(19.4) - 3, 48.9, 6, 6, 0.8, 2)];
    k.sheet("silverDark", "xy", rrect(X(x0, w), 1.4, w, H - 2.8, 0.5, 2), holes, 0.6, 1.4, { solid: false });
    k.box("silverDark", X(x0, 0.8), 1.4, 2, 0.8, H - 2.8, 16, 0, 0.8);
    k.box("silverDark", X(x0 + w - 0.8, 0.8), 1.4, 2, 0.8, H - 2.8, 16, 0, 0.8);
    k.solid(X(x0, w), 1.4, 3, w, H - 2.8, 16, 0.9);
    const z = 0.56;
    if (L) {
      const c = X(20);
      k.push({ at: [c, 71.8, 0.5], rz: PI / 2 });
      usbA(k);
      k.pop();
      k.sheet("nickel", "xy", rrect(c - 3, 51.9, 6, 8.8, 1.3, 3), [rrect(c - 2.4, 52.5, 4.8, 7.6, 1, 3)], 0.4, 6, { solid: false });
      k.box("blackMat", c - 2.4, 52.4, 6, 4.8, 7.8, 0.6, 0, 0);
      k.chip("blackMat", c - 0.8, 53.6, 1.4, 1.6, 5.4, 5);
      k.label("front", c, 81.4, z, 6, 3.4, own.usb);
      k.label("front", c, 62.9, z, 3.2, 3.2, own.dp);
      return;
    }
    // power button, service port with its light, identification button, two slots
    k.box("dark", X(13.4, 10), 73.8, 0.5, 10, 11.4, 0.2, 0, 0);
    k.prism("silver", "xy", rrect(X(13.7, 9.4), 74.1, 9.4, 10.8, 0.6, 2), 0.1, 1.6, 0.3, 0);
    k.label("front", X(18.4), 79.4, 0.07, 6, 6, own.power);
    const c = X(19);
    k.sheet("nickel", "xy", rrect(c - 1.6, 60.1, 3.2, 9.2, 1.6, 4), [rrect(c - 1.2, 60.5, 2.4, 8.4, 1.2, 4)], 0.4, 6, { solid: false });
    k.box("blackMat", c - 1.3, 60.2, 6, 2.6, 9, 0.6, 0, 0);
    k.chip("blackMat", c - 0.35, 61.6, 1.2, 0.7, 6.2, 5);
    k.push({ at: [X(15.2), 64.8, z], rz: PI / 2 });
    k.label("front", 0, 0, 0, 4.6, 2.6, own.usb);
    k.pop();
    k.cyl("ledGreen", c, 57.4, 0.5, 0.6, 0.3, "z", 10);
    k.label("front", X(15.8), 57.6, z, 2.8, 2.8, own.wrench);
    k.prism("silver", "xy", rrect(X(19.4) - 2.7, 49.2, 5.4, 5.4, 0.6, 2), 0.2, 2, 0.25, 0);
    k.label("front", X(19.4), 51.9, 0.17, 4.6, 4.6, own.id);
    for (const y of [45, 43.4]) k.box("dark", X(19.4) - 2.4, y - 0.4, 0.52, 4.8, 0.8, 0.2, 0, 0);
    // status light along the inner side
    k.box("silverDark", X(23.6, 4.2), 1.4, 1.2, 4.2, 41.6, 16, 0.3);
    k.box("silverDark", X(23.6, 0.6), 43, 0.9, 0.6, 42.4, 16, 0.2, 0);
    k.box("lightBar", X(24.2, 2.9), 43, 0.7, 2.9, 42.2, 5, 0.4, 0);
  },
  // walls, sill with the numbers, pull-out tag: what holds the drives
  bayframe: placed((k, own) => {
    for (const [x, w] of [
      [4.6, 1],
      [89.4, 1],
      [345.4, 1],
      [427.6, 1],
    ]) {
      k.box("steel", x, 1.2, -20, w, 84.4, 136, 0.2);
      k.box("steelLight", x - 0.3, 7, -22, 1.6, 78.4, 3, 0.4, 0);
    }
    for (const [x, w] of [
      [2, 88.4],
      [345.4, 86.6],
    ]) {
      k.box("steel", x, 6, -19, w, 1, 135, 0.2, 0.8);
      k.box("blackMat", x + 3, 84.6, -20, w - 4, 0.8, 120, 0, 0.6);
      // back of the bay, dark, where the drives plug in
      k.box("blackMat", x + 3, 7, 112, w - 4, 77.6, 2, 0, 0.8);
    }
    k.box("steel", 90, 1.2, -16, 255.6, 1, 132, 0.2, 0.8);
    k.box("steelLight", 1.6, 3.4, -25, 431, 3.4, 8, 0.4);
    k.box("steelLight", 0.8, 0.2, -29, 432.6, 2.6, 14, 0.8);
    k.label("front", 11 + 37.4, 5.2, -25.04, 82, 3.4, own.sill0);
    k.label("front", 357.4, 5.2, -25.04, 20, 3.4, own.sill8);
    // tag with the name of the machine, slightly out
    k.prism("silver", "xy", [[366, 6.8], [430, 6.8], [430, 2.4], [427, 0.2], [369, 0.2], [366, 2.4]], -31.4, 12, 0.5);
    k.label("front", 398, 3.7, -31.44, 62, 6.4, own.tag);
    // light springs between the drives, by the walls
    for (const x of [6.2, 88.8, 346.6, 427]) for (let i = 0; i < 9; i++) k.cyl("nickel", x, 14 + i * 7.6, -8, 1, 0.8, "x", 6, 0.5);
  }),
  // drive in the ruler shape: hook, orange chevrons, handle with the lights, foot
  drivee3s(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      c = W / 2,
      M = "carrier";
    k.box("black", 0.5, 1, 9, W - 1, H - 2, D - 9, 0.4);
    k.box("alu", 0.4, 3, 34, W - 0.8, H - 6, D - 40, 0.4, 0);
    k.prism(M, "zy", [[1.2, H - 8.6], [1.2, H - 6.4], [2.2, H - 0.4], [10, H - 0.4], [10, H - 8.6]], 0.6, W - 1.2, 0.4, 1);
    k.box(M, 0.1, 52.8, 1.4, W - 0.2, H - 61.2, 8.6, 0.6);
    k.prism(M, "zy", [[0.4, 3.6], [-0.2, 5], [-0.2, 50.4], [0.5, 52], [2, 52.6], [10, 52.6], [10, 3.6]], 0, W, 0.5, 1);
    k.box(M, 0.5, 0, 1.6, W - 1, 3.4, 8.4, 0.4);
    k.label("front", c, H - 16.2, 1.36, 5.8, 8.1, own.chev);
    k.label("front", c, 28, -0.24, 5.9, 47.6, own.strip);
    for (const s of [0, 1])
      for (let i = 0; i < 8; i++) k.cyl("fin", s ? W - 0.2 : -1.3, 7 + i * 7.6, 7, s ? 1.1 : 0.3, 1.5, "x", 6, s ? 0.3 : 1.1);
  },
  // air intake: square cells, the outer ones closed
  airinlet(k, p) {
    const [W, H, D] = p.size,
      M = "inlet",
      n = 13,
      a = 5.36,
      g = n * a,
      x0 = (W - g) / 2,
      y0 = (H - g) / 2,
      hole = rect(x0, y0, g, g);
    lattice(k, M, rrect(0.2, 0.2, W - 0.4, H - 0.4, 1, 2), [hole], 0, 3, 0.8);
    for (let i = 0; i <= n; i++) {
      k.box(M, x0 + i * a - 0.45, y0, 0.5, 0.9, g, 3, 0.25, 0);
      k.box(M, x0, y0 + i * a - 0.45, 0.58, g, 0.9, 2.9, 0.25, 0);
    }
    // closed cells, a bit deeper; two windows let the air through
    const win = [2, 7].map((i) => rect(x0 + i * a, y0 + 2 * a, 4 * a, 9 * a));
    k.sheet(M, "xy", hole, win, 2.4, 1, { solid: false });
    for (const [x, y, w, h] of [
      [0, 0, x0 + 2 * a, H],
      [W - x0 - 2 * a, 0, x0 + 2 * a, H],
      [0, 0, W, y0 + 2 * a],
      [0, H - y0 - 2 * a, W, y0 + 2 * a],
    ])
      k.solid(x, y, 0.4, w, h, 3, 0.6);
    for (const x of [0.2, W - 1.4]) k.box(M, x, 0.4, 3, 1.2, H - 0.8, D - 3, 0.2, 0.8);
    for (const y of [0.2, H - 1.4]) k.box(M, 1.4, y, 3, W - 2.8, 1.2, D - 3, 0.2, 0.8);
  },
  // lid over the drives, that stays on
  frontcover: placed((k, own, p) => {
    const y = p.size[1],
      S = "coverSteel";
    const holes = [];
    for (const z of [4, 40, 60, 102]) for (const x of [18, 60, 112]) holes.push(circle(x, z, 1.3, 10));
    for (const [x, z] of [
      [72, 22],
      [72, 90],
    ])
      holes.push(rrect(x - 3, z - 1, 6, 2, 0.8, 2));
    for (const x of [4, 430]) for (const z of [18, 88]) holes.push(rrect(x - 1.2, z - 5, 2.4, 10, 1, 2));
    k.sheet(S, "xz", rect(0, -29.9, 434, 145.9), holes, y - 1, 1);
    k.box(S, 0, y - 2.2, -29.9, 434, 2, 1, 0.3, 0);
    k.box("dark", 1, y - 1.6, -20, 432, 0.3, 135, 0, 0);
    k.sheet(S, "xz", rrect(9, -13, 416, 123, 3.4), [rrect(10.6, -11.4, 412.8, 119.8, 2.4)], y - 0.1, 0.6, { solid: false, soft: 1 });
    for (const x of [0, 433]) k.box(S, x, y - 9, 0.6, 1, 8.2, 115.4, 0.2, 0);
    k.box(S, 0, y - 6, 115, 434, 5.6, 1, 0.2, 0);
    const t = y + 0.03;
    k.label("top", 269.2, t, 49.6, 295.5, 104.5, own.info);
    k.label("top", 71, t, 62, 88, 32, own.reg);
    for (const [x, z] of [
      [24, 26],
      [112, 26],
      [24, 96],
      [112, 96],
    ])
      screw(k, x, y, z, "y", 1, 1.9);
  }),

  // ---------------------------------------------------------------- behind the drives
  // black hood with the outlets of the cables
  edsff(k, p, uv) {
    const [W, H, D] = p.size,
      M = "blackSoft";
    k.box(M, 0, 0, 0, W, H, D - 8, 1);
    k.box("black", 1, 0, D - 8.4, W - 2, H - 9, 4, 0.6);
    const n = 8,
      s = (W - 4) / n;
    for (let i = 0; i < n; i++) {
      const x = 2 + (i + 0.5) * s;
      k.box(M, x - s / 2 + 0.5, H - 12, D - 8.6, 1.4, 11, 8, 0.4, 0.8);
      k.cyl("blackMat", x + 0.6, H - 7, D - 5, 3.2, 5.6, "z", 14);
    }
    k.box(M, W - 2.6, H - 12, D - 8.6, 1.4, 11, 8, 0.4, 0.8);
    for (let i = 0; i < 4; i++) k.box("dark", 6 + i * ((W - 12) / 4), H - 0.02, 1, (W - 12) / 4 - 4, 0.05, 1, 0, 0);
    k.label("top", W / 2, H + 0.03, 11, 34, 9, uv.own["bay" + p.opt.n]);
    // its board, the steel tab one unscrews, connectors
    k.box("pcb", 6, 2, D, W - 14, 1.6, 33, 0.2);
    k.box("silver", 22, 2, D + 6, 26, 16, 20, 1);
    k.cyl("dark", 35, 18, D + 15, 5.6, 0.06, "y", 22);
    screw(k, 35, 18.05, D + 15, "y", 1, 4.4);
    k.box("black", 50, 3.6, D + 6, 12, 10, 12, 0.6);
    k.box("ivory", 10, 3.6, D + 8, 9, 7, 7, 0.5);
    chipQ(k, 51, 3.6, D + 22, 7, 7);
    scatter(k, 3.6, 5 + p.opt.n, 40, 7, D + 1, W - 16, 31, [[20, D + 4, 44, 26]]);
  },
  // steel floor with the keyholes of the other drive bays
  midfloor: placed((k, own) => {
    const y = 3,
      holes = [];
    for (let i = 0; i < 16; i++) {
      const x = 96 + i * 16;
      holes.push(circle(x, i % 2 ? 126 : 131, 3, 14), rrect(x + 6, 150 + (i % 3) * 3, 3.4, 8, 1.6, 3));
      if (i % 2) holes.push(circle(x - 2, 164, 2.4, 12), rrect(x + 2, 185, 8, 3, 1.4, 3));
    }
    k.sheet("steelLight", "xz", rect(16, 116, 402, 82), holes, y - 1, 1);
    for (let i = 0; i < 9; i++) {
      const x = 106 + i * 28;
      k.cyl("steel", x, y, 141, 3.4, 1, "y", 18, 2.6);
      k.cyl("dark", x, y + 1, 141, 1.4, 0.05, "y", 12);
      k.cyl("nickel", x + 11, y, 190, 2.2, 4.4, "y", 14, 1.8);
    }
    for (const x of [92, 176, 258, 340]) k.box("steel", x, y, 117, 1, 20, 26, 0.2, 0.8);
    [134, 216, 294].forEach((x, i) => k.label("top", x, y + 0.04, 174, 22, 7, own["floor" + (i + 2)]));
  }),

  // ---------------------------------------------------------------- cooling
  fancage: placed((k, own, p) => {
    const S = "steelLight",
      f = p.opt.fans;
    // steel wall with the six mouths, folded strip with the numbers
    for (const [a, b, n] of [
      [16, 208.4, 0],
      [225, 415, 3],
    ]) {
      const cs = [0, 1, 2].map((i) => f[n + i] + 31);
      k.sheet(S, "xy", rect(a, 14, b - a, 68.6), cs.map((c) => circle(c, 45, 30, 32)), 197.4, 1.1, { solid: false });
      for (const c of cs) {
        k.solid(c - 32, 14, 197.4, 5, 68, 1, 0.6);
        k.solid(c - 30, 74, 197.4, 60, 8, 1, 0.8);
      }
      k.prism(S, "xz", [[a, 189], [b, 189], [b, 199], [b - 4, 200], [a + 4, 200], [a, 199]], 82.4, 1.2, 0.3);
      k.box(S, a, 74, 189, b - a, 9, 1, 0.3, 0.6);
      cs.forEach((c, i) => k.label("top", c, 83.64, 194.6, 14, 5.6, own["f" + (n + i + 1)]));
      // strip on the rear side
      k.prism(S, "xz", rect(a, 262.4, b - a, 11), 81.4, 1.3, 0.3);
      k.box(S, a, 70, 272.4, b - a, 12, 1, 0.3, 0.6);
      for (const c of cs) k.box(S, c - 32.6, 14, 262.6, 1.2, 66, 9, 0.3, 0.6);
      // wire clips across the lids
      for (const x of [f[n + 1] - 0.5, f[n + 2] - 0.5]) {
        k.tube("nickel", [[x, 80, 196], [x, 84.6, 197], [x, 85.1, 201], [x, 85.1, 230], [x, 85.1, 260], [x, 84.6, 264], [x, 81, 265]], 0.75, { seg: 6, step: 8, occ: 0 });
        for (const z of [193, 263]) k.box("steel", x - 3, 81.6, z, 6, 2.2, 3, 0.3, 0);
      }
    }
    // centre: latch of the cable passage between two steel uprights
    for (const x of [208.6, 224]) k.box(S, x - 0.6, 10, 196, 1.2, 72, 66, 0.3);
    k.box("blackSoft", 209.6, 77, 194, 13.6, 7.6, 70, 1.2);
    k.box("black", 211.2, 84.4, 202, 10.4, 0.7, 46, 0.3, 0);
    k.label("top", 216.4, 85.13, 225, 40, 5, own.access, 1);
    k.box("black", 206, 76, 264, 21, 8, 13, 1.2);
    for (const x of [203.6, 229.4]) {
      k.box(S, x - 5, 70, 188.4, 10, 11, 1.2, 0.5, 0);
      k.cyl("screw", x, 76, 185.6, 3.4, 2.8, "z", 6);
    }
    // blue levers at both ends
    for (const s of [0, 1]) {
      const m = (q) => q.map(([x, z]) => [s ? 434 - x : x, z]);
      k.prism("lever", "xz", m([[3, 187], [23.6, 187], [23.6, 200.4], [17.4, 202], [15.6, 206], [15.6, 256], [12, 262], [3, 262]]), 73, 11.2, 1);
      k.box("black", s ? 418 : 5, 8, 196, 11, 64, 64, 0.8);
    }
  }),
  // lid with a finger hole on one side and the release window on the other
  fan(k, p, uv) {
    const [W, H, D] = p.size,
      cx = 31,
      cy = 31,
      t = H - 1.8,
      M = "fanBlack";
    const body = rrect(1, 1, 60, 60, 4, 4),
      bore = circle(cx, cy, 28.4, 36);
    k.sheet(M, "xy", body, [bore, ...[[6, 6], [56, 6], [6, 56], [56, 56]].map(([x, y]) => circle(x, y, 2.1, 12))], 3, 2.6, { solid: false });
    k.loft(M, "xy", circle(cx, cy, 29.4, 36), 2.96, circle(cx, cy, 28.2, 36), 7, true);
    k.sheet(M, "xy", rrect(2.4, 2.4, 57.2, 57.2, 6, 4), [circle(cx, cy, 28.2, 36)], 5.6, D - 13, { solid: false });
    k.sheet(M, "xy", body, [bore], D - 8, 3, { solid: false });
    for (const [a, b, w, h] of [
      [1, 1, 60, 3],
      [1, 59, 60, 3],
      [1, 4, 3, 55],
      [58, 4, 3, 55],
    ])
      k.solid(a, b, 3, w, h, D - 8);
    // housing above the bore and on the side of the catch
    k.box(M, 3, 60, 5, W - 20, t - 60, D - 9, 0.6, 0.8);
    k.box("blackMat", 3, 60, 32, W - 6, t - 60, D - 36, 0.4, 0);
    k.box("blackMat", 2, 60.4, 4, W - 4, 1, 40, 0, 0);
    const z = 21,
      lid = [
        [0.3, 1.6],
        [W - 0.3, 1.6],
        [W - 0.3, 9.4],
        [W - 11, 9.4],
        [W - 13.6, 12],
        [W - 13.6, 29],
        [W - 11, 31.6],
        [W - 0.3, 31.6],
        [W - 0.3, D - 0.6],
        [0.3, D - 0.6],
        [0.3, z + 10.6],
        ...arc(0.6, z, 10.6, PI / 2, -PI / 2, 14),
        [0.3, z - 10.6],
      ];
    k.prism(M, "xz", lid, t, 1.8, 0.4, 0);
    k.solid(0.3, t, 32, W - 0.6, 1.8, D - 33);
    k.solid(12, t, 1.6, 36, 1.8, 30);
    k.prism("orange", "xz", [[W - 8.4, 12.4], [W - 3.4, 12.4], [W - 5, 16], [W - 5.6, 20.5], [W - 5, 25], [W - 3.4, 28.6], [W - 8.4, 28.6]], t - 4.4, 5, 0.5, 0);
    k.box("orange", W - 8, 40, 14, 1.6, t - 43, 13, 0.3, 0.6);
    k.label("top", 29.6, H + 0.03, 30.4, 42, 46, uv.own.lid);
    // motor behind the blades and its vanes
    k.cyl(M, cx, cy, 34, 15, 12, "z", 28, 15, 1);
    for (let i = 0; i < 9; i++) {
      k.push({ at: [cx, cy, 0], rz: (i / 9) * PI * 2 });
      for (let j = 0; j < 3; j++) {
        k.push({ at: [14.4 + j * 4.6, j * j * 0.8, 0], rz: j * 0.26 + 0.1 });
        k.chip(M, 0, -0.45, 36, 5.4, 0.9, 7);
        k.pop();
      }
      k.pop();
    }
    k.box("grey", 26, -4, 22, 10, 5, 9, 0.4, 0);
  },
  // wide body with four pockets for the nuts and a low wing over the memory that comes before it
  heatsink(k, p) {
    const [W, H, D] = p.size,
      a = W - 76.5,
      c = a + 38.2,
      n = 40,
      s = 75.5 / n,
      M = "bronze";
    k.box("nickel", a, 0, 1, 76.5, 4, D - 2, 0.5);
    k.box("socket", a + 6, -1.4, 12, 64, 1.6, D - 24, 0.3, 0);
    k.box("nickel", 0.6, 2, 0.8, a + 2, 1.4, 11.4, 0.3);
    const POCK = [
      [28, 52],
      [132, 156],
    ];
    for (let i = 0; i <= n; i++) {
      const x = a + 0.3 + i * s,
        side = Math.abs(x - c) > 18.4,
        segs = side
          ? [
              [0.6, POCK[0][0]],
              [POCK[0][1], POCK[1][0]],
              [POCK[1][1], D - 0.6],
            ]
          : [[0.6, D - 0.6]];
      for (const [z0, z1] of segs) k.chip(M, x, 4, z0, 0.5, H - 4, z1 - z0);
    }
    for (let i = 0; i < 24; i++) k.chip(M, 0.8 + (i * a) / 24, 3.4, 0.6, 0.5, H - 3.4, 12);
    k.solid(0.6, 3.4, 0.6, a, H - 3.6, 12, 0.95);
    k.solid(a, 4, 0.6, 76.4, H - 4.2, 27, 0.95);
    k.solid(a, 4, 52, 76.4, H - 4.2, 80, 0.95);
    k.solid(a, 4, 156, 76.4, H - 4.2, D - 157, 0.95);
    k.solid(c - 18, 4, 28, 36, H - 4.2, 128, 0.95);
    // rows where the fins are clipped together
    for (const [z, x0, x1] of [
      [9, 0.6, W - 0.4],
      [24.6, a, W - 0.4],
      [53.6, a, W - 0.4],
      [92, a, W - 0.4],
      [129, a, W - 0.4],
      [158, a, W - 0.4],
    ]) {
      k.box("nickel", x0, H - 0.5, z, x1 - x0, 0.8, 0.9, 0.2, 0);
      k.box("nickel", x0, H - 0.5, z + 1.7, x1 - x0, 0.8, 0.9, 0.2, 0);
    }
    k.box(M, a + 0.2, 4, 0.2, 76, H - 5, 0.4, 0, 0);
    // walls of the pockets, nuts, wire bails
    for (const [z0, z1] of POCK)
      for (const u of [-1, 1]) {
        const x = c + u * 27.4,
          z = (z0 + z1) / 2;
        k.box("nickel", c + u * 19 - 0.3, 4, z0, 0.6, H - 5, z1 - z0, 0, 0);
        k.cyl("nickel", x, 4, z, 7, 2, "y", 24);
        k.cyl("tan", x, 6, z, 4.9, H - 14, "y", 24, 4.7, 0.8);
        k.cyl("nickel", x, H - 8, z, 3.4, 0.5, "y", 18);
        k.cyl("dark", x, H - 7.5, z, 1.9, 0.06, "y", 6);
        k.tube("nickel", [[x - 7, 10, z - 6], [x - 7.6, H - 9, z - 7.4], [x, H - 6, z - 8.8], [x + 7.6, H - 9, z - 7.4], [x + 7, 10, z - 6]], 0.6, { seg: 5, step: 6, occ: 0 });
      }
  },

  // ---------------------------------------------------------------- system board
  mainboard(k, p, uv) {
    const o = p.opt,
      t = o.top,
      xs = o.outline.map((q) => q[0]),
      zs = o.outline.map((q) => q[1]),
      x0 = Math.min(...xs),
      z0 = Math.min(...zs);
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0] });
    for (const [x, z] of SCREWS) {
      k.cyl("nickel", x, 1.2, z, 3, t - 2.8, "y", 6);
      screw(k, x, t, z, "y", 1, 3);
    }
    // tall and short steel posts of the risers
    for (const [x, z, h, r] of [
      [144, 500, 25, 4.4],
      [281, 483, 25, 4.4],
      [287, 514, 25, 4.8],
      [158, 531, 8, 3.8],
      [198, 531, 8, 3.8],
      [240, 531, 8, 3.8],
      [323, 531, 8, 3.8],
    ]) {
      k.cyl("nickel", x, t, z, r + 1.4, 1.6, "y", 20);
      k.cyl("nickel", x, t + 1.6, z, r, h - 6, "y", 20, r, 0.8);
      k.cyl("nickel", x, t + h - 4.4, z, r * 0.62, 2.6, "y", 16);
      k.cyl("nickel", x, t + h - 1.8, z, r * 0.9, 1.8, "y", 18, r * 0.7);
    }
    k.cyl("lever", 171, t, 556, 6.4, 7, "y", 26, 6.2, 0.8);
    k.cyl("ivory", 171, t + 7, 556, 2.8, 0.3, "y", 18);
    // blue handle of the board
    k.prism("lever", "xz", soften([[243, 238], [249, 234.6], [265, 234.6], [271, 238], [271, 248], [265, 251.4], [249, 251.4], [243, 248]], 2), t, 5.4, 0.8);
    k.cyl("black", 257, t + 5.4, 243, 6, 3.2, "y", 24, 5.6);
    k.cyl("dark", 257, t + 8.6, 243, 2.6, 0.06, "y", 6);
    // fan sockets under the fans
    for (const x of o.fans) {
      k.box("black", x - 5.4, t, 222.6, 10.8, 7, 10, 0.5);
      for (let i = 0; i < 8; i++) k.chip("gold", x - 3.8 + (i % 4) * 2.2, t + 6.6, 225 + Math.floor(i / 4) * 3.4, 0.8, 0.6, 1);
    }
    // power stages before each processor
    for (const c of o.cpu) {
      for (let i = 0; i < 7; i++) {
        k.box("grey", c - 34 + i * 9.6, t, 262, 7.6, 5.4, 7.6, 0.6);
        k.chip("chip", c - 33.4 + i * 9.6, t, 254.6, 5.6, 1.1, 5.4, 0.2);
      }
      for (const a of [-28, -14, 3, 18, 31]) can(k, c + a, t, 246, 3.4, 6.4);
    }
    // sockets of the drive cables with their blue tabs
    for (const x of o.mcio) {
      k.box("black", x - 5, t, 276, 10, 9, 14, 0.6);
      k.box("blackSoft", x - 4.2, t + 5, 268, 8.4, 6.4, 10, 0.8);
      k.prism("lever", "xz", [[x - 4, 264.6], [x + 4, 264.6], [x + 4, 273], [x + 2, 278], [x - 2, 278], [x - 4, 273]], t + 11.2, 1.2, 0.3, 0);
    }
    // sockets for the risers: signal part and power part in a steel shell
    for (const x of o.x16) {
      k.box("nickel", x - 4.6, t, 459, 9.2, 8.6, 64, 0.4);
      k.box("black", x - 3.6, t + 1, 460, 7.2, 8.4, 46, 0.4, 0);
      k.box("black", x - 3.6, t + 1, 508, 7.2, 8.4, 14, 0.4, 0);
      k.box("dark", x - 1.3, t + 9.36, 462, 2.6, 0.08, 42, 0, 0);
      for (let i = 0; i < 4; i++) k.chip("nickel", x - 5, t + 2, 466 + i * 12, 10, 4, 3, 0.2);
      for (let i = 0; i < 6; i++) k.chip("gold", x - 2.2 + (i % 2) * 2.6, t + 9.3, 510 + Math.floor(i / 2) * 3.6, 1.6, 0.14, 2.2);
    }
    for (const [x, z, w, d] of [
      [102, 454, 8, 25],
      [317, 454, 8, 25],
      [208, 505, 7, 22],
    ]) {
      k.box("nickel", x - w / 2, t, z - d / 2, w, 7, d, 0.4);
      k.box("black", x - w / 2 + 1, t + 1, z - d / 2 + 1, w - 2, 6.6, d - 2, 0.3, 0);
      k.box("gold", x - 1, t + 7.5, z - d / 2 + 2.4, 2, 0.14, d - 4.8, 0, 0);
    }
    k.box("black", 128, t, 553, 27, 8, 8, 0.6);
    k.box("dark", 130, t + 8, 555.6, 23, 0.06, 2.8, 0, 0);
    // USB on the board
    k.push({ at: [114, t + 7, 492], rx: 0 });
    usbA(k, "ivory");
    k.pop();
    k.box("nickel", 107.4, t, 492.4, 13.2, 9.8, 12, 0.3, 0.8);
    // edge sockets towards the network card, the start-up drives and the management card
    for (const [x, w] of [
      [98, 70],
      [190, 23],
      [262, 70],
    ]) {
      k.box("blackSoft", x, t, 571, w, 9, 8, 0.6);
      k.box("dark", x + 1.6, t + 3, 578.8, w - 3.2, 3, 0.3, 0, 0);
      for (let i = 0; i < w / 4 - 1; i++) k.chip("grey", x + 2 + i * 4, t + 8.9, 573, 2, 0.16, 3.4);
    }
    // power boards: finned cover and two sockets
    for (const s of [0, 1]) {
      const a = s ? 350 : 24;
      k.box("blackSoft", a, t, 446, 62, 6, 64, 1);
      k.box("black", a + 3, t + 6, 456, 56, 24, 3, 0.6);
      k.box("black", a + 3, t + 27, 456, 56, 3, 15, 0.6);
      for (let i = 0; i < 14; i++) k.box("alu", a + 5 + i * 3.9, t + 6, 459, 0.9, 21, 11, 0.1, 0);
      k.solid(a + 4, t + 6, 459, 54, 21, 11, 0.7);
      for (const b of [6, 34]) {
        k.box("black", a + b, t + 6, 477, 23, 12, 16, 0.7);
        for (let i = 0; i < 12; i++) k.chip("dark", a + b + 2 + (i % 6) * 3.3, t + 18, 479.6 + Math.floor(i / 6) * 6, 2.4, 0.06, 4.4);
      }
      screw(k, a + 31, t + 6, 503, "y", 1, 3);
    }
    // black guide for the cables between the risers
    const G = "blackSoft";
    k.prism(G, "xz", soften([[203, 443], [214, 441], [220, 450], [223, 462], [233, 472], [233, 548], [252, 552], [306, 552], [306, 562], [224, 562], [222, 480], [212, 460], [204, 454]], 2.4), t, 9, 0.8);
    k.cyl("black", 209.6, t, 448, 6.4, 13, "y", 24, 6, 0.9);
    k.cyl("dark", 209.6, t + 13, 448, 3.2, 0.06, "y", 18);
    k.prism(G, "xz", [[264, 512], [276, 512], [276, 553], [264, 553]], t, 8, 0.8);
    for (const z of [488, 508, 530]) k.box("black", 222, t + 9, z, 12, 3, 5, 0.6, 0);
    // chips
    k.box("chip", 176, t, 480, 14, 2, 14, 0.3, 0);
    for (const [x, z, w, d] of [
      [184, 503, 8, 8],
      [186, 520, 7, 7],
      [212, 480, 7, 10],
      [150, 486, 7, 7],
      [116, 512, 9, 9],
      [96, 486, 7, 7],
      [294, 466, 7, 7],
      [311, 500, 8, 8],
      [270, 496, 8, 5],
      [250, 537, 8, 7],
      [180, 541, 7, 9],
      [102, 548, 9, 8],
      [330, 547, 7, 7],
      [218, 236, 8, 8],
      [185, 240, 7, 7],
      [120, 233, 7, 7],
      [317, 234, 7, 7],
      [60, 256, 8, 6],
      [388, 252, 8, 8],
    ])
      chipQ(k, x, t, z, w, d);
    k.label("top", 176, t + 0.06, 455, 13, 10, uv.own.white);
    k.label("top", 300, t + 0.06, 543, 11, 9, uv.own.cloth);
    scatter(k, t, 12, 900, 24, 234, 388, 342, [
      [20, 262, 400, 184],
      [22, 444, 66, 68],
      [348, 444, 66, 68],
      [96, 440, 12, 28],
      [311, 440, 12, 28],
      [200, 438, 36, 126],
      [204, 550, 104, 14],
      [262, 508, 16, 48],
      ...o.x16.map((x) => [x - 6, 457, 12, 68]),
      ...o.cpu.map((c) => [c - 38, 236, 78, 40]),
      [241, 232, 32, 21],
      [96, 568, 240, 12],
      [106, 490, 16, 16],
      [126, 550, 30, 12],
      [163, 548, 16, 16],
      [22, 510, 66, 70],
      [346, 510, 70, 70],
      ...[[144, 500], [281, 483], [287, 514], [158, 531], [198, 531], [240, 531], [323, 531]].map(([x, z]) => [x - 6, z - 6, 12, 12]),
      [174, 478, 18, 18],
    ]);
  },
  // white paper sleeves around the cables: [x, y, z, turn around y, radius]
  bundle(k, p, uv) {
    BUILD.cable(k, p, uv);
    for (const [x, y, z, a, r] of p.opt.cuffs) {
      k.push({ at: [x, y, z], ry: a });
      k.cyl("sticker", 0, 0, -4.6, r, 9.2, "z", 18);
      k.label("top", 0, r + 0.04, 0, r * 0.9, 7, uv.own.cloth);
      k.pop();
    }
    for (const [x, z] of p.opt.ties ?? []) k.box("black", x - 7, 5, z - 5, 14, 13, 10, 1);
  },

  // ---------------------------------------------------------------- cards at the back
  // two flash drives under black fins, side by side on a green board
  boss: placed((k, own) => {
    k.sheet("pcb", "xz", [[176, 592], [250, 592], [250, 688], [176, 688]], [], 4, 1.6);
    for (const [x, tab] of [
      [177.8, 204.4],
      [221.6, 248.2],
    ]) {
      const w = 27;
      k.box("blackSoft", x, 5.6, 600, w, 8, 95, 0.6);
      for (let i = 0; i < 7; i++) k.box("black", x + 1.4 + i * 3.7, 13.6, 612, 2, 2.6, 70, 0.3, 0);
      k.solid(x, 13.6, 612, w, 2.4, 70, 0.7);
      k.box("black", x + 1, 5.6, 591, w - 2, 7, 9, 0.6);
      for (let i = 0; i < 10; i++) k.chip("grey", x + 3 + i * 2.2, 12.6, 593, 1, 0.1, 5);
      // front of the drive, orange release
      k.box("carrier", x, 4.4, 695, w, 11.2, 7, 0.7);
      k.label("back", x + 11, 10, 702.03, 21, 8.6, own.boot);
      k.prism("orange", "xy", rect(tab - 4.4, 5.6, 3.8, 8.4), 700.6, 3.4, 0.5, 0);
    }
    // cooler and gold screws between them
    k.box("blackMat", 206, 5.6, 600, 12, 4, 28, 0.4);
    for (let i = 0; i < 6; i++) k.box("black", 206.2 + i * 2, 9.6, 600, 1, 4, 28, 0.2, 0);
    for (const [x, z] of [
      [208.6, 633],
      [215, 640],
    ])
      k.cyl("brass", x, 5.6, z, 2.4, 4, "y", 16, 2.2);
    chipQ(k, 207.4, 5.6, 652, 8, 8);
    chipQ(k, 208.6, 5.6, 668, 6, 6);
    scatter(k, 5.6, 8, 50, 206, 644, 12, 42, [[206, 650, 12, 26]]);
    // blue bars one presses to take the board out
    for (const [x, a] of [
      [169.6, 1],
      [250.4, -1],
    ]) {
      k.box("blackSoft", x, 3, 594, 5.4, 9, 90, 0.6);
      k.prism("lever", "xz", soften([[x + 0.3, 606], [x + 5, 606], [x + 5, 664], [x + 0.3, 664]], 1), 11.6, 3, 0.5, 0);
      for (const z of [616, 652]) k.box("lever", x + (a > 0 ? -1.4 : 3.6), 11.8, z, 3, 2.4, 8, 0.4, 0);
    }
  }),
  // network card at the bottom, on the left when one looks from the front
  ocpnic: placed((k, own, p, uv) => {
    const t = 5.4;
    k.sheet("pcb", "xz", [[100, 582], [160, 582], [160, 590], [168, 590], [168, 684], [93, 684], [93, 590], [100, 590]], [], t - 1.6, 1.6);
    k.box("gold", 102, t - 1.5, 579.6, 56, 1.4, 4, 0.1, 0);
    k.box("heatBlack", 112, t, 604, 38, 3, 40, 0.5);
    for (let i = 0; i < 12; i++) k.box("heatBlack", 112.6 + i * 3.2, t + 3, 604.6, 1, 6, 38.8, 0.2, 0);
    k.solid(112, t + 3, 604, 38, 5.6, 40, 0.7);
    for (const [x, z] of [
      [104, 600],
      [158, 648],
    ])
      screw(k, x, t, z, "y", 1, 2.6);
    for (const [x, z, w, d] of [
      [100, 650, 8, 6],
      [156, 606, 7, 9],
      [98, 620, 6, 6],
      [156, 626, 6, 6],
    ])
      chipQ(k, x, t, z, w, d);
    k.label("top", 104, t + 0.05, 636, 10, 13, own.white, 1);
    scatter(k, t, 19, 110, 95, 592, 71, 68, [[108, 600, 46, 48]]);
    // four sockets behind one steel face
    const xs = [159, 141, 123, 105];
    k.sheet("steelLight", "xy", rrect(92, 0.8, 77, 16.6, 0.6, 2), xs.map((x) => rect(x - 7.6, 2.4, 15.2, 13.2)), 699.6, 1.2, { solid: false });
    xs.forEach((x, i) => {
      rear(k, x, 9, 700.4, () => rj45(k));
      k.label("top", x, 16.2, 688, 3.4, 4.2, uv["p" + (i + 1)], 2);
    });
    k.box("nickel", 96, 2, 684, 71, 14, 8.6, 0.4);
    k.box("blue", 93, 5, 700.4, 2.6, 8, 3, 0.4, 0);
  }),
  // management card: lower board, upper board with a black film, steel face with its ports
  dcscm: placed((k, own) => {
    const S = "steelLight";
    k.sheet("pcb", "xz", rect(258, 583, 82, 108), [], 2.6, 1.6);
    k.sheet("pcb", "xz", [[280, 606], [339, 606], [339, 676], [336, 680], [272, 680], [272, 612]], [], 17.6, 1.6);
    for (const [x, z] of [
      [276, 676],
      [335, 676],
      [335, 610],
    ]) {
      k.cyl("nickel", x, 4.2, z, 2.4, 13.4, "y", 12);
      k.cyl("copper", x, 19.2, z, 3.6, 0.1, "y", 20);
      screw(k, x, 19.3, z, "y", 1, 2.4);
    }
    // the management controller lies on the lower board
    k.box("chip", 262, 4.2, 620, 21, 1.8, 21, 0.3, 0);
    chipQ(k, 263, 4.2, 598, 13, 10);
    chipQ(k, 263, 4.2, 648, 12, 9);
    chipQ(k, 282, 4.2, 592, 8, 8);
    can(k, 292, 4.2, 596, 3, 6.4);
    for (let i = 0; i < 6; i++) k.cyl("gold", 262 + i * 2.6, 4.2, 612, 0.5, 5, "y", 6);
    scatter(k, 4.2, 23, 90, 259, 586, 78, 90, [[260, 594, 36, 66]]);
    k.sheet("blackMat", "xz", [[283, 616], [312, 616], [312, 630], [333, 630], [333, 671], [283, 671]], [], 19.2, 0.24, { solid: false });
    k.label("top", 308, 19.5, 650, 34, 30, own.film);
    k.label("top", 322, 19.26, 622, 13, 4.6, own.fscp);
    k.label("top", 298, 19.26, 611, 20, 4.4, own.mng);
    k.box("ivory", 318, 19.2, 608, 10, 5, 9, 0.4);
    scatter(k, 19.2, 29, 30, 273, 672, 62, 7);
    // face
    k.sheet(S, "xy", rrect(257.6, 0.8, 87, 17, 0.5, 2), [rrect(311.4, 3.6, 30.4, 12, 5, 5), rect(290.6, 2.2, 14, 14.8), rect(269.6, 2, 16, 14.6)], 699.2, 1.3, { solid: false });
    const z = 700.54;
    k.label("back", 340.6, 15.4, z, 5.6, 2.8, own.mon);
    k.label("back", 308.4, 9.4, z, 3.2, 8.6, own.ss);
    k.label("back", 288.4, 9.2, z, 2.8, 8.8, own.idrac);
    k.label("back", 264, 11.6, z, 3.4, 3.4, own.idled);
    k.cyl("dark", 264, 7, 700.5, 1.1, 0.1, "z", 12);
    for (const x of [260, 343]) k.box("brass", x - 1, 3.4, 700.4, 2, 1.4, 0.6, 0.2, 0);
  }),
  rj45(k, p) {
    const [W, H, D] = p.size;
    rear(k, W / 2, H / 2, D, () => rj45(k));
    k.box("nickel", 0.4, 0.4, 0, W - 0.8, H - 0.8, D - 8, 0.3);
  },
  usbport(k, p) {
    const [W, H, D] = p.size;
    for (const y of [H / 2 - 3.9, H / 2 + 3.9]) rear(k, W / 2, y, D, () => usbA(k, "cableBlue"));
    k.box("nickel", 0, 0, 0, W, H, D - 11, 0.3);
  },
  dsub(k, p) {
    const [W, H, D] = p.size;
    rear(k, W / 2, H / 2, D - 4.6, () => VGA(k));
    k.box("black", 3, 1, 0, W - 6, H - 2, D - 5, 0.4);
  },

  // ---------------------------------------------------------------- risers
  // over the start-up drives: plate with a door, a slanted front, board standing on its right side
  riser3: placed((k, own) => {
    const S = "steelLight",
      y = 84.4,
      door = rrect(156, 580, 96, 111, 4, 4),
      win = rrect(170, 524, 82, 36, 2, 3);
    const dots = [
      [262, 468],
      [262, 510],
      [262, 560],
      [262, 620],
      [262, 672],
      [152, 560],
      [160, 536],
      [186, 512],
      [216, 495],
      [240, 480],
      [151.6, 640],
      [151.6, 676],
      [196, 696],
      [226, 696],
    ];
    k.sheet(S, "xz", soften([[271, 700], [271, 457], [260, 457], [158, 519], [147, 530], [147, 694], [153, 700]], 4), [door, win, ...dots.map(([x, z], i) => circle(x, z, i % 3 ? 1.5 : 2.2, 12))], y, 1.2, { solid: false });
    for (const [x, z, w, d] of [
      [252, 460, 19, 240],
      [147, 530, 9, 168],
      [156, 562, 96, 17],
      [156, 691, 96, 9],
      [170, 512, 82, 11],
    ])
      k.solid(x, y, z, w, 1.2, d);
    // door of the card and its instructions
    k.prism("blackSoft", "xz", inset(door, 0.5), y - 0.6, 1.4, 0.4);
    k.label("top", 213, y + 0.83, 634, 60, 86, own.door);
    k.sheet("black", "xz", circle(168, 610, 9, 26), [circle(168, 610, 7.4, 26)], y + 0.7, 0.5, { solid: false });
    k.cyl("dark", 168, y + 0.8, 610, 7.2, 0.06, "y", 26);
    k.box("lever", 164, y + 0.8, 604, 8, 1, 4, 0.3, 0);
    k.label("top", 209, y + 1.23, 571, 44, 10.4, own.riser3);
    // black bar and cables in the window
    k.box("blackSoft", 172, 72, 526, 78, 9, 7, 0.8);
    k.box("blackMat", 172, 60, 540, 78, 6, 18, 0.6);
    for (const x of [186, 200, 214]) k.tube("tape", [[x, 58, 529], [x + 2, 70, 540], [x + 6, 74, 552], [x + 10, 72, 566]], 3.6, { seg: 8, step: 7 });
    for (const [x, z] of [
      [171, 566],
      [246, 566],
      [262, 588],
      [262, 652],
      [152, 604],
    ])
      screw(k, x, y + 1.2, z, "y", 1, 2.4);
    // wall on the side of the board, front fold, tray that carries the card
    k.sheet(S, "zy", rect(457, 46, 243, 38.4), [rrect(480, 56, 40, 12, 3, 3), rrect(540, 56, 60, 12, 3, 3)], 269.8, 1.2);
    k.sheet("pcb", "zy", [[534, 44], [690, 44], [690, 80], [534, 80]], [], 262, 1.6);
    k.box("black", 253, 48, 560, 9, 8, 90, 0.5);
    k.box("black", 253, 68, 590, 9, 8, 70, 0.5);
    k.sheet(S, "zy", rect(530, 46, 170, 38.4), [rrect(560, 56, 90, 14, 3, 3)], 147, 1.2);
    k.box(S, 148, 43.4, 540, 122, 1, 160, 0.3);
    // card in the upper slot, seen through the door side
    k.box("pcb", 178, 62, 590, 74, 1.6, 100, 0.2);
    // plug of its cable on the system board, with the blue strap
    k.box("blackSoft", 166, 15.6, 462, 10, 17, 58, 1);
    k.tube("tape", [[171, 30, 500], [172, 40, 510], [180, 50, 520], [188, 56, 530]], 5, { seg: 8, step: 7 });
    k.prism("lever", "xz", [[176, 480], [196, 484], [196, 492], [176, 492]], 32.4, 0.8, 0.3, 0);
  }),
  // low, over the network card: a frame with the socket standing on its right side
  riser4: placed((k, own) => {
    const S = "steelLight",
      y = 41,
      out = soften([[84, 700], [212, 700], [212, 528], [106, 528], [106, 536], [134, 541], [143, 550], [143, 632], [136, 648], [98, 659], [84, 664]], 5),
      win = rrect(178.6, 547, 26.4, 142, 3, 3);
    k.sheet(S, "xz", out, [win, circle(160, 672, 2.4, 14), circle(160, 538, 2, 14), circle(120, 690, 1.6, 12), circle(196, 696, 1.4, 12)], y, 1.1, { solid: false });
    for (const [x, z, w, d] of [
      [84, 662, 128, 38],
      [143, 547, 35, 115],
      [130, 529, 82, 18],
      [205, 547, 7, 142],
    ])
      k.solid(x, y, z, w, 1.1, d);
    k.label("top", 160, y + 1.13, 604, 44, 10.4, own.riser4, 1);
    k.sheet("pcb", "zy", [[552, 9], [688, 9], [688, 38], [552, 38]], [], 203.6, 1.6);
    k.box("blackSoft", 193, 21, 556, 10.6, 9, 90, 0.7);
    k.box("dark", 192.9, 24.4, 559, 0.1, 2.4, 84, 0, 0);
    k.box("lever", 194, 17, 650, 9, 14, 6, 0.8);
    k.box(S, 210.6, 22, 528, 1.2, 19, 172, 0.3, 0.8);
    k.box(S, 106, 34, 528, 104, 7, 1.1, 0.3, 0.6);
    for (const [x, z] of [
      [208, 534],
      [88, 694],
    ])
      screw(k, x, y + 1.1, z, "y", 1, 2.4);
  }),

  // ---------------------------------------------------------------- power
  // steel box over a power supply, with the instructions; opt.side = side of the wall
  psucage: placed((k, own, p) => {
    const S = "steelLight",
      s = p.opt.side,
      X = (x, w = 0) => (s < 0 ? x : 434 - x - w), // measured from the near wall
      q = (a) => a.map(([x, z]) => [X(x), z]),
      y = 40;
    const cut = q([[20, 638], [60, 638], [60, 690], [20, 690]]);
    k.sheet(S, "xz", q([[13, 512], [85, 512], [85, 699], [66, 699], [66, 694], [13, 694]]), [cut], y, 1.2, { solid: false });
    k.solid(X(13, 72), y, 512, 72, 1.2, 126);
    k.solid(X(60, 25), y, 638, 25, 1.2, 61);
    k.box(S, X(84, 1.2), 1.2, 512, 1.2, y - 1, 187, 0.2);
    k.box("steel", X(5, 1.2), 1.2, 512, 1.2, y - 6, 187, 0.2);
    k.sheet(S, "xy", rect(X(13, 72), 26, 72, 14.4), grid(X(16, 66), 28, 66, 10, 9, 2, 4.6, 3.6, 0.6), 512, 1.2, { solid: false });
    k.label("top", X(47.6), y + 1.24, 580, 63, 89, own[p.opt.label]);
    for (const [x, z] of [
      [80, 520],
      [17, 690],
      [80, 630],
    ])
      screw(k, X(x), y + 1.2, z, "y", 1, 2.2);
    for (const z of [517, 630]) k.prism(S, "xz", rrect(X(24, 40), z, 40, 3, 1.4, 4), y + 1.1, 0.8, 0.6, 0, 1);
    // steel profile that fills the side of a narrow supply
    const a = s < 0 ? 72 : 416.4,
      w = s < 0 ? 10 : 16;
    k.box("steel", a, 1.4, 520, w, 38, 178, 0.4);
    k.box(S, a, 1.4, 697.6, w, 38, 2.8, 0.6);
    for (const x of [0.32, 0.68]) k.box("dark", a + w * x - 0.15, 2.6, 700.3, 0.3, 35, 0.12, 0, 0);
  }),
  // seen from behind: grid, inlet, orange release; clear handle with a strap
  psu(k, p, uv) {
    const [W, H, D] = p.size,
      u = (a, w = 0) => W - a - w,
      F = D - 1.4;
    k.box("steel", 0.4, 0.4, 0, W - 0.8, H - 0.8, F - 12, 0.4);
    for (const x of [0.4, W - 1.4]) k.box("steel", x, 0.4, F - 12, 1, H - 0.8, 12, 0, 0.8);
    for (const y of [0.4, H - 1.4]) k.box("steel", 0.4, y, F - 12, W - 0.8, 1, 12, 0, 0.8);
    k.box("blackMat", 4, H - 0.5, F - 62, W - 14, 0.4, 54, 0.1, 0);
    const holes = [
      rrect(u(40.8) - 11, 4.4, 22, 29.6, 1, 2),
      ...grid(u(2.6, 24.6), 3.4, 24.6, 32, 5, 6, 4, 4, 0.8),
      rrect(u(54.4, 3.4), 30.6, 3.4, 4, 0.6, 2),
      rrect(u(54.4, 3.4), 3.4, 3.4, 4, 0.6, 2),
    ];
    k.sheet("steelLight", "xy", rrect(0.2, 0.2, W - 0.4, H - 0.4, 0.8, 2), holes, F, 1.2, { solid: false });
    k.box("blackMat", 1.4, 1.4, F - 11.8, W - 2.8, H - 2.8, 0.6, 0, 0);
    // inlet
    const x = u(40.8),
      c = H / 2 + 0.4,
      cup = [
        [x - 3, c - 12.2],
        [x + 7.8, c - 12.2],
        [x + 7.8, c + 12.2],
        [x - 3, c + 12.2],
        [x - 7.8, c + 7.6],
        [x - 7.8, c - 7.6],
      ];
    k.sheet("black", "xy", rrect(x - 12, c - 15.8, 24, 31.6, 1.2, 3), [cup], F + 1.2, 1.4, { solid: false });
    k.loft("black", "xy", cup, F - 9, cup, F + 2.6, true);
    k.box("black", x - 9, c - 13, F - 9.2, 18, 26, 0.4, 0, 0);
    for (const y of [-7, 0, 7]) k.box("nickel", x - 1.8 + (y ? 1.4 : -1.4), c + y - 0.8, F - 9, 4, 1.6, 8, 0.2, 0);
    // release
    k.box("steelLight", u(55, 5), 10, F + 1, 5, 17, 0.8, 0.2, 0);
    k.prism("orange", "xy", rrect(u(53.4, 5), 7.6, 5, 20.6, 1.4, 3), F + 1.6, 13, 0.8);
    // handle: clear plastic loop, printed plate, strap
    const hx = u(7, 7.4),
      z = D;
    k.sheet(
      "clear",
      "zy",
      soften([[z - 1, H - 5], [z + 42, H - 9], [z + 66, H - 13], [z + 71, H - 18], [z + 71, 5], [z + 66, 0], [z + 58, 1], [z + 40, 6], [z - 1, 9]], 3),
      [soften([[z + 6, H - 12], [z + 42, H - 16], [z + 58, H - 20], [z + 60, 13], [z + 40, 13], [z + 6, 16]], 3)],
      hx,
      7.4,
      { occ: 0.3 },
    );
    k.push({ at: [hx + 3.7, H - 6.6, z + 23], rx: 0.094 });
    k.box("panel", -3.2, 0.1, -8.5, 6.4, 0.4, 17, 0.1, 0);
    k.label("top", 0, 0.54, 0, 6.4, 17, uv.own.watt, 2);
    k.pop();
    k.prism("velcro", "xz", rrect(hx - 3.6, z + 53, 14.6, 21, 4.4, 4), 6.6, 14, 1.4);
    k.prism("velcro", "xz", rrect(hx - 4.4, z + 56, 16.2, 16, 4.4, 4), 9, 9, 1.4);
  },

  // ---------------------------------------------------------------- back
  rearwall: placed((k, own) => {
    const S = "steelLight",
      z = 699,
      T = 1.3,
      pt = 5.76,
      face = z + T + 0.03;
    const row = (x, y, n, a = 4, b = a) => Array.from({ length: n }, (_, i) => rrect(x - i * pt - a / 2, y - b / 2, a, b, 0.7, 2));
    const slits = (x, y, n) => Array.from({ length: n }, (_, i) => rect(x - i * pt - 1.9, y - 0.8, 3.8, 1.6));
    const plate = (x0, x1, y0, y1, holes = []) => k.sheet(S, "xy", rect(x0, y0, x1 - x0, y1 - y0), holes, z, T, { solid: false });
    // raised edge around two rows of holes
    const lip = (x0, x1, y, h = 14.4) =>
      k.sheet(S, "xy", rrect(x0, y - h / 2, x1 - x0, h, 2.6, 4), [rrect(x0 + 1.1, y - h / 2 + 1.1, x1 - x0 - 2.2, h - 2.2, 1.8, 4)], z + T - 0.1, 0.7, { solid: false, soft: 1 });
    k.solid(0, 0, z, 434, 86, T, 0.5);

    // upper row: covers of slots 1 and 2, riser 3, covers of slots 7 and 8
    for (const [x0, x1, c] of [
      [309, 417, 402],
      [14, 130, 113.6],
    ]) {
      plate(x0, x1, 42.4, 59.4, [...row(c, 54, 14), ...row(c, 48.2, 14), ...row(x0 + 9, 54, 1), ...row(x0 + 9, 48.2, 1)]);
      plate(x0, x1, 59.4, 65, slits(c, 62, 14));
      plate(x0, x1, 65, 86, [...row(c, 77.2, 14), ...row(c, 71.4, 14), ...row(x0 + 9, 77.2, 1), ...row(x0 + 9, 71.4, 1)]);
      lip(c - 13 * pt - 5, c + 5, 51.1);
      lip(c - 13 * pt - 5, c + 5, 74.3);
    }
    plate(160, 275, 42.4, 59.4, [...row(254, 54, 14), ...row(254, 48.2, 14), ...row(166, 54, 1), ...row(166, 48.2, 1)]);
    lip(254 - 13 * pt - 5, 259, 51.1);
    plate(160, 275, 59.4, 65, slits(254, 62, 15));
    plate(160, 275, 65, 86, [rect(176, 66.4, 74, 15.6), ...[[262, 78], [262, 69], [166.6, 78], [166.6, 69]].map(([x, y]) => circle(x, y, 2.6, 16))]);
    for (const [x, y] of [
      [262, 78],
      [262, 69],
      [166.6, 78],
      [166.6, 69],
    ])
      k.sheet("nickel", "xy", circle(x, y, 2.9, 18), [circle(x, y, 1.7, 14)], z - 2, 3.6, { solid: false });
    k.sheet("bracket", "xy", rrect(176.6, 66.8, 72.8, 14.8, 1, 2), [...row(247.6 - 4, 77.2, 12, 4.1), ...row(247.6 - 4, 71.2, 12, 4.1)], z + 0.5, 1.6, { solid: false });
    k.label("back", 359.4, 55, face, 115, 20, own.s12);
    k.label("back", 217.5, 55, face, 115, 20, own.s45);
    k.label("back", 72.6, 55, face, 115, 20, own.s78);

    // middle row: covers of slots 3 and 9, steel post with the clip between them
    plate(236, 346, 18.4, 42.4, [...row(332, 31.8, 17), ...row(332, 26, 17)]);
    plate(88, 206, 18.4, 42.4, [...row(191, 31.8, 14), ...row(191, 26, 14), ...row(103, 31.8, 1), ...row(103, 26, 1)]);
    lip(234.6 + 2, 337, 28.9);
    lip(191 - 13 * pt - 5, 196, 28.9);
    plate(206, 236, 18.4, 42.4, row(216, 36, 1).concat(row(216, 30, 1), row(216, 24, 1), [rect(222, 20, 5, 20)]));
    k.box("nickel", 224, 20, 696, 3, 21, 7, 0.6, 0);
    k.cyl("nickel", 225.4, 21, 703, 1.6, 17, "y", 12);
    for (const [x, w] of [
      [241, 100],
      [92, 110],
    ])
      k.label("back", x + w / 2, 39.8, face, w, 3.2, own.gen);

    // bottom row: open where the cards come through
    plate(345, 348, 0.6, 18.4);
    plate(249, 257.4, 0.6, 18.4);
    plate(205.2, 221, 0.6, 18.4, [...row(215, 13, 1), ...row(209.2, 13, 1), ...[215, 209.2].map((x) => rrect(x - 2, 6.8, 4, 2, 0.6, 2))]);
    plate(169.6, 177, 0.6, 18.4);
    plate(82, 91.6, 0.6, 18.4);
    for (const [a, b] of [
      [177, 205.2],
      [221, 249],
    ]) {
      plate(a, b, 0.6, 4);
      plate(a, b, 16, 18.4);
    }
    k.label("back", 253.2, 9.6, face, 5, 10, own.n6);
    k.label("back", 173.2, 9.8, face, 7.4, 12, own.n10);
    k.label("back", 212.2, 3.4, face, 13.6, 4.5, own.m2);
    for (const [x, n] of [
      [351, 1],
      [86.8, 2],
    ]) {
      k.box(S, x - 3.6, 0.6, z, 7.2, 17.8, 1.6, 0.4, 0);
      screw(k, x, 13, z + 1.6, "z", 1, 3);
      k.label("back", x, 5, z + 1.64, 4.4, 8, own["psu" + n]);
    }
    k.box(S, 0, 85.2, 694, 434, 1, 6.4, 0.3, 0);
    k.box(S, 0, 0, z, 434, 1, 1.4, 0.2, 0);
    for (const x of [0, 432.8]) k.box(S, x, 0, z, 1.2, 86, 1.4, 0.2, 0);

    // brackets of the risers with their blue screws
    plate(275, 309, 42.4, 86);
    plate(130, 160, 42.4, 86);
    const B = "steelBright";
    for (const [x0, x1, sx, fx] of [
      [277, 308.6, 299, 288],
      [131, 159.6, 139.6, 150],
    ]) {
      k.sheet(B, "xy", soften([[x0, 41.4], [x1, 41.4], [x1, 86], [x0 + 13, 86], [x0 + 13, 83], [x0 + 11, 83], [x0 + 11, 86], [x0, 86]], 1.6), [circle(x0 + 5.5, 77, 2.2, 16), circle(x0 + 5.5, 56, 2.2, 16)].map((h) => (sx > x0 + 15 ? h : h.map(([x, y]) => [x0 + x1 - x, y]))), 701.6, 1.3);
      for (const y of [48, 58]) k.prism(B, "xy", rrect((x0 + x1) / 2 - 1, y - 1.3, 12, 2.6, 1.2, 3), 702.7, 0.8, 0.5, 0);
      thumb(k, sx, 72, 705.6, "z", 7);
      k.box(B, x0, 41.4, 702, x1 - x0, 1.2, 17, 0.4);
      thumb(k, fx, 45, 713, "y", 6.6);
    }
    for (const s of [0, 1]) {
      const x0 = s ? 415.6 : -2,
        cx = s ? 424.4 : 9.6;
      k.sheet(B, "xy", soften([[x0, 42], [x0 + 20.4, 42], [x0 + 20.4, 82], [x0 + 17, 86], [x0, 86]].map(([x, y]) => (s ? [x, y] : [2 * x0 + 20.4 - x, y])), 2), [0, 1, 2, 3, 4].map((i) => rrect(s ? 430.6 : -0.6, 47 + i * 5.8, 3.4, 3.6, 0.6, 2)), 701.6, 1.3);
      thumb(k, cx, 72, 705.6, "z", 7);
    }
  }),
  // light coloured handle bent around the ports, screwed on both sides
  rearhandle: placed((k) => {
    const M = "sand";
    const out = [[345, 706], [365, 706], [365, 736], [318, 736], [287, 752], [148, 752], [118, 736], [71, 736], [71, 706], [93, 706], [142, 706], [165, 729], [272, 729], [296, 706]];
    k.prism(M, "xz", soften(out, 3), 35, 5.6, 1);
    for (const [x, w] of [
      [345, 20],
      [71, 22],
    ]) {
      k.box(M, x, 17.4, 703, w, 18.4, 13, 1);
      k.box(M, x + 2, 17.4, 701, w - 4, 22, 4, 0.8);
      k.cyl("grey", x + w / 2, 40.5, 722, 3.8, 0.2, "y", 24);
      k.cyl("dark", x + w / 2, 40.7, 722, 2, 0.06, "y", 18);
    }
    for (const x of [306, 130]) {
      k.cyl("grey", x, 40.5, 725, 3.2, 0.2, "y", 22);
      k.cyl("dark", x, 40.7, 725, 1.6, 0.06, "y", 16);
    }
  }),
  // the bare edge of the board is what one sees of the memory from above
  dimm(k, p, uv) {
    const [W, , D] = p.size;
    BUILD.dimm(k, p, uv);
    k.chip("edge", W / 2 - 0.68, 33.45, (D - 133.35) / 2 + 0.2, 1.36, 0.2, 132.9);
  },
  cover(k, p, uv) {
    BUILD.cover(k, p, uv);
    const y = 87.75,
      z = p.opt.z[0];
    // pressed grooves near the front edge
    for (const a of [5, 12]) k.prism("coverSteel", "xz", rrect(10, z + a, 414, 2.4, 1.2, 4), y - 0.1, 0.7, 0.6, 0, 1);
    for (const x of [26, 378]) k.sheet("coverSteel", "xz", rrect(x, z + 4, 30, 14, 2, 3), [rrect(x + 1, z + 5, 28, 12, 1.4, 3)], y - 0.1, 0.8, { solid: false, soft: 1 });
  },

  // ---------------------------------------------------------------- bezel
  // One row of five hexagons joined by bars, half ones above and below; lock and plain badge.
  bezel(k, p) {
    const [W, H, D] = p.size,
      M = "bezelSilver",
      c = H / 2,
      xs = [-2, -1, 0, 1, 2].map((i) => W / 2 + 3 + i * 78),
      a = 28.6,
      f = 14.4,
      h = 24.6,
      top = H / 2 - 3.6,
      dx = (top - h) * 0.62,
      b = 2.7,
      xl = 13,
      xr = W - 8;
    const cells = [];
    const both = (P) => {
      cells.push(P.map(([x, y]) => [x, c + y]));
      cells.push(P.map(([x, y]) => [x, c - y]).reverse());
    };
    for (const x of xs) {
      cells.push([[x - a, c], [x - f, c - h], [x + f, c - h], [x + a, c], [x + f, c + h], [x - f, c + h]]);
      both([[x - f, h], [x + f, h], [x + f + dx, top + b], [x - f - dx, top + b]]);
    }
    for (let i = 0; i < 4; i++) {
      const l = xs[i],
        r = xs[i + 1];
      both([[l + a, 0], [r - a, 0], [r - f, h], [r - f - dx, top + b], [l + f + dx, top + b], [l + f, h]]);
    }
    both([[xl - b, 0], [xs[0] - a, 0], [xs[0] - f, h], [xs[0] - f - dx, top + b], [xl - b, top + b]]);
    both([[xs[4] + a, 0], [xr + b, 0], [xr + b, top + b], [xs[4] + f + dx, top + b], [xs[4] + f, h]]);
    const holes = cells.map((q) => soften(inset(q, b), 2.2, 2));
    lattice(k, M, rrect(0.2, 0.2, W - 0.4, H - 0.4, 2, 3), holes, 0.6, 6.4, 1);
    k.solid(0, 0, 0.6, W, 3.4, 6, 0.7);
    k.solid(0, H - 3.4, 0.6, W, 3.4, 6, 0.7);
    // dark back, seen only through the edges of the openings
    for (const y of [0.8, H - 3.2]) k.box("black", 2, y, 6.8, W - 4, 2.4, D - 6.8, 0.4, 0);
    // left end: a groove and the strip one presses
    k.box("dark", 6.6, 2.4, 0.5, 0.8, H - 4.8, 0.2, 0, 0);
    k.box("black", 1, 1, 6.8, 9, H - 2, D - 6.8, 0.6, 0);
    k.box("black", W - 7, 1, 6.8, 6, H - 2, D - 6.8, 0.6, 0);
    // lock on the corner of the first hexagon
    const x = xs[0] - f - 1,
      y = c + h - 0.4;
    k.cyl(M, x, y, -2.4, 8.6, 9, "z", 36, 8.8, 0.8);
    k.sheet("nickel", "xy", circle(x, y, 7.6, 32), [circle(x, y, 4.9, 28)], -2.7, 0.5, { solid: false });
    k.cyl("black", x, y, -2.52, 5, 0.3, "z", 28);
    k.cyl("nickel", x, y, -2.7, 3, 0.3, "z", 24);
    k.chip("dark", x - 0.7, y + 1.4, -2.76, 1.4, 3, 0.1);
    // plain badge in the middle
    k.prism("panel", "xy", rrect(xs[2] - 24, c - 5.6, 48, 11.2, 1.4, 3), -0.4, 5, 0.6);
    k.sheet(M, "xy", rrect(xs[2] - 22.8, c - 4.4, 45.6, 8.8, 0.9, 3), [rrect(xs[2] - 22.1, c - 3.7, 44.2, 7.4, 0.6, 3)], -0.46, 0.14, { solid: false });
  },
};

export default {
  parts: PARTS,
  labels: prints,
  board,
  spin: {
    fan: {
      center: [31, 31, 0],
      build(k) {
        const N = 5,
          R0 = 15,
          R1 = 27.4,
          z0 = 9,
          z1 = 31,
          nr = 6,
          nz = 7,
          b = k.buf("rotor");
        const P = (i, r, t) => {
          const a = (i / N) * PI * 2 + t * 1.06 - ((r - R0) / (R1 - R0)) * 0.42;
          return [Math.cos(a) * r, Math.sin(a) * r, z0 + t * (z1 - z0) + ((r - R0) / (R1 - R0)) * 2];
        };
        for (let i = 0; i < N; i++) {
          const base = b.count;
          for (let u = 0; u <= nr; u++)
            for (let v = 0; v <= nz; v++) {
              const r = R0 + ((R1 - R0) * u) / nr,
                t = v / nz,
                q = P(i, r, t),
                e = P(i, r + 0.1, t).map((w, j) => w - q[j]),
                f = P(i, r, t + 0.02).map((w, j) => w - q[j]),
                n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
                l = Math.hypot(...n);
              k.vert(b, ...q, ...n.map((w) => w / l), 0, 0);
            }
          for (let u = 0; u < nr; u++)
            for (let v = 0; v < nz; v++) {
              const q = base + u * (nz + 1) + v,
                n = [b.n[3 * q], b.n[3 * q + 1], b.n[3 * q + 2]];
              k.face(b, q, q + 1, q + nz + 2, n);
              k.face(b, q, q + nz + 2, q + nz + 1, n);
            }
        }
        // big hub: rounded cap, ring of marks, brass centre
        k.cyl("hub", 0, 0, 8.4, 15.2, 24, "z", 34, 15.2);
        k.cyl("hub", 0, 0, 6, 13, 2.4, "z", 34, 15.2);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * PI * 2 + 0.3;
          k.sheet("blackMat", "xy", circle(Math.cos(a) * 11, Math.sin(a) * 11, 1.3, 10), [], 5.92, 0.1, { solid: false });
          k.cyl("dark", Math.cos(a + 0.6) * 7.4, Math.sin(a + 0.6) * 7.4, 5.92, 0.8, 0.1, "z", 8);
        }
        k.cyl("ivory", 0, 0, 5.8, 5.2, 0.3, "z", 28);
        k.cyl("brass", 0, 0, 5.3, 3.4, 0.6, "z", 24);
        k.cyl("nickel", 0, 0, 5.1, 1, 0.3, "z", 6);
      },
    },
  },
  materials({ plastic, make, textures }) {
    const satin = { bumpMap: textures.pl, bumpScale: 0.12 };
    make("silver", { color: "#d3d4d3", metalness: 0.46, roughness: 0.46, ...satin });
    make("silverDark", { color: "#b3b3af", metalness: 0.44, roughness: 0.48, ...satin });
    make("latch", { color: "#d6d8d9", metalness: 0.75, roughness: 0.32 });
    make("bezelSilver", { color: "#d9dada", metalness: 0.52, roughness: 0.46, ...satin });
    make("steelBright", { color: "#c4c9ce", metalness: 0.85, roughness: 0.34 });
    make("bronze", { color: "#cdbca6", metalness: 0.84, roughness: 0.36 });
    make("bracket", { color: "#8b817a", metalness: 0.8, roughness: 0.36 });
    make("brass", { color: "#c9a860", metalness: 0.9, roughness: 0.32 });
    make("heatBlack", { color: "#1b1c1f", metalness: 0.35, roughness: 0.5 });
    make("lightBar", { color: "#58c4ee", emissive: "#1f9ff5", emissiveIntensity: 0.85, roughness: 0.4 });
    plastic("inlet", "#3a3a3c", 0.54, 0.5);
    plastic("edge", "#c2bd93", 0.5, 0);
    plastic("carrier", "#3b3b3d", 0.52, 0.5);
    plastic("fanBlack", "#26272a", 0.56, 0.5);
    make("rotor", { color: "#85888e", roughness: 0.4, side: 2 });
    plastic("hub", "#565960", 0.46, 0.4);
    plastic("lever", "#5b86d8", 0.5, 0.2);
    plastic("knob", "#2f62e0", 0.4, 0.1);
    plastic("tan", "#c9b18f", 0.5, 0.2);
    plastic("sand", "#cfccc0", 0.46, 0.2);
    plastic("tape", "#1d1e20", 0.8, 0.8);
    plastic("velcro", "#2a2b30", 0.95, 1);
  },
};
