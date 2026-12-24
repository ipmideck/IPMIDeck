// Parts that only the PowerEdge R730 and R730xd have. Same rules as in ../builders.js.
import { BUILD } from "../builders.js";
import { rect, rrect, circle, grid, rng } from "../kit.js";
import { PI, arc, screw, rj45, usbA, rear, chipQ, plug, dShape } from "../pieces.js";
import { prints, board, SCREWS } from "./poweredge-r730-art.js";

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
// blue screw one turns by hand, with its ring
const knob = (k, x, y, z, r, h) => {
  k.cyl("blue", x, y, z, r, h, "y", 26, r * 0.96, 1);
  k.cyl("cableBlue", x, y + h, z, r * 0.55, 0.12, "y", 20);
  k.cyl("steelLight", x, y + h + 0.1, z, r * 0.34, 0.12, "y", 16);
};

const PARTS = {
  // ---------------------------------------------------------------- front
  frontcover: relabel("frontcover", {
    config: "cfg",
    cfgxd: "cfgxd",
    swap: "swap",
    swapxd: "swapxd",
    legend: "legend",
    qrl: "qrl",
    qrlxd: "qrlxd",
  }),
  controlpanel: relabel("controlpanel", { pe: "pe", est: "est", moni: "moni", btns: "btns" }),
  drivebay: relabel("drivebay", { est: "est" }),
  usbpanel(k, p, uv) {
    const X = -p.pos[0],
      Y = -p.pos[1];
    BUILD.usbpanel(k, p, { ...uv, vfl: uv.own.card });
    // the left port also reaches the management controller
    k.label("front", 157.4 + X, 73.7 + Y, -0.02, 2.8, 2.8, uv.own.wrench);
  },
  optical(k, p, uv) {
    BUILD.optical(k, p, { ...uv, dvd: uv.own.none });
    k.label("front", 27, 9.6, -0.94, 36, 7.4, uv.own.rw);
  },
  ear(k, p, uv) {
    const s = p.opt.side;
    if (s < 0) return BUILD.ear(k, p, { ...uv, pexd: uv.own.pexd });
    BUILD.ear(k, { ...p, opt: { side: s } }, uv);
    k.label("front", 15, 7.6, 0.12, 10.4, 11.4, uv.own.badge);
    if (!p.opt.controls) return;
    // port on top, monitor socket standing up under it
    k.box("dark", 6.4, 72.6, -0.04, 13.8, 7, 0.1, 0, 0);
    k.push({ at: [13.3, 76.1, -0.3] });
    usbA(k);
    k.pop();
    k.label("front", 22.8, 76.1, -0.03, 5.2, 2.2, uv.usb, 1);
    k.push({ at: [14.6, 54, 0], rz: PI / 2 });
    k.sheet("nickel", "xy", dShape(18.6, 10, 1.3), [dShape(17, 8.4, 1.3)], -1.6, 3, { solid: false });
    k.sheet("blackMat", "xy", dShape(17.2, 8.6, 1.3), [], -0.9, 0.7, { solid: false });
    for (let q = 0; q < 3; q++)
      for (let i = 0; i < 5; i++)
        k.cyl("dark", (i - 2) * 2.3 + (q === 1 ? -0.6 : 0.5), 2.1 - q * 2.1, -0.96, 0.5, 0.1, "z", 6);
    k.pop();
    k.label("front", 22.4, 54, -0.03, 5.4, 3, uv.own.moni, 1);
  },
  drive35(k, p, uv) {
    BUILD.drive35(k, p, uv);
    k.label("front", 93.6, 10.4, 0.33, 14.2, 11.2, uv.own.lff);
  },
  drive25(k, p, uv) {
    const back = p.opt.rear;
    BUILD.drive25(k, p, uv);
    if (back) k.push({ at: [0, 0, p.size[2]], ry: PI }).push({ rz: PI / 2 });
    k.label("front", 7.1, 10.4, 0.23, 14.8, 7.8, uv.own.sff, back ? 3 : 1);
    if (back) k.pop().pop();
  },

  // ---------------------------------------------------------------- cooling
  fanbracket(k, p, uv) {
    const [W] = p.size,
      c = W / 2;
    BUILD.fanbracket(k, p, uv);
    // foam strip behind the lids, open in the middle for the lock of the air shroud
    for (const [a, b] of [
      [2, c - 27],
      [c + 27, W - 2],
    ])
      k.box("blackMat", a, 72.8, 61.6, b - a, 3.6, 6, 0.5);
    k.prism(
      "black",
      "xz",
      [
        [c - 18, 62],
        [c + 18, 62],
        [c + 18, 73],
        [c + 13, 77],
        [c - 13, 77],
        [c - 18, 73],
      ],
      58,
      17,
      0.8,
    );
    k.box("blackSoft", c - 11, 74.9, 65, 22, 0.7, 8, 0.3, 0);
    for (const s of [-1, 1]) {
      const x = c + s * 23.4;
      k.box("nickel", x - 3.6, 60, 67.6, 7.2, 14.6, 1, 0.3, 0);
      k.box("nickel", x - 3.6, 73.8, 62.4, 7.2, 0.9, 6.2, 0.3, 0);
    }
  },
  // two heights: a tower of flat plates in front, upright fins behind
  heatsink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      T = 52,
      top = 28;
    k.box("blackSoft", 1, 0, 1, W - 2, 1.6, D - 2, 0.4);
    k.box("fin", 1.4, 1.6, 1.4, W - 2.8, 3.4, D - 2.8, 0.4);
    const plate = (e) => [
      [e, 3.4],
      [3.4, e],
      [W - 3.4, e],
      [W - e, 3.4],
      [W - e, 10.6],
      [W - 16.6, 10.6],
      [W - 18.6, 12.6],
      [W - 18.6, 22.4],
      [W - 16.6, 24.4],
      [W - e, 24.4],
      [W - e, T - 4],
      [W - 3.4, T - e],
      [3.4, T - e],
      [e, T - 4],
      [e, 24.4],
      [16.6, 24.4],
      [18.6, 22.4],
      [18.6, 12.6],
      [16.6, 10.6],
      [e, 10.6],
    ];
    for (let i = 0; i < 24; i++) k.sheet("fin", "xz", plate(i % 2 ? 1.3 : 1), [], 7.6 + i * 2.24, 0.6, { solid: false });
    k.solid(1, 6, 1, W - 2, H - 7, 9);
    k.solid(19, 6, 10, W - 38, H - 7, 15);
    k.solid(1, 6, 25, W - 2, H - 7, T - 26);
    k.prism("nickel", "xz", plate(0), H - 1.6, 1.6, 0.4, 0);
    // ends of the heat pipes
    for (const [x, z] of [
      [14.6, 31],
      [c, 13],
      [W - 14.6, 31],
    ]) {
      k.cyl("dark", x - 1.4, H + 0.01, z, 3.4, 0.05, "y", 18);
      k.cyl("copper", x, H, z, 3.3, 1.5, "y", 20, 2.9);
      k.cyl("copper", x, H + 1.5, z, 2.9, 0.6, "y", 20, 1.2);
    }
    // rear: the corners stay free for the screws
    const N = Math.floor((W - 3) / 1.9),
      m = (W - N * 1.9) / 2;
    for (let i = 0; i <= N; i++) {
      const x = m + i * 1.9,
        out = x > 4 && x < W - 4 && (x < 23 || x > W - 23.4),
        z1 = out ? D - 26 : D - 1.4;
      k.chip("fin", x - 0.25, 5, T, 0.5, top - 5, z1 - T);
      k.chip("fin", x - 0.25, top - 0.45, T, 1.4, 0.45, z1 - T);
    }
    k.solid(1.4, 5, T, W - 2.8, top - 5, D - 26 - T, 0.96);
    k.solid(23, 5, D - 26, W - 46, top - 5, 24, 0.96);
    for (const [z, d, a, b] of [
      [61, 4.6, 1.2, W - 1.2],
      [92.4, 4.6, 1.2, W - 1.2],
      [115, 4, 23, W - 23],
    ]) {
      k.box("nickel", a, top - 0.1, z, b - a, 0.7, d, 0.2, 0);
      k.chip("fin", a, top + 0.58, z + d * 0.5, b - a, 0.1, 0.4);
    }
    for (const x of [4.4, W - 23.4]) k.box("nickel", x, 12, D - 25.4, 19, 1, 23, 0.3, 0.8);
    // spring screws
    for (const [z, h] of [
      [D - 14.6, 13],
      [17.4, 14],
    ])
      for (const x of [14.2, W - 14.2]) {
        k.cyl("nickel", x, 5, z, 2.4, h - 5, "y", 14);
        for (let i = 0; i < 4; i++) k.cyl("nickel", x, 5.6 + i * 1.9, z, 3.8, 0.8, "y", 16);
        k.cyl("nickel", x, h, z, 4.8, 3.4, "y", 24, 4.4);
        k.cyl("dark", x, h + 3.4, z, 2.4, 0.06, "y", 6);
      }
    k.label("left", 0.94, 17, 88, 24, 11, uv.tag);
  },
  // black cover over the chipset, that carries the air to the network card, and the guides beside it
  airduct(k, p) {
    const X = (q) => q.map(([x, z]) => [x - p.pos[0], z - p.pos[2]]),
      ox = p.pos[0],
      oz = p.pos[2],
      M = "blackSoft";
    // roof: flat, then down towards the processors
    k.prism(
      M,
      "zy",
      [
        [455, 0],
        [455, 11],
        [463, 30],
        [512, 30],
        [512, 27.6],
        [464.6, 27.6],
        [457.4, 10.4],
        [457.4, 0],
      ].map(([z, y]) => [z - oz, y]),
      221 - ox,
      63,
      0.3,
    );
    k.box("black", 221 - ox, 29.8, 463.4 - oz, 63, 0.7, 1.4, 0.2, 0);
    for (const x of [221, 282.4]) k.box(M, x - ox, 0, 462 - oz, 1.6, 28, 50, 0.3);
    // side wing that closes towards the memory of the first processor
    k.prism(
      M,
      "xz",
      X([
        [221.6, 505],
        [221.6, 455.4],
        [209.6, 443.6],
        [207.6, 445],
        [207.6, 455],
      ]),
      0,
      25,
      0.5,
    );
    // wall at the back with its two catches, higher than the roof
    k.sheet(
      "black",
      "xy",
      [
        [214, 0],
        [326, 0],
        [326, 30],
        [318, 40],
        [286, 40],
        [283, 35],
        [220, 35],
        [214, 30],
      ].map(([x, y]) => [x - ox, y]),
      [rrect(230 - ox, 5, 20, 13, 1), rrect(256 - ox, 5, 20, 13, 1)],
      512 - oz,
      3,
    );
    for (const x of [229, 264]) {
      k.box("grey", x - ox, 30, 503.6 - oz, 11, 1.6, 8.6, 0.5, 0);
      k.box("black", x + 1.6 - ox, 31.4, 505 - oz, 7.8, 1.2, 6, 0.4, 0);
    }
    // slanted guide next to the RAID card
    k.prism(
      "black",
      "xz",
      X([
        [284, 492],
        [292, 492],
        [326, 503],
        [326, 512],
        [284, 512],
      ]),
      0,
      33,
      0.6,
    );
    // supports: one towards the battery, one with windows by the riser
    k.box("black", 236 - ox, 0, 446.4 - oz, 9, 16, 9, 0.6);
    k.sheet("black", "xy", rect(327 - ox, 0, 22, 29), grid(329.6 - ox, 13, 17, 14, 2, 2, 6.4, 5.4, 0.4), 507 - oz, 2);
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
    // insulating film where the board ends under the network card
    k.box("blackMat", 196, 1.25, 600, 106, 0.4, 28, 0, 0);
    for (const x of o.cpu) {
      k.box("nickel", x - 30, t, 306, 60, 1.4, 96, 0.4, 0.8);
      for (let i = 0; i < 6; i++) {
        const q = x - 32 + i * 10.8;
        k.box("grey", q, t, 281.6, 9, 7.4, 10.4, 0.7);
        k.chip("nickel", q + 1.6, t + 7.42, 283.4, 5.8, 0.05, 6.8);
        k.box("chip", q + 1.4, t, 273.4, 6, 1.1, 5.6, 0.2, 0);
        k.chip("chip", q + 1.4, t, 267, 6, 1.1, 4.8, 0.2);
        k.chip("grey", q + 7.8, t, 275, 1.6, 0.9, 1);
      }
      for (const [a, b] of [
        [-28, 0],
        [28, 0],
      ])
        k.box("grey", x + a - 4, t, 256 + b, 8, 5, 8, 0.6);
    }
    for (const [x, z, r, h] of [
      [30, 266, 3.4, 7],
      [56, 254, 3.8, 8],
      [92, 262, 3.8, 8],
      [152, 260, 3.8, 8],
      [192, 254, 3.4, 7],
      [282, 262, 3.8, 8],
      [328, 260, 3.8, 8],
      [390, 254, 3.8, 8],
      [58, 447, 3.4, 7],
      [314, 640, 3.4, 8],
      [314, 650, 3.4, 8],
      [326, 632, 3.4, 8],
      [388, 520, 3.4, 7],
      [344, 566, 3.4, 7],
    ])
      can(k, x, t, z, r, h);
    // input filter behind the first processor
    for (const [x, z] of [
      [148.6, 443],
      [157.6, 435],
      [160, 446],
      [169, 438],
      [171.6, 448],
    ]) {
      k.cyl("black", x, t, z, 4.4, 11.6, "y", 18, 4.4, 0.8);
      k.cyl("alu", x, t + 11.6, z, 4, 0.4, "y", 18);
    }
    k.box("black", 180, t, 434, 18, 24, 14, 0.8);
    k.box("blackSoft", 182, t + 24, 436, 14, 1.4, 5, 0.4, 0);
    // fan sockets along the front edge, power and signals of the backplane
    for (const x of [38, 104, 170.6, 235, 301, 365]) {
      k.box("black", x - 7, t, 247, 14, 9, 10.6, 0.6);
      k.box("dark", x - 5, t + 9, 249.4, 10, 0.05, 6, 0, 0);
      for (let i = 0; i < 6; i++) k.chip("gold", x - 3.6 + (i % 3) * 3, t + 8, 250.6 + Math.floor(i / 3) * 3, 0.7, 1.1, 0.7);
    }
    plug(k, "black", 132, t, 247, 18, 9, 9, 5, 2);
    plug(k, "black", 268, t, 247, 14, 9, 9, 4, 2);
    plug(k, "ivory", 378, t, 247, 18, 6, 8, 9, 2);
    plug(k, "black", 404, t, 247, 13, 9, 9, 3, 2);
    // small plugs behind the first processor
    plug(k, "ivory", 22, t, 428, 6, 8, 16, 1, 6);
    plug(k, "ivory", 36, t, 442, 9, 8, 7, 3, 2);
    plug(k, "black", 66, t, 436, 10, 9, 12, 2, 3);
    k.box("blue", 81, t, 434, 7, 9, 16, 0.6);
    k.box("dark", 83, t + 9, 436, 2.4, 0.05, 12, 0, 0);
    k.box("tan", 94, t, 434, 7, 9, 16, 0.6);
    k.box("dark", 96, t + 9, 436, 2.4, 0.05, 12, 0, 0);
    plug(k, "black", 116, t, 438, 14, 9, 9, 3, 2);
    // the two long sockets of the power supplies
    for (const [x, w] of [
      [21, 78],
      [108, 78],
    ]) {
      k.box("black", x, t - 3, 453, w, 14, 6.4, 0.6);
      for (let i = 0; i < 14; i++) k.chip("blackSoft", x + 3 + i * 5.2, t + 11, 453.6, 2.6, 0.7, 5);
    }
    // riser sockets; RAID card and network card sockets
    for (const [m, x, z, l] of [
      ["black", 331.5, 512, 90],
      ["ivory", 331.5, 606, 40],
      ["black", 353.5, 512, 90],
      ["black", 353.5, 606, 40],
      ["black", 197.5, 478, 90],
      ["black", 197.5, 572, 24],
      ["black", 214, 556, 52],
    ]) {
      k.box(m, x, t, z, 7.4, 8, l, 0.5);
      k.chip("dark", x + 2.6, t + 8, z + 2, 2.2, 0.06, l - 4);
    }
    k.box("black", 362, t, 430, 13, 8, 54, 0.6);
    k.box("tan", 365, t + 8, 434, 7, 1, 46, 0.3, 0);
    // chips: management controller on its green carrier, video memory, network
    k.box("pcb", 362, t, 563, 27, 1.4, 27, 0.2, 0);
    k.box("grey", 370, t + 1.4, 571, 11, 1, 11, 0.2, 0);
    for (const [x, z, w, d] of [
      [364, 602, 13, 11],
      [368, 500, 16, 16],
      [394, 522, 11, 11],
      [396, 566, 10, 16],
      [398, 600, 10, 10],
      [380, 640, 14, 10],
      [270, 430, 8, 6],
      [312, 508, 8, 8],
      [314, 548, 7, 7],
      [44, 432, 7, 7],
      [130, 428, 9, 6],
      [414, 500, 7, 7],
    ])
      chipQ(k, x, t, z, w, d);
    k.box("nickel", 304, t, 615, 13, 7, 13, 0.7);
    for (let i = 0; i < 2; i++) k.box("nickel", 312, t + 2, 664 + i * 7, 10, 7, 5, 0.3);
    k.label("top", 397, t + 0.06, 429, 14, 15, uv.cpu);
    k.label("top", 134, t + 0.06, 421.4, 18, 6, uv.tag);
    knob(k, 309, t, 568, 6.8, 9);
    // small parts, scattered with a fixed seed; kept away from sockets and heatsinks
    const r = rng(8),
      bad = [
        [84, 292, 84, 130],
        [283, 292, 84, 130],
        [28, 270, 60, 150],
        [166, 270, 118, 150],
        [362, 270, 60, 150],
        [205, 441, 82, 76],
        [204, 520, 100, 164],
      ];
    for (let i = 0; i < 1150; i++) {
      const x = 22 + r() * 404,
        z = 260 + r() * 416;
      if ((z > 448 && x < 195) || bad.some((q) => x > q[0] && x < q[0] + q[2] && z > q[1] && z < q[1] + q[3])) continue;
      const c = r(),
        w = 0.7 + r() * 1.5,
        long = r() < 0.5;
      k.chip(
        c < 0.45 ? "chip" : c < 0.62 ? "ivory" : c < 0.9 ? "grey" : "gold",
        x,
        t,
        z,
        long ? w * 1.8 : w,
        0.5 + r() * 0.7,
        long ? w : w * 1.8,
      );
    }
  },
  dimm: relabel("dimm", { dimm: "dimm" }),
  // RAID card lying on the system board: black fins, battery in its frame
  perc(k, p, uv) {
    const [W, H, D] = p.size,
      y = 11.6,
      t = y + 1.6,
      top = H - 1;
    k.sheet(
      "pcb",
      "xz",
      [
        [1, 3],
        [70, 3],
        [73, 8],
        [W - 1, 8],
        [W - 1, 60],
        [73, 60],
        [70, D - 2],
        [1, D - 2],
      ],
      [],
      y,
      1.6,
    );
    for (const z of [6, 48]) k.box("black", 14, 0, z, 9, y, 9, 0.6, 0.6);
    // heatsink: base in two steps, long fins, short ones next to the battery
    const M = "heatBlack";
    k.box(M, 38.6, t, 3, 32, 4, 61, 0.5);
    k.box(M, 70, t, 17, 12, 4, 42, 0.5);
    k.box(M, 1.4, t, 46, 37.6, 4, 17, 0.5);
    for (let i = 0; i < 6; i++) k.box(M, 40.6 + i * 4.7, t + 4, 1.6, 1.1, top - t - 4, i < 2 ? 44 : 65, 0.2, 0);
    for (let i = 0; i < 4; i++) k.box(M, 68.8 + i * 4.5, t + 4, 18, 1.1, top - t - 4, i ? 41 : 48, 0.2, 0);
    for (const x of [3.6, 8.4, 19, 23.6, 28.2]) k.box(M, x, t + 4, 50, 1.1, top - t - 4, 15, 0.2, 0);
    k.solid(40.6, t + 4, 2, 24.6, top - t - 4, 64, 0.8);
    k.solid(66, t + 4, 18, 18, top - t - 4, 42, 0.8);
    for (const [x, z] of [
      [69.6, 12],
      [44, 51],
    ]) {
      k.cyl("sticker", x, t + 4, z, 3.6, 0.3, "y", 20);
      k.cyl("gold", x, t + 4.3, z, 2.6, 5, "y", 20, 2.4);
    }
    // battery
    k.box("black", 1.4, t + 2, 1, 38, 13, 47, 1.4);
    k.sheet("blackSoft", "xz", rrect(1.6, 1.2, 37.6, 46.6, 1.6), [rrect(3.4, 4, 33.6, 40, 1)], t + 15, 1, { solid: false });
    k.label("top", 20.2, t + 15.05, 24, 33.4, 39.6, uv.own.cell, 2);
    for (const x of [8.4, 29.4]) k.box("black", x, t + 1, 45, 8.6, 12.4, 18, 0.8, 0.8);
    for (const z of [6, 40]) for (const x of [0.6, 37.4]) k.box("black", x, t + 11, z, 3, 6, 4, 0.6, 0);
    ["black", "yellow", "red"].forEach((m, i) =>
      k.tube(
        m,
        [
          [8 + i * 1.4, t + 13, 2],
          [8 + i * 1.6, t + 15, -2],
          [12 + i * 1.6, t + 12, -5],
          [22 + i * 1.2, t + 4, -6],
          [30 + i, t - 6, -5],
        ],
        0.6,
        { seg: 5, step: 3, occ: 0 },
      ),
    );
    // socket cover with the name
    k.box("black", W - 8, t, 9, 7.4, 9, 50, 0.7);
    k.label("top", W - 4.3, t + 9.05, 34, 30, 6.4, uv.own.perc, 1);
    for (const z of [3, 59]) k.box("black", W - 12, y - 2, z, 11, 9, 6, 0.6);
    const r = rng(9);
    for (let i = 0; i < 26; i++) k.chip(r() < 0.6 ? "chip" : "grey", 72 + r() * 10, t, 9 + r() * 7, 0.8 + r() * 2, 0.8, 0.8 + r() * 1.6);
  },
  // network card under a black film: two hand screws in front, two pull tabs
  ndc(k, p, uv) {
    const D = p.size[2],
      own = uv.own,
      X = -p.pos[0],
      y = 1.4;
    k.sheet(
      "pcb",
      "xz",
      [
        [2, 11],
        [14, 11],
        [16, 2],
        [32, 2],
        [34, 11],
        [73, 11],
        [75, 2],
        [92, 2],
        [94, 11],
        [94, D - 21],
        [2, D - 21],
      ],
      [],
      y,
      1.6,
    );
    for (const x of [23.6, 83]) knob(k, x, y + 1.6, 7.4, 5, 5);
    k.box("blackSoft", 2, 6.4, 12, 91, 1.4, 93, 0.4);
    for (const [a, b, c, d] of [
      [2, 12, 91, 1.2],
      [2, 12, 1.2, 93],
      [91.8, 12, 1.2, 93],
    ])
      k.box("blackSoft", a, y + 1.6, b, c, 4, d, 0.2, 0.7);
    k.box("blackMat", 2, 4.6, 104, 91, 1.6, D - 125, 0.4);
    const top = 7.86;
    k.label("top", 62.6, top, 33, 19.4, 36, own.ce, 3);
    k.label("top", 68, top, 74, 12.8, 25, own.small, 3);
    k.push({ at: [60, top, 60], ry: 0.13 });
    k.label("top", 0, 0, 0, 7.6, 22, uv.tag, 3);
    k.pop();
    k.label("top", 15, top, 40, 12.8, 25, own.small, 3);
    for (const z of [24, 56]) {
      // white strap with the blue ring one pulls
      k.prism(
        "ivory",
        "xz",
        [
          [18, z - 4.6],
          [26, z - 4.6],
          [28, z - 2.6],
          [28, z + 2.6],
          [26, z + 4.6],
          [18, z + 4.6],
          [15, z + 1.6],
          [8, z + 1.6],
          [8, z - 1.6],
          [15, z - 1.6],
        ],
        7.8,
        0.7,
        0.2,
        0,
      );
      k.sheet("blue", "xz", circle(7, z, 4.6, 24), [circle(7, z, 3.1, 24)], 7.8, 0.5, { solid: false });
    }
    [153, 177, 199, 223].forEach((u, i) => {
      const x = 444 - u + X;
      rear(k, x, -3, D, () => rj45(k));
      k.label("top", x, 7.86, 98, 3.4, 4.2, own["p" + (i + 1)], 3);
    });
    k.box("nickel", 444 - 223 + X - 9, -9.8, D - 20, 88, 13.6, 13, 0.4);
  },

  // ---------------------------------------------------------------- risers
  riser: relabel("riser", { riser2: "riser2", riser3: "riser3" }),
  risercage(k, p, uv) {
    BUILD.risercage(k, p, uv);
    k.label("top", 368 - p.pos[0], p.size[1] + 0.05, 577 - p.pos[2], 30, 8, uv.own.riser1, 3);
    for (const [x, z] of [
      [398, 640],
      [404, 632],
      [398, 624],
    ])
      k.cyl("dark", x - p.pos[0], p.size[1] + 0.01, z - p.pos[2], 1.2, 0.04, "y", 12);
  },

  // ---------------------------------------------------------------- power
  psucage(k, p, uv) {
    const H = p.size[1];
    BUILD.psucage(k, { ...p, opt: {} }, uv);
    if (!p.opt.film) return;
    k.prism("blackMat", "xz", rrect(...p.opt.film, 1, 2), H, 0.5, 0.2, 0);
    // raised plate at the back corner
    k.sheet("steelLight", "xz", rrect(6, 176, 40, 34, 2), [circle(27, 193, 2.6, 14)], H, 0.7, { solid: false, soft: 1 });
    for (const z of [146, 149.6]) for (const x of [82, 85.4]) k.chip("dark", x, H + 0.02, z, 2, 0.05, 2.4);
  },
  // holder of long expansion cards, over the second power supply
  cardclip(k, p, uv) {
    const [, H] = p.size,
      q = (a) => a.map(([x, z]) => [x - p.pos[0], z - p.pos[2]]),
      M = "blackSoft";
    k.prism(
      M,
      "xz",
      q([
        [20.5, 442],
        [19, 510],
        [32, 530],
        [51, 530],
        [51, 507],
        [74, 507],
        [74, 478],
      ]),
      H - 3,
      3,
      0.6,
    );
    // walls under the plate
    k.box(M, 19.4 - p.pos[0], 0.4, 459 - p.pos[2], 2, H - 3, 52, 0.3);
    k.push({ at: [22 - p.pos[0], 0.4, 460 - p.pos[2]], ry: -0.33 });
    k.box(M, 0, 0, 0, 54, H - 6, 2, 0.4);
    k.pop();
    k.box(M, 72 - p.pos[0], 0.4, 479 - p.pos[2], 2, H - 3, 28, 0.3);
    k.label("top", 46.6 - p.pos[0], H + 0.05, 492.6 - p.pos[2], 39, 7, uv.own.holder);
    // lock with its blue point
    const lx = 50 - p.pos[0],
      lz = 507 - p.pos[2];
    k.box("black", lx, 0.4, lz, 26, H - 9, 24, 0.7);
    k.sheet("black", "xz", rrect(lx, lz, 26, 24, 1.4), [rrect(lx + 15, lz + 9, 8, 13, 1)], H - 8.8, 2, { solid: false });
    k.box("black", lx + 3, H - 7, lz + 3, 11, 5, 12, 0.7, 0);
    k.cyl("blue", lx + 8.4, H - 2, lz + 9, 2.8, 0.3, "y", 22);
    k.cyl("steelLight", lx + 8.4, H - 1.7, lz + 9, 1.3, 0.1, "y", 16);
    // open box against the side, two blue levers
    const bx = 4 - p.pos[0],
      bz = 510 - p.pos[2];
    k.box(M, bx, 0.4, bz, 33, 2, 34, 0.4);
    for (const [x, z, w, d] of [
      [0, 0, 2, 34],
      [31, 14, 2, 20],
      [0, 32, 33, 2],
      [14, 14, 2, 20],
    ])
      k.box(M, bx + x, 2, bz + z, w, H - 6, d, 0.4);
    k.box("steelLight", bx + 17, 2.4, bz + 18, 13, 6, 12, 0.4, 0);
    for (const [x, z] of [
      [9, 500],
      [15, 524],
    ])
      k.prism(
        "blue",
        "xz",
        q([...arc(x - 8, z, 13, -0.5, 0.5, 6), ...arc(x - 8, z, 10.6, 0.5, -0.5, 6)]),
        H - 12,
        11,
        0.5,
        0,
      );
  },
  psu(k, p, uv) {
    BUILD.psu(k, { ...p, opt: { plain: true } }, uv);
    k.label("back", 24.6, 20, p.size[2] + 1.44, 16.4, 16.4, uv.own.epp);
  },
  rearbay: relabel("rearbay", { psumap: "none" }),

  // ---------------------------------------------------------------- lid and rear
  cover(k, p, uv) {
    BUILD.cover(k, p, uv);
    // pressed frame across the front end
    const y = 87.75;
    for (const [x, z, w, d] of p.opt.frames ?? [])
      k.sheet("coverSteel", "xz", rrect(x, z, w, d, 3), [rrect(x + 1.4, z + 1.4, w - 2.8, d - 2.8, 2)], y - 0.1, 0.6, {
        solid: false,
        soft: 1,
      });
  },
  // `marks`: numbers printed beside the slots instead of on the latches
  rearwall(k, p, uv) {
    const T = p.size[2],
      m = p.opt.marks;
    const none = m && Object.fromEntries(["n4", "n5", "n6", "n7", "psu1", "psu2"].map((n) => [n, uv.own.none]));
    BUILD.rearwall(k, p, { ...uv, ...none });
    for (const [n, x, y, w, h] of m ?? []) k.label("back", x, y, T + 0.12, w, h, uv[n]);
    // raised edge of the slot covers
    for (const s of p.opt.slots) {
      const low = s.n < 4,
        a = low ? s.x + 4 : s.x + 14,
        w = low ? s.w - 17 : s.w - 26,
        c = s.y + s.h / 2;
      k.sheet("steelLight", "xy", rrect(a - 0.4, c - 5.8, w + 0.8, 11.6, 3.2, 4), [rrect(a + 0.8, c - 4.6, w - 1.6, 9.2, 2.2, 4)], 0.9, 0.7, {
        solid: false,
      });
    }
  },
  handle(k, p) {
    const [W, H] = p.size,
      y = H / 2;
    for (const x of [3, W - 3]) {
      k.cyl("blackMat", x, y, 0, 6.4, 5, "z", 24, 5.6);
      k.cyl("steelLight", x, y, 1, 7.4, 1.4, "z", 24);
    }
    k.tube(
      "chrome",
      [
        [3, y, 2],
        [3, y, 12],
        [4.4, y, 20],
        [10, y, 25],
        [19, y, 26],
        [W / 2, y, 26],
        [W - 19, y, 26],
        [W - 10, y, 25],
        [W - 4.4, y, 20],
        [W - 3, y, 12],
        [W - 3, y, 2],
      ],
      4.4,
      { seg: 14, step: 3, occ: 0.8 },
    );
  },
  dsub(k, p, uv) {
    BUILD.dsub(k, p, uv);
    // the sign of the fast ports is printed next to the monitor socket
    if (p.opt.pins === 15) k.label("back", 5.4, 2.2, 5.17, 8.8, 2.2, uv.own.ss);
  },
};

export default {
  parts: PARTS,
  labels: prints,
  board,
  materials({ plastic, make, textures }) {
    make("carrier", { color: "#66696d", metalness: 0.62, roughness: 0.42, bumpMap: textures.pl, bumpScale: 0.25 });
    make("chrome", { color: "#55565a", metalness: 1, roughness: 0.16 });
    make("heatBlack", { color: "#1b1c1f", metalness: 0.35, roughness: 0.5 });
    plastic("tan", "#c9a441", 0.45, 0.2);
  },
};
