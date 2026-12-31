// Printed things of the short 1U Supermicro servers: labels and the artwork of the system board.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, bars, usbIcon, powerIcon, INK } from "../pen.js";

const PALE = "#c9ccce",
  FLOOR = "#3c4043";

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
  L(g, col, s * 0.16, [x - s * 0.8, y], [x + s * 0.8, y]);
  L(g, col, s * 0.16, [x, y - s * 0.4], [x, y]);
  box(g, x - s * 0.34, y - s, s * 0.68, s * 0.6, col, s * 0.16);
  for (const a of [-0.8, 0.8]) {
    L(g, col, s * 0.16, [x + a * s, y], [x + a * s, y + s * 0.35]);
    box(g, x + a * s - s * 0.34, y + s * 0.35, s * 0.68, s * 0.6, col, s * 0.16);
  }
};
// strip of text and rules of the power supply: a table with a frame
const table = (g, x, y, w, h, nx, ny, col) => {
  box(g, x, y, w, h, col, 0.16);
  for (let i = 1; i < nx; i++) L(g, col, 0.1, [x + (w * i) / nx, y], [x + (w * i) / nx, y + h]);
  for (let i = 1; i < ny; i++) L(g, col, 0.1, [x, y + (h * i) / ny], [x + w, y + (h * i) / ny]);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) R(g, x + (w * (i + 0.24)) / nx, y + (h * (j + 0.34)) / ny, (w / nx) * 0.52, (h / ny) * 0.3, col);
};
const codes = (seed) => (g, w, h) => {
  R(g, 0, 0, w, h, "#eeeeea");
  bars(g, w * 0.06, h * 0.12, w * 0.88, h * 0.44, seed);
  para(g, w * 0.08, h * 0.66, w * 0.8, h * 0.28, 2, "#55585c", seed);
};
const chipName = (lines, col) => (g, w, h) => {
  lines.forEach((s, i) => T(g, s, w / 2, h * (0.3 + i * 0.2), h * (i ? 0.11 : 0.17), col, "center", i ? 500 : 700));
  dot(g, w * 0.1, h * 0.9, h * 0.035, col);
};
const frontName = (second) => (g, w) => {
  T(g, "SuperServer", w / 2, 2.6, 3.6, PALE, "center", 500);
  T(g, second, w / 2, 7.1, 3.9, PALE, "center", 700);
};

// ---- [name, width mm, height mm, pixels per mm, draw]
const LABELS = [
  ["name4", 34, 9.6, 12, frontName("5018D-FN4T")],
  ["name8", 34, 9.6, 12, frontName("5018D-FN8T")],
  [
    // signs over the five lights, and what the small button does
    "panel",
    60,
    16,
    11,
    (g) => {
      const y = 4.4,
        c = "#d8dadc";
      T(g, "i", 7, y, 4.4, c, "center", 700);
      for (const [x, n] of [
        [13, "2"],
        [19.2, "1"],
      ]) {
        poly(g, c, [x, y - 2], [x + 2.2, y + 1.7], [x - 2.2, y + 1.7]);
        T(g, n, x, y + 0.6, 2, "#3a3f44", "center", 700);
      }
      g.strokeStyle = c;
      g.lineWidth = 0.4;
      g.beginPath();
      g.roundRect(24, y - 1.8, 2.8, 3.5, 0.5);
      g.stroke();
      powerIcon(g, 31.6, y, 1.7, c);
      T(g, "RESET", 40.6, 12.6, 1.6, c, "center", 600);
    },
  ],
  ["usb", 5, 7.6, 14, (g) => {
    g.translate(2.5, 3.9);
    g.rotate(-Math.PI / 2);
    usbIcon(g, 0, 0, 2.6, PALE);
  }],
  ["net", 4.2, 4.2, 16, (g) => netIcon(g, 2.1, 2.1, 1.55, PALE)],
  ["screen", 4.4, 3.4, 16, (g) => {
    box(g, 0.5, 0.5, 3.4, 2.4, PALE, 0.4);
    R(g, 1.3, 1.3, 1.8, 0.8, PALE);
  }],
  [
    // the big plate of the power supply
    "supply",
    104,
    69,
    6,
    (g) => {
      R(g, 0, 0, 104, 69, "#efefec");
      box(g, 1, 1, 102, 67, "#9a9c9f", 0.25);
      T(g, "AC POWER SUPPLY", 5, 6.4, 5, INK, "left", 700);
      T(g, "PWS-203-1H", 5, 12, 3.6, INK, "left", 600);
      para(g, 5, 15, 40, 9, 4, "#6c6f73", 3);
      T(g, "INPUT", 5, 28, 2.8, INK, "left", 700);
      T(g, "100-240 V~  50-60 Hz  2.6 A", 5, 32, 2.8, INK, "left", 600);
      T(g, "OUTPUT  200 W MAX", 5, 37, 2.8, INK, "left", 700);
      table(g, 50, 24, 49, 17, 6, 5, "#6c6f73");
      para(g, 5, 42, 94, 22, 12, "#8a8d90", 9);
      T(g, "CAUTION", 52, 20.6, 2.6, INK, "left", 700);
      for (const [x, s] of [
        [56, 4.4],
        [66, 4.4],
        [76, 4.4],
        [86, 4.4],
      ]) {
        g.strokeStyle = INK;
        g.lineWidth = 0.5;
        g.beginPath();
        g.arc(x, 10, s, 0, 7);
        g.stroke();
        R(g, x - 1.6, 9.2, 3.2, 1.6, INK);
      }
      poly(g, "#3a9a62", [96, 5], [100, 14], [92, 14]);
    },
  ],
  [
    "gold",
    18,
    13,
    9,
    (g) => {
      g.fillStyle = "#1d1c18";
      g.beginPath();
      g.roundRect(0, 0, 18, 13, 1.6);
      g.fill();
      g.strokeStyle = "#e0b527";
      g.lineWidth = 0.7;
      g.beginPath();
      g.roundRect(0.7, 0.7, 16.6, 11.6, 1.2);
      g.stroke();
      R(g, 1.6, 1.7, 14.8, 5.6, "#e0b527");
      T(g, "GOLD", 9, 4.6, 4.4, "#1d1c18", "center", 800);
      T(g, "200 W", 9, 9.8, 3.4, "#e0b527", "center", 700);
    },
  ],
  [
    "tested",
    13,
    13,
    7,
    (g) => {
      dot(g, 6.5, 6.5, 6.4, "#efefec");
      T(g, "HI-POT", 6.5, 4.6, 1.9, "#55585c", "center", 600);
      T(g, "OK", 6.5, 8, 3.6, "#55585c", "center", 600);
    },
  ],
  ["codes1", 36, 20, 7, codes(4)],
  ["codes2", 26, 6, 9, codes(11)],
  ["codes3", 25, 7, 8, codes(17)],
  ["codes4", 36, 11, 7, codes(23)],
  [
    "bios",
    14.4,
    12,
    11,
    (g) => {
      R(g, 0, 0, 14.4, 12, "#cdbb52");
      T(g, "BIOS", 7.2, 2.4, 2.8, "#3b3410", "center", 700);
      para(g, 1.6, 4.6, 11.2, 3.6, 3, "#5d5320", 5);
      bars(g, 1.6, 9, 11.2, 1.9, 9, "#3b3410");
    },
  ],
  ["bmc", 18, 18, 8, chipName(["AST2400", "BMC", "VGA"], "#b9bcbe")],
  ["nic", 15, 15, 8, chipName(["I350", "2 x 1 GbE"], "#8f9396")],
  ["phy", 15, 15, 8, chipName(["CS2447", "10 GbE"], "#8f9396")],
  ["ram", 13, 9, 8, chipName(["DDR3", "128 MB"], "#7b7f82")],
  ["fanlabel", 28, 11, 8, (g) => {
    R(g, 0, 0, 28, 11, "#e6e6e2");
    T(g, "DC 12 V  40 x 40 x 28", 14, 3, 2, INK, "center", 600);
    para(g, 2, 5.4, 24, 4.4, 2, "#6c6f73", 6);
  }],
  ["riser", 40, 5, 9, (g) => T(g, "RISER 1U  PCIe x16", 20, 2.6, 3.4, "#e4eae4", "center", 600)],
  ["riser8", 40, 5, 9, (g) => T(g, "RISER 1U  PCIe x8", 20, 2.6, 3.4, "#e4eae4", "center", 600)],
  ["sfp", 6, 2.4, 16, (g) => T(g, "SFP+", 3, 1.3, 2, PALE, "center", 600)],
  ["disk", 60, 40, 5, (g) => {
    R(g, 0, 0, 60, 40, "#e9e9e6");
    T(g, "2.5\" SSD", 5, 8, 7, INK, "left", 700);
    T(g, "SATA 6 Gb/s", 5, 15, 3.6, INK, "left", 600);
    para(g, 5, 20, 50, 9, 4, "#85888b", 7);
    bars(g, 5, 31, 34, 6, 6);
  }],
  [
    // marks on the floor of the drive bay: where each kind of drive goes
    "floor",
    160,
    190,
    4,
    (g) => {
      const c = FLOOR,
        dash = (...p) => {
          g.setLineDash([5, 3]);
          L(g, c, 0.45, ...p);
          g.setLineDash([]);
        },
        cable = (x, y, turn) => {
          g.save();
          g.translate(x, y);
          g.rotate(turn);
          box(g, -14, -3.4, 28, 6.8, c, 0.5);
          T(g, "CABLE", 0, 0.2, 4.6, c, "center", 600);
          for (const s of [-1, 1]) {
            L(g, c, 0.6, [s * 11.5, 2.2], [s * 11.5, -1]);
            poly(g, c, [s * 11.5 - 1.4, -0.4], [s * 11.5 + 1.4, -0.4], [s * 11.5, -2.8]);
          }
          g.restore();
        },
        t = (s, x, y, turn = 0) => {
          g.save();
          g.translate(x, y);
          g.rotate(turn);
          T(g, s, 0, 0, 4.8, c, "center", 600);
          g.restore();
        };
      dash([22, 4], [22, 186]);
      dash([22, 95], [156, 95]);
      dash([64, 60], [156, 60]);
      dash([64, 140], [156, 140]);
      cable(12, 44, -Math.PI / 2);
      t('3.5" HDD', 28, 44, -Math.PI / 2);
      cable(12, 146, -Math.PI / 2);
      t('3.5" HDD', 28, 146, -Math.PI / 2);
      R(g, 84, 91, 52, 8, "#b9bcbd");
      t('3.5" HDD / 2.5" HDD', 110, 95);
      cable(52, 116, -Math.PI / 2);
      t('2 x 2.5" HDD', 60, 116, -Math.PI / 2);
    },
  ],
];

/** The labels of the family's own sheet: add(name, width mm, height mm, pixels per mm, draw). */
export function smcPrints(add) {
  for (const label of LABELS) add(...label);
}

// ---- system boards. Marks are in millimetres from the front left corner of the board.
const SILK = "rgba(226,234,226,.84)";
/** Words and frames of each board: [text, u, v, size, quarter turns], [u, v, width, depth]. */
const MARKS = {
  mini: {
    seed: 21,
    words: [
      ["X10SDV-8C-TLN4F", 76, 42, 1.9],
      ["DIMMA1", 26.6, 21, 1.6],
      ["DIMMA2", 36.8, 21, 1.6],
      ["DIMMB1", 47.3, 21, 1.6],
      ["DIMMB2", 57.5, 21, 1.6],
      ["JPW1", 12.6, 127, 1.9, 1],
      ["PJ1", 12.2, 103, 1.9, 1],
      ["COM1", 10.2, 41, 1.9, 1],
      ["USB2/3", 7.4, 82, 1.7, 1],
      ["CPU SLOT PCI-E 3.0 X16", 157.4, 88, 2, 1],
      ["J21 M.2", 144, 90.6, 1.8],
      ["I-SATA0", 146.6, 109.6, 1.5],
      ["JTPM1", 135, 146, 1.7, 1],
      ["JF1", 129, 162.6, 1.9],
      ["BT1", 60, 146, 1.7, 1],
      ["FAN1", 24.8, 159, 1.6],
      ["FAN2", 66, 158.4, 1.6],
      ["FAN3", 162.6, 156, 1.6, 1],
      ["LAN1/2", 79, 29.6, 1.8],
      ["LAN3/4", 101, 43.6, 1.8],
      ["VGA", 111, 6, 1.8],
      ["IPMI_LAN", 11, 28.4, 1.7],
      ["LEDBMC", 138, 62, 1.4],
    ],
    frames: [
      [66.6, 68.2, 62.6, 63.8],
      [22.6, 22.6, 8, 146],
      [32.8, 22.6, 8, 146],
      [43.3, 22.6, 8, 146],
      [53.5, 22.6, 8, 146],
      [128.4, 63.8, 20.7, 21],
      [46.4, 2.9, 17.5, 17.8],
      [158.6, 41, 8.4, 91.6],
      [142.4, 111, 8, 60.6],
      [112.6, 8.8, 21, 22.8],
      [84.4, 45.8, 27.2, 21],
    ],
    holes: [
      [163.8, 9.6],
      [5.5, 32.3],
      [163.8, 165.5],
      [5.5, 165.5],
    ],
  },
  flex: {
    seed: 34,
    words: [
      ["X10SDV-TP8F", 65.4, 116, 2.4, 1],
      ["DIMMA1", 27.6, 35, 1.6],
      ["DIMMA2", 37, 35, 1.6],
      ["DIMMB1", 47.3, 35, 1.6],
      ["DIMMB2", 57.7, 35, 1.6],
      ["JPW1", 12.8, 142, 1.9, 1],
      ["JPV1", 12.2, 62, 1.9, 1],
      ["JPI2C1", 8, 98, 1.5],
      ["JPH1", 18, 158.6, 1.7],
      ["FAN1", 6, 171.6, 1.6],
      ["FAN2", 66, 171.8, 1.6],
      ["FAN3", 79.6, 173, 1.6, 1],
      ["FAN4", 140.8, 178, 1.6, 1],
      ["FANA", 205.6, 178, 1.6, 1],
      ["FANB", 224.4, 178, 1.6, 1],
      ["JF1", 116, 176.6, 1.9],
      ["JTPM1", 122.8, 160, 1.7, 1],
      ["USB2", 135.4, 155.4, 1.6],
      ["I-SATA0", 145, 125.2, 1.5],
      ["I-SATA1", 155, 125.2, 1.5],
      ["I-SATA3", 219.6, 147, 1.5, 1],
      ["I-SATA2", 219.6, 166, 1.5, 1],
      ["JMD1 M.2", 144.6, 110.6, 1.8],
      ["SLOT7 PCI-E 3.0 X8", 169, 100.6, 1.7],
      ["SLOT6 PCI-E 3.0 X8", 190, 86, 1.7, 1],
      ["JMP1 MINI PCI-E", 206, 61.6, 1.7],
      ["COM1", 204.6, 79.6, 1.9, 1],
      ["LAN1/2", 35, 29.6, 1.8],
      ["LAN3/4", 58, 29.6, 1.8],
      ["LAN5/6", 79.4, 29.2, 1.8],
      ["LAN7/8", 101.6, 59.4, 1.8],
      ["VGA", 131, 17.6, 1.8],
      ["BT1", 69.6, 158, 1.7, 1],
      ["BMC", 189, 30, 1.7, 1],
    ],
    frames: [
      [66.2, 83.2, 61.6, 62.8],
      [23.6, 36.8, 8, 146],
      [33, 36.8, 8, 146],
      [43.3, 36.8, 8, 146],
      [53.7, 36.8, 8, 146],
      [165.8, 19, 21.4, 21.6],
      [112.4, 13.4, 19.2, 19.2],
      [158.2, 41.2, 9.4, 58.6],
      [178.4, 41.2, 9.4, 58.6],
      [189.8, 63.2, 32.8, 11.2],
      [79.6, 61.4, 38, 11.6],
      [114.8, 42.6, 13.2, 13.2],
      [140.8, 126, 18.4, 18.8],
      [103, 177.8, 27.4, 6],
    ],
    // places left without their part: a big chip, and the plugs of its drives
    bare: [171.6, 112.2, 31.6, 31],
    jacks: [
      [142, 153, 14.4, 14],
      [142, 169, 14.4, 14],
      [169.4, 169, 14.6, 14],
      [190, 169, 14.6, 14],
    ],
    holes: [
      [209.5, 9.6],
      [163.6, 9.6],
      [6.2, 32.6],
      [209.5, 165.3],
      [163.6, 165.3],
      [6.2, 165.6],
    ],
  },
};

/** The artwork of the system board, or null when the model is not one of theirs. */
export function smcBoard(spec) {
  const part = spec.parts.find((p) => p.type === "smcboard");
  if (!part) return null;
  const [w, , d] = part.size,
    { seed, words, frames, holes, bare, jacks = [] } = MARKS[part.opt.board],
    S = 2048 / Math.max(w, d);
  return pcbCanvas(Math.round(w * S), Math.round(d * S), seed, {
    base: "#133d29",
    trace: "rgba(74,140,100,.4)",
    dense: 2.4,
    draw: (g, W, H, r) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const Y = (v) => d - v;
      // very small parts in rows, soldered on bright pads
      for (let i = 0; i < (w * d) / 44; i++) {
        const n = 2 + Math.floor(r() * 7),
          up = r() < 0.5,
          x = r() * w,
          y = r() * d,
          body = ["#7f6f55", "#2b2c2f", "#a59a86", "#54483a"][Math.floor(r() * 4)];
        for (let j = 0; j < n; j++) {
          const a = x + (up ? 0 : j * 1.25),
            b = y + (up ? j * 1.25 : 0);
          R(g, a, b, up ? 1.7 : 0.75, up ? 0.75 : 1.7, "#c3c8c0");
          R(g, a + (up ? 0.45 : 0.05), b + (up ? 0.05 : 0.45), up ? 0.8 : 0.65, up ? 0.65 : 0.8, body);
        }
      }
      // copper planes under the voltage regulators
      g.fillStyle = "rgba(168,150,84,.16)";
      for (const [u, v, a, b] of [
        [64, 134, 60, 12],
        [8, 84, 14, 28],
      ])
        g.fillRect(u, Y(v + b), a, b);
      if (bare) {
        const [u, v, a, b] = bare;
        R(g, u, Y(v + b), a, b, "#2f7a4c");
        g.fillStyle = "#b9c4ae";
        for (let i = 1; i < 31; i++) for (let j = 1; j < 30; j++) if ((i - 15.5) ** 2 + (j - 15) ** 2 > 3) g.fillRect(u + (a * i) / 31 - 0.2, Y(v + (b * j) / 30) - 0.2, 0.4, 0.4);
      }
      for (const [u, v, a, b] of jacks) {
        R(g, u, Y(v + b), a, b, "#1c5236");
        box(g, u, Y(v + b), a, b, SILK, 0.22);
        for (const x of [1.4, a - 1.4]) for (const y of [1.6, b - 1.6]) dot(g, u + x, Y(v + y), 1, "#c08a52");
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) dot(g, u + a * 0.3 + i * 2 + (j % 2) * 0.8, Y(v + b * 0.26 + j * 2.2), 0.55, "#c08a52");
      }
      for (const [u, v, a, b] of frames) box(g, u, Y(v + b), a, b, SILK, 0.22);
      for (const [s, u, v, size, turn] of words) {
        g.save();
        g.translate(u, Y(v));
        if (turn) g.rotate(-Math.PI / 2);
        const long = s.length * size * 0.62;
        R(g, -long / 2, -size * 0.62, long, size * 1.24, "rgba(20,66,43,.92)");
        T(g, s, 0, 0, size, SILK, "center", 600);
        g.restore();
      }
      for (const [u, v] of holes) {
        dot(g, u, Y(v), 4.6, "#24583c");
        for (let i = 0; i < 8; i++) dot(g, u + Math.cos(i * 0.785) * 3.4, Y(v) + Math.sin(i * 0.785) * 3.4, 0.5, "#b9bfa9");
        dot(g, u, Y(v), 2.5, "#c2c4b8");
      }
      g.restore();
    },
  });
}
