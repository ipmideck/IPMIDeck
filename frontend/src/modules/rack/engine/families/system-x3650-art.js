// Printed things of the IBM System x servers (M4): labels and the artwork of the two system boards.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, bars, code2d, fanIcon, usbIcon, powerIcon, INK } from "../pen.js";
import { rng } from "../kit.js";

const YEL = "#f3cf1b",
  WH = "#eceded",
  PAPER = "#f3f3f0",
  SKY = "#3b86cf",
  ORA = "#e2662f";

// ---- small signs
const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const dot = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const ring = (g, x, y, r, col, lw) => {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
};
const round = (g, x, y, w, h, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const warn = (g, x, y, s, col, ink) => {
  poly(g, col, [x, y - s], [x + s * 1.12, y + s * 0.9], [x - s * 1.12, y + s * 0.9]);
  R(g, x - s * 0.1, y - s * 0.35, s * 0.2, s * 0.7, ink);
  R(g, x - s * 0.1, y + s * 0.5, s * 0.2, s * 0.2, ink);
};
const serif = (g, s, x, y, size, col, al = "center") => {
  g.fillStyle = col;
  g.textAlign = al;
  g.font = `600 ${size}px "Bodoni MT","Times New Roman",Georgia,serif`;
  g.fillText(s, x, y);
};
const arrow = (g, x, y, w, h, col) => {
  // up and down
  poly(g, col, [x, y - h], [x + w, y - h + w * 1.3], [x + w * 0.36, y - h + w * 1.3], [x + w * 0.36, y + h - w * 1.3], [x + w, y + h - w * 1.3], [x, y + h], [x - w, y + h - w * 1.3], [x - w * 0.36, y + h - w * 1.3], [x - w * 0.36, y - h + w * 1.3], [x - w, y - h + w * 1.3]);
};
// a block in perspective with thin outlines, as on the service labels
const block = (g, x, y, w, d, h, col, lw, fill = PAPER) => {
  const a = [x, y],
    b = [x + w, y - w * 0.32],
    c = [x + w - d, y - w * 0.32 - d * 0.5],
    e = [x - d, y - d * 0.5];
  const up = ([p, q]) => [p, q - h];
  poly(g, fill, a, b, up(b), up(c), up(e), e);
  L(g, col, lw, up(a), up(b), up(c), up(e), up(a), a, e, up(e));
  L(g, col, lw, a, b, up(b));
};
// arrow with a bent tail
const bent = (g, x, y, s, col, a = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = col;
  g.lineWidth = s * 0.34;
  g.beginPath();
  g.arc(0, 0, s, -2.6, 0.1);
  g.stroke();
  poly(g, col, [s * 0.5, s * 0.05], [s * 1.55, s * 0.05], [s, s * 0.95]);
  g.restore();
};

// ---- labels: [name, width mm, height mm, pixels per mm, draw]
const LABELS = [
  // front
  ...Array.from({ length: 16 }, (_, i) => ["n" + i, 5, 3.6, 13, (g) => T(g, String(i), 2.5, 1.9, 3.3, "#c0562c", "center", 400)]),
  ["name2", 32, 4.8, 13, (g) => serif(g, "System x3650 M4", 16, 2.5, 4.1, WH)],
  ["name1", 32, 4.8, 13, (g) => serif(g, "System x3550 M4", 16, 2.5, 4.1, WH)],
  [
    "disk",
    13,
    12.6,
    10,
    (g) => {
      R(g, 0, 0, 13, 12.6, "#0b0c0d");
      T(g, "6Gb SAS", 0.9, 2, 2.4, WH, "left", 700);
      T(g, "10K", 0.9, 5, 2.4, WH, "left", 700);
      T(g, "300 GB", 0.9, 8, 2.4, WH, "left", 700);
      para(g, 0.9, 10.2, 10, 1.4, 1, "#9fa1a3", 11);
    },
  ],
  [
    "diskh",
    12.6,
    13,
    10,
    (g) => {
      // the same label on a carrier that lies on its side
      R(g, 0, 0, 12.6, 13, "#0b0c0d");
      g.translate(12.6, 0);
      g.rotate(Math.PI / 2);
      T(g, "6Gb SAS", 0.9, 2, 2.4, WH, "left", 700);
      T(g, "10K", 0.9, 5, 2.4, WH, "left", 700);
      T(g, "300 GB", 0.9, 8, 2.4, WH, "left", 700);
      para(g, 0.9, 10.2, 10, 1.4, 1, "#9fa1a3", 11);
    },
  ],
  ["tri", 3, 2.4, 14, (g) => poly(g, "#8f9194", [1.5, 0.3], [2.7, 2.1], [0.3, 2.1])],
  [
    "mon",
    5,
    4.4,
    14,
    (g) => {
      box(g, 1.1, 0.8, 2.8, 2.6, WH, 0.3);
      L(g, WH, 0.3, [0.3, 0.3], [0.3, 4], [1.1, 3.4]);
      L(g, WH, 0.3, [4.7, 0.3], [4.7, 4], [3.9, 3.4]);
    },
  ],
  [
    "usbv",
    4.4,
    8,
    12,
    (g) => {
      g.translate(2.2, 4);
      g.rotate(-Math.PI / 2);
      usbIcon(g, -0.4, 0, 2.4, WH);
    },
  ],
  [
    "operator",
    52,
    7,
    14,
    (g) => {
      // power button, network lights, locator, log, error, reset
      ring(g, 6, 3.5, 2.5, "#7b7e82", 0.24);
      powerIcon(g, 6, 3.6, 1.25, "#aeb1b4");
      box(g, 11.6, 1.2, 21, 4.6, "#d9dbdd", 0.24);
      for (let i = 0; i < 3; i++) R(g, 12.5 + (i === 1 ? 0 : 1.5), 1.8 + i * 1.25, 1, 0.9, "#d9dbdd");
      L(g, "#d9dbdd", 0.2, [14, 2.3], [13, 3.5], [14, 4.8]);
      for (let i = 0; i < 4; i++) T(g, String(i + 1), 18 + i * 3.8, 3.6, 2.1, "#8b8e92", "center", 600);
      ring(g, 36.6, 3.5, 1.7, "#5d86d8", 0.3);
      dot(g, 36.6, 3.5, 0.6, "#5d86d8");
      T(g, "i", 41.4, 3.6, 3, "#c98a3a", "center", 700);
      T(g, "!", 45.4, 3.6, 3.4, "#c98a3a", "center", 800);
      ring(g, 49.4, 3.5, 0.7, "#6d7074", 0.3);
    },
  ],
  [
    "info",
    15,
    18,
    8,
    (g) => {
      R(g, 0, 0, 15, 18, "#101112");
      para(g, 1.6, 1.2, 11, 3.6, 2, "#dcdddd", 21);
      code2d(g, 4.2, 5.6, 6.6, 12, 22, "#111", "#f1f1ef", false);
      para(g, 1.6, 13.4, 11, 3.6, 2, "#dcdddd", 23);
    },
  ],
  [
    "xeon",
    13,
    10,
    9,
    (g) => {
      R(g, 0, 0, 13, 10, "#1b63ae");
      R(g, 0, 6.6, 13, 0.9, "#c8b43c");
      T(g, "Xeon", 6.5, 3.6, 3.8, "#fff", "center", 700);
      T(g, "E5-2600", 6.5, 8.7, 1.9, "#dbe8f5", "center", 600);
    },
  ],
  // on the plate over the drives and on the lid
  [
    "agency",
    180,
    44,
    4.4,
    (g) => {
      R(g, 0, 0, 180, 44, "#e9e8e2");
      para(g, 3, 3, 44, 14, 5, "#4a4c50", 31);
      para(g, 54, 3, 54, 11, 4, "#4a4c50", 32);
      para(g, 3, 20, 24, 20, 6, "#4a4c50", 33);
      para(g, 122, 4, 52, 4, 1, "#4a4c50", 34);
      para(g, 74, 36, 64, 6, 2, "#4a4c50", 35);
      // plain marks where the approvals are
      for (const [x, y] of [
        [36, 24],
        [48, 24],
        [60, 24],
        [104, 22],
        [116, 22],
        [128, 24],
        [140, 34],
      ])
        ring(g, x, y, 4, INK, 0.8);
      for (const [x, y] of [
        [72, 20],
        [84, 20],
        [152, 20],
      ])
        box(g, x, y, 8, 8, INK, 0.7);
      code2d(g, 160, 26, 12, 14, 36, "#111", "#e9e8e2", false);
    },
  ],
  [
    "strip",
    78,
    9,
    5,
    (g) => {
      R(g, 0, 0, 78, 9, "#f0efeb");
      para(g, 2, 1.2, 60, 2, 1, "#3c3e42", 41);
      bars(g, 2, 3.8, 74, 4, 42);
    },
  ],
  ...[1, 2].map((n) => [
    "steps" + n,
    88,
    50,
    4.2,
    (g) => {
      // service pictures: open the lid, take out the parts
      R(g, 0, 0, 88, 50, "#f4f5f5");
      R(g, 0, 0, 88, 7.4, "#2f63b4");
      T(g, n === 1 ? "Cover Removal" : "Component Access", 3, 3.9, 4.4, "#fff", "left", 700);
      for (let i = 0; i < 3; i++) {
        const x = 3 + i * 28;
        box(g, x, 10, 26, 24, "#a9acaf", 0.4);
        T(g, String(i + 1 + (n - 1) * 3), x + 2.8, 13, 3.6, INK, "center", 700);
        block(g, x + 12, 31, 11, 9, 2 + ((i + n) % 3) * 2, "#54575b", 0.35);
        bent(g, x + 15, 17.6, 3, SKY, i * 0.6);
        para(g, x, 37, 25, 10, 4, "#54575b", 50 + i + n * 7);
      }
    },
  ]),
  [
    "yellow",
    26,
    50,
    4.2,
    (g) => {
      R(g, 0, 0, 26, 50, YEL);
      box(g, 0.8, 0.8, 24.4, 48.4, INK, 0.5);
      warn(g, 13, 10, 6, INK, YEL);
      fanIcon(g, 13, 27, 5.6, INK);
      para(g, 3, 37, 20, 10, 4, INK, 61);
    },
  ],
  // fans
  [
    "fan",
    11.4,
    10,
    12,
    (g) => {
      R(g, 0, 0, 11.4, 10, YEL);
      ring(g, 5.7, 5, 3.9, INK, 0.7);
      fanIcon(g, 5.7, 5, 2.9, INK);
      L(g, INK, 0.7, [2.9, 2.2], [8.5, 7.8]);
    },
  ],
  ...[1, 2, 3, 4, 5, 6].map((i) => ["f" + i, 8, 4, 12, (g) => T(g, "FAN " + i, 4, 2.1, 2.4, "#d4d6d8", "center", 700)]),
  // heatsinks
  [
    "push",
    66,
    74,
    6.4,
    (g) => {
      R(g, 0, 0, 66, 74, "#f5f5f3");
      R(g, 0, 0, 66, 9.4, "#17181a");
      T(g, "PUSH HERE", 33, 5, 5.4, "#fff", "center", 700);
      block(g, 31, 54, 24, 21, 5, "#2d2f33", 0.5);
      block(g, 31, 47, 24, 21, 9, "#2d2f33", 0.7);
      for (let i = 1; i < 11; i++) L(g, "#6c6f74", 0.3, [31 + i * 2.2, 46.4 - i * 0.7], [31 + i * 2.2, 38.8 - i * 0.7]);
      for (let i = 1; i < 9; i++) L(g, "#6c6f74", 0.3, [31 - i * 2.3, 46.4 - i * 1.15], [31 - i * 2.3, 38.8 - i * 1.15]);
      poly(g, INK, [32, 21], [35, 20], [36.6, 25], [39, 24], [36, 30.6], [30.6, 27.6], [33.2, 26.4]);
      bent(g, 46, 41, 5, INK, 0.5);
      L(g, "#3f4246", 0.4, [55, 20], [50, 42]);
      T(g, "Heat", 11, 20, 3.1, INK, "center", 500);
      T(g, "sink", 11, 23.4, 3.1, INK, "center", 500);
      L(g, "#3f4246", 0.4, [14.6, 24], [20, 33]);
      T(g, "Lever", 46, 19, 3.1, INK, "center", 500);
      T(g, "Attention:", 5, 65.4, 3, INK, "left", 700);
      T(g, "Push on heat sink while rotating lever", 5, 69.4, 2.8, INK, "left", 500);
    },
  ],
  // power supplies and their cage
  [
    "remove",
    62,
    132,
    4.6,
    (g) => {
      // printed on its side: the first line is the one on the left
      round(g, 0, 0, 62, 132, 5, "#17181a");
      round(g, 2.6, 2.6, 56.8, 126.8, 3.4, "#f6f7f7");
      R(g, 2.6, 5, 12, 122, SKY);
      g.translate(0, 132);
      g.rotate(-Math.PI / 2);
      T(g, "System Board Removal", 66, 9, 6.2, INK, "center", 700);
      dot(g, 9, 21.4, 2.6, INK);
      T(g, "1", 9, 21.6, 3.8, "#fff", "center", 700);
      T(g, "Loosen the three", 14, 21.4, 4, INK, "left", 500);
      T(g, "thumbscrews.", 14, 26.4, 4, INK, "left", 500);
      dot(g, 9, 34.4, 2.6, INK);
      T(g, "2", 9, 34.6, 3.8, "#fff", "center", 700);
      ["Grasp the handle and", "pull the system board", "toward the front.", "Lift the system board."].forEach((s, i) => T(g, s, 14, 34.4 + i * 5, 4, INK, "left", 500));
      poly(g, "#dfe1e3", [66, 36], [96, 20], [122, 34], [92, 52]);
      poly(g, "#8f9297", [70, 37], [82, 31], [90, 36], [78, 42]);
      poly(g, "#c4c7ca", [90, 28], [98, 24], [106, 28], [98, 32]);
      for (const [x, y] of [
        [72, 28],
        [94, 18],
        [116, 24],
      ]) {
        dot(g, x, y, 2.4, INK);
        bent(g, x + 5, y - 1, 2.6, INK, 0.4);
      }
      bent(g, 88, 42, 4, INK, 1.4);
    },
  ],
  [
    "powerc",
    20,
    7,
    10,
    (g) => {
      R(g, 0, 0, 20, 7, YEL);
      warn(g, 6, 3.6, 2.6, INK, YEL);
      ring(g, 14, 3.5, 2.5, INK, 0.5);
      L(g, INK, 0.5, [12.3, 1.8], [15.7, 5.2]);
    },
  ],
  [
    "watt",
    23,
    23,
    8,
    (g) => {
      g.beginPath();
      g.arc(11.5, 11.5, 11.5, 0, 7);
      g.clip();
      R(g, 0, 0, 23, 23, "#17181a");
      T(g, "750", 9.8, 9.2, 6.6, "#fff", "center", 700);
      T(g, "W", 17.6, 10, 4.6, "#fff", "center", 700);
      g.strokeStyle = "#fff";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(4, 16.2);
      g.bezierCurveTo(5.4, 13.8, 7, 18.4, 8.6, 15.8);
      g.stroke();
      T(g, "AC", 14.4, 16, 4.2, "#fff", "center", 700);
    },
  ],
  [
    "acdc",
    7,
    19,
    10,
    (g) => {
      T(g, "AC", 3.5, 3, 3, INK, "center", 700);
      T(g, "DC", 3.5, 9.4, 3, INK, "center", 700);
      T(g, "!", 3.5, 15.8, 4, INK, "center", 800);
    },
  ],
  [
    "order",
    11,
    24,
    9,
    (g) => {
      R(g, 0, 0, 11, 24, YEL);
      R(g, 0, 8, 11, 8, "#e5682b");
      warn(g, 7.6, 4, 2.4, INK, YEL);
      warn(g, 7.6, 20, 2.4, INK, YEL);
      para(g, 1, 1.4, 4, 5, 3, INK, 71);
      para(g, 1, 17.4, 4, 5, 3, INK, 72);
      T(g, "2", 5.5, 10.2, 3, INK, "center", 700);
      T(g, "1", 5.5, 13.8, 3, INK, "center", 700);
    },
  ],
  [
    "slots123",
    8,
    40,
    8,
    (g) => {
      R(g, 0, 0, 8, 40, "#17181a");
      ["1", "2", "3"].forEach((s, i) => T(g, s, 4, 5 + i * 15, 4.8, WH, "center", 700));
      ["PCI", "PCI"].forEach((s, i) => T(g, s, 4, 12.6 + i * 15, 3, "#b9bcbf", "center", 600));
    },
  ],
  [
    "slots456",
    8,
    40,
    8,
    (g) => {
      R(g, 0, 0, 8, 40, "#17181a");
      ["4", "5", "6"].forEach((s, i) => T(g, s, 4, 5 + i * 15, 4.8, WH, "center", 700));
      ["PCI", "PCI"].forEach((s, i) => T(g, s, 4, 12.6 + i * 15, 3, "#b9bcbf", "center", 600));
    },
  ],
  ...["1", "2"].map((s) => [
    "slot" + s,
    16,
    5,
    9,
    (g) => {
      R(g, 0, 0, 16, 5, "#17181a");
      T(g, "PCI " + s, 8, 2.7, 3.5, WH, "center", 700);
    },
  ]),
  // riser cage of the 2U server
  [
    "adapter",
    34,
    40,
    6,
    (g) => {
      T(g, "Adapter Card", 3, 5, 4, WH, "left", 600);
      T(g, "Error LEDs", 3, 10, 4, WH, "left", 600);
      ["1", "2", "3"].forEach((s, i) => T(g, s, 24, 18 + i * 8.4, 3.6, WH, "center", 600));
    },
  ],
  [
    "length",
    29,
    118,
    5,
    (g) => {
      round(g, 0, 0, 29, 118, 2.5, "#f4f5f5");
      round(g, 0, 0, 29, 36, 2.5, SKY);
      g.save();
      g.translate(29, 0);
      g.rotate(Math.PI / 2);
      ["Cage", "Length", "Adjustment"].forEach((s, i) => T(g, s, 4, 5 + i * 5.4, 4.6, INK, "left", 600));
      g.restore();
      for (const y of [46, 108]) {
        dot(g, 8, y, 4, "#cfd3d6");
        dot(g, 8, y, 2, "#7a7e83");
      }
      box(g, 6, 53, 17, 13, "#a9adb1", 0.5);
      box(g, 6, 72, 17, 18, "#a9adb1", 0.5);
      arrow(g, 15, 81, 3, 7, INK);
      T(g, "1", 23, 44, 3.4, INK, "center", 700);
      T(g, "2", 23, 70, 3.4, INK, "center", 700);
    },
  ],
  ["arrow", 12, 26, 6, (g) => arrow(g, 6, 13, 5.4, 12, "#fafafa")],
  ["when2", 104, 4.4, 9, (g) => T(g, "Enabled when CPU 2 is installed", 52, 2.3, 3.8, WH, "center", 600)],
  // memory, board and cards
  [
    "dimm",
    36,
    12,
    6,
    (g) => {
      R(g, 0, 0, 36, 12, "#f0f1ee");
      T(g, "DDR3 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
      para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
      code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
    },
  ],
  [
    "code",
    28,
    6.4,
    7,
    (g) => {
      R(g, 0, 0, 28, 6.4, PAPER);
      para(g, 1, 0.8, 26, 1.6, 1, "#2b2d30", 91);
      bars(g, 1, 2.8, 26, 3, 92);
    },
  ],
  [
    "bios",
    9,
    9,
    9,
    (g) => {
      R(g, 0, 0, 9, 9, PAPER);
      para(g, 0.8, 1, 7.4, 7, 4, "#2b2d30", 95);
    },
  ],
  [
    "cable",
    12,
    34,
    5,
    (g) => {
      R(g, 0, 0, 12, 34, PAPER);
      g.translate(0, 34);
      g.rotate(-Math.PI / 2);
      para(g, 3, 2, 28, 8, 3, "#3c3e42", 97);
    },
  ],
  // air baffle
  ...[1, 2].map((i) => ["cpu" + i, 40, 12, 5, (g) => T(g, "CPU " + i, 20, 6.4, 9.6, "#b9bbbe", "center", 700)]),
  ["slots", 72, 8, 5, (g) => T(g, "DIMM SLOTS", 36, 4.3, 6.6, "#b9bbbe", "center", 700)],
  [
    "air",
    60,
    30,
    4.4,
    (g) => {
      R(g, 0, 0, 60, 30, "#f4f5f5");
      R(g, 0, 0, 60, 5.4, "#2f63b4");
      block(g, 20, 24, 14, 11, 4, "#54575b", 0.4);
      bent(g, 24, 12, 3, SKY);
      para(g, 38, 8, 20, 18, 6, "#54575b", 99);
    },
  ],
  ["dots", 6, 6, 8, (g) => ring(g, 3, 3, 2.2, ORA, 0.7)],
  // 1U server: numbers of the bays, one drive over the other
  ...[0, 2, 4, 6].map((n) => [
    "b" + n,
    12,
    3.2,
    12,
    (g) => {
      T(g, String(n), 2, 1.7, 3, "#c0562c", "center", 400);
      poly(g, "#c0562c", [4.6, 0.7], [5.7, 2.6], [3.5, 2.6]);
      poly(g, "#c0562c", [7.4, 2.6], [8.5, 0.7], [6.3, 0.7]);
      T(g, String(n + 1), 10, 1.7, 3, "#c0562c", "center", 400);
    },
  ]),
  ["usbh", 8, 4.4, 12, (g) => usbIcon(g, 3.6, 2.2, 2.4, WH)],
  [
    "fanlab",
    26,
    12,
    7,
    (g) => {
      R(g, 0, 0, 26, 12, PAPER);
      para(g, 1, 0.9, 24, 1.8, 1, "#2b2d30", 101);
      bars(g, 1, 3.2, 24, 3.4, 102);
      para(g, 1, 7.6, 19, 3.6, 2, "#2b2d30", 103);
    },
  ],
  [
    "when1",
    128,
    6.4,
    5,
    (g) => {
      R(g, 0, 0, 128, 6.4, "#1a1b1d");
      T(g, "DIMMs 13-24 enabled when CPU 2 is installed", 70, 3.4, 4.2, "#fff", "center", 600);
    },
  ],
  [
    "board1",
    81,
    34,
    5.4,
    (g) => {
      R(g, 0, 0, 81, 34, "#f4f5f5");
      R(g, 0, 0, 81, 6, "#a9bde6");
      T(g, "System Board Removal", 40.5, 3.2, 4.8, INK, "center", 700);
      for (const [n, y] of [
        ["1", 9],
        ["2", 15.4],
      ]) {
        dot(g, 3, y, 1.4, INK);
        T(g, n, 3, y + 0.1, 2, "#fff", "center", 700);
      }
      T(g, "Loosen the two thumbscrews.", 5.4, 9.1, 2.3, INK, "left", 500);
      ["Grasp the handle and", "pull the system board", "toward the front.", "Lift the system board."].forEach((s, i) => T(g, s, 5.4, 15.5 + i * 3, 2.3, INK, "left", 500));
      poly(g, "#dfe1e3", [36, 26], [56, 15], [78, 22], [60, 33]);
      poly(g, "#8f9297", [44, 25], [50, 21.6], [56, 24], [50, 28]);
      for (const [x, y] of [
        [41, 21],
        [60, 14.4],
        [71, 17.6],
      ]) {
        dot(g, x, y, 1.4, INK);
        bent(g, x + 3.4, y - 0.4, 1.7, INK, 0.4);
      }
    },
  ],
  ...["1", "2"].map((s) => [
    "pci" + s,
    8,
    22,
    9,
    (g) => {
      R(g, 0, 0, 8, 22, "#17181a");
      T(g, s, 4, 7, 5.4, WH, "center", 600);
      T(g, "PCI", 4, 14.6, 3, "#b9bcbf", "center", 600);
    },
  ]),
  [
    "ports",
    119,
    6,
    7,
    (g) => {
      // network ports: management, then 1 to 4
      R(g, 0, 0, 119, 6, "#b4b7ba");
      R(g, 0, 0, 36, 6, "#17181a");
      T(g, "IMM", 25, 3.2, 3.6, WH, "center", 700);
      ring(g, 5, 3, 1.5, WH, 0.35);
      [44, 63, 87, 108.4].forEach((x, i) => {
        T(g, String(i + 1), x, 3.2, 3.8, INK, "center", 700);
        for (const s of [-1, 1]) box(g, x + s * 5 - 0.8, 2.2, 1.6, 1.6, "#4a4c50", 0.25);
      });
      for (const x of [36, 53.4, 75, 97.6]) L(g, "#7f8387", 0.4, [x, 0], [x, 6]);
    },
  ],
  [
    "serial1",
    35,
    6,
    7,
    (g) => {
      R(g, 0, 0, 35, 6, "#0f8f86");
      for (const x of [15.6, 19.4]) box(g, x - 1.3, 1.8, 2.6, 2.4, WH, 0.4);
    },
  ],
  [
    "video1",
    40,
    6,
    7,
    (g) => {
      R(g, 0, 0, 40, 6, "#2036b8");
      box(g, 18, 1.7, 4, 2.6, WH, 0.35);
      L(g, WH, 0.35, [16.6, 1], [16.6, 5]);
      L(g, WH, 0.35, [23.4, 1], [23.4, 5]);
    },
  ],
  [
    "warn1",
    60,
    9,
    5,
    (g) => {
      R(g, 0, 0, 60, 9, "#17181a");
      for (const x of [22, 52]) {
        R(g, x, 0, 8, 9, YEL);
        warn(g, x + 4, 4.4, 2.6, INK, YEL);
      }
      para(g, 2, 1.6, 18, 6, 3, "#d9dbdd", 111);
      para(g, 32, 1.6, 18, 6, 3, "#d9dbdd", 112);
    },
  ],
];
/** The labels of the family's own sheet: add(name, width mm, height mm, pixels per mm, draw). */
export function systemPrints(add) {
  for (const label of LABELS) add(...label);
}

// ---- system boards
/** Where a board lies on its square picture: [x, z, side, side]. */
export const boardFit = (outline) => {
  const xs = outline.map((p) => p[0]),
    zs = outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    s = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0);
  return [x0, z0, s, s];
};

// what is printed on each board: names [text, x, z, size, quarter turns], frames, tables of part names
const PRINTS = {
  x3650: {
    names: [
      ["CPU 2", 100, 483, 4],
      ["CPU 1", 306, 483, 4],
      ["PCI RISER 2", 132, 626, 2.6, 1],
      ["PCI RISER 1", 293, 626, 2.6, 1],
      ["10G", 168, 642, 2.6, 1],
      ["BATTERY", 201, 517, 2.2, 1],
      ["FAN 4", 24, 292, 2.6, 1],
      ["FAN 3", 141, 292, 2.6, 1],
      ["FAN 2", 222, 292, 2.6, 1],
      ["FAN 1", 339, 292, 2.6, 1],
      ["SAS 0", 319, 533, 2.4],
      ["SAS 1", 347, 533, 2.4],
      ["RAID UPGRADE", 408, 597, 2.4],
      ["OPTICAL", 376, 512, 2.2, 1],
      ["USB", 120, 606, 2.4, 1],
    ],
    tables: [
      [176, 582, 26, 26],
      [232, 612, 40, 30],
      [262, 560, 26, 34],
      [176, 548, 28, 24],
      [354, 566, 1, 1],
      [392, 624, 34, 26],
      [330, 540, 40, 12],
      [214, 668, 34, 20],
      [330, 700, 60, 16],
      [160, 498, 26, 16],
    ],
    dark: [[180, 676, 54, 42]],
  },
  x3550: {
    names: [
      ["CPU 2", 112, 470, 4.4],
      ["CPU 1", 309, 464, 4.4],
      ["PCI RISER 2", 174.6, 620, 2.4, 1],
      ["PCI RISER 1", 411, 612, 2.4, 1],
      ["NETWORK", 208.6, 626, 2.4, 1],
      ["BATTERY", 236, 520, 2.2],
      ["SERVERAID", 326, 563, 2.4],
      ["OPTICAL", 331, 592, 2.2, 1],
      ["USB", 348, 672, 2.4, 1],
      ["FAN 6", 35, 276, 2.4, 1],
      ["FAN 5", 101, 276, 2.4, 1],
      ["FAN 4", 149, 276, 2.4, 1],
      ["FAN 3", 236, 276, 2.4, 1],
      ["FAN 2", 306, 286, 2.4, 1],
      ["FAN 1", 353, 276, 2.4, 1],
    ],
    tables: [
      [246, 540, 24, 34],
      [232, 616, 40, 26],
      [286, 622, 14, 40],
      [346, 600, 44, 26],
      [366, 632, 38, 26],
      [236, 470, 40, 16],
      [86, 474, 60, 14],
      [280, 520, 34, 14],
      [352, 664, 50, 22],
    ],
    dark: [],
  },
};

/** The artwork of the system board, or null when the model is not one of theirs. */
export function systemBoard(spec) {
  const part = spec.parts.find((p) => p.type === "xboard");
  if (!part) return null;
  const SIDE = 2048,
    [x0, z0, side] = boardFit(part.opt.outline),
    S = SIDE / side,
    art = PRINTS[part.opt.art];
  return pcbCanvas(SIDE, SIDE, 47, {
    base: "#0c5136",
    trace: "rgba(66,146,104,.42)",
    dense: 2.8,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const X = (x) => x - x0,
        Y = (z) => side - (z - z0),
        W = "rgba(230,238,230,.86)";
      const t = (s, x, z, size, turn = 0) => {
        g.save();
        g.translate(X(x), Y(z));
        if (turn) g.rotate((-Math.PI / 2) * turn);
        T(g, s, 0, 0, size, W, "center", 600);
        g.restore();
      };
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W, lw);
      for (const p of spec.parts) {
        const c = p.pos[0] + p.size[0] / 2;
        if (p.type === "xdimm") {
          t(p.tag, c, p.pos[2] - 3.4, 3);
          fr(p.pos[0] - 0.4, p.pos[2] - 1, p.size[0] + 0.8, p.size[2] + 2, 0.2);
        }
        if (p.type === "xsink") fr(p.pos[0] - 1, p.pos[2] - 12, p.size[0] + 2, p.size[2] + 24, 0.4);
      }
      for (const n of art.names) t(...n);
      for (const [x, z, a, b] of art.dark) R(g, X(x), Y(z + b), a, b, "#0a100e");
      // tables of part names, printed where there is room
      const r = rng(8);
      for (const [x, z, a, b] of art.tables) {
        fr(x, z, a, b, 0.3);
        for (let i = 0; i < Math.floor(b / 2.8) - 1; i++)
          for (let j = 0; j < Math.floor(a / 7); j++)
            if (r() < 0.86) t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 4 + j * 7, z + b - 2.8 - i * 2.8, 1.8);
      }
      // bare copper around the screws
      for (const [x, z] of part.opt.screws) {
        dot(g, X(x), Y(z), 5.4, "#c9a77a");
        dot(g, X(x), Y(z), 3, "#2b2f2c");
      }
      g.restore();
    },
  });
}
