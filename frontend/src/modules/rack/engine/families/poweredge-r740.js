// Parts that only the PowerEdge R740 and R740xd have. Same rules as in ../builders.js.
import { BUILD, SPIN } from "../builders.js";
import { rect, rrect, circle, grid, rng, inset, hexes } from "../kit.js";
import { PI, arc, screw, rj45, dsub, usbA, rear, chipQ, plug, dShape } from "../pieces.js";
import { prints, board, SCREWS, COILS } from "./poweredge-r740-art.js";

/** A common part with some of its labels taken from this family's sheet: { common name: own name }. */
const relabel = (type, names) => (k, p, uv) => {
  const own = {};
  for (const [name, mine] of Object.entries(names)) own[name] = uv.own[mine];
  BUILD[type](k, p, { ...uv, ...own });
};

// silver capacitor with the blue mark on top
const can = (k, x, y, z, r, h) => {
  k.box("black", x - r, y, z - r, r * 2, 0.8, r * 2, 0.2, 0);
  k.cyl("alu", x, y + 0.8, z, r, h - 0.8, "y", 16, r * 0.97, 0.8);
  k.sheet("cableBlue", "xz", arc(x, z, r * 0.86, 0.2, PI - 0.2, 8), [], y + h, 0.05, { solid: false });
};
// blue screw one turns by hand, with its steel point
const knob = (k, x, y, z, r, h) => {
  k.cyl("blue", x, y, z, r, h, "y", 26, r * 0.96, 1);
  k.cyl("cableBlue", x, y + h, z, r * 0.6, 0.12, "y", 20);
  k.cyl("steelLight", x, y + h + 0.1, z, r * 0.42, 0.12, "y", 16);
};
// solid with a front that slopes: w(u, v) is its depth, back the depth of its rear side
const wedge = (k, mat, outline, w, back) => {
  k.relief(mat, outline, w);
  k.loft(mat, "xy", outline, w, outline, back);
};
// frame with rounded edges: an outline and its opening
const frame = (k, mat, out, hole, w0, th, e = 0.7) => {
  k.sheet(mat, "xy", inset(out, e), [inset(hole, -e)], w0, th, { solid: false });
  k.loft(mat, "xy", inset(out, e), w0, out, w0 + e);
  k.loft(mat, "xy", hole, w0 + e, inset(hole, -e), w0, true);
  k.sheet(mat, "xy", out, [hole], w0 + e, th - e, { solid: false });
};
const hexagon = (x, y, a, f, h) => [
  [x - a, y],
  [x - f, y + h],
  [x + f, y + h],
  [x + a, y],
  [x + f, y - h],
  [x - f, y - h],
];

const VGA = (k) => {
  k.sheet("nickel", "xy", dShape(18.6, 10, 1.3), [dShape(17, 8.4, 1.3)], -1.6, 3, { solid: false });
  k.sheet("blackMat", "xy", dShape(17.2, 8.6, 1.3), [], -0.9, 0.7, { solid: false });
  for (let q = 0; q < 3; q++)
    for (let i = 0; i < 5; i++)
      k.cyl("dark", (i - 2) * 2.3 + (q === 1 ? -0.6 : 0.5), 2.1 - q * 2.1, -0.96, 0.5, 0.1, "z", 6);
};

const PARTS = {
  // ---------------------------------------------------------------- front
  ear(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      L = p.opt.side < 0,
      X = (x, w = 0) => (L ? x : W - x - w), // from the outer side
      F = 22;
    // flange that rests on the post of the rack, steel lid on the plastic
    k.sheet("steel", "xy", rect(X(0, 24), 0.6, 24, H - 1.2), [rrect(X(6, 9), 14, 9, 6.6, 3.2), rrect(X(6, 9), 66, 9, 6.6, 3.2)], F, 2);
    k.box("steelLight", X(0, 24), H - 1.1, 1, 24, 1, D - 2, 0.3, 0);
    k.box("steelLight", X(0, 24), 0.2, 1, 24, 1, D - 2, 0.3, 0);
    // body: whole above, set back below on the outer side where the handle is
    k.box("ear", X(0, W), 40, 0, W, H - 41.2, F, 1);
    k.box("ear", X(13, W - 13), 1.2, 0, W - 13, 39.6, F, 1);
    k.box("ear", X(0, 14), 1.2, 9, 14, 39.6, F - 9, 0.5);
    k.prism("black", "zy", [[1.2, 36.6], [3.4, 38.6], [9.4, 38.6], [9.4, 26], [6, 29]], X(1, 11.6), 11.6, 0.5);
    k.box("blackMat", X(1.6, 10.4), 3, 7.4, 10.4, 21, 2, 0.6, 0);
    if (L) {
      k.box("panel", 18.8, 47, -0.1, 5.4, 35, 0.2, 0, 0);
      k.label("front", 21.6, 66, -0.13, 4, 30, own.status);
      k.label("front", 16.4, 66, -0.03, 3.6, 30.6, own.signs);
      k.box("grey", 21, 30, -0.05, 1, 3, 0.1, 0, 0);
      return;
    }
    // power button on top, the two USB, the port of the management controller; monitor socket beside them
    k.box("panel", 0.8, 71.6, -0.3, 11, 12.4, 0.6, 0.25, 0);
    k.label("front", 6.3, 77.8, -0.34, 6.6, 6.6, own.power);
    for (const y of [59, 33.4]) {
      k.box("dark", 2.8, y - 7.4, -0.04, 7, 14.8, 0.1, 0, 0);
      k.push({ at: [6.3, y, -0.3], rz: PI / 2 });
      usbA(k);
      k.pop();
      k.label("front", 6.3, y + 9.4, -0.03, 5, 2.5, own.usb2);
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) k.cyl("dark", 3.4 + i * 1.4, 45 + j * 1.4, -0.05, 0.42, 0.1, "z", 6);
    k.box("dark", 4.2, 12, -0.04, 4.2, 9, 0.1, 0, 0);
    k.sheet("nickel", "xy", rrect(4.7, 12.6, 3.2, 7.8, 0.9), [rrect(5.2, 13.1, 2.2, 6.8, 0.6)], -0.3, 4, { solid: false });
    k.chip("blackMat", 6, 14, 0.2, 0.7, 5, 3);
    k.label("front", 6.3, 23, -0.03, 2.8, 2.8, own.wrench);
    k.push({ at: [17.6, 59.4, 0], rz: PI / 2 });
    VGA(k);
    k.pop();
    k.label("front", 17.6, 71.6, -0.03, 4.4, 3.3, own.mon);
    k.label("top", 9.6, H + 0.02, 10.6, 15, 15, own.badge);
  },

  // the frame that holds the drives; `kind` 35 or 25
  drivebay(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("steelLight", 0, 0, 1.4, W, 1.2, D - 1.4, 0.3, 0);
    k.box("blackMat", 0, H - 1.2, 0.6, W, 1, D, 0.2, 0);
    if (p.opt.kind === 35) {
      const holes = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) holes.push(rect(1.2 + i * 107.5, 2 + j * 27.8, 105.4, 27.3));
      k.sheet("black", "xy", rect(0, 0.6, W, H - 0.8), holes, 0.6, 2, { solid: false });
      for (let i = 0; i < 5; i++) {
        const x = i ? i * 107.5 - 0.9 : 0;
        k.box("steel", x, 1.2, 2.6, i % 4 ? 1.6 : 0.9, H - 2.6, D - 2.6, 0.2, 1);
        for (let j = 0; j < 3; j++) k.chip("dark", x + 0.2, 8 + j * 27.8, 0.55, 1, 15, 0.1);
      }
      for (const y of [29.4, 57.2]) k.box("steel", 0.6, y, 4, W - 1.2, 0.5, D - 4, 0, 0.5);
      for (let i = 0; i < 24; i++) k.chip("dark", 6 + i * 17.8, H - 1.8, 0.5, 9, 0.7, 0.14);
      return;
    }
    const w = 285,
      holes = [];
    for (let i = 0; i < 16; i++) holes.push(rect(1.4 + i * 17.75, 4.6, 16.6, 76.8));
    k.sheet("black", "xy", rect(0, 1.2, w, H - 2.4), holes, 0.6, 2, { solid: false });
    for (let i = 0; i <= 16; i++) {
      const x = 0.3 + i * 17.75;
      k.box("steel", x, 1.2, 2.6, 0.7, H - 2.6, D - 2.6, 0.1, 0.8);
      if (i < 16) for (const y of [2.6, H - 3.6]) k.chip("dark", x + 4, y, 0.5, 9, 1, 0.14);
    }
    k.prism("steelLight", "xy", rrect(0.4, 0.5, w - 1, 3.8, 0.4, 2), -0.4, 1, 0.2, 0);
    k.label("front", 1.6 + 142, 2.4, -0.43, 284, 3.6, uv.own.nums);
  },

  // 3.5 inch carrier: release on the left, honeycomb between two metal edges
  drive35(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own;
    // drive and its tray
    k.box("black", 3, 2.4, 14, W - 6, H - 5, D - 14, 0.6, 1);
    for (const x of [0.6, W - 1.8]) k.box("steel", x, 2, 10, 1.2, 13, D - 10, 0.2, 0);
    // left block
    const btn = circle(19.2, 13.6, 6.2, 28);
    k.sheet("carrier", "xy", rrect(0, 0.6, 27.4, H - 1.2, 0.8, 2), [btn], 0, 1.4, { solid: false });
    k.box("carrier", 0, 0.6, 1.3, 27.4, H - 1.2, 12.7, 0.6);
    k.box("panel", 1.6, 4.4, -0.12, 9, 18.4, 0.3, 0.1, 0);
    k.label("front", 6.2, 13.6, -0.15, 5, 18, own.act35);
    k.sheet("dark", "xy", rrect(11.8, 5.2, 14.8, 16.8, 1), [rrect(12.2, 5.6, 14, 16, 0.8)], -0.05, 0.1, { solid: false });
    k.loft("carrier", "xy", btn, 0, circle(19.2, 13.6, 4.4, 28), 1.2, true);
    k.cyl("carrier", 19.2, 13.6, 1.15, 4.6, 0.2, "z", 28);
    k.sheet("orangeRing", "xy", circle(19.2, 13.6, 3.7, 28), [circle(19.2, 13.6, 2.7, 28)], 0.5, 0.7, { solid: false });
    // face between the two edges
    const a = 28.2,
      b = W - 0.2;
    for (const [y, h] of [
      [0.4, 2.7],
      [H - 3.1, 2.7],
    ])
      k.prism(
        "rail",
        "xz",
        [
          [a, 0],
          [a + 1.2, -0.7],
          [b - 1.4, -0.7],
          [b, 0.8],
          [b, 11],
          [a, 11],
        ],
        y,
        h,
        0.5,
        1,
      );
    const y0 = 3.1,
      y1 = H - 3.1,
      wx = 90;
    k.sheet("carrier", "xy", rect(a, y0, b - a, y1 - y0), [rect(a + 2, y0 + 1.6, wx - a - 2, y1 - y0 - 3.2)], 0, 1.2, { solid: false });
    k.solid(a, y0, 8, b - a, y1 - y0, 6);
    k.solid(wx, y0, 0, b - wx, y1 - y0, 8);
    k.sheet("carrier", "zy", [[1, y0 + 1.6], [1, y1 - 1.6], [7, y1 - 1.6], [7, y0 + 1.6]], [], wx, 0.4, { solid: false });
    k.box("carrier", a + 2, y0 + 1, 1, wx - a - 2, 0.6, 7, 0, 0);
    k.box("carrier", a + 2, y1 - 1.6, 1, wx - a - 2, 0.6, 7, 0, 0);
    // slope beside the first window
    k.prism("carrier", "xz", [[a + 1.6, 1], [a + 2.4, 1], [a + 13, 6.4], [a + 13, 8.6], [a + 1.6, 8.6]], y0 + 1.4, y1 - y0 - 2.8, 0.2, 0);
    const m = a + 13;
    k.sheet("hexDark", "xy", rect(m, y0 + 1, wx - m, y1 - y0 - 2), hexes(m + 0.6, y0 + 1.4, wx - m - 1.2, y1 - y0 - 2.8, 4.5, 2.2), 7.4, 0.8, {
      solid: false,
    });
    for (const x of [m + (wx - m) / 3, m + ((wx - m) * 2) / 3]) k.box("carrier", x - 0.8, y0 + 1.2, 1.6, 1.6, y1 - y0 - 2.4, 6, 0.3, 0);
    k.sheet("dark", "xy", rrect(wx + 1, y0 + 2.6, b - wx - 2.4, y1 - y0 - 5.2, 0.6), [rrect(wx + 1.25, y0 + 2.85, b - wx - 2.9, y1 - y0 - 5.7, 0.5)], -0.03, 0.06, { solid: false });
    k.label("front", wx + 7.6, H / 2, -0.05, 10.6, 10.2, own.lff);
  },

  // 2.5 inch carrier: release on top, three windows, metal edges on both sides
  drive25(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      top = 57.4,
      c = W / 2;
    k.box("black", 1.4, 2, 12, W - 2.8, H - 4, D - 12, 0.5, 1);
    const y = top + 6.1,
      btn = circle(c, y, 4.9, 24);
    k.sheet("carrier", "xy", rrect(0, top, W, H - top, 0.7, 2), [btn], 0, 1.4, { solid: false });
    k.box("carrier", 0, top, 1.3, W, H - top, 11.7, 0.6);
    k.box("panel", 1, H - 6.4, -0.1, W - 2, 5, 0.3, 0.1, 0);
    k.label("front", c, H - 3.9, -0.13, W - 2.2, 4, own.act25);
    k.sheet("dark", "xy", rrect(1.2, top + 0.6, W - 2.4, 11, 0.8), [rrect(1.5, top + 0.9, W - 3, 10.4, 0.7)], -0.04, 0.1, { solid: false });
    k.loft("carrier", "xy", btn, 0, circle(c, y, 3.6, 24), 1.2, true);
    k.cyl("carrier", c, y, 1.15, 3.8, 0.2, "z", 24);
    k.sheet("orangeRing", "xy", circle(c, y, 3.3, 24), [circle(c, y, 2.3, 24)], 0.5, 0.7, { solid: false });
    for (const x of [0, W - 1.9])
      k.prism("rail", "zy", [[-0.7, 1.6], [0.6, 0.3], [11, 0.3], [11, top - 0.6], [0.6, top - 0.6], [-0.7, top - 1.8]], x, 1.9, 0.4, 1);
    const wins = [
      [38.6, 12.6],
      [27, 10.2],
      [15.4, 10.2],
    ];
    k.sheet("carrier", "xy", rect(1.9, 0.6, W - 3.8, top - 1.4), wins.map(([a, h]) => rect(3.1, a, W - 6.2, h)), 0, 1.4, { solid: false });
    k.solid(1.9, 0.6, 7, W - 3.8, top - 1.4, 6);
    k.solid(1.9, 0.6, 0, W - 3.8, 14, 7);
    k.sheet("hexDark", "xy", rect(2.2, 14, W - 4.4, 38), hexes(2.6, 15, W - 5.2, 36.4, 4.1, 2), 6, 0.8, { solid: false });
    for (const [a, h] of wins) for (const q of [a - 0.8, a + h]) k.box("carrier", 2.2, q, 1.2, W - 4.4, 0.8, 5, 0, 0);
    k.label("front", c + 0.2, 8, -0.03, 9, 9.6, own.sff, 1);
  },

  // right end of the front with 2.5 inch drives: steel mesh around the optical drive and the USB panel
  frontpanel(k, p) {
    const [W, H, D] = p.size;
    const F = [
      [0.8, 0.8],
      [W - 0.8, 0.8],
      [W - 0.8, H - 1.2],
      [0.8, H - 1.2],
    ];
    k.sheet("ear", "xy", F, [rect(6, 5.4, 88, 56.8), rect(94.6, 5.4, 41, 34), rect(5, 68.6, 132, 14.4), rect(96, 44, 41, 23.6)], 0, 2.2, {
      solid: false,
    });
    const mesh = (x, y, w, h, nx, ny) =>
      k.sheet("hexDark", "xy", rect(x, y, w, h), grid(x + 0.5, y + 0.5, w - 1, h - 1, nx, ny, (w - 1) / nx - 0.75, (h - 1) / ny - 0.75, 0.2), 1.6, 1, {
        solid: false,
      });
    mesh(6, 5.4, 44, 28.4, 10, 6);
    mesh(50, 5.4, 44, 28.4, 10, 6);
    mesh(6, 33.8, 44, 28.4, 10, 6);
    mesh(50, 33.8, 44, 28.4, 10, 6);
    mesh(94.6, 5.4, 41, 34, 9, 7);
    k.solid(1, 1, 0, W - 2, 62, 4, 0.7);
    for (const x of [0.8, W - 1.8]) k.box("steel", x, 1, 2.2, 1, H - 2.4, D - 2.2, 0.2, 0.8);
    k.box("steel", 1, 66.4, 2.4, W - 2, 0.8, D - 3, 0, 0.6);
    k.box("blackMat", 2, 2, D - 2, W - 4, 62, 1, 0, 0.6);
    // service tag on a slide, blank
    k.box("black", 92, 0.6, -0.8, 44, 2.6, 3, 0.4, 0);
  },
  optical(k, p) {
    const [W, H, D] = p.size;
    k.box("steel", 1, 0.6, 3, W - 2, H - 1.2, D - 3, 0.4);
    k.box("ear", 0, 0, 0, W, H, 3.4, 0.6, 0);
    k.chip("dark", 1.4, 2.6, -0.03, W - 2.8, 0.3, 0.06);
    k.prism("black", "xy", rrect(77, 4.6, 11, 4.6, 0.8), -0.5, 0.8, 0.25, 0);
    k.cyl("dark", 70.4, 6.6, -0.05, 0.7, 0.1, "z", 10);
    k.cyl("dark", 97, 5.8, -0.05, 0.6, 0.1, "z", 10);
  },
  usbpanel(k, p, uv) {
    const [W, H] = p.size;
    k.box("ear", 0, 0, 0, W, H, 4, 0.7);
    k.box("dark", 14.6, H / 2 - 3.4, -0.04, 14, 6.8, 0.1, 0, 0);
    k.push({ at: [21.6, H / 2, -0.3] });
    usbA(k, "cableBlue");
    k.pop();
    k.label("front", 8.4, H / 2, -0.03, 7, 3.4, uv.own.usb3);
  },

  // the lid over the drives, that stays on; with 2.5 inch drives its last strip slides off
  frontcover(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      sff = p.opt.sff,
      y = H - 0.9,
      end = sff ? 117 : D;
    k.sheet("coverSteel", "xz", rect(0, 0, W, end), [], y, 0.9);
    k.box("coverSteel", 0, H - 1.5, 0, W, 1, 0.9, 0.2, 0);
    for (const x of [0, W - 1]) k.box("coverSteel", x, H - 8, 22, 1, 7.4, end - 22, 0.2, 0);
    // labels: read from the left side of the server
    const s = sff ? -6 : 0,
      top = H + 0.03;
    k.label("top", 73.5, top, 102 + s, 86, 33, uv.reg);
    k.sheet("coverSteel", "xz", rrect(122, 51 + s, 300, 70, 1.6), [rrect(123.2, 52.2 + s, 297.6, 67.6, 1)], H - 0.1, 0.4, { solid: false, soft: 1 });
    k.label("top", 176, top, 86 + s, 63, 102, own.led, 1);
    k.label("top", 289, top, 86 + s, 63, 121, own[sff ? "cfgs" : "cfgl"], 1);
    k.label("top", 382, top, 86 + s, 63, 61, own.qrl, 1);
    if (!sff) {
      k.box("coverSteel", 0, H - 6, D - 1, W, 5.6, 1, 0.2, 0);
      return;
    }
    k.sheet("coverSteel", "xz", rect(0, 118, W, D - 118), [rrect(4, 124, 13, 26, 1.4), rrect(W - 17, 124, 13, 26, 1.4)], y, 0.9);
    k.box("dark", 0.6, y - 0.4, end - 0.4, W - 1.2, 0.3, 2, 0, 0);
    k.box("coverSteel", 0, H - 6, D - 1, W, 5.6, 1, 0.2, 0);
    for (const x of [0, W - 1]) k.box("coverSteel", x, H - 8, 118, 1, 7.4, D - 118, 0.2, 0);
    k.sheet("coverSteel", "xz", rrect(24, 128, W - 48, 42, 3), [rrect(25.6, 129.6, W - 51.2, 38.8, 2)], H - 0.1, 0.8, { solid: false, soft: 1 });
    k.sheet("coverSteel", "xz", rrect(30, 134, W - 60, 30, 3), [rrect(31.2, 135.2, W - 62.4, 27.6, 2)], H - 0.1, 0.6, { solid: false, soft: 1 });
    for (const x of [4.4, W - 16.6]) {
      k.prism("blue", "xz", rrect(x, 124.4, 12.2, 25.2, 1.2, 3), H - 1.6, 1.9, 0.4, 0);
      k.label("top", x + 6.1, H + 0.33, 137, 8, 12, own.arrow);
    }
  },

  // ---------------------------------------------------------------- backplanes
  backplane(k, p, uv) {
    const [W, H, T] = p.size,
      sff = p.opt.sff,
      holes = [];
    if (sff) for (let i = 0; i < 16; i++) holes.push(rrect(4 + i * 17.75, 44, 9.6, 26, 1, 2));
    else
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) holes.push(rrect(6 + i * 107.5, 6 + j * 27.8, 44, 14, 1.2, 3), rrect(70 + i * 107.5, 6 + j * 27.8, 24, 14, 1.2, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), holes, 0, T);
    if (sff) for (let i = 0; i < 16; i++) k.box("black", 5 + i * 17.75, 8, -6, 6, 34, 6, 0.3);
    else for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.box("black", 52 + i * 107.5, 4 + j * 27.8, -6, 7, 20, 6, 0.3);
    // sockets on the rear side: power, signals, drives
    for (const [m, x, y, w, h, d, nx] of p.opt.plugs) {
      k.box(m, x, y, T, w, h, d, 0.5);
      for (let i = 0; i < nx; i++) k.chip("dark", x + (w / nx) * (i + 0.24), y + 1.6, T + d - 0.02, (w / nx) * 0.52, h - 3.2, 0.06);
      k.box("nickel", x + 1, y + h - 0.1, T + 0.4, w - 2, 1, d - 1, 0.2, 0);
    }
    for (const x of p.opt.screws) screw(k, x, H - 7, T, "z", 1, 3);
    const r = rng(15);
    for (let i = 0; i < 130; i++)
      k.chip(r() < 0.6 ? "chip" : r() < 0.5 ? "ivory" : "grey", 4 + r() * (W - 10), H - 2 - r() * 9, T, 0.8 + r() * 2.4, 0.6 + r() * 1.5, 0.8);
    for (let i = 0; i < 9; i++) k.box("chip", 14 + i * (W / 9.4), H - 11, T, 7, 6, 1.2, 0.2, 0);
    k.label("back", W * 0.68, H - 7, T + 0.06, 15, 10, uv.own.white);
  },
  // board with the drive expander, lying behind the lid of the 2.5 inch backplane
  expander(k, p, uv) {
    const [W, H, D] = p.size,
      t = H - 9;
    k.sheet("pcb", "xz", [[0, 0], [W, 0], [W, D - 8], [W - 6, D - 2], [W - 60, D - 2], [W - 66, D - 9], [70, D - 9], [64, D], [0, D]], [], t - 1.6, 1.6);
    // posts down to the floor of the case
    for (const x of [14, W / 2, W - 30]) {
      k.box("steel", x, 1.4 - p.pos[1], 2, 5, p.pos[1] + t - 3, 5, 0.3, 0);
      screw(k, x + 2.5, t, 13, "y", 1, 3);
    }
    k.box("chip", W * 0.62, t, 5, 17, 2, 17, 0.3, 0.8);
    k.box("alu", W * 0.62 + 2, t + 2, 7, 13, 0.3, 13, 0.1, 0);
    for (const [x, z, w, d] of [
      [0.2, 6, 9, 9],
      [0.32, 10, 7, 7],
      [0.44, 5, 10, 8],
      [0.78, 8, 8, 8],
      [0.83, 6, 6, 10],
    ])
      chipQ(k, W * x, t, z, w, d);
    // sockets of the drive cables at both ends
    for (const z of [3, 12]) {
      k.box("nickel", W - 14, t, z, 18, 8, 7.6, 0.4);
      k.box("black", -4, t, z + 1, 12, 7, 7, 0.5);
    }
    for (const x of [0.11, 0.26, 0.52]) can(k, W * x, t, 17, 3.2, 7);
    k.label("top", W * 0.4, t + 0.05, 17, 16, 9, uv.own.white);
    const r = rng(31);
    for (let i = 0; i < 180; i++) k.chip(r() < 0.6 ? "chip" : r() < 0.5 ? "ivory" : "gold", 8 + r() * (W - 18), t, 2 + r() * (D - 14), 0.8 + r() * 1.8, 0.6, 0.8 + r() * 1.6);
  },

  // ---------------------------------------------------------------- cooling
  fanbracket(k, p, uv) {
    const X = -p.pos[0],
      Z = -p.pos[2],
      [W, H] = p.size,
      own = uv.own,
      f = p.opt.fans,
      top = H;
    k.box("blackMat", 8, 0, 200 + Z, W - 16, 1.2, 62, 0.3);
    // front: steel rail with the numbers, black wall with the six mouths
    k.box("steelLight", f[0] + X - 1, top - 1, 197.6 + Z, 403, 1, 6, 0.3, 0.8);
    k.box("steelLight", f[0] + X - 1, top - 8, 197.6 + Z, 403, 7, 0.9, 0.2, 0.8);
    f.forEach((x, i) => {
      k.sheet("black", "xy", rect(x + X - 0.6, 1, 62.8, top - 9), [circle(x + X + 30.8, 32, 28.8, 28)], 201 + Z, 1.4, { solid: false });
      k.label("top", x + X + 31, top + 0.02, 200.7 + Z, 12, 4.6, own["f" + (i + 1)]);
    });
    // walls between the fans, with the slots where these slide
    for (const x of [f[0] - 1.6, f[1] - 1, f[2] - 1, f[4] - 1, f[5] - 1, f[5] + 61.8])
      k.box("black", x + X, 1, 203 + Z, 0.8, top - 5, 47, 0.2, 0.7);
    // rear: foam strip on a black wall
    for (const [a, b] of [
      [f[0] - 2, 206],
      [230, f[5] + 63],
    ]) {
      k.box("black", a + X, top - 12, 250 + Z, b - a, 11, 10, 0.6);
      k.box("blackMat", a + X + 1, top - 1.4, 250.8 + Z, b - a - 2, 1.4, 9, 0.5, 0);
    }
    f.forEach((x) => k.sheet("black", "xy", rect(x + X - 0.6, 1, 62.8, top - 12), [circle(x + X + 30.8, 32, 28.8, 28)], 250.4 + Z, 1.4, { solid: false }));
    // steel in the middle, with its screw
    k.box("steelLight", 206.4 + X, top - 1.2, 192 + Z, 21.6, 1.2, 70, 0.4);
    for (const x of [206.4, 226.8]) k.box("steelLight", x + X, 2, 193 + Z, 1.2, top - 3, 68, 0.3);
    k.box("steelLight", 206.4 + X, 2, 260.6 + Z, 21.6, top - 3, 1.2, 0.3);
    k.sheet("steelLight", "xz", rrect(210 + X, 214 + Z, 14.4, 30, 2.4), [circle(217.2 + X, 229 + Z, 4.8, 20)], top - 0.1, 0.8, { solid: false, soft: 1 });
    screw(k, 217.2 + X, top + 0.6, 229 + Z, "y", 1, 3.6);
    // blue levers at both ends, black steps under them
    for (const s of [0, 1]) {
      const m = (q) => q.map(([x, z]) => [(s ? 434 - x : x) + X, z + Z]);
      k.box("black", (s ? 419 : 6) + X, 1, 184 + Z, 9, top - 8, 60, 0.5);
      k.prism("blue", "xz", m([[6, 196], [9, 184], [13, 181], [22.4, 181], [22.4, 187], [16, 192], [16, 238], [13.6, 243], [6, 243]]), top - 7, 8.4, 0.9);
      k.box("cableBlue", (s ? 419.6 : 8.4) + X, top + 1.3, 200 + Z, 6, 0.3, 32, 0.1, 0);
      k.prism("blue", "xz", m([[5, 164], [15, 164], [15, 172], [11, 174], [11, 184], [5, 184]]), top - 22, 20, 0.8);
      k.box("cableBlue", (s ? 421 : 7) + X, top - 2, 166 + Z, 6, 0.4, 5, 0.1, 0);
    }
  },
  // seen from the front the release is on the left, the finger hole on the right
  fan(k, p, uv) {
    const [W, H, D] = p.size,
      c = 30.8,
      cy = 30,
      own = uv.own,
      t = H - 1.6;
    const body = rrect(0.8, 0.6, 60, 61, 2.4, 3),
      bore = circle(c, cy, 27.8, 36);
    k.sheet("black", "xy", body, [bore], 2.4, 39, { solid: false });
    for (const [a, b, w, h] of [
      [0.8, 0.6, 60, 2.6],
      [0.8, 57.6, 60, 4],
      [0.8, 3, 2.6, 55],
      [58, 3, 2.6, 55],
    ])
      k.solid(a, b, 2.4, w, h, 39);
    // mouth, wider than the bore
    k.loft("black", "xy", circle(c, cy, 28.6, 36), 1.2, circle(c, cy, 27.8, 36), 4, true);
    k.sheet("black", "xy", body, [circle(c, cy, 28.6, 36)], 1.2, 1.4, { solid: false });
    // housing on top, narrower in the middle
    k.box("black", 9, 61, 2.6, 43, t - 61, 39, 0.8);
    for (const x of [0.8, 57.4]) k.box("black", x, 61, 2.6, 3.4, t - 61, 39, 0.5);
    k.box("blackMat", 4, 61, 38, 54, t - 61, 1.6, 0.2, 0);
    k.box("blackMat", 4, 61.2, 4, 54, 0.6, 34, 0, 0);
    // lid with the release window and the finger hole
    const z0 = 1,
      z1 = D - 1,
      m = 23;
    const lid = [
      [0.4, z0],
      [W - 0.4, z0],
      [W - 0.4, m - 9.4],
      ...arc(W - 0.8, m, 9.4, -PI / 2, -PI * 1.5, 12),
      [W - 0.4, m + 9.4],
      [W - 0.4, z1],
      [0.4, z1],
      [0.4, m + 7.6],
      ...arc(0.8, m, 7.6, PI / 2, -PI / 2, 10),
      [0.4, m - 7.6],
    ];
    k.sheet("blackSoft", "xz", lid, [], t, 1.6, { solid: false });
    k.solid(0.4, t, z0, W - 0.8, 1.6, 12);
    k.solid(0.4, t, m + 9, W - 0.8, 1.6, z1 - m - 9);
    k.solid(10, t, 13, 40, 1.6, 20);
    k.prism("orange", "xz", [...arc(-2.6, m, 8.6, -PI * 0.27, PI * 0.27, 10), ...arc(-3.4, m, 5.6, PI * 0.34, -PI * 0.34, 10)], t - 3, 4.2, 0.7, 0);
    k.box("orange", 1.2, 44, m - 5, 1.4, t - 46, 10, 0.3, 0.6);
    k.label("top", c - 0.6, H + 0.04, 24.4, 26, 24, own.air);
    for (const x of [12, 46]) k.chip("dark", x, H - 0.01, 3.4, 5, 0.05, 1.8);
    // motor behind the blades, held by vanes
    k.cyl("black", c, cy, 33, 14.6, 8, "z", 32, 14.6, 1);
    k.label("back", c, cy, 41.05, 22, 22, own.hub);
    for (let i = 0; i < 11; i++) {
      k.push({ at: [c, cy, 0], rz: (i / 11) * PI * 2 });
      for (let j = 0; j < 3; j++) {
        k.push({ at: [14 + j * 4.7, j * j * 0.8, 0], rz: j * 0.26 + 0.1 });
        k.chip("black", 0, -0.45, 34, 5.4, 0.9, 6.4);
        k.pop();
      }
      k.pop();
    }
    k.box("grey", 4, -1.4, 30, 10, 4, 9, 0.4, 0);
  },
  // two heights: a tower of flat plates in front, upright fins behind
  heatsink(k, p) {
    const [W, H, D] = p.size,
      T = 53,
      top = 30;
    k.box("nickel", 1, 0.4, 0.6, W - 2, 4.4, D - 1.2, 0.5);
    k.box("blackSoft", 4, -1.4, 4, W - 8, 1.8, D - 8, 0.3, 0);
    // the corner before the second memory bank is cut: a screw and the blue clip stand there
    const plate = (e) => [
      [17, e],
      [W - e - 1.6, e],
      [W - e, e + 1.6],
      [W - e, T - e],
      [e, T - e],
      [e, 19],
      [15, 19],
      [17, 17],
    ];
    for (let i = 0; i < 26; i++) k.sheet("fin", "xz", plate(i % 2 ? 1.2 : 0.9), [], 7.4 + i * 2.2, 0.6, { solid: false });
    k.solid(17, 6, 1, W - 18, H - 7, T - 2);
    k.solid(1, 6, 19, 16, H - 7, T - 20);
    k.prism("nickel", "xz", plate(0.2), H - 1.8, 1.8, 0.5, 0);
    for (const [x, z] of [
      [15.5, 37],
      [W / 2 + 2, 13.6],
      [W - 15.5, 37],
    ]) {
      k.cyl("dark", x, H + 0.01, z, 3.7, 0.05, "y", 20);
      k.cyl("copper", x, H, z, 3.4, 1.4, "y", 22, 3);
      k.cyl("copper", x, H + 1.4, z, 3, 0.7, "y", 22, 1.2);
    }
    // rear fins: the last ones leave the two corners free
    const N = 40,
      st = (W - 3) / N;
    for (let i = 0; i <= N; i++) {
      const x = 1.5 + i * st,
        out = x < 17 || x > W - 17,
        z1 = out ? D - 24 : D - 2;
      k.chip("fin", x - 0.25, 8, T + 1, 0.5, top - 8, z1 - T - 1);
      k.chip("fin", x - 0.25, top - 0.4, T + 1, st - 0.35, 0.4, z1 - T - 1);
    }
    k.solid(1.4, 8, T + 1, W - 2.8, top - 8, D - 25 - T, 0.96);
    k.solid(17, 8, D - 24, W - 34, top - 8, 22, 0.96);
    k.box("nickel", 3, 4.6, T, W - 6, 3.6, D - T - 6, 0.4, 0);
    for (const [z, a, b] of [
      [63, 1.2, W - 1.2],
      [79, 1.2, W - 1.2],
      [96, 17, W - 17],
    ]) {
      k.box("nickel", a, top - 0.1, z, b - a, 0.7, 4.2, 0.2, 0);
      k.chip("fin", a, top + 0.58, z + 2, b - a, 0.1, 0.4);
    }
    // screws at the corners, blue clips at two of them
    for (const [x, z] of [
      [9, 9],
      [9, D - 12],
      [W - 9, D - 12],
    ]) {
      k.cyl("nickel", x, 4.8, z, 5, 3, "y", 24, 4.6);
      k.cyl("dark", x, 7.8, z, 2.2, 0.06, "y", 6);
    }
    for (const [x, z, s] of [
      [0.6, 3, 1],
      [W - 8.6, D - 9, -1],
    ]) {
      k.box("blue", x, 1.6, z - (s > 0 ? 3 : -3), 8, 5, 9, 0.7, 0.8);
      k.prism("blue", "zy", [[z + 1, 5], [z + 4, 5], [z + 4 + s, 17], [z + 1 + s, 17]], x + 2, 4.4, 0.5, 0);
    }
  },
  // black cover over the chipset and the wing that keeps the air of the memory apart
  airduct(k, p) {
    const q = (a) => a.map(([x, z]) => [x - p.pos[0], z - p.pos[2]]),
      X = (x) => x - p.pos[0],
      Z = (z) => z - p.pos[2],
      M = "blackSoft";
    k.prism(M, "xz", q([[208, 430], [271, 430], [271, 512], [208, 512]]), 24, 2.4, 0.5);
    k.box(M, X(208), 0, Z(430), 2, 24, 82, 0.3);
    k.box(M, X(269), 0, Z(430), 2, 24, 82, 0.3);
    k.sheet(M, "zy", [[430, 0], [430, 25], [420, 13], [417, 13], [417, 0]].map(([z, y]) => [Z(z), y]), [], X(208), 63, { solid: false });
    // wing: a tall wall that starts at the memory and closes on the cover
    k.prism(M, "xz", q([[166, 410], [170, 410], [170, 417], [212, 441], [212, 452], [207, 452], [207, 444], [166, 420]]), 0, 34, 0.5);
    k.sheet(M, "xz", q([[168, 411], [270, 411], [270, 431], [208, 431], [208, 441], [168, 418]]), [], 9.6, 2, { solid: false });
    k.solid(X(168), 9, Z(411), 102, 3, 22);
    screw(k, X(217), 26.4, Z(459), "y", 1, 3);
    k.box("black", X(228), 26.4, Z(487), 26, 5, 13, 0.6);
    k.box("dark", X(231), 31.4, Z(490), 20, 0.05, 7, 0, 0);
    k.box("black", X(254), 0, Z(500), 18, 30, 12, 0.6);
    screw(k, X(263), 30, Z(506), "y", 1, 2.8);
  },

  // ---------------------------------------------------------------- boards
  mainboard(k, p, uv) {
    const o = p.opt,
      t = o.top,
      xs = o.outline.map((q) => q[0]),
      zs = o.outline.map((q) => q[1]),
      x0 = Math.min(...xs),
      z0 = Math.min(...zs);
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, {
      fit: [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0],
    });
    for (const [x, z] of SCREWS) {
      k.cyl("nickel", x, 1.2, z, 3, t - 2.8, "y", 6);
      screw(k, x, t, z, "y", 1, 3.2);
    }
    k.box("blackMat", 196, 1.25, 624, 100, 0.4, 52, 0, 0);
    for (const x of o.cpu) {
      k.box("nickel", x - 38, t, 296, 76, 1.4, 112, 0.4, 0.8);
      for (const a of COILS) {
        k.box("grey", x + a, t, 280.6, 7.8, 6.6, 10, 0.7);
        k.chip("chip", x + a + 1, t, 272.8, 5.4, 1.1, 5.4, 0.2);
        k.chip("chip", x + a + 1, t, 266.6, 5.4, 1.1, 4.6, 0.2);
      }
      for (const [a, z] of [
        [-26, 262],
        [-13, 254],
        [6, 256],
        [26, 264],
      ])
        can(k, x + a, t, z, 3.8, 8.4);
    }
    for (const [x, z, r, h] of [
      [60, 254, 3.6, 7.6],
      [186, 256, 3.6, 7.6],
      [250, 254, 3.6, 7.6],
      [372, 256, 3.6, 7.6],
      [128, 432, 3.4, 7],
      [298, 531, 3.6, 8],
      [320, 536, 3.6, 8],
      [321, 520, 3.4, 7.4],
      [293, 596, 3.4, 7],
    ])
      can(k, x, t, z, r, h);
    // input filter behind the second processor
    for (const [x, z] of [
      [161, 428],
      [172, 425],
      [183, 430],
      [165, 440],
      [176, 437],
      [187, 442],
    ]) {
      k.cyl("maroon", x, t, z, 4.6, 12, "y", 18, 4.6, 0.8);
      k.cyl("alu", x, t + 12, z, 4.2, 0.4, "y", 18);
    }
    k.box("ivory", 184, t, 448, 14, 11, 9, 0.6);
    // fan sockets along the front edge, power and signals of the backplane
    for (const x of o.fans) {
      k.box("black", x - 6, t, 223, 12, 9, 11, 0.6);
      k.box("dark", x - 4.4, t + 9, 225.4, 8.8, 0.05, 6.4, 0, 0);
      for (let i = 0; i < 6; i++) k.chip("gold", x - 3.2 + (i % 3) * 2.8, t + 8, 226.6 + Math.floor(i / 3) * 3, 0.7, 1.1, 0.7);
    }
    plug(k, "black", 32, t, 223, 13, 9, 10, 3, 2);
    plug(k, "black", 50, t, 223, 14, 8, 9, 5, 2);
    plug(k, "ivory", 76, t, 224, 17, 6, 7, 9, 2);
    plug(k, "black", 306, t, 223, 14, 8, 9, 5, 2);
    plug(k, "black", 383, t, 223, 8, 7, 9, 2, 2);
    // blue grips one lifts the board by
    k.cyl("blue", 124, t, 246, 4.6, 26, "y", 20, 4.2, 0.8);
    k.prism("blue", "xz", rrect(108, 240.6, 32, 10.4, 4), t + 24, 5, 0.9);
    k.cyl("cableBlue", 124, t + 29, 246, 3.4, 0.08, "y", 20);
    // sockets behind the second processor
    k.box("black", 40, t, 424, 14, 11, 34, 0.7);
    for (const x of [42, 48]) k.box("dark", x, t + 11, 426, 3.4, 0.05, 30, 0, 0);
    plug(k, "ivory", 66, t, 428, 6, 8, 16, 1, 6);
    plug(k, "black", 78, t, 430, 7, 8, 14, 2, 6);
    plug(k, "black", 90, t, 432, 12, 9, 12, 2, 2);
    plug(k, "ivory", 108, t, 434, 10, 9, 13, 2, 3);
    plug(k, "ivory", 122, t, 440, 18, 7, 7, 9, 2);
    plug(k, "ivory", 145, t, 436, 9, 9, 10, 2, 2);
    // the two long sockets of the power supplies, past the edge of the board
    for (const x of [12, 102]) {
      k.box("black", x + 2, t - 3, 455, 74, 13, 15, 0.7);
      for (let i = 0; i < 14; i++) k.chip("blackSoft", x + 5 + i * 5, t + 10, 456, 2.6, 0.6, 13);
    }
    // riser and network card sockets
    for (const [m, x, z, w, d, h] of [
      ["black", 399, 494, 7.4, 92, 9],
      ["black", 399, 592, 7.4, 58, 9],
      ["black", 274, 456, 11, 28, 10],
      ["black", 274, 489, 11, 16, 10],
      ["black", 211, 548, 9, 66, 7],
      ["black", 196.4, 566, 7, 32, 8],
    ]) {
      k.box(m, x, t, z, w, h, d, 0.5);
      k.chip("dark", x + w / 2 - 1.1, t + h, z + 2, 2.2, 0.06, d - 4);
    }
    k.box("gold", 213.4, t + 7, 551, 3, 1, 60, 0.2, 0);
    // chips: logic, management controller with its bare die, memory, video, network
    k.box("pcb", 319, t, 563, 27, 1.2, 27, 0.2, 0);
    k.box("dieTop", 320, t + 1.2, 564, 25, 0.8, 25, 0.3, 0);
    k.box("alu", 328.6, t + 2, 572.6, 7.6, 0.4, 7.6, 0.1, 0);
    for (const [x, z, w, d] of [
      [352, 507, 21, 21],
      [313, 543, 14, 9],
      [336, 551, 6, 6],
      [354, 554, 6, 9],
      [328, 622, 13, 17],
      [377, 626, 8, 8],
      [359, 648, 8, 13],
      [301, 625, 6, 7],
      [312, 606, 7, 7],
      [378, 600, 7, 7],
      [150, 418, 9, 6],
      [66, 416, 7, 6],
      [240, 598, 9, 7],
      [330, 494, 7, 7],
    ])
      chipQ(k, x, t, z, w, d);
    for (const [x, z] of [
      [307, 512],
      [287, 516],
      [291, 610],
      [302, 612],
      [134, 418],
    ]) {
      k.box("tan", x, t, z, 9, 4.4, 9, 0.6);
    }
    knob(k, 301, t, 560, 6.6, 9);
    k.label("top", 383, t + 0.06, 512, 13, 11, uv.own.white);
    k.label("top", 383, t + 0.06, 532, 15, 13, uv.own.white);
    plug(k, "black", 386, t, 575, 8, 8, 13, 2, 5);
    k.box("blue", 344, t, 490, 6, 8, 3, 0.4);
    // small parts, scattered with a fixed seed; kept away from sockets and heatsinks
    const r = rng(12),
      bad = [
        [84, 292, 82, 122],
        [269, 292, 82, 122],
        [32, 260, 56, 152],
        [164, 260, 108, 152],
        [348, 260, 56, 152],
        [164, 408, 110, 106],
        [284, 420, 104, 68],
        [36, 420, 122, 36],
        [208, 544, 14, 74],
        [394, 488, 20, 166],
        [316, 560, 33, 33],
      ];
    for (let i = 0; i < 1250; i++) {
      const x = 24 + r() * 386,
        z = 238 + r() * 434;
      if ((z > 450 && x < 197) || (z > 620 && x < 300) || bad.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3])) continue;
      const c = r(),
        w = 0.7 + r() * 1.5,
        long = r() < 0.5;
      k.chip(c < 0.45 ? "chip" : c < 0.62 ? "ivory" : c < 0.9 ? "grey" : "gold", x, t, z, long ? w * 1.8 : w, 0.5 + r() * 0.7, long ? w : w * 1.8);
    }
  },
  // storage card in its frame: black fins, connector and name plate on the side of the cables
  perc(k, p, uv) {
    const [W, H, D] = p.size,
      y = 6,
      t = y + 1.6;
    for (const z of [0, D - 5]) k.box("black", 0, 0, z, W - 14, y + 4, 5, 0.6);
    k.box("black", 0, 0, 4, 5, y + 4, D - 8, 0.6);
    k.sheet("pcb", "xz", rrect(3, 3, W - 18, D - 6, 1.4), [], y, 1.6);
    const M = "heatBlack";
    k.box(M, 14, t, 6, W - 34, 3, D - 14, 0.5);
    for (let i = 0; i < 12; i++) {
      const x = 14.4 + i * 4.8;
      if (x > W - 22) break;
      const cut = i > 2 && i < 6;
      k.box(M, x, t + 3, cut ? 17 : 6.6, 1.2, H - t - 3, cut ? D - 26 : D - 15.2, 0.2, 0);
    }
    k.solid(14, t + 3, 7, W - 35, H - t - 3, D - 16, 0.8);
    for (const [x, z] of [
      [32, 11],
      [W - 20, D - 9],
    ]) {
      k.cyl("gold", x, t + 3, z, 2.6, 4, "y", 18, 2.4);
    }
    k.label("top", 8.4, t + 0.05, D / 2 - 6, 8, 12, uv.own.white);
    // holder of the connector with its two screws
    k.box("black", W - 15, 0, -6, 11, H - 8, D + 14, 0.7);
    k.box("nickel", W - 13.4, H - 8, 4, 7.8, 1, D - 7, 0.3, 0);
    k.box("panel", W - 13, H - 7.1, 16, 7, 0.3, D - 32, 0.1, 0);
    for (const z of [-1.4, 9.6, D - 11, D + 3]) screw(k, W - 9.5, H - (z < 0 || z > D ? 8 : 7), z, "y", 1, 2.6);
    k.box("black", W - 4, 4, 10, 15, 12, D - 16, 0.8);
    k.label("top", W + 3.4, 16.05, D / 2 + 1, 10, 13, uv.own.white, 1);
    const r = rng(9);
    for (let i = 0; i < 24; i++) k.chip(r() < 0.6 ? "chip" : "ivory", 5 + r() * 7, t, 8 + r() * (D - 18), 0.8 + r() * 1.4, 0.8, 0.8 + r() * 1.6);
  },
  // network card under a black film: two pull straps, a blue screw, four ports at the back
  ndc(k, p, uv) {
    const [W, , D] = p.size,
      own = uv.own,
      X = -p.pos[0],
      y = 4;
    k.sheet("pcb", "xz", [[2, 10], [16, 10], [18, 2], [34, 2], [36, 10], [W - 2, 10], [W - 2, D - 17], [2, D - 17]], [], y, 1.6);
    knob(k, W - 14, y + 1.6, 16, 5, 6);
    k.box("blackSoft", 2, y + 5, 25, W - 4, 1.4, D - 44, 0.4);
    for (const [a, b, c, d] of [
      [2, 25, W - 4, 1.2],
      [2, 25, 1.2, D - 44],
      [W - 3.2, 25, 1.2, D - 44],
    ])
      k.box("blackSoft", a, y + 1.6, b, c, 3.6, d, 0.2, 0.7);
    const top = y + 6.46;
    k.label("top", W - 21, top, 56, 20, 36, own.ce, 3);
    k.label("top", 34, top, 76, 16, 12, own.white, 3);
    for (const z of [42, 72]) {
      k.prism("ivory", "xz", [[17, z - 4.4], [24, z - 4.4], [26, z - 2.4], [26, z + 2.4], [24, z + 4.4], [17, z + 4.4], [14, z + 1.5], [8, z + 1.5], [8, z - 1.5], [14, z - 1.5]], top - 0.06, 0.7, 0.2, 0);
      k.sheet("blue", "xz", circle(7.4, z, 4.4, 24), [circle(7.4, z, 2.9, 24)], top - 0.06, 0.5, { solid: false });
    }
    const xs = [150.5, 173, 195.4, 217.8].map((u) => 434 - u + X);
    k.sheet(
      "steelLight",
      "xy",
      rect(3, -4, W - 6, 17.6),
      xs.map((x) => rect(x - 7.6, -2.6, 15.2, 14.6)),
      D - 1.4,
      1.2,
      { solid: false },
    );
    xs.forEach((x, i) => {
      rear(k, x, 4.6, D - 0.6, () => rj45(k));
      k.label("top", x, 12.9, D - 12, 3.4, 4.2, uv["p" + (i + 1)], 3);
    });
    k.box("nickel", 4.4, -2.4, D - 18, W - 9, 15, 11, 0.4);
  },

  // ---------------------------------------------------------------- risers
  // on the right wall: board standing, three sockets towards the cards, two blue catches on top
  riser1(k, p, uv) {
    const [W, H, D] = p.size,
      x = 5;
    k.sheet("pcb", "zy", [[4, 0], [98, 0], [98, 4], [104, 4], [104, 0], [160, 0], [160, 6], [D - 2, 10], [D - 2, H - 5], [2, H - 5], [2, 12], [4, 10]], [], x, 1.6);
    for (const y of p.opt.slots) {
      k.box("black", x - 9, y - 4, 22, 9.2, 8, 90, 0.5);
      k.chip("dark", x - 9.06, y - 1.1, 24, 0.1, 2.2, 86);
      k.box("blackSoft", x - 11, y - 3, 113, 11, 6, 4, 0.5, 0);
    }
    for (let i = 0; i < 5; i++) k.cyl("alu", x - 4.4, 20 + i * 9, 128, 3, 4.4, "x", 14);
    k.box("chip", x - 1.2, 40, 134, 1.2, 9, 9, 0.2, 0);
    // steel holder: a rail on top and the wall behind the board
    k.box("steelLight", x + 2.4, 6, 0, 1, H - 8, D, 0.3, 1);
    k.box("steelLight", x - 4, H - 4, 34, 8, 1, 100, 0.3, 0);
    k.box("black", x - 5, H - 9, 40, 5, 8, 88, 0.8, 0);
    k.label("top", x - 0.2, H - 2.96, 70, 24, 5.6, uv.own.riser1, 1);
    for (const z of [4, D - 40]) {
      k.box("blue", x - 5, H - 12, z, 13, 11, 28, 1);
      k.prism("blue", "xz", rrect(x - 3, z + 4, 17, 20, 2), H - 3, 4, 0.8);
      k.box("cableBlue", x - 1, H + 0.9, z + 8, 11, 0.3, 12, 0.1, 0);
      for (const q of [z + 2, z + 24]) k.box("blue", x + 6, H - 20, q, 3, 18, 2.4, 0.4, 0);
    }
    const r = rng(17);
    for (let i = 0; i < 60; i++) k.chip(r() < 0.6 ? "chip" : "ivory", x - 0.7, 12 + r() * (H - 22), 8 + r() * (D - 16), 0.7, 0.8 + r() * 1.6, 0.8 + r() * 1.6);
  },
  // in the middle, over the network card: steel holder with its board on the right side
  riser2(k, p, uv) {
    const [W, H, D] = p.size,
      x = W - 12;
    k.sheet("pcb", "zy", [[2, 0], [32, 0], [32, 6], [36, 6], [36, 0], [54, 0], [54, 10], [D - 26, 14], [D - 26, H - 4], [2, H - 4]], [], x, 1.6);
    for (const [y, l] of p.opt.slots) {
      k.box("black", x - 9, y - 4, 28, 9.2, 8, l, 0.5);
      k.chip("dark", x - 9.06, y - 1.1, 30, 0.1, 2.2, l - 4);
      k.box("blackSoft", x - 11, y - 3, 29 + l, 11, 6, 4, 0.5, 0);
    }
    // steel: wall on the outside, folded top, foot screwed on the cover of the chipset
    k.sheet("steelLight", "zy", [[8, 14], [D, 14], [D, H], [16, H], [8, H - 8]], [rrect(70, 26, 34, 20, 2), rrect(118, 26, 34, 20, 2)], x + 3, 1.2);
    k.sheet("steelLight", "xz", [[x - 13, 26], [x + 4, 16], [x + 4, D], [x - 6, D], [x - 6, 40], [x - 13, 34]], [], H - 1.2, 1.2);
    k.prism("steelLight", "xz", rrect(x - 22, -4, 17, 22, 3), 22, 1.2, 0.3);
    screw(k, x - 13.6, 23.2, 6, "y", 1, 3.4);
    k.prism("steelLight", "zy", [[16, 22], [20, 22], [30, H - 1.4], [24, H - 1.4]], x - 12, 7, 0.4);
    // black block with the name and the blue catch
    k.box("black", x - 21, H - 27, 14, 23, 25, 20, 1);
    k.label("top", x - 9.4, H - 1.95, 24, 18, 5, uv.own.riser2);
    k.box("blue", x - 24, H - 16, 17, 3.6, 14, 9, 0.8);
    k.prism("blue", "zy", [[D - 14, H - 3], [D - 2, H - 3], [D - 2, H + 0.6], [D - 14, H + 0.6]], x - 5, 8, 0.6);
    const r = rng(27);
    for (let i = 0; i < 44; i++) k.chip(r() < 0.6 ? "chip" : "ivory", x - 0.7, 14 + r() * (H - 22), 8 + r() * (D - 40), 0.7, 0.8 + r() * 1.6, 0.8 + r() * 1.6);
  },
  // over the power supplies, along the left wall
  riser3(k, p, uv) {
    const [W, H, D] = p.size,
      y = p.opt.low,
      x = 5;
    k.sheet("pcb", "zy", [[4, y], [D - 24, y], [D - 24, H - 4], [22, H - 4], [4, H - 16]], [], x, 1.6);
    k.sheet("pcb", "xz", rrect(x, 0, W - x, 34, 1.4), [], y - 1.6, 1.6);
    k.box("pcb", W - 6, 0, 2, 1.6, y - 1.6, 30, 0, 0.8);
    k.box("black", W - 14, y, 6, 11, 9, 20, 0.6);
    for (const s of p.opt.slots) {
      k.box("black", x + 1.6, s - 4, 34, 9.4, 8, 90, 0.5);
      k.chip("dark", x + 10.98, s - 1.1, 36, 0.1, 2.2, 86);
      k.box("blackSoft", x + 1.6, s - 3, 125, 11, 6, 4, 0.5, 0);
    }
    k.box("steelLight", x - 2.4, y - 2, 6, 1, H - y, D - 8, 0.3, 1);
    k.sheet("steelLight", "xz", [[x - 2.4, 20], [x + 9, 28], [x + 9, D - 2], [x - 2.4, D - 2]], [], H - 1.2, 1.2);
    k.label("top", x + 3.2, H + 0.02, 70, 24, 5.6, uv.own.riser3, 1);
    k.prism("blue", "xz", rrect(x - 1, D - 34, 14, 18, 2), H - 0.4, 3.4, 0.8);
    const r = rng(37);
    for (let i = 0; i < 40; i++) k.chip(r() < 0.6 ? "chip" : "ivory", x + 1.6, y + 3 + r() * (H - y - 10), 26 + r() * (D - 56), 0.7, 0.8 + r() * 1.6, 0.8 + r() * 1.6);
  },
  // start-up card: two flash drives lying on a green board
  boss(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      t = H - 5;
    k.sheet("pcb", "xz", [[0, 26], [3, 22], [3, 6], [12, 0], [W - 14, 0], [W - 14, 8], [W, 14], [W, D - 14], [W - 6, D], [4, D], [0, D - 6]], [], t - 1.6, 1.6);
    k.box("gold", -7, t - 1.5, 44, 8, 1.4, 56, 0.1, 0);
    for (const i of [0, 1]) {
      const x = 10 + i * 28;
      k.box("black", x - 1, t, D - 32, 25, 4.6, 8, 0.5);
      k.box("pcbDimm", x, t + 2.4, 36, 22, 1, D - 66, 0.1);
      k.box("chip", x + 2, t + 3.4, D - 56, 18, 1.4, 20, 0.2, 0);
      k.box("chip", x + 2, t + 3.4, 42, 18, 1.4, D - 102, 0.2, 0);
      k.label("top", x + 11, t + 4.9, 42 + (D - 102) / 2, 36, 17, own.ssd, 1);
      screw(k, x + 11, t + 3.6, 37, "y", 1, 2.6);
      k.label("top", x + 11, t + 0.05, 27, 12, 4, own["m" + i]);
    }
    k.label("top", 44, t + 0.05, 13, 13, 10, own.white);
    plug(k, "ivory", 18, t, 8, 9, 6, 6, 3, 1);
    for (const [x, z] of [
      [8, D - 10],
      [W - 9, D - 10],
      [W - 8, 24],
    ]) {
      k.cyl("gold", x, t, z, 3.6, 0.2, "y", 20);
      k.cyl("dark", x, t + 0.2, z, 1.8, 0.05, "y", 16);
    }
    chipQ(k, 24, t, D - 18, 10, 10);
    chipQ(k, 40, t, D - 16, 7, 7);
    can(k, 56, t, D - 20, 3.2, 6.4);
    const r = rng(41);
    for (let i = 0; i < 70; i++) k.chip(r() < 0.6 ? "chip" : "ivory", 6 + r() * (W - 14), t, r() < 0.5 ? D - 20 + r() * 16 : 4 + r() * 14, 0.8 + r() * 1.4, 0.7, 0.8 + r() * 1.4);
  },

  // ---------------------------------------------------------------- power
  psucage(k, p, uv) {
    const [W, H, D] = p.size;
    k.sheet("steelLight", "xz", rect(0, 1, W, D - 1), [], H - 1.2, 1.2);
    for (const x of [0, 90.4, W - 1.2]) k.box("steel", x, 0, 1, 1.2, H - 1, D - 1, 0.2, 1);
    // front: steel lattice, in two halves
    for (const x of [0, W / 2])
      k.sheet("steelLight", "xy", rect(x, 0, W / 2, H - 1), grid(x + 2, 2, W / 2 - 4, H - 5, 13, 3, 5, 9.4, 0.4), 0, 1.2, { solid: false });
    k.solid(0, 0, 0, W, H - 1, 1.4, 0.45);
    k.box("dark", 2, 2, 5, W - 4, H - 5, 0.4, 0, 0);
    for (const x of [46, 74, 112, 146]) k.box("blackMat", x, H - 0.2, 2, 8, 0.6, 3, 0.1, 0);
    // bar along the inner side with the warning, blue screw at its end
    k.box("steelLight", W - 15, H, 42, 13, 1.6, D - 74, 0.4, 0.8);
    k.label("top", W - 8.5, H + 1.63, 44 + (D - 78) / 2, 11, 118, uv.own.cage);
    k.box("steelLight", W - 17, H, D - 30, 16, 14, 16, 0.6);
    k.cyl("blue", W - 9, H + 14, D - 22, 6, 7, "y", 24, 5.6, 0.8);
    k.cyl("steelLight", W - 9, H + 21, D - 22, 3, 0.4, "y", 18);
    for (const [x, z, w, d] of [
      [20, 24, 46, 3],
      [96, 24, 46, 3],
      [24, D - 34, 40, 3],
      [104, D - 34, 36, 3],
    ])
      k.prism("steelLight", "xz", rrect(x, z, w, d, 1.5, 4), H - 0.1, 0.8, 0.6, 0, 1);
    for (const x of [14, 60, 118]) screw(k, x, H, D - 8, "y", 1, 2.4);
  },
  psu(k, p, uv) {
    BUILD.psu(k, { ...p, opt: { plain: true } }, uv);
    k.label("back", 24.6, 20, p.size[2] + 1.44, 16.8, 16.8, uv.own.epp);
  },

  // ---------------------------------------------------------------- back
  rearwall(k, p, uv) {
    const T = p.size[2],
      S = "steelLight",
      m = (u) => 434 - u; // measured from the left, seen from behind
    const sq = (u0, y, n, rows, pu = 5.02, py = 5.4, a = 3.9) => {
      const o = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) o.push(rrect(m(u0 + i * pu) - a / 2, y + (j - (rows - 1) / 2) * py - a / 2, a, a, 0.5, 2));
      return o;
    };
    const slits = (u0, y, n) => Array.from({ length: n }, (_, i) => rect(m(u0 + i * 5.02) - 1.6, y - 0.9, 3.2, 1.8));
    // slot cover: two rows of square holes in a pressed frame, number beside it
    const slot = (n, u0, u1, y, a, cols, num) => {
      const w = u1 - u0;
      k.sheet(S, "xy", rect(m(u1), y - 8.1, w, 16.2), [...sq(a, y, cols, 2), ...sq(a + cols * 5.02 + 1.2, y, 1, 2)], 0.6, 1, { solid: false });
      k.solid(m(u1), y - 8, 0, w, 16, 1.6, 0.6);
      const fx = m(a + (cols - 1) * 5.02 + 5.2),
        fw = (cols - 1) * 5.02 + 10.2;
      k.sheet(S, "xy", rrect(fx, y - 6.8, fw, 13.6, 4, 5), [rrect(fx + 1.1, y - 5.7, fw - 2.2, 11.4, 3, 5)], 1.5, 0.8, { solid: false });
      k.label("back", m(num), y + 4.8, T + 0.33, 3.6, 4.2, uv.own["n" + n]);
    };
    slot(1, 14, 121, 71.4, 32, 17, 11.6);
    slot(2, 14, 121, 51, 32, 17, 11.6);
    slot(3, 14, 121, 30.6, 32, 17, 11.6);
    slot(4, 158, 262, 72, 171, 17, 161.8);
    slot(5, 158, 262, 52, 171, 17, 161.8);
    slot(6, 161, 228, 31, 169, 10, 163.6);
    slot(7, 312, 420, 76.4, 328, 17, 424);
    slot(8, 312, 420, 56, 328, 17, 424);
    // strips between the covers, with their row of slits
    const strip = (u0, u1, y0, y1, holes = []) => k.sheet(S, "xy", rect(m(u1), y0, u1 - u0, y1 - y0), holes, 0, 1.2, { solid: false });
    for (const [y0, y1] of [
      [20.4, 22.5],
      [38.7, 42.9],
      [59.1, 63.3],
      [79.5, 86],
    ])
      strip(14, 121, y0, y1, y1 - y0 > 4 ? slits(24, (y0 + y1) / 2 + (y0 > 70 ? 0.4 : 0), 19) : []);
    for (const [y0, y1] of [
      [39.1, 43.9],
      [60.1, 63.9],
      [80.1, 86],
    ])
      strip(158, 262, y0, y1, slits(166, (y0 + y1) / 2, 18));
    for (const [y0, y1] of [
      [42.2, 47.9],
      [64.1, 68.3],
      [84.5, 86],
    ])
      strip(312, 420, y0, y1, y1 - y0 > 4 ? slits(322, (y0 + y1) / 2, 18) : []);
    // ends where the cards are locked: dark windows with a clip
    for (const y of [71.4, 51, 30.6]) {
      strip(0, 14, y - 10.2, y + 10.2, [rrect(m(8.4), y - 6.4, 6.8, 12.8, 0.8)]);
      k.box("steel", m(8), y - 4, 2.4, 3, 8, 1.4, 0.4, 0);
    }
    strip(0, 14, 81.6, 86);
    for (const y of [76.4, 56]) {
      strip(420, 434, y - 10.2, Math.min(86, y + 10.2), [rrect(m(432), y - 6.4, 6, 12.8, 0.8)]);
      k.box("steel", m(431), y - 4, 2.4, 3, 8, 1.4, 0.4, 0);
    }
    strip(420, 434, 42.2, 45.8);
    // columns of the catches: a row of windows and a blue lever at the foot
    const column = (u0, u1, y0, uc, n) => {
      strip(u0, u1, y0, 86, Array.from({ length: n }, (_, i) => rrect(m(uc) - 2, 72 - i * 7.6, 4, 5, 0.6, 2)));
      k.box("dark", m(uc) - 2.6, y0 + 4, -3, 5.2, 74 - y0, 0.4, 0, 0);
      k.prism("blue", "zy", [[1, y0 + 2], [4.4, y0 + 1], [5.4, y0 + 7], [3.4, y0 + 11], [1, y0 + 11]], m(uc) - 3.4, 1.8, 0.4, 0);
      k.prism("blue", "zy", [[1, y0 + 2], [4.4, y0 + 1], [5.4, y0 + 7], [3.4, y0 + 11], [1, y0 + 11]], m(uc) + 1.6, 1.8, 0.4, 0);
      k.box("blue", m(uc) - 2, y0 + 5, 1.2, 4, 3, 2, 0.4, 0);
    };
    column(121, 139, 21.6, 129, 6);
    column(262, 279, 44, 271.6, 4);
    column(300, 312, 44, 305, 4);
    // plates with the blue screws that hold the cages
    strip(139, 158, 44, 86);
    strip(279, 300, 44, 86);
    k.prism(S, "xy", [[m(158), 65], [m(140), 65], [m(140), 86], [m(158), 86]], 1, 1.4, 0.4, 0);
    k.prism(S, "xy", [[m(300), 48], [m(282), 48], [m(276), 66], [m(276), 86], [m(306), 86], [m(306), 66]], 1, 1.4, 0.4, 0);
    k.cyl("dark", m(291), 77, 2.3, 1.6, 0.16, "z", 14);
    for (const [u, y] of [
      [149, 76],
      [291, 56],
    ]) {
      k.cyl("blue", m(u), y, 2.2, 5.6, 5.4, "z", 28, 5.3);
      k.cyl("nickel", m(u), y, 7.4, 3.9, 0.9, "z", 24, 3.6);
      for (const q of [0, 1]) k.chip("dark", m(u) - (q ? 2.4 : 0.5), y - (q ? 0.5 : 2.4), 8.28, q ? 4.8 : 1, q ? 1 : 4.8, 0.05);
    }
    // under the second riser: frame of slot 6 and of the network card
    strip(139, 161, 20.4, 44);
    strip(228, 254, 20.4, 44, [rrect(m(250), 24.6, 21, 15.6, 1)]);
    strip(161, 228, 20.4, 22.9);
    k.box("dark", m(250), 24.6, -7, 21, 15.6, 0.4, 0, 0);
    k.box("blue", m(249), 26, -5, 19, 12.4, 5.4, 0.8, 0);
    k.prism("blue", "xy", [[m(247.4), 27.4], [m(231), 27.4], [m(231), 37.4], [m(236), 37.4], [m(236), 34], [m(243), 34], [m(243), 37.4], [m(247.4), 37.4]], 0.4, 4.6, 0.6, 0);
    // ports: the wall is open where they come through
    strip(0, 141, 0, 20.4, [rect(m(44.6), 3.6, 17.2, 15.4), rect(m(77.6), 5, 31.4, 13.6), rect(m(112.6), 5, 31.4, 13.6), rect(m(134), 1.6, 15, 18), circle(m(10.4), 11.4, 4.6, 20), circle(m(20.4), 10.8, 2.6, 16)]);
    for (const [u, y] of [
      [5, 17.4],
      [47.4, 18],
      [80.6, 18],
      [114.6, 18],
      [5, 3.6],
    ])
      screw(k, m(u), y, 1.2, "z", 1, 2);
    strip(141, 144.4, 0, 20.4);
    strip(227, 254, 0, 20.4);
    strip(144.4, 227, 0, 0.9);
    // frame of the power supplies
    k.box("steel", m(254), 0, 0, 1.4, 44, T, 0.2, 0.6);
    k.box("steel", m(343.4), 0, 0, 2.4, 42.4, T - 0.6, 0.2, 0.6);
    k.box("steel", 0, 0, 0, 3.4, 44, T, 0.2, 0.6);
    k.box("steel", 0, 41.8, 0, 182, 1.6, T, 0.2, 0.6);
    // folded edge on top
    k.box(S, 0, 85.2, -6, 434, 1.2, 7.4, 0.3, 0);
  },
  // black handle on the back, bent over the ports of the network card
  handle(k, p) {
    const q = (a) => a.map(([u, y]) => [434 - u - p.pos[0], y - p.pos[1]]),
      M = "blackSoft",
      D = p.size[2];
    k.prism(M, "xy", q([[138, 26], [138, 44], [159, 44], [159, 25.4], [166, 26], [226, 26], [234, 21], [238, 17.6], [252, 17.6], [252, 1.6], [237, 1.6], [237, 9], [228, 19.4], [160, 19.4], [152, 26]]), D - 6, 6, 1.2, 0.15);
    k.prism(M, "xy", q([[138, 26], [138, 44], [156, 44], [156, 26]]), 0, D - 5, 0.8, 0.15);
    k.prism(M, "xy", q([[239, 1.6], [239, 17], [252, 17], [252, 1.6]]), 0, D - 5, 0.8, 0.15);
    for (const [u, y] of [
      [147, 34],
      [245, 8.4],
    ]) {
      const [[x, v]] = q([[u, y]]);
      k.cyl("dark", x, v, D - 0.02, 4.2, 0.08, "z", 24);
      k.cyl("screw", x, v, D, 3, 0.8, "z", 18, 2.6);
      for (const s of [0, 1]) k.chip("dark", x - (s ? 1.9 : 0.4), v - (s ? 0.4 : 1.9), D + 0.78, s ? 3.8 : 0.8, s ? 0.8 : 3.8, 0.05);
    }
  },
  idbutton(k, p) {
    const [W, H, D] = p.size;
    k.cyl("nickel", W - 6, H / 2 + 0.6, D - 2.6, 4.4, 1.6, "z", 28);
    k.cyl("steelLight", W - 6, H / 2 + 0.6, D - 1.2, 3.4, 1.2, "z", 24, 3);
    k.cyl("blackMat", W - 16, H / 2, D - 2.4, 2.4, 1.8, "z", 18);
    k.cyl("dark", W - 16, H / 2, D - 0.58, 1.3, 0.1, "z", 14);
  },
  rj45: relabel("rj45", { idrac: "idrac" }),
  dsub(k, p) {
    const [W, H] = p.size;
    k.box("steelLight", 0, 1, 4.6, W, H - 3, 0.6, 0.1, 0);
    rear(k, W / 2, H / 2 - 0.6, 5.2, () => dsub(k, p.opt.pins, p.material));
  },
  usbport(k, p, uv) {
    const [W, H, D] = p.size;
    if (p.opt.inside) return BUILD.usbport(k, p, uv);
    for (const y of [H / 2 - 4.2, H / 2 + 4.2]) rear(k, W / 2, y, D, () => usbA(k, "cableBlue"));
    k.box("nickel", 0, 0, 0, W, H, D - 11, 0.3);
  },
  portstrip(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own;
    k.box("blackMat", 0, 0, 0, W, H, D, 0.1, 0);
    const y = H / 2,
      z = D + 0.03;
    k.label("back", W - 9, y, z, 18, H, own.idrac);
    k.label("back", W - 34.4, y, z, 32.6, H, own.serial);
    k.label("back", W - 67, y, z, 32, H, own.video);
  },

  // ---------------------------------------------------------------- bezel
  // Two rails, five hexagons joined by bars, spokes that fall back to the rails; lock, plain badge,
  // end pieces between the two ears, which stay in sight.
  bezel(k, p) {
    const [W, H, D] = p.size,
      G = "bezelGrey",
      c = H / 2,
      a = 27,
      f = 13.4,
      h = 24.6,
      b = 5,
      z = 1.8,
      back = D;
    const xs = [0, 1, 2, 3, 4].map((i) => 53 + i * 80.6);
    for (const y of [0.4, H - 3.8]) k.box("black", 19, y, 4.6, W - 42, 3.4, D - 4.6, 0.6);
    for (const x of xs) {
      frame(k, G, hexagon(x, c, a, f, h), hexagon(x, c, a - b * 1.15, f - b * 0.57, h - b), z, back - z - 1.4, 0.8);
      for (const [u, v] of [[-7, h - 5], [-7, -h], [a - 11, 0], [a - 11, -14], [1 - a, 0], [1 - a, -14]])
        k.solid(x + u, c + v, z, Math.abs(v) > 14 ? 14 : 10, Math.abs(v) > 14 ? 5 : 14, back - z - 2, 0.7);
      // spokes from the four slanted corners to the rails, lower at the rail
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const y0 = c + v * (h - 0.4),
            y1 = v > 0 ? H - 3.6 : 3.6,
            x0 = x + u * f,
            x1 = x + u * (f + (H / 2 - h - 3.4) * 0.82);
          wedge(
            k,
            G,
            [
              [x0 - u * 3.4, y0],
              [x0 + u * 1.7, y0],
              [x1 + u * 3, y1],
              [x1 - u * 2.6, y1],
            ],
            (_, q) => z + 0.4 + (Math.abs(q - y0) / Math.abs(y1 - y0)) * 3.4,
            back - 2,
          );
        }
    }
    for (let i = 0; i < 4; i++) k.prism(G, "xy", rect(xs[i] + a - 1.4, c - b / 2, xs[i + 1] - xs[i] - a * 2 + 2.8, b), z + 0.05, back - z - 2, 0.7);
    // plain badge across the middle one
    k.prism("panel", "xy", rrect(xs[2] - 44, c - 6.4, 88, 12.8, 1), 0, 6, 0.7);
    k.sheet(G, "xy", rrect(xs[2] - 42.6, c - 5, 85.2, 10, 0.6), [rrect(xs[2] - 42, c - 4.4, 84, 8.8, 0.4)], -0.04, 0.1, { solid: false });
    // end pieces, the left one with the release
    k.prism("black", "xz", [[0.4, 1.4], [1.6, 0.4], [19, 0.4], [20.4, 1.4], [27, 6], [27, D], [0.4, D]], 0.2, H - 0.4, 0.6);
    k.prism("black", "xz", [[W - 0.4, 1.4], [W - 1.6, 0.4], [W - 21, 0.4], [W - 22.4, 1.4], [W - 28, 6], [W - 28, D], [W - 0.4, D]], 0.2, H - 0.4, 0.6);
    k.sheet("dark", "xy", rrect(1.8, 18.6, 16.4, 47, 0.8), [rrect(2.3, 19.1, 15.4, 46, 0.6)], 0.34, 0.1, { solid: false });
    k.prism("blackSoft", "xy", rrect(2.3, 19.1, 15.4, 46, 0.6), 0.1, 1, 0.25, 0);
    // lock on the corner of the first one
    const lx = xs[0] - f - 1,
      ly = c + h - 1;
    k.cyl("black", lx, ly, -0.4, 8.4, 8, "z", 34, 8.4, 0.8);
    k.sheet("panel", "xy", circle(lx, ly, 7.4, 32), [circle(lx, ly, 4.6, 28)], -0.8, 0.6, { solid: false });
    k.cyl("nickel", lx, ly, -0.7, 4.4, 0.6, "z", 28);
    k.cyl("dark", lx, ly, -0.76, 2.4, 0.1, "z", 20);
    k.chip("dark", lx - 0.8, ly - 3.6, -0.76, 1.6, 3, 0.1);
  },
};

export default {
  parts: PARTS,
  labels: prints,
  board,
  spin: {
    fan: {
      center: [30.8, 30, 0],
      build(k) {
        SPIN.fan.build(k);
        // front of the hub: a disc with a ring of holes
        k.cyl("black", 0, 0, 5.2, 13.6, 2.6, "z", 34, 13.6);
        k.sheet("blackSoft", "xy", circle(0, 0, 13.2, 34), [circle(0, 0, 9.6, 30)], 5.05, 0.3, { solid: false });
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * PI * 2;
          k.cyl("dark", Math.cos(a) * 11.4, Math.sin(a) * 11.4, 4.98, 1.05, 0.1, "z", 8);
        }
        k.sheet("blackMat", "xy", circle(0, 0, 8.4, 28), [circle(0, 0, 7.6, 28)], 5.1, 0.2, { solid: false });
      },
    },
  },
  materials({ plastic, make, textures }) {
    make("rail", { color: "#a3a5a6", metalness: 0.9, roughness: 0.38 });
    make("bezelGrey", { color: "#97958f", metalness: 0.66, roughness: 0.42, bumpMap: textures.pl, bumpScale: 0.2 });
    make("heatBlack", { color: "#1b1c1f", metalness: 0.35, roughness: 0.5 });
    plastic("carrier", "#37383c", 0.52, 0.5);
    plastic("hexDark", "#45474b", 0.5, 0.2);
    plastic("tan", "#8c7a68", 0.5, 0.2);
  },
};
