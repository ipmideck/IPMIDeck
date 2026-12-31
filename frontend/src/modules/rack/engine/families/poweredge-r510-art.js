// Printed things of the PowerEdge R510 and R610: their labels and the artwork of the two system boards.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, bars, code2d, fanIcon, usbIcon } from "../pen.js";
import { rng } from "../kit.js";
import { boardFit, r710Prints } from "./poweredge-r710-art.js";

const WH = "#e9ebec",
  INK = "#1f2124",
  SKY = "#5b95e0";

// labels that are the same on the other server of this generation
const SAME = new Set([
  "keys", "info", "disk35", "disk25", "dvd", "est", "bay0", "bay1", "bay2", "bay3", "bay4", "bay5", "cell", "sasA", "sasB",
  "airflow", "hub", "qr", "raid", "care", "lock", "slot1", "slot2", "slot3", "wrench", "serial", "video", "mgmt", "riser1",
  "riser2", "release", "dimm", "sdcard", "slide",
]);

const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const round = (g, x, y, w, h, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const dot = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
/** Row of small approval signs: rings and boxes with a line of text. */
const signs = (g, x, y, n, step, col, seed) => {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = col;
    g.lineWidth = 0.5;
    g.beginPath();
    if (i % 3 === 1) g.roundRect(x + i * step - 3, y - 2.4, 6, 4.8, 0.8);
    else g.arc(x + i * step, y, 2.7, 0, 7);
    g.stroke();
    para(g, x + i * step - 1.4, y - 0.9, 2.8, 2, 2, col, seed + i);
  }
};
/** The yellow triangle of a warning. */
const warn = (g, x, y, s, back = "#f2c81e") => {
  poly(g, INK, [x, y - s], [x + s * 1.1, y + s * 0.9], [x - s * 1.1, y + s * 0.9]);
  poly(g, back, [x, y - s * 0.62], [x + s * 0.74, y + s * 0.68], [x - s * 0.74, y + s * 0.68]);
  R(g, x - s * 0.09, y - s * 0.24, s * 0.18, s * 0.5, INK);
  R(g, x - s * 0.09, y + s * 0.36, s * 0.18, s * 0.18, INK);
};
/** Outline of a system board with its sockets, small enough for a label. o: where it goes and its scale. */
function map(g, spec, x0, y0, s, col) {
  const X = (x) => x0 + (x - spec.at[0]) * s,
    Y = (z) => y0 - (z - spec.at[1]) * s;
  g.strokeStyle = col;
  g.lineWidth = 0.35;
  g.beginPath();
  spec.outline.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z))));
  g.closePath();
  g.stroke();
  for (const [x, z, n] of spec.dimms) for (let i = 0; i < n; i++) R(g, X(x + i * spec.pitch) - 0.35, Y(z + 142), 0.8, 142 * s, col);
  for (const [x, z, n] of spec.cpus) {
    box(g, X(x) - 24 * s, Y(z) - 24 * s, 48 * s, 48 * s, col, 0.4);
    T(g, String(n), X(x), Y(z) + 0.1, 30 * s, col, "center", 700);
  }
  for (const [x, z, w, d] of spec.bars) R(g, X(x), Y(z + d), w * s, d * s, col);
}
const MAP610 = {
  at: [6, 225],
  pitch: 10.8,
  outline: [[6, 226], [418, 226], [418, 732], [150, 732], [150, 480], [6, 480]],
  dimms: [[31, 240, 6], [346, 240, 6]],
  cpus: [[153, 324, 1], [274, 324, 2]],
  bars: [[146, 500, 8, 90], [291, 500, 8, 90], [10, 452, 56, 16], [78, 452, 56, 16]],
};

/** The labels: add(name, width mm, height mm, pixels per mm, draw). */
export function labels(add) {
  r710Prints((name, ...a) => {
    if (SAME.has(name)) add(name, ...a);
  });
  // ------------------------------------------------------------ R510, front
  add("name510", 17.4, 5.8, 22, (g) => {
    T(g, "PowerEdge", 8.7, 1.8, 3.1, WH, "center", 700);
    T(g, "R510", 8.7, 4.6, 2.7, WH, "center", 700);
  });
  // on the plate over the drives
  add("bays", 104, 25, 7, (g) => {
    round(g, 0, 0, 104, 25, 0.8, "#eef0ef");
    R(g, 0, 0, 104, 5.4, "#1b1c1f");
    T(g, "Hard Drive Layout", 3, 2.9, 3.6, WH, "left", 700);
    for (let i = 0; i < 12; i++) {
      const x = 4 + Math.floor(i / 3) * 18.4,
        y = 7.2 + (i % 3) * 5.4;
      box(g, x, y, 17.4, 4.5, INK, 0.35);
      T(g, String(i), x + 8.7, y + 2.4, 3.2, INK, "center", 700);
    }
    para(g, 80.6, 8, 20, 14, 6, "#4a4d52", 101);
  });
  add("inside", 118, 25, 7, (g) => {
    round(g, 0, 0, 118, 25, 0.8, "#eef0ef");
    poly(g, "#c9cdd0", [6, 13], [18, 6], [29, 11], [17, 19]);
    L(g, INK, 0.45, [6, 13], [18, 6], [29, 11], [17, 19], [6, 13]);
    L(g, INK, 0.45, [6, 13], [6, 15.4], [17, 21.6], [17, 19]);
    L(g, INK, 0.45, [17, 21.6], [29, 13.4], [29, 11]);
    T(g, "Attention", 34, 5, 3.6, INK, "left", 800);
    T(g, "System may include optional internal", 34, 10, 3, INK, "left", 600);
    T(g, "hard drive(s) - HDD ID 12, 13.", 34, 14, 3, INK, "left", 600);
    para(g, 34, 17.6, 78, 4.6, 2, "#4a4d52", 102);
  });
  for (const [i, w, h] of [[1, 84, 32], [2, 78, 30]])
    add("reg" + i, w, h, 6, (g) => {
      R(g, 0, 0, w, h, "#17181a");
      signs(g, 5, 5, i === 1 ? 10 : 9, 8.2, "#d4d7d9", 110 * i);
      para(g, 2, 10, w - 4, h - 12, i === 1 ? 6 : 5, "#b4b7ba", 103 + i);
    });
  add("hazard", 72, 25, 7, (g) => {
    R(g, 0, 0, 72, 25, "#f0f1ef");
    for (const x of [0, 62]) {
      g.save();
      g.beginPath();
      g.rect(x, 0, 10, 25);
      g.clip();
      R(g, x, 0, 10, 25, "#f2c81e");
      for (let i = -3; i < 8; i++) poly(g, INK, [x, i * 5.4], [x + 10, i * 5.4 + 7], [x + 10, i * 5.4 + 9.7], [x, i * 5.4 + 2.7]);
      g.restore();
    }
    warn(g, 21, 12.6, 7.4, "#f0f1ef");
    R(g, 33, 3.4, 26, 18, "#2a2c30");
    L(g, "#d8443a", 1.6, [36, 6], [56, 19]);
    L(g, WH, 1.4, [38, 16], [44, 9], [52, 11]);
  });

  // ------------------------------------------------------------ R510, inside
  for (const i of [4, 5])
    add("side" + i, 11, 6, 14, (g) => {
      fanIcon(g, 3, 3, 2.4, INK);
      T(g, String(i), 8, 3.2, 5.6, INK, "center", 800);
    });
  add("riser", 24, 7, 12, (g) => T(g, "RISER", 12, 3.7, 6, INK, "center", 800));
  add("up12", 70, 12, 9, (g) => {
    R(g, 0, 0, 70, 12, "#1b1c1f");
    poly(g, WH, [5, 1.8], [8.4, 6], [1.6, 6]);
    T(g, "UP", 5, 9, 3.4, WH, "center", 800);
    [12, 13].forEach((n, i) => {
      round(g, 12, 1.4 + i * 5, 5, 3.6, 1, WH);
      T(g, String(n), 21.6, 3.5 + i * 5, 3.8, WH, "center", 700);
    });
    R(g, 27, 0, 43, 12, "#f1f2f0");
    R(g, 27, 0, 2, 12, SKY);
    for (let i = 0; i < 3; i++) {
      const x = 32 + i * 12.6;
      poly(g, "#c3c7ca", [x, 7], [x + 6, 3], [x + 10, 5.4], [x + 4, 9.6]);
      L(g, INK, 0.35, [x, 7], [x + 6, 3], [x + 10, 5.4], [x + 4, 9.6], [x, 7]);
    }
  });
  add("sff", 64, 76, 6, (g) => {
    round(g, 0, 0, 64, 76, 2, "#f3f3f0");
    T(g, "2.5\" SAS", 5, 66, 6, INK, "left", 800);
    T(g, "146 GB 10K", 5, 72, 3.6, INK, "left", 700);
    para(g, 5, 5, 54, 18, 6, "#33363b", 121);
    bars(g, 5, 27, 40, 6, 122);
    bars(g, 5, 37, 32, 5, 123);
    code2d(g, 48, 27, 11, 14, 124, "#111", "#f3f3f0", false);
    signs(g, 8, 50, 6, 9, "#33363b", 125);
  });
  add("hdd12", 22, 5, 14, (g) => T(g, "HDD 12", 11, 2.7, 4, WH, "center", 700));
  for (const i of [0, 1]) add("ctrl" + i, 16, 4, 14, (g) => T(g, "CTRL " + i, 8, 2.1, 3.3, "#b9bcbf", "center", 700));
  // ------------------------------------------------------------ R510, rear
  add("ports2", 82, 14, 12, (g) => {
    R(g, 0, 0, 41, 14, "#2f86c6");
    R(g, 41, 0, 41, 14, "#4146b9");
    for (let i = 0; i < 4; i++) dot(g, 4 + i * 2, 11.8, 0.6, WH);
    box(g, 71, 10.6, 5, 2.4, WH, 0.5);
  });
  for (const i of [1, 2])
    add("gb" + i, 9, 3.4, 18, (g) => {
      T(g, "Gb", 2.7, 1.8, 2.9, INK, "center", 800);
      R(g, 5, 0.2, 3.4, 3, INK);
      T(g, String(i), 6.7, 1.8, 2.7, WH, "center", 800);
    });
  add("strip", 17, 44, 9, (g) => {
    round(g, 0, 0, 17, 44, 1.2, "#f1f1ee");
    g.translate(0, 44);
    g.rotate(-Math.PI / 2);
    bars(g, 4, 2.6, 36, 7, 141);
    para(g, 4, 11.4, 30, 3.4, 2, INK, 142);
  });
  add("key", 10, 14, 14, (g) => {
    R(g, 0, 0, 10, 14, "#141517");
    L(g, WH, 1.4, [3, 11], [6, 5.6]);
    dot(g, 6.4, 4.4, 1.9, WH);
    dot(g, 7.2, 3.2, 1, "#141517");
  });
  add("usbs", 8, 4, 16, (g) => usbIcon(g, 4, 2, 2, WH));

  // ------------------------------------------------------------ R610, front and lid
  add("name", 38, 4.6, 22, (g) => T(g, "PowerEdge R610", 19, 2.5, 4.5, WH, "center", 700));
  add("open", 60, 11, 9, (g) => {
    R(g, 0, 0, 60, 11, "#f2d21c");
    for (const x of [6.4, 53.6]) warn(g, x, 5.7, 4.4, "#f2d21c");
    T(g, "DO NOT OPERATE", 30, 3.6, 2.8, INK, "center", 800);
    T(g, "WITH COVER REMOVED", 30, 7.6, 2.8, INK, "center", 800);
  });
  add("paper6", 84, 24, 7, (g) => {
    round(g, 0, 0, 84, 24, 0.8, "#eef0ee");
    para(g, 4, 4, 34, 15, 5, "#33363b", 151);
    bars(g, 44, 4, 24, 6, 152);
    R(g, 72, 3, 9, 18, "#b7d2e6");
    para(g, 44, 13, 24, 6, 2, "#33363b", 153);
  });
  add("reg6", 84, 26, 6, (g) => {
    R(g, 0, 0, 84, 26, "#17181a");
    signs(g, 5, 5, 10, 8.2, "#d4d7d9", 160);
    para(g, 2, 10, 80, 14, 6, "#b4b7ba", 161);
  });
  // ------------------------------------------------------------ R610, inside
  for (let i = 1; i <= 6; i++)
    add("fan" + i, 12, 6, 14, (g) => {
      fanIcon(g, 3, 3.1, 2.3, WH);
      T(g, String(i), 8.6, 3.2, 5.6, WH, "center", 800);
    });
  add("hand", 24, 13, 10, (g) => {
    R(g, 0, 0, 24, 13, "#f3f3f0");
    R(g, 0, 0, 12, 13, "#f2c81e");
    warn(g, 6, 6.8, 4.6);
    dot(g, 18, 6.5, 4.8, "#d8443a");
    dot(g, 18, 6.5, 3.7, "#f3f3f0");
    L(g, INK, 1.6, [16, 8.6], [19, 4.4]);
    L(g, "#d8443a", 1, [14.8, 3.4], [21.2, 9.6]);
  });
  add("flow", 22, 60, 7, (g) => {
    poly(g, "#6f747a", [11, 4], [19, 14], [14, 14], [14, 34], [8, 34], [8, 14], [3, 14]);
    g.translate(11, 47);
    T(g, "AIRFLOW", 0, 0, 4.2, "#6f747a", "center", 700);
  });
  add("drives", 78, 60, 7, (g) => {
    R(g, 0, 0, 78, 60, "#e9ebe8");
    T(g, "2.5\" SAS", 4, 6, 5, INK, "left", 800);
    para(g, 4, 11, 40, 12, 5, "#33363b", 171);
    bars(g, 4, 28, 44, 7, 172);
    bars(g, 4, 39, 32, 5, 173);
    code2d(g, 58, 6, 14, 16, 174, "#111", "#e9ebe8", false);
    signs(g, 8, 52, 7, 9, "#33363b", 175);
  });
  add("bprel", 40, 5, 12, (g) => {
    poly(g, SKY, [2, 1.2], [6, 1.2], [4, 4]);
    T(g, "BACKPLANE RELEASE", 23, 2.7, 2.8, SKY, "center", 700);
  });
  add("map6", 128, 214, 6, (g) => {
    R(g, 0, 0, 128, 214, "#1b1c1f");
    T(g, "System board", 8, 9, 5, WH, "left", 700);
    map(g, MAP610, 12, 128, 0.23, WH);
    for (const [x, y, w, n, s] of [[8, 136, 52, 9, 181], [68, 136, 52, 9, 182]]) para(g, x, y, w, 34, n, "#c9ccce", s);
    signs(g, 12, 180, 9, 13, WH, 183);
    para(g, 8, 188, 112, 20, 6, "#9ea2a6", 192);
  });
  add("perc", 40, 9, 11, (g) => {
    R(g, 0, 0, 40, 9, "#eef0ee");
    T(g, "PERC 6/i", 12, 4.8, 4.6, INK, "center", 800);
    bars(g, 24, 1.6, 14, 5.6, 194);
  });
  add("idrac6", 40, 12, 10, (g) => {
    T(g, "iDRAC6", 20, 4, 5.2, WH, "center", 700);
    T(g, "ENTERPRISE", 20, 9, 3.4, WH, "center", 600);
  });
  // ------------------------------------------------------------ R610, rear
  add("lan6", 56, 4.4, 14, (g) => {
    R(g, 0, 0, 56, 4.4, "#f0f1f0");
    [7, 21.4, 35, 49].forEach((x, i) => {
      T(g, "Gb", x - 2, 2.4, 2.7, INK, "center", 800);
      R(g, x + 0.6, 0.6, 3.2, 3.2, INK);
      T(g, String(i + 1), x + 2.2, 2.4, 2.8, WH, "center", 800);
    });
  });
  add("usb6", 42, 4.4, 14, (g) => {
    R(g, 0, 0, 42, 4.4, "#17181a");
    usbIcon(g, 21, 2.2, 1.9, WH);
  });
  add("note", 15, 10, 12, (g) => {
    R(g, 0, 0, 15, 10, "#17181a");
    para(g, 1.4, 1.4, 12, 7, 4, "#c9ccce", 195);
  });
  add("vga6", 30, 4.4, 14, (g) => {
    R(g, 0, 0, 30, 4.4, "#4146b9");
    box(g, 12.6, 1.1, 4.8, 2.2, WH, 0.4);
  });
  add("com6", 29.6, 4.4, 14, (g) => {
    R(g, 0, 0, 29.6, 4.4, "#2f86c6");
    for (let i = 0; i < 4; i++) dot(g, 11.8 + i * 2, 2.2, 0.6, WH);
  });
}

// what is written on each board: [text, x, z, size, quarter turns], and the tables of part names [x, z, width, depth]
const PRINT = {
  r5board: {
    seed: 87,
    words: [
      ["FAN4", 189, 346, 2.4], ["FAN3", 222, 346, 2.4], ["FAN2", 325, 346, 2.4], ["FAN1", 344, 340, 2.4], ["BATTERY", 206, 362, 2.2],
      ["CTRL_PNL", 150, 388, 2.4, 1], ["24 PIN PWR", 123, 362, 2.2, 1], ["8 PIN PWR", 168, 356, 2.2], ["RISER1", 113, 474, 2.6, 1],
      ["RISER2", 113, 620, 2.6, 1], ["SATA_A", 142, 482, 2], ["SATA_B", 142, 470, 2], ["SATA_C", 142, 458, 2], ["SATA_D", 142, 446, 2],
      ["SATA_E", 142, 434, 2], ["iDRAC6 ENT", 324, 618, 2.2], ["iDRAC6 EXP", 142, 630, 2.2], ["TPM", 124, 575, 2.2],
    ],
    tables: [[170, 380, 40, 30], [172, 430, 50, 40], [160, 520, 60, 40], [180, 590, 54, 40], [320, 474, 26, 20], [408, 344, 24, 60]],
    copper: [[230, 494, 70, 20], [280, 346, 66, 24], [214, 520, 40, 80], [410, 380, 24, 80]],
  },
  r6board: {
    seed: 93,
    words: [
      ["FAN1", 46, 232, 2.2], ["FAN2", 93, 232, 2.2], ["FAN3", 166, 232, 2.2], ["FAN4", 264, 232, 2.2], ["FAN5", 336, 232, 2.2],
      ["FAN6", 384, 232, 2.2], ["RISER2", 158, 560, 2.4, 1], ["RISER1", 284, 560, 2.4, 1], ["PS2", 38, 446, 2.6], ["PS1", 106, 446, 2.6],
      ["BATTERY", 221, 262, 2], ["SYSTEM BOARD RELEASE", 228, 400, 2], ["iDRAC6 ENTERPRISE", 352, 636, 2.2], ["SATA_A", 326, 420, 2],
      ["LAN1", 195, 652, 2.2], ["LAN2", 243, 652, 2.2],
    ],
    tables: [[300, 430, 50, 40], [312, 500, 40, 34], [176, 660, 90, 20], [390, 420, 24, 60], [300, 660, 16, 40], [96, 400, 60, 30]],
    copper: [[96, 246, 90, 26], [220, 246, 100, 26], [168, 580, 90, 26], [360, 400, 54, 40]],
  },
};

/** The artwork of the system board, or null when the model has another one. */
export function board(spec) {
  const part = spec.parts.find((p) => PRINT[p.type]);
  if (!part) return null;
  const [x0, z0, w, h] = boardFit(part.opt.outline),
    { seed, words, tables, copper } = PRINT[part.type],
    S = 4.4;
  return pcbCanvas(Math.round(w * S), Math.round(h * S), seed, {
    base: "#11502f",
    trace: "rgba(84,146,84,.42)",
    dense: 2.7,
    draw: (g) => {
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W1 = "rgba(228,236,226,.86)",
        r = rng(seed);
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const t = (s, x, z, size, turn = 0) => {
          g.save();
          g.translate(X(x), Y(z));
          if (turn) g.rotate((-Math.PI / 2) * turn);
          T(g, s, 0, 0, size, W1, "center", 600);
          g.restore();
        },
        fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W1, lw);
      for (const [x, z, a, b] of copper) round(g, X(x), Y(z + b), a, b, 3, "rgba(116,140,58,.26)");
      for (const p of spec.parts) {
        const c = p.pos[0] + p.size[0] / 2;
        if (p.type === "dimm") {
          t(p.tag, c, p.pos[2] - 3.4, 2.6);
          fr(p.pos[0] - 0.6, p.pos[2] - 1, p.size[0] + 1.2, p.size[2] + 2, 0.2);
        }
        if (p.kind === "cpu") {
          t("CPU" + p.tag, c, p.pos[2] - 7, 3.2);
          fr(p.pos[0] + 4, p.pos[2] - 3, p.size[0] - 8, p.size[2] + 6, 0.3);
        }
      }
      for (const q of words) t(...q);
      for (const [x, z, a, b] of tables) {
        fr(x, z, a, b, 0.3);
        for (let i = 0; i < Math.floor(b / 2.6) - 1; i++)
          for (let j = 0; j < Math.floor(a / 7); j++)
            if (r() < 0.86) t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 4 + j * 7, z + b - 2.6 - i * 2.6, 1.7);
      }
      for (const [x, z] of part.opt.screws) dot(g, X(x), Y(z), 4.6, "#bfc2b4");
      g.restore();
    },
  });
}
