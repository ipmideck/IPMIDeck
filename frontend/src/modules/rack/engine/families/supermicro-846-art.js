// Printed things of the Supermicro 4U server with 24 drives: labels and the artwork of the system board.
import { pcbCanvas } from "../materials.js";
import { INK, L, R, T, bars, box, code2d, para, powerIcon } from "../pen.js";
import { rng } from "../kit.js";
import { PI } from "../pieces.js";

const YEL = "#f2d21c",
  WH = "#eceded",
  NAVY = "#27459c";

const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const disc = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const warn = (g, x, y, s, col, ink) => {
  poly(g, col, [x, y - s], [x + s * 1.12, y + s * 0.9], [x - s * 1.12, y + s * 0.9]);
  R(g, x - s * 0.11, y - s * 0.4, s * 0.22, s * 0.7, ink);
  R(g, x - s * 0.11, y + s * 0.48, s * 0.22, s * 0.22, ink);
};

// ---- signs beside the lights of the control panel, 3 mm wide
const SIGNS = [
  // power: a bulb
  (g, c) => {
    g.strokeStyle = c;
    g.lineWidth = 0.28;
    g.beginPath();
    g.arc(0, -0.1, 0.72, 0, 7);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const a = PI + (i * PI) / 4;
      L(g, c, 0.24, [Math.cos(a) * 1.05, Math.sin(a) * 1.05 - 0.1], [Math.cos(a) * 1.5, Math.sin(a) * 1.5 - 0.1]);
    }
    R(g, -0.4, 0.8, 0.8, 0.6, c);
  },
  // drives: a barrel
  (g, c) => {
    g.strokeStyle = c;
    g.lineWidth = 0.28;
    g.strokeRect(-0.8, -0.9, 1.6, 2);
    L(g, c, 0.28, [-0.8, -0.4], [0.8, -0.4]);
  },
  ...["1", "2"].map((n) => (g, c) => {
    R(g, -1.5, -0.2, 0.9, 1, c);
    R(g, 0, -0.2, 0.9, 1, c);
    R(g, -0.8, -1.3, 0.9, 0.9, c);
    L(g, c, 0.24, [-1.1, 0], [-0.35, -0.6], [0.4, 0]);
    T(g, n, 1.6, -0.6, 1.5, c, "center", 700);
  }),
  // too hot: a thermometer
  (g, c) => {
    R(g, -0.2, -1.4, 0.4, 2, c);
    disc(g, 0, 0.9, 0.6, c);
    L(g, c, 0.24, [0.5, -1], [1, -1]);
    L(g, c, 0.24, [0.5, -0.3], [1, -0.3]);
  },
  // supply failed
  (g, c) => {
    g.strokeStyle = c;
    g.lineWidth = 0.28;
    g.beginPath();
    g.arc(-0.2, -0.1, 0.72, 0, 7);
    g.stroke();
    R(g, -0.6, 0.8, 0.8, 0.6, c);
    L(g, c, 0.34, [-1.3, -1.3], [1.1, 1.3]);
    T(g, "!", 1.4, -0.4, 2, c, "center", 800);
  },
];

const LABELS = [
  // plate of the control panel: power button, reset hole, six lights
  [
    "panel",
    16.4,
    55,
    11,
    (g) => {
      g.fillStyle = "#e6e6e4";
      g.beginPath();
      g.roundRect(0.1, 0.1, 16.2, 54.8, 1.6);
      g.fill();
      disc(g, 8.2, 6, 3.4, "#d5281e");
      powerIcon(g, 8.2, 6.2, 1.9, "#fff");
      disc(g, 8.2, 13, 0.9, "#17181a");
      T(g, "RESET", 8.2, 16.2, 1.7, "#4a4c50", "center", 700);
      g.fillStyle = "#62666a";
      g.beginPath();
      g.roundRect(1.6, 18.6, 13.2, 34, 1);
      g.fill();
      SIGNS.forEach((sign, i) => {
        g.save();
        g.translate(4.4, 21.6 + i * 5.5);
        sign(g, "#e8e9ea");
        g.restore();
      });
    },
  ],
  // the other ear carries the name
  [
    "name",
    16.4,
    55,
    9,
    (g) => {
      g.fillStyle = "#e9e9e7";
      g.beginPath();
      g.roundRect(0.1, 0.1, 16.2, 54.8, 1.6);
      g.fill();
      g.strokeStyle = "#c2c3c3";
      g.lineWidth = 0.25;
      g.stroke();
      g.translate(8.2, 27.5);
      g.rotate(PI / 2);
      T(g, "CSE-846", 0, 0.3, 9.6, NAVY, "center", 700);
    },
  ],
  // beside the two lights of a drive carrier
  [
    "disk",
    3.4,
    9.4,
    14,
    (g) => {
      g.strokeStyle = "#8d9094";
      g.lineWidth = 0.28;
      g.beginPath();
      g.roundRect(0.9, 0.8, 1.6, 2.3, 0.4);
      g.stroke();
      g.strokeRect(0.8, 6.3, 1.8, 1.8);
      L(g, "#8d9094", 0.28, [0.4, 5.9], [3, 8.5]);
      L(g, "#8d9094", 0.28, [3, 5.9], [0.4, 8.5]);
    },
  ],
  [
    "caution",
    162,
    23,
    4.4,
    (g) => {
      R(g, 0, 0, 162, 23, "#e0ab1c");
      T(g, "CAUTION:", 31, 11.9, 12, INK, "center", 500);
      T(g, "This cover must be in place during operation in", 60, 8, 4.5, INK, "left", 500);
      T(g, "order to maintain thermal and EMI compliance.", 60, 15.2, 4.5, INK, "left", 500);
    },
  ],
  [
    "moving",
    30,
    11,
    9,
    (g) => {
      R(g, 0, 0, 30, 11, YEL);
      for (const x of [4.6, 25.4]) warn(g, x, 5.6, 3.3, INK, YEL);
      T(g, "WARNING", 15, 2.6, 2.7, INK, "center", 800);
      T(g, "Hazardous", 15, 5.4, 1.9, INK, "center", 600);
      T(g, "moving parts", 15, 7.4, 1.9, INK, "center", 600);
      T(g, "Keep fingers away", 15, 9.4, 1.6, INK, "center", 600);
    },
  ],
  [
    "code",
    36,
    8,
    8,
    (g) => {
      R(g, 0, 0, 36, 8, "#f0f0ec");
      bars(g, 2, 1.2, 32, 4, 21);
      para(g, 9, 5.9, 18, 1.5, 1, "#3c3e42", 22);
    },
  ],
  [
    "power",
    38,
    26,
    6,
    (g) => {
      R(g, 0, 0, 38, 26, "#f0f0ec");
      T(g, "920 W", 9, 4.2, 5, INK, "center", 800);
      T(g, "80 PLUS Platinum", 27, 4.2, 2.3, "#55575b", "center", 700);
      para(g, 2, 8, 34, 13, 5, "#6b6d71", 23);
      bars(g, 2, 22.4, 22, 2.4, 24);
    },
  ],
  ["hub", 25, 25, 7, (g) => {
    disc(g, 12.5, 12.5, 12.4, "#dfe0de");
    g.save();
    g.beginPath();
    g.arc(12.5, 12.5, 12.4, 0, 7);
    g.clip();
    R(g, 0, 0, 25, 6.4, "#2f7f5c");
    T(g, "12 V", 12.5, 10.4, 4.4, INK, "center", 800);
    para(g, 5, 14, 15, 5.4, 3, "#55575b", 25);
    g.restore();
  }],
  ["flow", 20, 14, 8, (g) => {
    g.fillStyle = "#f3f3f0";
    g.beginPath();
    g.roundRect(0, 0, 20, 14, 1.4);
    g.fill();
    T(g, "Air Flow Direction", 10, 4, 2.2, INK, "center", 600);
    L(g, INK, 0.7, [4, 9.4], [14, 9.4]);
    poly(g, INK, [13.4, 7.4], [17, 9.4], [13.4, 11.4]);
  }],
  ...[
    ["sas", "SAS 0-3"],
    ["sas2", "SAS 4-7"],
  ].map(([n, s]) => [n, 16, 7, 9, (g) => {
    R(g, 0, 0, 16, 7, "#f3f3f0");
    T(g, s, 8, 3.7, 3.4, INK, "center", 700);
  }]),
  ["chipnet", 20, 20, 7, (g) => {
    T(g, "i350", 10, 8, 4, "#9a9da1", "center", 600);
    para(g, 4, 11, 12, 4.4, 3, "#7b7e82", 27);
  }],
  ["chipbmc", 16, 16, 9, (g) => {
    T(g, "AST2400", 8, 5.4, 3, "#b2b5b8", "center", 700);
    para(g, 3, 8, 10, 4.4, 3, "#85888c", 28);
  }],
  ["blank1", 30, 9, 6, (g) => {
    R(g, 0, 0, 30, 9, "#f0f0ec");
    bars(g, 2, 1.4, 26, 3.4, 29);
    para(g, 2, 5.8, 20, 1.9, 1, "#55575b", 30);
  }],
  ["bios", 13, 13, 8, (g) => {
    R(g, 0, 0, 13, 13, "#dfe7ee");
    T(g, "BIOS", 6.5, 3.6, 3.4, NAVY, "center", 800);
    para(g, 1.6, 6.2, 9.8, 5, 3, "#5d7289", 31);
  }],
  ["qc", 8, 8, 8, (g) => {
    disc(g, 4, 4, 3.9, "#a9c65c");
    T(g, "QC", 4, 3, 2.4, "#26401c", "center", 800);
    T(g, "OK", 4, 5.6, 2.2, "#26401c", "center", 800);
  }],
  // beside the ports, on the shield
  ...[
    ["uid", "UID"],
    ["ipmi", "IPMI"],
    ["lan1", "LAN1"],
    ["lan2", "LAN2"],
  ].map(([n, s]) => [n, 9, 3, 14, (g) => T(g, s, 4.5, 1.6, 2.6, "#33353a", "center", 700)]),
  // pressed into the plate over the supplies
  ["heat", 9, 8, 9, (g) => {
    warn(g, 4.5, 4.4, 3.4, YEL, INK);
  }],
  ["dimm", 36, 12, 7, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR4 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 34);
    code2d(g, 25, 1.6, 8.8, 14, 35, "#111", "#f0f1ee", false);
  }],
  ["card", 34, 8, 7, (g) => {
    R(g, 0, 0, 34, 8, "#f0f0ec");
    T(g, "SAS3 8i", 8, 4.2, 3.4, INK, "center", 700);
    bars(g, 17, 1.4, 15, 5, 33);
  }],
];

/** Its labels, one at a time: name, width and height in millimetres, pixels per millimetre, drawing. */
export const smPrints = (add) => LABELS.forEach((l) => add(...l));
export const smLabels = (uv) => uv.own;

// ---------------------------------------------------------------- system board
/** Where the board lies in the case, and its measures. */
export const BOARD = { x: 4, y: 14, z: 321, w: 305, d: 330 };

/** The slots for cards: centre from the left edge of the board, lanes, name. */
export const SLOTS = [
  [18.5, 8, "CPU1 SLOT1 PCI-E 3.0 X8"],
  [38.8, 16, "CPU1 SLOT2 PCI-E 3.0 X16"],
  [60, 8, "CPU1 SLOT3 PCI-E 3.0 X8"],
  [80, 16, "CPU2 SLOT4 PCI-E 3.0 X16"],
  [100.2, 8, "CPU2 SLOT5 PCI-E 3.0 X8"],
  [120.4, 16, "CPU2 SLOT6 PCI-E 3.0 X16"],
];
/** Screws that hold the board. */
export const HOLES = [
  [16, 320],
  [139, 320],
  [295, 320],
  [16, 143],
  [94, 143],
  [296, 139],
  [16, 93.6],
  [10, 8.6],
  [94, 8.6],
  [295, 8.6],
];

const S = 6;
export function smBoard(spec) {
  if (!spec.parts.some((p) => p.type === "smboard")) return null;
  const { w, d, x: x0, z: z0 } = BOARD;
  return pcbCanvas(w * S, d * S, 46, {
    base: "#0d5638",
    trace: "rgba(58,146,102,.45)",
    dense: 2.4,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const Y = (z) => d - z,
        W1 = "rgba(236,242,236,.9)";
      const t = (s, x, z, size, turn = 0, al = "center", wt = 600) => {
        g.save();
        g.translate(x, Y(z));
        if (turn) g.rotate((-PI / 2) * turn);
        T(g, s, 0, 0, size, W1, al, wt);
        g.restore();
      };
      const fr = (x, z, a, b, lw = 0.3) => box(g, x, Y(z + b), a, b, W1, lw);
      // wide copper around the processors
      g.fillStyle = "rgba(20,104,66,.55)";
      g.fillRect(186, Y(274), 78, 104);
      g.fillRect(142, Y(136), 78, 104);
      for (const [x, z, a, b] of [
        [96, 146, 60, 46],
        [228, 148, 60, 14],
        [26, 150, 62, 60],
      ])
        g.fillRect(x, Y(z + b), a, b);
      for (const [x, lanes, name] of SLOTS) {
        const L0 = lanes === 16 ? 89 : 57;
        fr(x - 5, 288 - L0, 10, L0 + 2, 0.25);
        t(name, x + 7, 286 - L0 / 2, 2.2, 1);
        if (lanes === 16) {
          L(g, W1, 0.3, [x - 5, Y(199)], [x - 5, Y(184)], [x + 6, Y(184)], [x + 6, Y(176)], [x + 10, Y(176)]);
        }
      }
      // names of the memory slots, at their ends and in the table in the middle
      for (const p of spec.parts)
        if (p.type === "smdimm") {
          const c = p.pos[0] + p.size[0] / 2 - x0,
            z = p.pos[2] - z0;
          fr(c - 4.2, z + 2, 8.4, p.size[2] - 4, 0.2);
          for (const q of [z + 3, z + p.size[2] - 3]) t(p.tag.split("-")[1], c, q, 1.9);
        }
      [
        ["P2 DIMME1", "P2 DIMME2", "P2 DIMMF1", "P2 DIMMF2"],
        ["P2 DIMMG1", "P2 DIMMG2", "P2 DIMMH1", "P2 DIMMH2"],
        ["P1 DIMMC1", "P1 DIMMC2", "P1 DIMMD1", "P1 DIMMD2"],
        ["P1 DIMMA1", "P1 DIMMA2", "P1 DIMMB1", "P1 DIMMB2"],
      ].forEach((names, i) => {
        const x = 156 + (i % 2) * 22,
          z = i < 2 ? 157 : 142;
        names.forEach((s, j) => {
          fr(x + j * 3.2, z, 3, 13.6, 0.15);
          t(s, x + 1.6 + j * 3.2, z + 6.8, 1.9, 1);
        });
      });
      t("CPU2", 173.4, 163, 3.6);
      t("CPU1", 173.4, 146, 3.6);
      t("CPU2", 212, 173, 3.4);
      t("CPU1", 198, 139, 3.4);
      // name of the board
      t("X10DRi", 66, 149, 7, 0, "center", 700);
      t("REV:1.02B", 66, 143.4, 2.4);
      t("DESIGNED IN USA", 66, 139.6, 2.6);
      t("RoHS", 106, 172, 6, 0, "center", 800);
      fr(38, 166, 26, 7, 0.4);
      t("BAR CODE", 51, 169.5, 3.2);
      fr(38, 176, 26, 7, 0.4);
      t("MAC CODE", 51, 179.5, 3.2);
      // names of the connectors
      for (const [s, x, z, turn] of [
        ["FAN1", 283, 12, 0],
        ["FAN2", 251, 11, 0],
        ["FAN3", 209, 12, 0],
        ["FAN4", 164, 12, 0],
        ["FAN5", 180, 306, 0],
        ["FAN6", 139, 298, 0],
        ["FANA", 69, 12.6, 0],
        ["FANB", 9.6, 238, 1],
        ["JPWR1", 290, 74, 1],
        ["JPWR2", 290, 124, 1],
        ["J24", 290, 38, 1],
        ["JF1", 12, 183, 1],
        ["COM2", 12, 256, 1],
        ["JTPM1", 12, 160, 1],
        ["USB 6/7 (3.0)", 12.6, 71, 1],
        ["I-SATA0", 72, 14, 1],
        ["I-SATA4", 26, 58, 0],
        ["S-SATA0", 26, 27.4, 0],
        ["JBAT1", 47, 107, 1],
        ["JIPMB1", 12, 239, 1],
        ["LEDM1", 26, 300, 0],
        ["UID", 158, 322, 0],
      ])
        t(s, x, z, 2.3, turn);
      // tables of part names, where there is room
      const r = rng(9);
      for (const [x, z, a, b] of [
        [20, 208, 14, 18],
        [90, 100, 14, 26],
        [80, 58, 20, 24],
        [128, 160, 22, 12],
        [228, 160, 14, 12],
        [230, 118, 9, 20],
        [246, 294, 24, 20],
        [186, 308, 60, 12],
        [22, 112, 18, 20],
      ])
        for (let i = 0; i < Math.floor(b / 2.4); i++)
          for (let j = 0; j < Math.floor(a / 5.6); j++)
            if (r() < 0.8) t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 3 + j * 5.6, z + i * 2.4, 1.5);
      for (const [x, z] of HOLES) {
        disc(g, x, Y(z), 5, "#c9ccc2");
        for (let i = 0; i < 8; i++) disc(g, x + Math.cos((i * PI) / 4) * 3.9, Y(z) + Math.sin((i * PI) / 4) * 3.9, 0.5, "#6d7a70");
      }
      R(g, 0, 0, w, 0.5, WH);
      g.restore();
    },
  });
}
