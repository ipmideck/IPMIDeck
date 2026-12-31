// Parts that only the short 1U Supermicro servers have. Same rules as in ../builders.js: millimetres,
// x to the right seen from the front, y up, z towards the rear. The ports are at the front.
import { circle, grid, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, screw, usbA } from "../pieces.js";
import { smcBoard, smcPrints } from "./supermicro-5018d-art.js";

const TOP = 5.6; // upper face of the system board
const SKIN = "smcCase"; // painted sheet metal, seen from outside

// ---------------------------------------------------------------- small things
// Ethernet jack in the plane of the front, latch on top or at the bottom; origin in its centre
function jack(k, up, lit = true) {
  const s = up ? 1 : -1,
    hole = [
      [-5.9, -4.6],
      [5.9, -4.6],
      [5.9, 2.6],
      [3.2, 2.6],
      [3.2, 4.2],
      [1.8, 4.2],
      [1.8, 5.4],
      [-1.8, 5.4],
      [-1.8, 4.2],
      [-3.2, 4.2],
      [-3.2, 2.6],
      [-5.9, 2.6],
    ].map(([x, y]) => [x, y * s]);
  k.sheet("nickel", "xy", rrect(-7.9, -6.6, 15.8, 13.2, 0.5), [hole], 0, 0.9);
  k.box("blackMat", -7.6, -6.3, 7, 15.2, 12.6, 5, 0, 0);
  for (const x of [-7.6, 5.9]) k.chip("black", x, -6.3, 0.95, 1.7, 12.6, 6.2);
  for (const y of [-6.3, 5.4]) k.chip("black", -6, y, 0.95, 12, 0.9, 6.2);
  for (let i = 0; i < 8; i++) k.chip("gold", -3.8 + i * 1.02, -s * 3.9 - 0.3, 1.6, 0.4, 0.6, 5.4);
  if (lit) {
    k.chip("ledGreen", -7, s * 5 - 0.7, -0.12, 2.6, 1.4, 0.2);
    k.chip("yellow", 4.4, s * 5 - 0.7, -0.12, 2.6, 1.4, 0.2);
  }
}
// metal case of a stack of ports, open at the front
function shell(k, W, H, D) {
  k.box("nickel", 0, 0, 12.6, W, H, D - 12.6, 0.4, 0);
  for (const x of [0, W - 0.6]) k.box("nickel", x, 0, 1.2, 0.6, H, 12, 0.1, 0);
  for (const y of [0, H - 0.6]) k.box("nickel", 0.5, y, 1.2, W - 1, 0.6, 12, 0.1, 0);
  k.solid(0, 0, 0.3, W, H, D - 0.3);
}
// rows of pins on a black base. nx, nz = how many each way, 2.54 mm apart
function pins(k, u, v, nx, nz) {
  k.box("black", u, TOP, v, nx * 2.54, 2.5, nz * 2.54, 0.2, 0.6);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) k.chip("gold", u + 0.95 + i * 2.54, TOP + 2.5, v + 0.95 + j * 2.54, 0.64, 5.6, 0.64);
}
// connector with a high collar around its pins
function collar(k, mat, u, v, w, d, h, nx, nz) {
  k.sheet(mat, "xz", rect(u, v, w, d), [rect(u + 0.9, v + 0.9, w - 1.8, d - 1.8)], TOP, h, { solid: false });
  k.solid(u, TOP, v, w, h, d);
  k.chip(mat, u + 0.8, TOP + 0.1, v + 0.8, w - 1.6, 1.6, d - 1.6);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++)
      k.chip("gold", u + (w * (i + 0.5)) / nx - 0.3, TOP + 1.6, v + (d * (j + 0.5)) / nz - 0.3, 0.6, h - 3, 0.6);
}
// four white pins for a fan, with the tab that holds the plug. side = where the tab is
function fanPins(k, u, v, w, d, side = 1) {
  k.box("smcIvory", u, TOP, v, w, 2.6, d, 0.3, 0.6);
  k.box("smcIvory", side > 0 ? u + w - 1 : u, TOP + 2.4, v + 1.4, 1, 7, d - 2.8, 0.2, 0.6);
  for (let i = 0; i < 4; i++) k.chip("nickel", u + w / 2 - 0.3 - side * 0.5, TOP + 2.6, v + (d * (i + 0.5)) / 4 - 0.3, 0.6, 6, 0.6);
}
// upright SATA port: an L-shaped slot with its tongue
function sata(k, mat, u, v, w = 6.4, d = 16.6, h = 8.8) {
  k.sheet(
    mat,
    "xz",
    rect(u, v, w, d),
    [
      [
        [u + 1.4, v + 2],
        [u + w - 1.4, v + 2],
        [u + w - 1.4, v + 4.6],
        [u + w - 2.9, v + 4.6],
        [u + w - 2.9, v + d - 2],
        [u + 1.4, v + d - 2],
      ],
    ],
    TOP,
    h,
    { solid: false },
  );
  k.solid(u, TOP, v, w, h, d);
  k.chip("dark", u + 0.8, TOP + 2, v + 0.8, w - 1.6, 0.4, d - 1.6);
  k.box(mat, u + 2.5, TOP + 2.2, v + 3.4, 1.1, h - 3.2, d - 6.8, 0.1, 0);
}
// aluminium can with a printed segment
const can = (k, u, v, r = 3.1, h = 5.6) => {
  k.box("black", u - r, TOP, v - r, r * 2, 0.9, r * 2, 0.3, 0);
  k.cyl("alu", u, TOP + 0.9, v, r * 0.94, h - 0.9, "y", 16, r * 0.9, 0.7);
  k.chip("smcSata", u - r * 0.62, TOP + h, v - r * 0.62, r * 0.5, 0.05, r * 1.24);
};
const coil = (k, u, v, w, d, h = 4, mat = "smcCoil") => k.box(mat, u, TOP, v, w, h, d, 0.7, 0.6);

// round wires side by side that stay together: every strand has its own colour and its own place in the bundle
function bundle(k, points, colours, r = 0.95, step = 7) {
  const n = colours.length,
    around = Math.max(0, n - 1);
  colours.forEach((mat, i) => {
    const t = (i / Math.max(1, around)) * PI * 2,
      far = i === n - 1 && n > 4 ? 0 : n > 16 ? r * (i % 3 === 2 ? 2 : 4) : r * (n > 9 ? 2.7 : 1.7) * (i % 2 || n < 8 ? 1 : 0.62);
    k.tube(
      mat,
      points.map(([x, y, z], q) => {
        const a = t + q * 0.55;
        return [x + Math.cos(a) * far, y + Math.sin(a) * far * 0.8, z + Math.sin(a + 0.6) * far * 0.8];
      }),
      r,
      { seg: 6, step, occ: i % 5 ? 0 : 0.6 },
    );
  });
}
// white strap around a bundle
const strap = (k, x, y, z, r, ry = 0) => {
  k.push({ at: [x, y, z], ry });
  k.tube(
    "ivory",
    Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * PI * 2) * r, Math.sin((i / 10) * PI * 2) * r, 0]),
    0.75,
    { seg: 5, step: 3, occ: 0, closed: true },
  );
  k.box("ivory", -1.6, r - 0.6, -1.7, 3.2, 2.4, 3.4, 0.4, 0);
  k.pop();
};
// flat cable: two edges far apart, the roll goes from lying flat (0) to standing on its edge (1)
function flat(k, mat, points, wide = 7, thick = 0.9) {
  const side = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
      t = ((p[3] || 0) * PI) / 2;
    return [(-(b[2] - a[2]) / l) * Math.cos(t), Math.sin(t), ((b[0] - a[0]) / l) * Math.cos(t)];
  });
  const n = Math.round(wide / (thick * 1.35));
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * thick * 1.35;
    k.tube(
      mat,
      points.map((p, j) => [0, 1, 2].map((q) => p[q] + side[j][q] * o)),
      thick,
      { seg: 5, step: 6, occ: i === n >> 1 ? 0.6 : 0 },
    );
  }
}
const WIRE = { r: "smcRed", y: "yellow", o: "smcOrange", k: "wire", g: "green", b: "cableBlue", p: "smcPurple", w: "ivory", s: "grey" };
const colours = (s) => [...s].map((c) => WIRE[c]);

const PARTS = {
  // ---------------------------------------------------------------- sheet metal
  smcchassis(k, p) {
    const [W, H, D] = p.size,
      wall = H - 0.6;
    k.sheet("steel", "xz", rect(1, 0, W - 2, D - 1), [], 0.5, 0.6);
    k.sheet(SKIN, "xz", rect(0.7, 0, W - 1.4, D), [], 0, 0.5, { solid: false });
    for (const s of [0, 1]) {
      const holes = s
        ? grid(16, 7, 86, 28, 19, 6, 3, 3)
        : [...grid(12, 6, 38, 12, 9, 1, 1.8, 9), circle(60, 30, 1.6, 10)];
      holes.push(circle(120, 30, 1.8, 10), circle(214, 12, 1.8, 10));
      k.sheet(SKIN, "zy", rect(0, 0, D, wall), holes, s ? W - 1.2 : 0.7, 0.5, { solid: false });
      k.sheet("steel", "zy", rect(0, 1.1, D - 1, wall - 1.1), holes, s ? W - 1.9 : 1.2, 0.7, { solid: false });
      k.solid(s ? W - 1.9 : 0.7, 0, 0, 1.2, wall, D);
    }
    // rear: a field of square holes, and the openings of the supply on the left
    const rows = [6.4, 13.2, 20, 26.8, 33.6].map((y) => [y, 5.2]).concat([[39.2, 3]]),
      left = [rect(37, 3.4, 37, 36), rect(9.6, 8.4, 26.4, 22.6), circle(6, 5, 1.4, 10), circle(80.6, 38, 1.4, 10)];
    for (const [mat, z, t] of [
      [SKIN, D - 0.6, 0.6],
      ["steel", D - 1.3, 0.7],
    ]) {
      k.sheet(mat, "xy", rect(0.8, 0.5, 83.2, wall - 0.5), left, z, t, { solid: false });
      for (let q = 0; q < 6; q++) {
        const x0 = 84 + q * 56,
          holes = [];
        for (let i = 0; i < 8; i++)
          for (const [y, h] of rows) {
            const x = x0 + 1 + i * 7;
            if (h < 4 && Math.abs(x + 2.6 - 218) < 7) continue;
            holes.push(rect(x, y - h / 2, 5.3, h));
          }
        k.sheet(mat, "xy", rect(x0, 0.5, 56, wall - 0.5), holes, z, t, { solid: false });
      }
      k.sheet(mat, "xy", rect(420, 0.5, W - 420.8, wall - 0.5), [circle(428, 35, 1.7, 10), circle(428, 8, 1.7, 10)], z, t, {
        solid: false,
      });
    }
    k.solid(0.8, 0, D - 1.3, W - 1.6, wall, 1.3, 0.6);
    // folded edges the lid lies on
    k.sheet("steelLight", "xz", rect(2, 0.2, W - 4, 9.2), [], 40.6, 0.8, { solid: false });
    k.solid(2, 40.6, 0.2, W - 4, 0.8, 9.2, 0.7);
    k.box("steelLight", 84, 40.9, D - 7, W - 88, 0.7, 5.8, 0.2, 0.5);
    for (const x of [83.4, 224]) screw(k, x, 41.4, 5.2, "y", 1, 2.2);
    k.box("steelLight", 211, 33, D - 4.4, 14, 8, 3, 0.4, 0);
    // floor of the drive bay: pressed dots with a hole, two small ledges
    for (const [x, z] of [
      [264, 196],
      [282, 178],
      [300, 90],
      [316, 90],
      [330, 90],
      [344, 90],
      [300, 24],
      [330, 24],
      [360, 24],
      [388, 24],
      [404, 90],
      [420, 134],
      [420, 60],
      [286, 134],
      [404, 236],
      [330, 236],
    ]) {
      k.cyl("steelLight", x, 1.1, z, 3, 0.6, "y", 16, 2.2);
      k.cyl("dark", x, 1.7, z, 1.2, 0.05, "y", 10);
    }
    for (const [x, z] of [
      [101, 222],
      [250, 226],
      [98, 186],
      [262, 214],
    ]) {
      k.cyl("nickel", x, 1.1, z, 3, 3, "y", 6, 3, 0.6);
      k.cyl("dark", x, 4.1, z, 1.7, 0.05, "y", 12);
    }
    k.box("sticker", 112, 1.1, 232, 116, 0.3, 11, 0, 0);
  },
  smcfloorprint(k, p, uv) {
    const [W, , D] = p.size;
    k.label("top", W / 2, 0.04, D / 2, W, D, uv.own.floor);
  },
  // painted front: panel of the lights, plate of the ports, opening for a card
  smcfront(k, p, uv) {
    const [W, H] = p.size,
      own = uv.own,
      t = 1.2,
      top = H - 0.2,
      o = p.opt,
      sheet = (x, y, w, h, holes = []) => k.sheet(SKIN, "xy", rect(x, y, w, h), holes, 0, t, { solid: false }),
      groove = (x, y, w, h, d = 0.3) => {
        for (const [a, b, c, e] of [
          [x, y, w, d],
          [x, y + h, w, d],
          [x, y, d, h],
          [x + w, y, d, h + d],
        ])
          k.chip("smcLine", a, b, -0.03, c, e, 0.05);
      };
    // under the lights
    sheet(0.4, 0.4, 82.5, 20.8, grid(5.6, 3.4, 75.4, 16.2, 13, 3, 4.9, 4.5));
    sheet(0.4, 21.2, 82.5, top - 21.2);
    // ports
    sheet(83.2, 0.4, o.ports.x1 - 83.2, top - 0.4, [
      rect(89.3, 23.7, 15, 12.6),
      rect(89.9, 16, 13.8, 6.4),
      rect(89.9, 8.4, 13.8, 6.4),
    ]);
    for (const [x, y, w, h, holes, lines] of o.ports.tiles) {
      sheet(x, y, w, h, holes.flatMap((q) => (q.length > 4 ? grid(...q) : [rect(...q)])));
      for (const q of lines || []) groove(...q);
    }
    const v = o.ports.vga;
    sheet(...v.tile, [rrect(v.x - 9.5, v.y - 5.3, 19, 10.6, 2.6), circle(v.x - 12.6, v.y, 3.1, 14), circle(v.x + 12.6, v.y, 3.1, 14)]);
    for (const [name, x, y, w, h] of o.ports.signs) k.label("front", x, y, -0.04, w, h, own[name]);
    // the card: a row of holes above, the blank plate, two slits, more rows below
    sheet(239.2, 33.6, 115.8, top - 33.6, grid(241.4, 34.3, 112, 5.2, 19, 1, 4.9, 4.4));
    sheet(239.2, 17.4, 115.8, 16.2, grid(253.4, 18.2, 101, 14.6, 17, 3, 4.9, 4.1));
    sheet(239.2, 11.8, 115.8, 5.6, [rect(271, 13.8, 15, 1.3), rect(320, 13.8, 15, 1.3)]);
    sheet(239.2, 0.4, 115.8, 11.4, grid(241.4, 1.9, 112, 9.4, 19, 2, 4.9, 4));
    sheet(355, 0.4, 18, top - 0.4, grid(355.4, 1.9, 17.7, 9.4, 3, 2, 4.9, 4));
    sheet(373, 0.4, W - 373.4, 16.6, grid(373.2, 1.9, 53, 14.1, 9, 3, 4.9, 4));
    sheet(373, 17, W - 373.4, top - 17);
    groove(242.4, 17.1, 112, 16);
    for (const x of [82.9, 238.9]) k.chip("dark", x, 0.6, 0.3, 0.3, top - 0.8, 0.6);
    for (const y of [25, 32]) k.chip("dark", 243.4, y, -0.04, 0.9, 3.4, 0.05);
    k.solid(0.4, 0.4, 0, W - 0.8, top - 0.4, t);
    // clip that holds the card, and its screw
    k.prism(
      "smcEar",
      "zy",
      [
        [0, 13.4],
        [0, 38.6],
        [-11, 38.6],
        [-12.4, 37],
        [-12.4, 15.4],
        [-10.6, 13.4],
      ],
      356.6,
      15.2,
      0.8,
    );
    k.box("smcEar", 356.4, 36.4, -13, 15.6, 2.6, 13, 0.6, 0);
    k.chip("dark", 354.8, 14.6, -0.05, 1.2, 22, 0.1);
    screw(k, 377, 27.4, 0, "z", -1, 2.6, "smcEar");
    groove(380.4, 20.4, 40, 13.4);
    k.label("front", 400.4, 27.2, -0.04, 34, 9.6, own[o.name]);
    for (const [x, y] of [
      [427.6, 36],
      [427.6, 11],
    ])
      k.cyl("dark", x, y, -0.05, 1.3, 0.05, "z", 12);
  },
  // rack ear with a loop to pull the server. side -1 = left seen from the front
  smcear(k, p) {
    const s = p.opt.side,
      [W, H, D] = p.size,
      X = (o, w = 0) => (s > 0 ? W + o : -o - w),
      z = D;
    k.sheet(
      "smcEar",
      "xy",
      rrect(X(-1.2, 24.4), 0.6, 24.4, H - 1.4, 1.6, 3),
      [5.6, 21.6, 37.4].map((y) => rrect(X(9.4, 10), y - 3, 10, 6.2, 3, 5)),
      z - 0.2,
      2,
      { solid: false },
    );
    k.solid(X(-1.2, 24.4), 0.6, z - 0.2, 24.4, H - 1.4, 2);
    // the loop: thick in the middle, a step smaller on both faces, which reads as a round edge
    const loop = (d, x, w) =>
      k.sheet(
        "smcEar",
        "zy",
        [
          [z, 1 + d],
          ...arc(z - 17, 18.4, 17.4 - d, -PI / 2, -PI, 8),
          ...arc(z - 17, H - 18.4, 17.4 - d, PI, PI / 2, 8),
          [z, H - 1 - d],
        ],
        [
          [
            [z - 1.4, 8.4 - d],
            ...arc(z - 17, 18.4, 10 + d, -PI / 2, -PI, 8),
            ...arc(z - 17, H - 18.4, 10 + d, PI, PI / 2, 8),
            [z - 1.4, H - 8.4 + d],
          ],
        ],
        x,
        w,
        { solid: false },
      );
    loop(0, X(1.2, 6.6), 6.6);
    loop(0.7, X(0.5, 8), 8);
    k.solid(X(0.5, 8), 1, 0, 8, H - 2, 8);
    for (const y of [1, H - 8.6]) k.solid(X(0.5, 8), y, 8, 8, 7.6, z - 8);
    for (const y of [12, 31]) k.cyl("dark", X(4.5), y, z - 0.26, 1.7, 0.05, "z", 12);
  },
  // lights and two buttons on a strip; behind it a white box with its small board
  smccontrol(k, p, uv) {
    const [W, H] = p.size;
    for (const [x, y, w, h] of [
      [0, 0, W, 0.3],
      [0, H - 0.3, W, 0.3],
      [0, 0, 0.3, H],
      [W - 0.3, 0, 0.3, H],
    ])
      k.chip("smcLine", x, y, 0.36, w, h, 0.05);
    k.solid(0, 0, 0.36, W, H, 2);
    k.label("front", W / 2, H / 2 + 0.6, 0.34, 60, 16, uv.own.panel);
    [7, 13, 19.2, 25.4, 31.6].forEach((x, i) => {
      k.cyl("smcLine", x + 0.5, 7.6, 0.2, 1.4, 0.2, "z", 14);
      k.cyl(i === 4 || i === 2 ? "ledGreen" : "grey", x + 0.5, 7.6, 0.1, 1, 0.2, "z", 12);
    });
    for (const [x, y, r] of [
      [41, 8.8, 2.4],
      [50, 9, 3.8],
    ]) {
      k.cyl("smcLine", x, y, 0.1, r + 0.6, 0.3, "z", 24);
      k.cyl("smcButton", x, y, -1, r * 0.9, 1.2, "z", 22, r);
    }
    // behind the wall
    k.box("smcIvory", 1, -1, 3, 60, 17, 12.6, 1);
    k.box("green", -1, -2, 15.8, 66, 18, 1.6, 0.1);
    k.box("black", 12, 6, 17.4, 28, 8, 8, 0.4);
    k.box("smcGrey", 13, 7, 25.2, 26, 6, 4, 0.4);
    for (const x of [10.4, 40.4])
      k.tube(
        "nickel",
        [
          [x, 8, 18],
          [x, 14.8, 21],
          [x, 14.4, 28],
          [x, 9, 29.4],
        ],
        0.6,
        { seg: 5, step: 3, occ: 0 },
      );
    for (let i = 0; i < 6; i++) k.chip("gold", 48 + i * 2, 9, 17.4, 0.6, 0.6, 5);
  },
  // ---------------------------------------------------------------- ports, their face in the plane of the front
  smcipmi(k, p, uv) {
    const [W, H, D] = p.size;
    shell(k, W, H, D);
    k.push({ at: [W / 2, 7, 0.3] });
    jack(k, true);
    k.pop();
    k.label("top", 5.2, H + 0.04, D / 2 + 1, 25, 7, uv.own.codes3, 1);
    k.label("top", 14.4, H + 0.04, D / 2 + 1, 25, 7, uv.own.codes3, 1);
  },
  smcusb(k, p) {
    const [W, H, D] = p.size;
    k.box("nickel", 0, 0, 12.4, W, H, D - 12.4, 0.3);
    for (const x of [0, W - 0.8]) k.box("nickel", x, 0, 1.4, 0.8, H, 11, 0.2, 0);
    for (const y of [6, 13.6]) {
      k.push({ at: [W / 2, y, 0.3] });
      usbA(k, "smcUsb");
      k.pop();
    }
    k.solid(0, 0, 0.3, W, H, D);
  },
  smclan(k, p, uv) {
    const [W, H, D] = p.size;
    shell(k, W, H, D);
    for (const [y, up] of [
      [6.6, false],
      [19.8, true],
    ]) {
      k.push({ at: [W / 2, y, 0.3] });
      jack(k, up);
      k.pop();
    }
    for (const x of [3, W - 4.6]) k.box("nickel", x, H - 0.1, 1.6, 1.6, 0.5, 6, 0.2, 0);
    k.chip("smcLine", 0.4, H, D - 6.4, W - 0.8, 0.05, 0.3);
    if (p.opt.label === "bios") k.label("top", W / 2, H + 0.04, 17, 14.4, 12, uv.own.bios);
    else if (p.opt.label === "codes")
      for (const x of [4.6, W - 4.6]) k.label("top", x, H + 0.04, D * 0.58, 25, 7, uv.own.codes3, 1);
  },
  smcvga(k, p) {
    const [W, H] = p.size;
    k.push({ at: [W / 2, H / 2, 6.4] });
    dsub(k, 15, "vga");
    k.pop();
    k.box("smcUsb", 0.2, 0.2, 6.6, W - 0.4, H - 0.6, 7.4, 0.4);
    k.solid(4, 0, 0, W - 8, H, 7);
  },
  // two cages for optical modules, one over the other
  smcsfp(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("nickel", 0, 0, 10, W, H, D - 10, 0.4);
    k.sheet("nickel", "xy", rect(0, 0, W, H), [rect(0.9, 1.2, W - 1.8, 9.2), rect(0.9, H - 10.4, W - 1.8, 9.2)], 0, 10, {
      solid: false,
    });
    for (const y of [1.2, H - 10.4]) {
      k.chip("dark", 0.9, y, 9.6, W - 1.8, 9.2, 0.3);
      k.chip("grey", 2.4, y + 0.1, 3, W - 4.8, 0.6, 7);
    }
    for (const x of [3.2, W - 6]) k.chip("ledGreen", x, H / 2 - 0.6, -0.1, 2.6, 1.2, 0.2);
    // vents on the top, a seam, and the springs that touch the front
    for (let i = 0; i < 4; i++) for (const x of [4, 8.2]) k.cyl("dark", x, H, 20 + i * 7 + (x > 5 ? 3.4 : 0), 0.9, 0.05, "y", 10);
    k.chip("smcLine", 0.3, H, D - 18, W - 0.6, 0.05, 0.3);
    for (const x of [2, 7, 12]) k.box("nickel", x, H - 0.2, 3.4, 2.4, 0.8, 5, 0.2, 0);
    k.label("top", W - 4, H + 0.05, 27, 25, 7, uv.own.codes3, 1);
    k.solid(0, 0, 0, W, H, D);
  },
  // ---------------------------------------------------------------- system board
  smcboard(k, p, uv) {
    const [W, , D] = p.size;
    k.sheet("pcbMain", "xz", rect(0, 0, W, D), p.opt.holes.map(([u, v]) => circle(u, v, 1.8, 12)), TOP - 1.6, 1.6, {
      fit: [0, 0, W, D],
    });
    for (const [u, v] of p.opt.holes) {
      k.cyl("nickel", u, 1.1, v, 3, TOP - 2.7, "y", 6);
      screw(k, u, TOP, v, "y", 1, 2.9);
    }
    BOARDS[p.opt.board](k, uv.own);
    // very small parts, scattered where the board is free
    const r = rng(5);
    for (let i = 0; i < (W * D) / 90; i++) {
      const u = 6 + r() * (W - 12),
        v = 6 + r() * (D - 12),
        turn = r() < 0.5,
        a = 1 + r() * 1.6;
      if ((p.opt.clear || []).some(([x, z, w, d]) => u > x - 3 && u < x + w && v > z - 3 && v < z + d)) continue;
      k.chip(["chip", "smcTan", "grey", "chip"][i % 4], u, TOP, v, turn ? a : a * 0.6, 0.5 + r() * 0.7, turn ? a * 0.6 : a);
    }
  },
  smcchip(k, p, uv) {
    const [W, , D] = p.size;
    chipQ(k, 0.7, 0, 0.7, W - 1.4, D - 1.4, 1.8);
    k.solid(0, 0, 0, W, 2, D);
    k.label("top", W / 2, 2.04, D / 2, 18, 18, uv.own[p.opt.label]);
  },
  // passive heatsink: thin fins from front to back, joined by two bright strips, a sprung screw on each corner
  smcheatsink(k, p) {
    const [W, H, D] = p.size,
      n = 46,
      cut = 11.4;
    k.box("chip", W / 2 - 18, 0, D / 2 - 18, 36, 2.4, 36, 0.3, 0);
    k.box("smcFin", 0, 2.2, 0, W, 3.6, D, 0.4);
    k.solid(0, 5.8, cut, W, H - 5.8, D - 2 * cut);
    k.solid(9, 5.8, 0, W - 18, H - 5.8, D);
    for (let i = 0; i <= n; i++) {
      const x = 0.3 + ((W - 0.9) * i) / n,
        edge = x < 9 || x > W - 9.4,
        z = edge ? cut : 0.4;
      k.box("smcFin", x, 5.6, z, 0.34, H - 5.6, D - 2 * z, 0, 0);
    }
    k.box("finDark", 0.6, 5.8, cut + 0.6, W - 1.2, 1.2, D - 2 * cut - 1.2, 0, 0);
    for (const z of [9.6, D - 16.4])
      for (let i = 0; i <= n; i++) {
        const x = 0.3 + ((W - 0.9) * i) / n,
          edge = x < 9 || x > W - 9.4;
        if (!edge || (z > cut && z < D - cut - 4)) k.chip("nickel", x - 0.28, H - 0.5, z, 0.98, 0.62, 5.6);
        else k.chip("nickel", x - 0.28, H - 0.5, z < 20 ? cut : z, 0.98, 0.62, 5);
      }
    for (const x of [4.4, W - 4.4])
      for (const z of [5, D - 5]) {
        for (let i = 0; i < 3; i++) k.cyl("nickel", x, 6.2 + i * 2.2, z, 2.7, 1, "y", 14);
        k.cyl("wire", x, 5.8, z, 1.8, 7, "y", 10);
        screw(k, x, 12.6, z, "y", 1, 3.7);
      }
  },
  smcdimm(k, p, uv) {
    const [W, , D] = p.size,
      { color, filled } = p.opt,
      c = W / 2;
    k.box(color, 0.6, 0, 2, W - 1.2, 7.6, D - 4, 0.4);
    for (const z of [1, D - 9]) k.box(color, 0.6, 0, z, W - 1.2, 12, 8, 0.6);
    for (const s of [0, 1]) {
      const tilt = filled ? 0 : 0.42;
      k.push({ at: [c, 6, s ? D - 3 : 3], rx: s ? tilt : -tilt });
      k.box("ivory", -1.8, 0, -2.4, 3.6, 13.6, 4.8, 0.6, 0.7);
      k.box("ivory", -2.3, 11.6, s ? -1.8 : -3.6, 4.6, 5.4, 5.4, 0.7, 0.7);
      k.pop();
    }
    if (!filled) {
      k.chip("dark", c - 0.9, 7.62, 9, 1.8, 0.06, D - 18);
      for (let i = 0; i < 20; i++) k.chip("gold", c - 1.7, 7.62, 11 + i * 6.3, 0.7, 0.05, 3.4);
      return;
    }
    const L = 133.35,
      z0 = (D - L) / 2;
    k.box("pcbDimm", c - 0.65, 3.6, z0, 1.3, 31, L, 0.12);
    for (const s of [-1, 1]) {
      const x = s < 0 ? c - 1.85 : c + 0.65;
      for (let i = 0; i < 9; i++) if (i !== 4) k.chip("chip", x, 14, z0 + 5 + i * 13.9, 1.2, 11.4, 9.6, 0.15);
      k.chip("chip", x, 15, z0 + 60, 1.2, 8, 13, 0.15);
      for (let i = 0; i < 20; i++) k.chip("smcTan", s < 0 ? c - 1.1 : c + 0.65, 28.4, z0 + 6 + i * 6.2, 0.5, 0.8, 1.5);
      k.chip("gold", s < 0 ? c - 0.72 : c + 0.62, 7.6, z0 + 5, 0.1, 1.6, L - 10);
    }
    k.label("left", c - 1.95, 23, z0 + 36, 36, 12, uv.dimm);
  },
  // ---------------------------------------------------------------- fans
  // plastic frame for two fans side by side, with an ear for a screw on each end
  smcfanframe(k, p) {
    const [W, H, D] = p.size,
      { bays } = p.opt;
    k.box("black", 0, 0, 0, W, 2, D, 0.4);
    const pitch = (W - 3) / bays;
    for (let i = 0; i <= bays; i++) {
      const x = i * pitch;
      for (const z of [0, D - 7]) k.box("black", x, 1.8, z, 3, H - 4 - (i % 2) * 0, 7, 0.6);
      k.box("black", x + 0.4, 1.8, 6, 2.2, 9, D - 12, 0.3, 0.8);
      k.box("blackSoft", x + 0.4, H - 8, 6, 2.2, 5, D - 12, 0.3, 0.8);
      k.prism(
        "black",
        "xy",
        [
          [x, H - 2.4],
          [x + 3, H - 2.4],
          [x + 3, H - 0.4],
          [x + 1.5, H + 0.4],
          [x, H - 0.4],
        ],
        D - 6,
        5,
        0.3,
        0,
      );
    }
    for (let i = 0; i < bays; i++)
      if (!p.opt.filled.includes(i)) {
        const x = i * pitch + 3;
        for (const z of [0.4, D - 4]) k.box("black", x, H - 8, z, pitch - 3, 3.6, 3.6, 0.4);
        k.box("black", x, 2, 0.4, pitch - 3, 5, 3, 0.3, 0.7);
        k.box("black", x, 2, D - 3.4, pitch - 3, 5, 3, 0.3, 0.7);
      }
    for (const [x, z] of [
      [-9.4, D * 0.3],
      [W, D * 0.58],
    ]) {
      k.box("black", x, 0, z, 9.4, 8, 13, 0.8);
      k.box("black", x + 2, 8, z + 1, 5.4, 5, 3, 0.4, 0.6);
      screw(k, x + 4.7, 8, z + 8, "y", 1, 2.4);
    }
    if (p.opt.cross) {
      k.box("blackMat", W * 0.17, H - 7, D - 1, 17, 6, 8, 0.6);
      k.box("blackMat", W * 0.17 + 5, H - 5, D - 14, 6, 5, 28, 0.6);
    }
  },
  // 40 mm fan, blows towards the rear
  smcfan(k, p, uv) {
    const [W, H, D] = p.size,
      cx = W / 2,
      cy = H / 2,
      s = 20,
      bore = circle(cx, cy, 18.3, 30),
      body = rrect(cx - s, cy - s, s * 2, s * 2, 2, 3),
      z0 = (D - 28) / 2;
    for (const [z, t, mat] of [
      [z0, 3.4, "blackSoft"],
      [z0 + 24.6, 3.4, "blackSoft"],
    ])
      k.sheet(mat, "xy", body, [bore, ...[-16, 16].flatMap((a) => [-16, 16].map((b) => circle(cx + a, cy + b, 1.9, 10)))], z, t, {
        solid: false,
      });
    k.sheet("black", "xy", rrect(cx - 19.2, cy - 19.2, 38.4, 38.4, 5, 3), [bore], z0 + 3.4, 21.2, { solid: false });
    for (const [a, b, c, d] of [
      [-20, -20, 40, 2],
      [-20, 18, 40, 2],
      [-20, -18, 2, 36],
      [18, -18, 2, 36],
    ])
      k.solid(cx + a, cy + b, z0, c, d, 28);
    // soft corners that keep the vibrations in
    for (const x of [0, W - 3.2])
      for (const z of [z0 - 3, z0 + 23])
        for (const y of [1, H - 9]) k.box("blackMat", x, y, z, 3.2, 8, 8, 0.7, 0.6);
    // struts and motor on the rear side
    for (let i = 0; i < 5; i++) {
      k.push({ at: [cx, cy, 0], rz: (i / 5) * PI * 2 + 0.4 });
      k.chip("black", 8, -0.9, z0 + 24, 11, 1.8, 3.2);
      k.pop();
    }
    k.cyl("black", cx, cy, z0 + 18, 10.4, 9.6, "z", 26, 10.4, 1);
    k.label("back", cx, cy, z0 + 27.64, 17, 17, uv.hub);
    k.label("top", cx, cy + 19.24, z0 + 14, 28, 11, uv.own.fanlabel);
  },
  // ---------------------------------------------------------------- power supply inside the case
  smcpsu(k, p, uv) {
    const [W, H, D] = p.size,
      own = uv.own,
      hole = [33.4, D - 25.4, 38.4, 23];
    k.sheet("steelLight", "xz", rect(0, 0, W, D), [rect(...hole)], H - 0.9, 0.9, { solid: false });
    k.box("steelLight", 0, 0, 0, W, 0.8, D, 0.2, 0);
    k.sheet("steelLight", "zy", rect(0, 0.8, D, H - 1.7), [], 0, 0.9, { solid: false });
    k.sheet(
      "steelLight",
      "zy",
      rect(0, 0.8, D, H - 1.7),
      [...Array.from({ length: 6 }, (_, i) => rrect(D - 58, 6 + i * 5, 50, 2.2, 1, 2)), circle(64, 20, 1.6, 10)],
      W - 0.9,
      0.9,
      { solid: false },
    );
    // front: short upright slots, the cables come out on the right
    k.sheet(
      "steelLight",
      "xy",
      rect(0.9, 0.8, W - 1.8, H - 1.7),
      [...Array.from({ length: 11 }, (_, i) => rrect(6 + i * 3.9, 5, 2, 18, 1, 2)), rrect(55, 9, 17, 22, 2)],
      0,
      0.9,
      { solid: false },
    );
    k.box("blackMat", 54, 8, 0.9, 19, 24, 3, 0, 0);
    k.box("blackMat", 2, 2, 5, W - 4, H - 5, D - 34, 0, 0);
    for (const [x, y, z, w, h, d] of [
      [0, 0, 0, W, H, D - 26],
      [0, 0, D - 26, 33, H, 26],
      [W - 7, 0, D - 26, 7, H, 26],
      [33, 0, D - 26, 39, 4, 26],
    ])
      k.solid(x, y, z, w, h, d);
    k.box("steelLight", 1, 1, D - 1, 7, H - 2, 0.8, 0.2, 0);
    // small folds of the lid, and its screws
    for (const x of [49, 64]) k.box("steelLight", x, H - 1.4, -0.4, 1.2, 2.2, 5, 0.3, 0);
    screw(k, 39, H, 4.4, "y", 1, 2.4);
    // its own 40 mm fan
    const cx = 53.6,
      cy = H / 2,
      z = D - 25,
      bore = circle(cx, cy, 18, 28);
    for (const [a, t] of [
      [z, 3],
      [z + 21, 3],
    ])
      k.sheet("black", "xy", rrect(cx - 19.6, cy - 19.4, 39.2, 38.4, 2, 3), [bore], a, t, { solid: false });
    k.sheet("black", "xy", rrect(cx - 18.8, cy - 18.6, 37.6, 36.8, 4, 3), [bore], z + 3, 18, { solid: false });
    k.box("blackMat", cx - 18, cy - 18, z + 0.6, 36, 36, 1, 0, 0);
    k.cyl("black", cx, cy, z + 4, 9.6, 17, "z", 24, 9.6);
    for (let i = 0; i < 7; i++) {
      k.push({ at: [cx, cy, z + 17], rz: (i / 7) * PI * 2 });
      k.push({ at: [9, 0, 0], rx: 0.7 });
      k.box("blade", 0, -4.4, -0.5, 8.4, 8.8, 0.9, 0.1, 0);
      k.pop();
      k.pop();
    }
    // wire guard on the outside of the case
    const g = D + 2.6;
    for (const r of [4.6, 9.6, 14.6])
      k.tube(
        "nickel",
        circle(cx, cy, r, 22).map(([x, y]) => [x, y, g]),
        0.7,
        { seg: 5, step: 3, occ: 0, closed: true },
      );
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a);
      k.tube(
        "nickel",
        [
          [cx + c * 3, cy + s * 3, g + 0.6],
          [cx + c * 17, cy + s * 17, g + 0.6],
          [cx + c * 21.4, cy + s * 21.4, g],
        ],
        0.8,
        { seg: 5, step: 5, occ: 0 },
      );
      screw(k, cx + Math.sign(c) * 15.8, cy + Math.sign(s) * 15.8, g - 0.2, "z", 1, 2.2);
    }
    // mains socket
    k.push({ at: [21.9, 18.8, D + 0.2], ry: PI });
    const mouth = [
      [-10, -8],
      [10, -8],
      [10, 3.6],
      [6, 8],
      [-6, 8],
      [-10, 3.6],
    ];
    k.sheet("black", "xy", rrect(-13, -10.8, 26, 21.6, 1.6, 3), [mouth], -2.4, 2.4);
    k.sheet("blackMat", "xy", rrect(-12, -9.6, 24, 19.2, 1, 2), [mouth], 0, 12, { solid: false });
    k.chip("dark", -11, -9, 11, 22, 18, 0.6);
    for (const [x, y] of [
      [-5.6, -1.6],
      [5.6, -1.6],
      [0, 2.8],
    ])
      k.box("nickel", x - 1, y - 2, 1.5, 2, 4, 10, 0.3, 0);
    k.pop();
    // labels
    k.label("top", 38.4, H + 0.04, 114, 104, 69, own.supply, 3);
    k.label("top", 11.8, H + 0.04, 53, 18, 13, own.gold, 3);
    k.label("top", 10, H + 0.04, 37, 13, 13, own.tested, 3);
    k.label("top", 39, H + 0.04, 37, 36, 20, own.codes1, 3);
  },
  // ---------------------------------------------------------------- card on its side: bracket, board and slot
  smcriser(k, p, uv) {
    const o = p.opt,
      { x, z0, z1 } = o; // x = middle of the slot on the system board
    k.box("pcb", x - 0.8, 15, z0 + 8, 1.6, 25.6, z1 - z0 - 8, 0.1);
    k.box("pcb", x - 0.8, 9, o.slot[0] + 3, 1.6, 6.2, o.slot[1] - 6, 0.1);
    k.chip("gold", x - 0.9, 14.6, o.slot[0] + 4, 1.8, 1.4, o.slot[1] - 8);
    // slot that looks to the right
    k.sheet(
      "socket",
      "zy",
      rect(o.slot[0], 20.4, o.slot[1], 9.4),
      [rect(o.slot[0] + 1.6, 24, 11.4, 2.2), rect(o.slot[0] + 14.8, 24, o.slot[1] - 16.6, 2.2)],
      x + 0.8,
      11,
      { solid: false },
    );
    k.chip("dark", x + 1, 22, o.slot[0] + 1, 8.6, 6, o.slot[1] - 2);
    k.solid(x + 0.8, 20.4, o.slot[0], 11, 9.4, o.slot[1]);
    // capacitors and a line of text
    for (const z of [z0 + 22, z0 + 30, z1 - 18]) k.box("smcTan", x + 0.8, 33, z, 2, 3, 4.4, 0.3, 0);
    k.label("right", x + 0.84, 36.6, z0 + 40, 40, 5, uv.own[o.label || "riser"]);
    if (o.bare) {
      // two black clips keep the ends of the card
      for (const z of [z0 + 6, z1 - 12]) k.box("black", x - 3.4, 22, z, 9.4, 18.8, 13, 0.8);
      return;
    }
    // bracket: a long strip with one side folded down, a foot at the back
    const a = x - 18.4,
      b = x - 4.4;
    k.sheet("steelLight", "xz", rrect(a, z0 - 4, b - a, z1 - z0 + 14, 1.6, 3), [circle(a + 7, z0 + 1.5, 1.8, 12), circle(a + 5.6, z0 + 60, 1.5, 10), circle(a + 5.6, z1 - 36, 1.5, 10)], 40.2, 1.1);
    k.box("steelLight", b - 1.1, 25, z0 + 14, 1.1, 15.6, z1 - z0 - 14, 0.3);
    k.box("steelLight", a, 36, z0 + 12, 1.1, 4.6, z1 - z0 - 8, 0.3, 0.6);
    k.box("steelLight", a + 1.4, 1.1, z1 + 8.8, b - a - 2.8, 39.6, 1.1, 0.3, 0.7);
    k.box("steelLight", a + 1.4, 1.1, z1 + 9, b - a - 2.8, 1.2, 9, 0.3, 0.6);
    screw(k, a + 7, 2.3, z1 + 14, "y", 1, 2.4);
    for (const z of [z0 + 20, z1 - 12]) {
      k.cyl("nickel", b, 34, z, 2.4, 3.6, "x", 6);
      screw(k, x + 0.8, 34, z, "x", 1, 2.6);
    }
    if (o.slot2) k.box("socket", x + 0.8, 20.4, o.slot2[0], 11, 9.4, o.slot2[1], 0.4);
  },
  // sheet metal shelf that holds a 2.5" drive upside down
  smctray(k, p) {
    const [W, H, D] = p.size,
      t = 0.9;
    k.sheet(
      "steelLight",
      "xz",
      [
        [0, 0],
        [W, 0],
        [W, D],
        [0, D],
        [6, D - 9],
        [15, D - 17],
        [15, 17],
        [6, 9],
      ],
      [
        rect(32, 20, 8.6, 4.6),
        rect(64, 20, 8.6, 4.6),
        rect(32, D - 25, 8.6, 4.6),
        rect(64, D - 25, 8.6, 4.6),
        rect(50, 12, 4.4, 3),
      ],
      H - t,
      t,
      { solid: false, soft: 0.6 },
    );
    k.solid(2, H - t, 0, W - 2, t, D);
    if (p.opt?.film)
      k.sheet("smcFilm", "xz", [[9, 1], [W - 1.4, 1], [W - 1.4, D - 1], [9, D - 1], [17, D - 16], [17, 16]], [], H, 0.4, { solid: false });
    for (const s of [0, 1]) {
      const z = s ? D - t : 0;
      k.sheet(
        "steelLight",
        "xy",
        rect(0, 0, W, H - t),
        [rrect(20, 8, 26, 6, 1, 2), rrect(66, 8, 22, 6, 1, 2), circle(12, 20, 1.6, 10)],
        z,
        t,
        { solid: false },
      );
      k.solid(0, 0, z, W, H, t);
      k.box("steelLight", 4, 0, s ? D - t : -8, W - 12, t, 8 + t, 0.2, 0.6);
      for (const x of [16, W - 26]) screw(k, x, t, s ? D + 4 : -4, "y", 1, 2.2);
      // pressed tongues
      for (const x of p.opt?.film ? [] : [18, 84])
        k.push({ at: [x, H, s ? D - 9 : 9], ry: s ? 0.35 : -0.35 }).box("smcLine", -4, -0.3, -0.6, 8, 0.7, 1.2, 0.2, 0).pop();
    }
    k.box("steelLight", W - t, 0, 0, t, H, D, 0.2, 0.7);
  },
  smcssd(k, p, uv) {
    const [W, H, D] = p.size;
    k.box("smcDrive", 0, 0, 0, W, H, D, 0.6);
    k.label("top", W / 2 + 6, H + 0.04, D / 2, 60, 40, uv.own.disk);
    // connector on the left side, with the plugs of its two cables
    k.box("black", -0.6, 1, 12, 3, 5.6, 42, 0.3, 0);
    k.box("smcRed", -11, 0.6, 38, 11, 6.4, 13, 0.7, 0.7);
    k.box("black", -10, 0.2, 12, 10, 7.4, 24, 0.7, 0.8);
    for (let i = 0; i < 4; i++) k.chip("dark", -10.1, 2.4, 15 + i * 5, 0.2, 2.6, 2.6);
  },
  // ---------------------------------------------------------------- cables of the whole server
  smccables(k, p) {
    for (const c of p.opt.bundles) bundle(k, c.points, colours(c.wires), c.r, c.step);
    for (const c of p.opt.flats || []) flat(k, c.mat, c.points, c.wide);
    for (const [x, y, z, r, ry] of p.opt.straps || []) strap(k, x, y, z, r, ry);
    for (const [mat, ...b] of p.opt.plugs || []) k.box(mat, ...b, 0.6);
    // ribbon that opens from a round cable to a wide plug
    for (const { from, to, wide, n } of p.opt.ribbons || [])
      for (let i = 0; i < n; i++) {
        const x = to[0] + (wide * i) / (n - 1),
          s = (i / (n - 1) - 0.5) * 4;
        k.tube(
          "smcGrey",
          [
            [from[0], from[1] + s * 0.3, from[2] + s],
            [from[0] + (x - from[0]) * 0.45, from[1] + 3, from[2] + (to[2] - from[2]) * 0.5 + s * 0.4],
            [x, to[1] + 3, to[2] + 1],
            [x, to[1], to[2]],
          ],
          0.7,
          { seg: 5, step: 4, occ: 0 },
        );
      }
    for (const c of p.opt.sleeves || []) k.tube(c.mat, c.points, c.r, { seg: 10, step: 6, flat: c.flat || 1, occ: 0.7 });
  },
  // ---------------------------------------------------------------- lid: a flat sheet with two pressed lines
  smccover(k, p) {
    const [W, H, D] = p.size,
      y = H - 0.9;
    k.sheet(SKIN, "xz", rect(-0.1, 0.4, W + 0.2, D), [], y, 0.9, { solid: false });
    k.solid(0, y, 0.4, W, 0.9, D);
    for (const s of [0, 1]) {
      k.box(SKIN, s ? W - 0.6 : -0.1, 0, 10, 0.7, y + 0.4, D - 12, 0.2, 0.7);
      for (const z of [44, 206]) screw(k, s ? W + 0.1 : -0.1, 4, z, "x", s ? 1 : -1, 2, "smcEar");
    }
    for (const z of [9.4, 14.4]) k.prism(SKIN, "xz", rrect(109, z, 222, 2, 1, 3), H - 0.1, 0.7, 0.5, 0, 1);
    // rear edge, longer in the middle, where one screw holds it
    k.box(SKIN, 1, y - 1.8, D + 0.1, W - 2, 2.4, 0.7, 0.2, 0.6);
    k.box(SKIN, 84, y - 2.4, D + 0.12, 154, 3, 0.7, 0.2, 0);
    k.box(SKIN, 210, y - 6.6, D + 0.12, 16, 6, 0.7, 0.2, 0);
    screw(k, 218, y - 4, D + 0.8, "z", 1, 2.2, "smcEar");
  },
};

// ---------------------------------------------------------------- what stands on each system board, from its front left corner
const BOARDS = {
  mini(k, own) {
    // power
    plug(k, "smcIvory", -0.4, TOP, 108.7, 10.4, 10.4, 52, 2, 12);
    k.box("smcIvory", 9.8, TOP + 2, 131, 1.6, 7, 6, 0.4, 0);
    plug(k, "smcIvory", -0.4, TOP, 98.1, 9.8, 10.4, 9.8, 2, 2);
    // ports with pins
    collar(k, "black", -0.6, 37.6, 9, 20.8, 9, 2, 5);
    pins(k, 0.4, 60.4, 2, 5);
    collar(k, "black", -0.8, 74.8, 5.6, 14.6, 7, 2, 4);
    pins(k, 136.9, 133.5, 2, 10);
    pins(k, 122.4, 151.2, 2, 5);
    pins(k, 110.7, 152.6, 2, 4);
    pins(k, 116.6, 164, 10, 2);
    pins(k, 93, 164, 6, 2);
    pins(k, 80.4, 164, 4, 2);
    pins(k, 25, 0.6, 2, 1);
    fanPins(k, 63.1, 160, 5, 9.8, -1);
    fanPins(k, 11.8, 159.4, 5, 10.2, 1);
    fanPins(k, 164.4, 150.6, 5.2, 10.4, 1);
    fanPins(k, 165.2, 28.4, 4.4, 12.4, 1);
    fanPins(k, 153.6, 1.4, 4.2, 11.6, 1);
    // white power plug for old drives
    k.box("ivory", 70, TOP, 146.6, 8.6, 11, 23, 0.8);
    for (let i = 0; i < 4; i++) {
      k.cyl("dark", 74.2, TOP + 10.95, 149.8 + i * 5.2, 1.9, 0.1, "y", 14);
      k.cyl("nickel", 74.2, TOP + 6, 149.8 + i * 5.2, 1, 5.4, "y", 8);
    }
    // SATA
    sata(k, "smcAmber", 143.6, 111.8);
    sata(k, "smcSata", 151.4, 118.6);
    for (const v of [136, 153.2]) for (const u of [143.6, 151.4]) sata(k, "smcSata", u, v);
    k.box("smcIvory", 152.6, TOP, 111.8, 3.4, 6, 5.6, 0.4);
    // PCI Express, with the row of blue jumpers beside it
    k.box("socket", 159.6, TOP, 42, 6.8, 11.2, 89.6, 0.5);
    k.chip("dark", 162.4, TOP + 11.18, 44, 1.2, 0.06, 10.6);
    k.chip("dark", 162.4, TOP + 11.18, 57.4, 1.2, 0.06, 72);
    for (let i = 0; i < 9; i++)
      for (const x of [160.8, 164.2]) k.chip("gold", x, TOP + 11.17, 45 + i * 9.6, 0.8, 0.05, 6.4);
    for (const [v, blue] of [
      [44, 1],
      [50, 1],
      [58.6, 0],
      [68, 1],
      [76, 1],
      [82, 1],
      [91, 1],
      [99, 1],
      [118, 0],
      [125, 1],
      [134, 0],
    ]) {
      k.box("black", 167.2, TOP, v, 2.4, 2.4, 5, 0.2, 0);
      if (blue) k.box("smcUsb", 167.1, TOP + 2.2, v + 0.2, 2.6, 4.6, 4.6, 0.3, 0);
    }
    // small sockets and the long one for a drive on the board, with its two posts
    k.box("smcIvory", 150.6, TOP, 29, 12.4, 3.6, 12.2, 0.4, 0.6);
    k.box("chip", 153, TOP + 3.2, 31, 7.6, 1, 8, 0.2, 0);
    k.box("smcIvory", 160.6, TOP, 18, 8.4, 3, 8.6, 0.3, 0);
    k.box("chip", 162.6, TOP + 2.8, 20, 4.4, 0.8, 4.6, 0.2, 0);
    k.box("socket", 133.8, TOP, 93.6, 21.6, 4.2, 6.2, 0.4);
    for (let i = 0; i < 28; i++) k.chip("gold", 134.8 + i * 0.7, TOP + 2.2, 92.9, 0.36, 0.5, 1);
    for (const v of [17.2, 55.3]) {
      k.cyl("copper", 144.8, TOP, v, 2.8, 2.6, "y", 18, 2.8, 0.5);
      k.cyl("dark", 144.8, TOP + 2.6, v, 1.3, 0.05, "y", 12);
    }
    // battery standing on its edge
    k.box("blackMat", 61.6, TOP, 135, 6, 5.4, 24, 0.5);
    for (const v of [135, 156.4]) k.box("blackMat", 61.6, TOP + 5, v, 6, 9, 2.6, 0.6, 0.7);
    k.cyl("nickel", 63, TOP + 11.4, 147, 10, 3.2, "x", 32, 10, 1);
    k.cyl("nickel", 66.2, TOP + 11.4, 147, 8.4, 0.3, "x", 30, 8.2);
    // chips
    chipQ(k, 126.4, TOP, 46.8, 13, 10, 1.4);
    k.label("top", 132.9, TOP + 1.64, 51.8, 13, 9, own.ram);
    chipQ(k, 47.8, TOP, 4.4, 14.8, 14.8, 1.8);
    k.label("top", 55.2, TOP + 2.04, 11.8, 15, 15, own.nic);
    for (const [u, v, w, d] of [
      [10, 46.4, 9.4, 8.4],
      [117.4, 57.2, 4.4, 7.2],
      [118, 44, 4.4, 3.4],
      [109, 44, 7.4, 4],
      [66, 32.6, 5.6, 6],
      [64, 22.8, 3.8, 4.6],
      [97, 29, 6, 5],
      [80, 57, 5, 5],
      [139, 66, 5, 5],
      [94, 140, 4, 4],
      [119, 138, 5, 5],
      [16, 70, 4, 6],
    ])
      chipQ(k, u, TOP, v, w, d, 1);
    k.box("smcCoil", 150.6, TOP, 55, 4.8, 2.4, 7, 0.3, 0);
    // coils
    coil(k, 13.6, 132.8, 9, 10.4, 5.4);
    for (const [u, v, w, d] of [
      [14.8, 83.4, 6.8, 10],
      [7.4, 83.4, 5.8, 10],
      [98.6, 62.4, 9, 5],
      [87.2, 62.4, 9, 5],
    ])
      coil(k, u, v, w, d, 4, "chip");
    for (const [u, v, w, d] of [
      [93.4, 141.8, 6.2, 7],
      [83.8, 157.4, 6, 5.8],
      [78.2, 138.6, 5.6, 5.8],
      [103, 150, 6, 6],
      [126.6, 112.2, 6, 6.6],
      [130, 120.6, 6, 6.6],
      [30.8, 4.2, 7.2, 7.4],
      [16.2, 28.6, 6.2, 6.4],
      [139.8, 20.8, 6, 6.6],
      [143.2, 42.8, 6.6, 6.6],
      [14, 41.2, 6, 6],
    ])
      coil(k, u, v, w, d, 3.2);
    for (const [u, v] of [
      [26.8, 15.3],
      [8.6, 62.2 + 28],
      [14.1, 73.6],
      [14.1, 117],
      [14.1, 148.9],
      [14.1, 156.2],
      [104.5, 43.2],
      [131.4, 161.4 - 4.4],
      [20.4, 59],
    ])
      can(k, u, v);
    // heatsinks of the 10 Gb network: thin fins behind the ports, thick ones beside them
    k.box("alu", 85.6, TOP, 47, 25.4, 2.4, 14.6, 0.3);
    for (let i = 0; i < 10; i++) k.box("alu", 85.8 + i * 2.72, TOP + 2.2, 47.2, 0.8, 13, 14.2, 0.1, 0.5);
    k.box("alu", 113.6, TOP, 9.8, 19, 2.6, 20.8, 0.3);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) k.box("alu", 113.8 + i * 3.46, TOP + 2.4, 10 + j * 7, 1.3, 14, 6.4, 0.3, 0.5);
    // printed strips
    k.label("top", 64.4, TOP + 0.04, 57.4, 25, 6, own.codes2, 1);
    k.label("top", 64.4, TOP + 0.04, 107, 26, 6, own.codes2, 1);
  },
  flex(k, own) {
    // power
    plug(k, "smcIvory", -0.4, TOP, 97.8, 10.4, 10.4, 52, 2, 12);
    k.box("smcIvory", 9.8, TOP + 2, 120, 1.6, 7, 6, 0.4, 0);
    plug(k, "smcIvory", -0.4, TOP, 56.3, 10, 10.4, 18.4, 2, 4);
    collar(k, "black", -0.6, 81.4, 6.4, 15.2, 9, 1, 4);
    // white power plug for old drives
    k.box("ivory", 13.6, TOP, 160.4, 8.6, 11, 23, 0.8);
    for (let i = 0; i < 4; i++) {
      k.cyl("dark", 17.9, TOP + 10.95, 164 + i * 5.2, 1.9, 0.1, "y", 14);
      k.cyl("nickel", 17.9, TOP + 6, 164 + i * 5.2, 1, 5.4, "y", 8);
    }
    fanPins(k, 2.4, 173.6, 5, 10, 1);
    k.box("smcIvory", 9, TOP, 176, 3.4, 6, 7.4, 0.3, 0.6);
    fanPins(k, 62.6, 173.6, 5, 10, 1);
    fanPins(k, 71.6, 167.4, 5, 10, -1);
    fanPins(k, 133.4, 173.6, 5, 10, 1);
    fanPins(k, 207.6, 173.6, 5, 10, 1);
    fanPins(k, 217.2, 173.6, 5, 10, 1);
    // ports with pins
    pins(k, 104, 178.6, 10, 2);
    pins(k, 124.8, 149.4, 2, 10);
    pins(k, 85.2, 178.6, 4, 2);
    pins(k, 73, 178.6, 3, 2);
    pins(k, 160.6, 122.4, 1, 7);
    pins(k, 214, 150, 2, 5);
    pins(k, 217, 106.4, 2, 6);
    pins(k, 222.4, 122, 2, 5);
    pins(k, 224.6, 89.4, 1, 3);
    collar(k, "black", 208.6, 75.2, 19.8, 8.8, 9, 5, 2);
    // small blue jumpers
    for (const [u, v] of [
      [0.8, 42],
      [81, 49.6],
      [84.4, 49.6],
      [112, 5],
      [95.4, 177.4],
      [169.4, 79.6],
      [224.6, 32],
      [224.6, 51.4],
      [224.6, 60],
      [224.6, 66],
      [224.6, 97.4],
      [224.6, 107],
    ]) {
      k.box("black", u, TOP, v, 2.6, 2.4, 5, 0.2, 0);
      k.box("smcUsb", u - 0.1, TOP + 2.2, v, 2.8, 4.6, 2.9, 0.3, 0);
    }
    k.box("black", 127, TOP, 60, 6, 2.4, 2.6, 0.2, 0);
    k.box("smcUsb", 127, TOP + 2.2, 59.9, 4, 4.6, 2.8, 0.3, 0);
    // upright USB port
    k.sheet("black", "xz", rect(132.2, 157.4, 6.4, 13.8), [rect(133.2, 158.6, 4.4, 11.4)], TOP, 13.6, { solid: false });
    k.solid(132.2, TOP, 157.4, 6.4, 13.6, 13.8);
    k.box("smcUsb", 134, TOP + 1, 159, 1.6, 11, 10.6, 0.1, 0);
    // SATA
    for (const u of [141.8, 151.6]) sata(k, "smcAmber", u, 127);
    for (const u of [143, 148.4]) k.box("smcIvory", u, TOP, 145.4, 4, 6, 5.4, 0.4);
    for (const v of [138.8, 156.4]) sata(k, "smcSata", 221.6, v);
    // two PCI Express slots
    for (const u of [159.2, 179.4]) {
      k.box("socket", u, TOP, 42.2, 7.4, 11.2, 56.6, 0.5);
      k.chip("dark", u + 3.1, TOP + 11.18, 44, 1.2, 0.06, 10.6);
      k.chip("dark", u + 3.1, TOP + 11.18, 57.4, 1.2, 0.06, 39.6);
      for (const x of [0.5, 6.1]) k.chip("smcLine", u + x, TOP + 11.18, 43, 0.6, 0.06, 55);
    }
    // long low sockets for drives and radio cards, and the posts of their screws
    k.box("socket", 134, TOP, 113.4, 21.4, 4.2, 6.2, 0.4);
    for (let i = 0; i < 28; i++) k.chip("gold", 135 + i * 0.7, TOP + 2.2, 112.7, 0.36, 0.5, 1);
    k.box("socket", 190.6, TOP, 64, 31.2, 4.8, 9.6, 0.4);
    k.label("top", 206.2, TOP + 4.84, 68.8, 26, 6, own.codes2);
    for (const [u, v] of [
      [145, 76],
      [145, 38],
      [145, 8.2],
      [218.6, 21],
      [218.6, 45.3],
    ]) {
      k.cyl("copper", u, TOP, v, 2.8, 1.4, "y", 18, 2.8, 0.5);
      k.cyl("dark", u, TOP + 1.4, v, 1.3, 0.05, "y", 12);
    }
    // small sockets
    k.box("smcIvory", 222.6, TOP, 16.8, 5.2, 7, 12.4, 0.4);
    k.box("smcIvory", 169.6, TOP, 64.6, 5.4, 6.4, 12.4, 0.4);
    k.box("smcIvory", 191.6, TOP, 34, 8.6, 3, 8.6, 0.3, 0);
    k.box("chip", 193.6, TOP + 2.8, 36, 4.6, 0.8, 4.6, 0.2, 0);
    // battery standing on its edge
    k.box("blackMat", 61.2, TOP, 148.6, 5, 5.4, 22.4, 0.5);
    k.cyl("nickel", 62.6, TOP + 11.4, 160, 10, 3.2, "x", 32, 10, 1);
    k.cyl("nickel", 65.8, TOP + 11.4, 160, 8.4, 0.3, "x", 30, 8.2);
    // chips
    chipQ(k, 113.4, TOP, 14.4, 17.2, 17.2, 1.8);
    k.label("top", 122, TOP + 2.04, 23, 15, 15, own.phy);
    chipQ(k, 195, TOP, 15.6, 9.4, 15.2, 1.4);
    k.label("top", 199.7, TOP + 1.64, 23.2, 13, 8.6, own.ram, 1);
    for (const [u, v, w, d] of [
      [76.4, 30.4, 9.2, 9.4],
      [67.4, 44.2, 9, 9.2],
      [191.4, 50.4, 8, 11.6],
      [142.6, 96.6, 7.8, 8.4],
      [206, 50, 5.6, 6],
      [130, 134, 6, 6.4],
      [134, 74, 5, 5],
      [134, 41, 4.4, 5],
      [134.6, 50, 4.4, 5],
      [14, 64, 5, 6],
      [118, 152, 5, 9],
      [150, 24, 6, 5],
      [205, 28, 5, 5],
      [96, 162, 5, 5],
      [88, 153, 5.4, 6],
    ])
      chipQ(k, u, TOP, v, w, d, 1);
    // coils
    coil(k, 14.4, 147.4, 8.8, 10.6, 5.4);
    for (const [u, v, w, d] of [
      [86, 73, 7, 9.4],
      [94.6, 73, 7, 9.4],
      [103.2, 73, 7, 9.4],
      [15.6, 84.6, 5, 7],
      [9.4, 84.6, 5, 7],
      [14.4, 102, 6.4, 10],
      [14.4, 114, 6, 10],
      [14.4, 128, 6, 9],
    ])
      coil(k, u, v, w, d, 4, "chip");
    for (const [u, v, w, d] of [
      [15, 47, 7, 7],
      [7.4, 76.4, 6, 5],
      [13.8, 93, 6.6, 8],
      [129, 127, 7, 7],
      [102.4, 163, 7, 7.4],
      [78.6, 150.6, 6.4, 7],
      [84.4, 170.4, 6.6, 6.6],
      [138.8, 15, 7.4, 7.2],
      [204, 33.6, 7, 8],
      [94, 152.4, 5, 5],
    ])
      coil(k, u, v, w, d, 3.2);
    for (const [u, v] of [
      [171.6, 48.6],
      [171.6, 56.2],
      [89.4, 49.6],
      [89.4, 57.2],
      [13.6, 31],
      [2.9, 52],
      [17.4, 77],
      [19.8, 130.6 + 10],
      [9, 154.4],
      [3, 158.6],
      [134.4, 151.8],
      [216, 131],
      [210.2, 151],
    ])
      can(k, u, v);
    // heatsinks of the network chips: a long one with two pins, a small square one
    k.box("alu", 80.4, TOP, 62.2, 36.4, 2.6, 10, 0.3);
    for (let i = 0; i < 9; i++) k.box("alu", 86.4 + i * 2.9, TOP + 2.4, 62.3, 1, 7, 9.8, 0.1, 0.5);
    for (const u of [83.4, 113.8]) k.cyl("ivory", u, TOP + 2.6, 67.2, 2.4, 2.4, "y", 16, 2, 0.6);
    k.box("alu", 115.6, TOP, 43.4, 11.6, 3, 11.6, 0.3);
    for (let i = 0; i < 6; i++) k.box("alu", 115.8 + i * 2.06, TOP + 2.8, 43.5, 0.9, 5, 11.4, 0.1, 0.5);
    // printed strips
    k.label("top", 192, TOP + 0.04, 4.6, 26, 6, own.codes2);
    k.label("top", 188, TOP + 0.04, 158.6, 26, 6, own.codes2);
  },
};

// ---------------------------------------------------------------- moving part of the fan: origin on its axis
const SPIN = {
  smcfan: {
    center: [21.5, 20, 0],
    build(k) {
      const N = 7,
        R0 = 9.6,
        R1 = 17.7,
        z0 = 7,
        z1 = 22,
        n = 5,
        b = k.buf("blade");
      const P = (i, r, t) => {
        const u = (r - R0) / (R1 - R0),
          a = (i / N) * PI * 2 + t * 1 - u * 0.5;
        return [Math.cos(a) * r, Math.sin(a) * r, z0 + t * (z1 - z0) + u * 1.4 * (1 - t)];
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
      k.cyl("black", 0, 0, 6, 9.8, 15, "z", 26, 9.8);
      k.cyl("blackMat", 0, 0, 5.5, 7.4, 0.6, "z", 22, 8);
    },
  },
};

export default {
  parts: PARTS,
  spin: SPIN,
  labels: smcPrints,
  board: smcBoard,
  materials({ plastic, make, textures }) {
    make("smcCase", { color: "#565a5d", metalness: 0.12, roughness: 0.52, bumpMap: textures.pl, bumpScale: 0.25 });
    plastic("smcLine", "#24282c", 0.6, 0);
    plastic("smcEar", "#1e2022", 0.46, 0.4);
    plastic("smcIvory", "#e8dcbd", 0.5, 0.2);
    plastic("smcGrey", "#b7b9bb", 0.55, 0);
    plastic("smcDimm", "#2540c4", 0.45, 0.2);
    plastic("smcSata", "#3f86dc", 0.45, 0.2);
    plastic("smcAmber", "#f29a22", 0.45, 0.2);
    plastic("smcUsb", "#2c5fd4", 0.45, 0);
    plastic("smcButton", "#7d2a33", 0.4, 0.2);
    plastic("smcRed", "#cc2430", 0.48, 0);
    plastic("smcOrange", "#ea6d1f", 0.48, 0);
    plastic("smcPurple", "#6b45a2", 0.5, 0);
    plastic("smcTan", "#8c7a5c", 0.55, 0);
    plastic("smcFilm", "#2c2e31", 0.7, 0);
    plastic("smcCoil", "#6e7276", 0.5, 0.3);
    make("smcFin", { color: "#b4aea5", metalness: 0.55, roughness: 0.42 });
    make("smcDrive", { color: "#3a3d42", metalness: 0.6, roughness: 0.45, bumpMap: textures.pl, bumpScale: 0.2 });
  },
};
