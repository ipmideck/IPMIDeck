// Printed things of the HPE ProLiant servers: labels and the artwork of the system board.
// Labels one can see from outside are on the family's own sheet. The ones that show
// only without lid stand beside the artwork of the system board, on the same picture.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, bars, code2d, fanIcon, usbIcon, pulse, powerIcon, INK } from "../pen.js";
import { rng } from "../kit.js";

const YEL = "#f3cf1b",
  WH = "#eceded",
  SKY = "#2f7fc4";

// ---- small signs
const dot = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const netIcon = (g, x, y, s, col) => {
  L(g, col, s * 0.16, [x - s, y], [x + s, y]);
  L(g, col, s * 0.16, [x, y - s * 0.6], [x, y]);
  for (const a of [-0.8, 0, 0.8]) {
    if (a) L(g, col, s * 0.16, [x + a * s, y], [x + a * s, y + s * 0.4]);
    R(g, x + a * s - s * 0.28, a ? y + s * 0.34 : y - s * 1.1, s * 0.56, s * 0.56, col);
  }
};
const warn = (g, x, y, s, col, ink) => {
  poly(g, col, [x, y - s], [x + s * 1.12, y + s * 0.9], [x - s * 1.12, y + s * 0.9]);
  R(g, x - s * 0.1, y - s * 0.35, s * 0.2, s * 0.7, ink);
  R(g, x - s * 0.1, y + s * 0.5, s * 0.2, s * 0.2, ink);
};
// three wavy arrows: this way goes the air
const waves = (g, w, h, col) => {
  g.strokeStyle = col;
  g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const x = w * (0.24 + i * 0.26);
    g.lineWidth = w * 0.075;
    g.beginPath();
    g.moveTo(x + w * 0.03, h * 0.94);
    g.bezierCurveTo(x - w * 0.12, h * 0.66, x + w * 0.16, h * 0.42, x + w * 0.02, h * 0.14);
    g.stroke();
    poly(g, col, [x - w * 0.09, h * 0.17], [x + w * 0.13, h * 0.17], [x + w * 0.02, h * 0.02]);
  }
};
const hand = (g, x, y, s, col) => {
  g.fillStyle = col;
  g.save();
  g.translate(x, y);
  g.rotate(-0.55);
  g.beginPath();
  g.roundRect(-s * 0.5, -s * 0.3, s, s * 0.95, s * 0.25);
  g.roundRect(-s * 0.95, -s * 0.24, s * 0.8, s * 0.26, s * 0.12);
  g.fill();
  g.restore();
};

// ---- labels seen from outside: [name, width mm, height mm, pixels per mm, draw]
const OUT = [
  [
    "disk",
    12.8,
    9.6,
    10.4,
    (g) => {
      // printed on its side: the first line is the one on the right
      g.translate(12.8, 0);
      g.rotate(Math.PI / 2);
      T(g, "15K", 4.8, 1.9, 2.5, WH, "center", 700);
      L(g, WH, 0.18, [0.5, 3.4], [9.1, 3.4]);
      T(g, "SAS", 4.8, 5.1, 2.5, WH, "center", 700);
      T(g, "300 GB", 4.8, 7.8, 2.4, WH, "center", 700);
      L(g, WH, 0.18, [0.5, 9.4], [9.1, 9.4]);
      for (let i = 0; i < 6; i++) R(g, 1.8 + i * 1.05, 10.4, 0.7, 1.2, "#c4c6c8");
    },
  ],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => [
    "bay" + i,
    4.6,
    2.6,
    11,
    (g) => {
      T(g, String(i), 1.5, 1.4, 2.7, WH, "center", 700);
      poly(g, WH, [2.8, 0.9], [4.4, 0.9], [3.6, 2.1]);
    },
  ]),
  [
    "name",
    15.4,
    11.6,
    9.6,
    (g) => {
      g.fillStyle = "#d7d9da";
      g.beginPath();
      g.roundRect(0.1, 0.1, 15.2, 11.4, 1.3);
      g.fill();
      g.strokeStyle = "#97999c";
      g.lineWidth = 0.25;
      g.stroke();
      ["ProLiant", "DL380", "Gen9"].forEach((s, i) => T(g, s, 7.7, 2.4 + i * 3.5, 2.9, "#3a3c40", "center", 600));
    },
  ],
  [
    "xeon",
    11.4,
    14.4,
    7,
    (g) => {
      R(g, 0, 0, 11.4, 14.4, "#1668b4");
      R(g, 0, 0, 11.4, 2.2, YEL);
      T(g, "Xeon", 5.7, 6.6, 3.6, "#fff", "center", 700);
      T(g, "E5-2600", 5.7, 10.6, 2.2, "#d4e6f6", "center", 600);
    },
  ],
  ["power", 3.4, 3.4, 16, (g) => powerIcon(g, 1.7, 1.9, 1.25, WH)],
  ["health", 3.6, 2.6, 16, (g) => pulse(g, 1.8, 1.3, 1.2, WH)],
  ["nic", 3.6, 2.8, 16, (g) => netIcon(g, 1.8, 1.5, 1.2, WH)],
  ["uid", 4.8, 2, 16, (g) => T(g, "UID", 2.4, 1.05, 2, WH, "center", 700)],
  [
    "ss",
    8,
    3.2,
    16,
    (g) => {
      T(g, "SS", 1.8, 1.8, 2.6, WH, "center", 700);
      usbIcon(g, 5.2, 1.7, 1.5, WH);
    },
  ],
  [
    "info",
    3.4,
    3.4,
    16,
    (g) => {
      g.strokeStyle = WH;
      g.lineWidth = 0.34;
      g.beginPath();
      g.arc(1.7, 1.7, 1.35, 0, 7);
      g.stroke();
      T(g, "i", 1.7, 1.8, 2, WH, "center", 700);
    },
  ],
  // on the lid and on the front cover
  ...[
    ["hot1", "Overheat caution", 11, (g, x, y) => {
      box(g, x - 4.6, y - 2, 9.2, 4, INK, 0.5);
      L(g, INK, 1, [x - 6, y + 4], [x + 6, y + 4]);
    }],
    ["hot2", "Hot-plug fan", 12, (g, x, y) => fanIcon(g, x, y, 4.6, INK)],
  ].map(([n, s, seed, sign]) => [
    n,
    60,
    36,
    3.8,
    (g) => {
      R(g, 0, 0, 60, 36, YEL);
      warn(g, 17, 4.6, 2.9, INK, YEL);
      T(g, "CAUTION:", 34.5, 4.8, 5.6, INK, "center", 800);
      R(g, 1.6, 9, 56.8, 25.4, "#26262a");
      R(g, 41.6, 10.2, 15.6, 23, "#efefec");
      T(g, s, 3.4, 13, 4.2, WH, "left", 700);
      para(g, 3.4, 17.4, 36, 14, 4, "#d5d5d2", seed);
      sign(g, 49.4, 21.6);
    },
  ]),
  [
    "surface",
    50,
    18,
    3.4,
    (g) => {
      R(g, 0, 0, 50, 18, YEL);
      T(g, "WARNING", 25, 3.6, 4.4, INK, "center", 800);
      R(g, 1.2, 6.8, 47.6, 10.2, "#26262a");
      R(g, 2, 7.6, 11, 8.6, "#efefec");
      warn(g, 7.5, 12, 3.4, YEL, INK);
      T(g, "Hot Surface", 30.6, 12.2, 5, WH, "center", 700);
    },
  ],
  [
    "white1",
    49,
    13,
    3.4,
    (g) => {
      R(g, 0, 0, 49, 13, "#efefec");
      para(g, 2, 2.2, 25, 8.8, 4, "#55575b", 81);
      bars(g, 29, 2, 18, 3.6, 82);
      bars(g, 29, 7.2, 18, 3.6, 83);
    },
  ],
  [
    "white2",
    41,
    24,
    3.2,
    (g) => {
      R(g, 0, 0, 41, 24, "#efefec");
      para(g, 2, 2, 37, 12, 4, "#55575b", 84);
      bars(g, 2, 16, 26, 2.4, 85);
      para(g, 2, 20, 24, 2.6, 1, "#55575b", 86);
    },
  ],
  // on the rear
  ...[1, 2, 3].map((i) => [
    "slot" + i,
    5.4,
    3.4,
    12,
    (g) => {
      T(g, String(i), 1.6, 1.8, 3.3, "#2c2e32", "center", 700);
      poly(g, "#2c2e32", [3.4, 0.9], [3.4, 2.7], [5, 1.8]);
    },
  ]),
  ["uidk", 5, 2.2, 14, (g) => T(g, "UID", 2.5, 1.2, 2.3, "#2c2e32", "center", 700)],
  [
    "ilo",
    8.4,
    3,
    14,
    (g) => {
      poly(g, "#2c2e32", [1.9, 0.6], [1.9, 2.4], [0.3, 1.5]);
      T(g, "iLO", 5, 1.6, 2.9, "#2c2e32", "center", 700);
    },
  ],
  ...[
    ["ps1", "PS1"],
    ["ps2", "PS2"],
  ].map(([n, s]) => [
    n,
    9.4,
    3,
    12,
    (g) => {
      T(g, s, 3.4, 1.6, 2.8, "#2c2e32", "center", 700);
      if (n === "ps1") poly(g, "#2c2e32", [7.4, 0.5], [8.8, 2.5], [6.2, 2.5]);
      else poly(g, "#2c2e32", [6.6, 0.8], [8.8, 0.8], [7.7, 2.6]);
    },
  ]),
  ["com", 9, 3, 14, (g) => T(g, "IOIOI", 4.5, 1.6, 2.7, "#2c2e32", "center", 800)],
  ...[
    ["lan1", "1", 1],
    ["lan4", "4", 1],
    ["lan1l", "1", -1],
  ].map(([n, s, dir]) => [
    n,
    3.6,
    8.4,
    12,
    (g) => {
      poly(g, "#2c2e32", [1.8 - dir * 0.9, 0.3], [1.8 - dir * 0.9, 2.1], [1.8 + dir * 0.8, 1.2]);
      netIcon(g, 1.8, 4, 1.2, "#2c2e32");
      T(g, s, 1.8, 7, 2.8, "#2c2e32", "center", 700);
    },
  ]),
  [
    "lan4l",
    8.4,
    3,
    12,
    (g) => {
      poly(g, "#2c2e32", [2, 0.6], [2, 2.4], [0.4, 1.5]);
      netIcon(g, 4, 1.5, 1.1, "#2c2e32");
      T(g, "4", 7, 1.6, 2.8, "#2c2e32", "center", 700);
    },
  ],
  [
    "watt",
    20,
    20,
    6.4,
    (g) => {
      g.beginPath();
      g.arc(10, 10, 10, 0, 7);
      g.clip();
      R(g, 0, 0, 20, 20, "#2b2c33");
      R(g, 0, 0, 20, 10.6, "#ffcf33");
      T(g, "800W", 10, 7.4, 5.4, "#33332f", "center", 800);
    },
  ],
  // on parts that stand loose in the server
  ["wave", 12, 14, 4.8, (g) => waves(g, 12, 14, "rgba(4,4,5,.95)")],
  ["wavew", 12, 14, 4.8, (g) => waves(g, 12, 14, "#fbfbfa")],
  // on the clear plastic of the air baffle: only the ink
  ...[
    ["ch12", ["Ch 2", "Ch 1"], [7, 8, 9, 10, 11, 12], "JFBIEA"],
    ["ch34", ["Ch 3", "Ch 4"], [1, 2, 3, 4, 5, 6], "CGKDHL"],
  ].map(([n, ch, num, let6]) => [
    n,
    15.4,
    57,
    3.9,
    (g) => {
      // the numbers of the memory slots, one every 9.5 mm
      g.translate(0, 57);
      g.rotate(-Math.PI / 2);
      ch.forEach((s, i) => {
        T(g, s, 14.25 + i * 28.5, 1.9, 3.6, WH, "center", 700);
        L(g, WH, 0.45, [4.4 + i * 28.5, 6], [4.4 + i * 28.5, 4.4], [24 + i * 28.5, 4.4], [24 + i * 28.5, 6]);
      });
      num.forEach((q, i) => {
        T(g, String(q), 4.75 + i * 9.5, 7.9, 3.6, WH, "center", 700);
        T(g, let6[i], 4.75 + i * 9.5, 11.6, 3.2, WH, "center", 700);
        poly(g, WH, [3.8 + i * 9.5, 13.6], [5.7 + i * 9.5, 13.6], [4.75 + i * 9.5, 15.2]);
      });
    },
  ]),
  ...[1, 2].map((i) => [
    "proc" + i,
    18,
    13,
    4.4,
    (g) => {
      box(g, 0.5, 0.5, 17, 12, WH, 0.6);
      box(g, 3.4, 4, 5, 5, WH, 1.2);
      T(g, String(i), 12.6, 6.8, 7, WH, "center", 700);
    },
  ]),
  ["warn1", 5, 4.4, 12, (g) => warn(g, 2.5, 2.3, 1.9, YEL, "#17181a")],
  // pressed into the black lever of the lid
  [
    "warnk",
    10,
    9,
    5,
    (g) => {
      const c = "rgba(2,2,3,.95)";
      L(g, c, 0.9, [5, 0.9], [9.3, 8.2], [0.7, 8.2], [5, 0.9], [9.3, 8.2]);
      R(g, 4.55, 3.4, 0.9, 2.5, c);
      R(g, 4.55, 6.4, 0.9, 0.9, c);
    },
  ],
];

// ---- labels seen only without lid
const IN = [
  [
    "riser",
    22,
    116,
    6,
    (g) => {
      // read from the side: turned a quarter
      R(g, 0, 0, 22, 116, "#2a2827");
      g.translate(0, 116);
      g.rotate(-Math.PI / 2);
      T(g, "PCI Module Removal", 24, 3, 3.9, WH, "center", 700);
      T(g, "PCI Module Replacement", 80, 3, 3.9, WH, "center", 700);
      for (let i = 0; i < 5; i++) {
        const x = 1 + i * 23;
        g.fillStyle = "#f0f0ee";
        g.beginPath();
        g.roundRect(x, 6, 22, 15, 0.8);
        g.fill();
        T(g, String([1, 2, 1, 2, 3][i]), x + 2.2, 8.6, 3.6, INK, "center", 700);
        g.save();
        g.translate(x + 12.4, 14);
        if (i === 1 || i === 3) {
          for (const a of [-0.5, 0.6]) {
            g.save();
            g.rotate(a);
            g.fillStyle = a < 0 ? SKY : "#25506f";
            g.beginPath();
            g.roundRect(-6, -1.6, 12, 3.2, 1.4);
            g.fill();
            g.restore();
          }
          dot(g, 0, 0, 1.7, "#dfe3e5");
          T(g, "180°", 5.4, 4.8, 2.4, INK, "center", 600);
        } else {
          poly(g, SKY, [-6.4, 4], [-4, -1.6], [4.6, -1.6], [6.6, 4]);
          poly(g, "#25506f", [-6.4, 4], [6.6, 4], [6.6, 5.6], [-6.4, 5.6]);
          L(g, INK, 0.5, [i === 2 ? 0 : -3, -2.6], [i === 2 ? 0 : 2.6, i === 2 ? -6 : -5]);
          poly(g, INK, i === 2 ? [-1.2, -4.4] : [1, -5.8], i === 2 ? [1.2, -4.4] : [4.2, -5.6], i === 2 ? [0, -2.4] : [2.4, -3.2]);
        }
        g.restore();
      }
    },
  ],
  [
    "shut",
    11,
    56,
    7,
    (g) => {
      g.translate(0, 56);
      g.rotate(-Math.PI / 2);
      R(g, 0, 0, 56, 11, YEL);
      box(g, 0.5, 0.5, 55, 10, INK, 0.35);
      warn(g, 19, 2.4, 1.5, INK, YEL);
      T(g, "CAUTION:", 28, 2.5, 2.9, INK, "center", 800);
      T(g, "Shut down server and disconnect all power", 24.4, 5.8, 2.15, INK, "center", 600);
      T(g, "before removing this PCI riser cage.", 24.4, 8.6, 2.15, INK, "center", 600);
      R(g, 48.4, 1.4, 6, 8.2, "#efefec");
      dot(g, 51.4, 3.8, 1.2, INK);
      R(g, 49.8, 6.2, 3.2, 2.2, INK);
    },
  ],
  ...[1, 2].map((i) => [
    "port" + i,
    6.4,
    15,
    9,
    (g) => {
      R(g, 0, 0, 6.4, 15, "#141517");
      g.translate(0, 15);
      g.rotate(-Math.PI / 2);
      T(g, "PORT " + i, 7.5, 3.4, 3.5, WH, "center", 700);
    },
  ]),
  [
    "push",
    30,
    6,
    7,
    (g) => {
      R(g, 0, 0, 30, 6, "#2f77c8");
      T(g, "PUSH IN HERE", 15, 3.2, 3.6, "#f2f6fa", "center", 700);
    },
  ],
  [
    "card",
    30,
    9,
    6,
    (g) => {
      R(g, 0, 0, 30, 9, "#f2f2ef");
      bars(g, 6, 1, 18, 3.4, 91);
      para(g, 2, 5.4, 26, 2.8, 2, "#2b2d30", 92);
    },
  ],
  [
    "cage",
    40,
    15,
    5,
    (g) => {
      R(g, 0, 0, 40, 15, "#f2f2ef");
      para(g, 2, 1.4, 36, 2.4, 1, "#2b2d30", 93);
      bars(g, 8, 5, 28, 2.8, 94);
      bars(g, 4, 10, 33, 3.4, 95);
    },
  ],
  [
    "dimm",
    36,
    12,
    6,
    (g) => {
      R(g, 0, 0, 36, 12, "#f0f1ee");
      T(g, "DDR4 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
      para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
      code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
    },
  ],
  [
    "cell",
    56,
    14,
    3.8,
    (g) => {
      R(g, 0, 0, 56, 14, "#f0f0ed");
      para(g, 2, 2, 36, 10, 5, "#2b2d30", 96);
      code2d(g, 43, 1.8, 10.4, 12, 97, "#111", "#f0f0ed", false);
    },
  ],
];

// ---- where each label lies on its sheet: rows of labels, the tall ones first. A label goes in the
// first row, or on top of a label of that row, where it finds room
const shelves = (list, W, H) => {
  const at = {},
    rooms = [[2, 2, W - 2, H - 2]];
  for (const [n, w, h, k] of [...list].sort((a, b) => b[2] * b[3] - a[2] * a[3] || b[1] * b[3] - a[1] * a[3])) {
    const a = Math.round(w * k),
      b = Math.round(h * k),
      i = rooms.findIndex(([, , c, d]) => a <= c && b <= d);
    if (i < 0) {
      console.warn("atlas full", n);
      at[n] = [0, 0, a, b];
      continue;
    }
    const [x, y, c, d] = rooms[i];
    at[n] = [x, y, a, b];
    rooms.splice(i, 1, [x + a + 3, y, c - a - 3, b], [x, y + b + 3, c, d - b - 3]);
    rooms.sort((p, q) => p[2] * p[3] - q[2] * q[3]);
  }
  return at;
};
const paint = (g, list, at) => {
  for (const [n, w, h, , draw] of list) {
    const [x, y, a, b] = at[n];
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, a, b);
    g.clip();
    g.scale(a / w, b / h);
    g.textBaseline = "middle";
    g.textAlign = "center";
    draw(g);
    g.restore();
  }
};
/** The labels of the family's own sheet: add(name, width mm, height mm, pixels per mm, draw). */
export function proliantPrints(add) {
  for (const label of OUT) add(...label);
}

// ---- system board
const SIDE = 2048,
  inAt = {};
/** Where the board lies on its picture: the labels of the inside take the strip on its right. */
export const boardFit = (outline) => {
  const xs = outline.map((p) => p[0]),
    zs = outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    h = Math.max(...zs) - z0;
  return { x0, z0, h, w: Math.max(...xs) - x0, S: SIDE / h };
};
const strip = ({ w, S }) => Math.ceil(w * S) + 4;

let last = null;
/** The labels by name: the ones of the sheet, and under `in` the ones on the picture of the board. */
export function hpLabels(uv) {
  if (last?.from === uv) return last;
  const inside = {};
  for (const [n, [x, y, w, h]] of Object.entries(inAt)) {
    inside[n] = [x / SIDE, 1 - (y + h) / SIDE, (x + w) / SIDE, 1 - y / SIDE];
  }
  last = { ...uv.own, in: inside, from: uv };
  return last;
}

/** The artwork of the system board, or null when the model is not one of theirs. */
export function proliantBoard(spec) {
  const part = spec.parts.find((p) => p.type === "hpboard");
  if (!part) return null;
  const fit = boardFit(part.opt.outline),
    { x0, z0, h, S } = fit,
    from = strip(fit);
  for (const [n, [x, y, w, b]] of Object.entries(shelves(IN, SIDE - from, SIDE))) inAt[n] = [x + from, y, w, b];
  last = null;
  return pcbCanvas(SIDE, SIDE, 33, {
    base: "#0b3c2a",
    trace: "rgba(62,126,92,.42)",
    dense: 2.8,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W1 = "rgba(230,237,230,.86)";
      g.textBaseline = "middle";
      const t = (s, x, z, size, turn = 0) => {
        g.save();
        g.translate(X(x), Y(z));
        if (turn) g.rotate((-Math.PI / 2) * turn);
        T(g, s, 0, 0, size, W1, "center", 600);
        g.restore();
      };
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W1, lw);
      for (const p of spec.parts) {
        const c = p.pos[0] + p.size[0] / 2;
        if (p.type === "hpdimm") {
          t(p.tag.split("-")[1], c, 241, 2.7);
          fr(p.pos[0] - 0.3, p.pos[2] - 1, 7.6, p.size[2] + 2, 0.2);
        }
        if (p.type === "hpheatsink") t("PROC " + p.tag, c, 278.6, 3.4);
      }
      t("SECONDARY PCI RISER", 171, 520, 2.6, 1);
      t("PRIMARY PCI RISER", 306, 560, 2.6, 1);
      t("SMART ARRAY / HBA", 243, 480.6, 2.4);
      t("BATTERY", 189, 528.6, 2.2);
      t("FLEXIBLELOM", 331, 622, 2.2, 1);
      t("PORT 1", 397, 499, 2.6);
      t("PORT 2", 420, 499, 2.6);
      t("PORT 4", 398, 424, 2.6);
      t("PORT 5", 412, 424, 2.6);
      t("SYSTEM MAINTENANCE", 380, 447, 1.8);
      // tables of part names, printed where there is room
      const r = rng(8);
      for (const [x, z, a, b] of [
        [160, 408, 34, 22],
        [168, 484, 26, 34],
        [276, 484, 24, 30],
        [342, 412, 30, 22],
        [342, 444, 36, 20],
        [388, 452, 40, 16],
        [172, 604, 22, 18],
        [212, 498, 30, 14],
      ]) {
        fr(x, z, a, b, 0.3);
        for (let i = 0; i < Math.floor(b / 2.6) - 1; i++)
          for (let j = 0; j < Math.floor(a / 7); j++)
            if (r() < 0.86) t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 4 + j * 7, z + b - 2.6 - i * 2.6, 1.7);
      }
      // white field with the names of the memory modules, and four white squares
      R(g, X(222), Y(436), 22, 19, "rgba(232,238,232,.9)");
      for (let i = 0; i < 6; i++) R(g, X(223.6), Y(434) + i * 2.7, 15 + r() * 4, 1.1, "#2f4a3b");
      for (let i = 0; i < 4; i++) R(g, X(248 + (i % 2) * 3.6), Y(424 - Math.floor(i / 2) * 3.6), 3, 3, "rgba(236,242,236,.9)");
      // copper under the voltage regulators
      g.fillStyle = "rgba(150,140,60,.18)";
      for (const x of [86, 285]) g.fillRect(X(x), Y(282), 70, 34);
      g.fillStyle = "rgba(200,170,90,.6)";
      for (let i = 0; i < 60; i++) g.fillRect(X(206 + (i % 30) * 2.6), Y(454 - Math.floor(i / 30) * 4), 1.2, 1.6);
      for (const [x, z] of part.opt.screws) dot(g, X(x), Y(z), 4.6, "#c2c4b8");
      g.restore();
      R(g, from - 4, 0, SIDE - from + 4, SIDE, "#17181a");
      paint(g, IN, inAt);
    },
  });
}
