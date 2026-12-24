// Printed things of the Supermicro storage servers with 12 and 36 drives: the plates on the ears, stickers.
import { INK, L, R, T, bars, para, powerIcon } from "../pen.js";
import { PI } from "../pieces.js";

const disc = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const plate = (g, x, y, w, h, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const warn = (g, x, y, s, col, ink) => {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, y - s);
  g.lineTo(x + s * 1.12, y + s * 0.9);
  g.lineTo(x - s * 1.12, y + s * 0.9);
  g.fill();
  R(g, x - s * 0.11, y - s * 0.4, s * 0.22, s * 0.7, ink);
  R(g, x - s * 0.11, y + s * 0.48, s * 0.22, s * 0.22, ink);
};
// signs beside the six lights: power, drives, two network ports, heat, failed supply
const SIGNS = [
  (g, c) => {
    disc(g, 0, -0.2, 0.75, c);
    R(g, -0.4, 0.6, 0.8, 0.6, c);
  },
  (g, c) => {
    g.strokeStyle = c;
    g.lineWidth = 0.28;
    g.strokeRect(-0.8, -0.9, 1.6, 2);
    L(g, c, 0.28, [-0.8, -0.4], [0.8, -0.4]);
  },
  ...["1", "2"].map((n) => (g, c) => {
    R(g, -1.4, 0, 0.8, 0.9, c);
    R(g, 0, 0, 0.8, 0.9, c);
    R(g, -0.7, -1.1, 0.8, 0.8, c);
    T(g, n, 1.4, -0.5, 1.4, c, "center", 700);
  }),
  (g, c) => {
    R(g, -0.2, -1.3, 0.4, 1.9, c);
    disc(g, 0, 0.8, 0.55, c);
  },
  (g, c) => {
    disc(g, -0.2, -0.2, 0.75, c);
    L(g, c, 0.34, [-1.2, -1.2], [1, 1.2]);
  },
];
const name = (s, w, h, size) => (g) => {
  plate(g, 0.1, 0.1, w - 0.2, h - 0.2, 1.6, "#e9e9e7");
  g.strokeStyle = "#c2c3c3";
  g.lineWidth = 0.25;
  g.stroke();
  g.translate(w / 2, h / 2);
  g.rotate(PI / 2);
  T(g, s, 0, 0.3, size, "#27459c", "center", 700);
};

const LABELS = [
  // plate of the left ear: power button, reset hole, two columns of lights
  [
    "panel2",
    16.4,
    36,
    12,
    (g) => {
      plate(g, 0.1, 0.1, 16.2, 35.8, 1.6, "#e6e6e4");
      disc(g, 8.2, 5.2, 3.4, "#d5281e");
      powerIcon(g, 8.2, 5.4, 1.9, "#fff");
      disc(g, 8.2, 11.4, 0.9, "#17181a");
      T(g, "RESET", 8.2, 14.4, 1.7, "#4a4c50", "center", 700);
      plate(g, 1, 16.6, 14.4, 18, 0.9, "#62666a");
      SIGNS.forEach((sign, i) => {
        g.save();
        g.translate(i % 2 ? 10.2 : 6.2, 20 + Math.floor(i / 2) * 5.6);
        sign(g, "#e8e9ea");
        g.restore();
      });
    },
  ],
  ["name826", 16.4, 36, 10, name("CSE-826", 16.4, 36, 7.6)],
  ["name847", 16.4, 55, 9, name("CSE-847", 16.4, 55, 9.6)],
  // on the rail of the fans
  [
    "strip",
    50,
    7,
    9,
    (g) => {
      R(g, 0, 0, 50, 7, "#f2d21c");
      for (const x of [4, 46]) warn(g, x, 3.6, 2.4, INK, "#f2d21c");
      T(g, "WARNING: hazardous moving parts", 25, 2.4, 2.1, INK, "center", 700);
      T(g, "Keep away from moving fan blades", 25, 4.9, 1.9, INK, "center", 600);
    },
  ],
  // on the plate over the supplies and on the box in front of them
  [
    "supply",
    34,
    15,
    7,
    (g) => {
      R(g, 0, 0, 34, 15, "#f0f0ec");
      T(g, "Power Supply", 9.6, 2.8, 2.4, INK, "center", 700);
      bars(g, 2, 5, 30, 3.4, 41);
      para(g, 2, 9.6, 28, 4, 2, "#55575b", 42);
    },
  ],
];

export const lowPrints = (add) => LABELS.forEach((l) => add(...l));
