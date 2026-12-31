// Printed things of the PowerEdge R770: labels and the artwork of the system board.
// Text on the labels is generic: no service tag, serial number, MAC or IP address anywhere.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, code2d, fanIcon, usbIcon, pulse, powerIcon, INK, GR } from "../pen.js";

const TC = "#dd4b22", // what one may take out while the server is on
  PAPER = "#deded9",
  HEAD = "#26272b",
  WH = "#eceded";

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
const round = (g, x, y, w, h, r, col, line) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (line) {
    g.strokeStyle = col;
    g.lineWidth = line;
    g.stroke();
  } else {
    g.fillStyle = col;
    g.fill();
  }
};
const turned = (g, x, y, a, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  f();
  g.restore();
};
// triangle that points left, right, up or down
const tip = (g, x, y, s, way, col) =>
  turned(g, x, y, { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[way], () =>
    poly(g, col, [-s * 0.6, -s * 0.7], [s * 0.7, 0], [-s * 0.6, s * 0.7]));
const warning = (g, x, y, s, col, ink) => {
  poly(g, col, [x, y - s], [x + s * 1.1, y + s * 0.85], [x - s * 1.1, y + s * 0.85]);
  T(g, "!", x, y + s * 0.2, s * 1.4, ink, "center", 800);
};
const cross = (g, x, y, r, col) => {
  ring(g, x, y, r, col, r * 0.16);
  L(g, col, r * 0.2, [x - r * 0.62, y], [x + r * 0.62, y]);
  L(g, col, r * 0.2, [x, y - r * 0.62], [x, y + r * 0.62]);
};

// ---- the drawings on the front cover
const ear = (g, x, y, bar) => {
  R(g, x, y, 11, 31, "#f0f0ec");
  box(g, x, y, 11, 31, INK, 0.35);
  if (bar) R(g, x + 0.4, y + 0.4, 1.7, 30.2, bar);
  round(g, x + 3.2, y + 2, 5.4, 5.4, 0.8, INK, 0.3);
  powerIcon(g, x + 5.9, y + 4.8, 1.4, INK);
  round(g, x + 4.4, y + 10.6, 3, 7, 1.5, INK, 0.4);
  round(g, x + 3.8, y + 21, 4.2, 4.2, 0.6, INK, 0.4);
  T(g, "i", x + 5.9, y + 23.2, 3, INK, "center", 700);
};
const head = (g, x, w, s) => {
  R(g, x, 0, w, 6.4, HEAD);
  T(g, s, x + 1.6, 3.4, 4.4, "#fff", "left", 600);
};
const info = (g, w, h) => {
  R(g, 0, 0, w, h, "#a9aba8");
  // lights
  R(g, 0.6, 6.4, 109.6, 56, PAPER);
  head(g, 0.6, 109.6, "LED Behavior");
  T(g, "Optional Quick Sync", 3, 10.6, 3.2, INK, "left", 500);
  L(g, "#8f928f", 0.5, [55.6, 6.4], [55.6, 62.4]);
  poly(g, "#f3f3ef", [8, 40], [8, 22], [24, 22], [24, 27], [29, 24], [31, 26], [24, 36], [24, 58], [14, 58], [14, 44]);
  L(g, INK, 0.45, [8, 48], [8, 22], [24, 22], [24, 40]);
  L(g, INK, 0.45, [14, 58], [13, 46], [18, 42], [20, 32], [23, 32], [23, 43], [27, 45], [27, 58]);
  for (const s of [0, 1])
    turned(g, 32 + s * 4.6, 36 + s * 3, 0.62 + s * Math.PI, () => poly(g, INK, [0, -7], [3, -2], [1.1, -2], [1.1, 7], [-1.1, 7], [-1.1, -2], [-3, -2]));
  turned(g, 45, 28, 0.3, () => {
    round(g, -5.4, -10.4, 10.8, 20.8, 1.8, "#f6f6f2");
    round(g, -5.4, -10.4, 10.8, 20.8, 1.8, INK, 0.5);
    for (let i = 1; i < 4; i++) {
      g.strokeStyle = INK;
      g.lineWidth = 0.6;
      g.beginPath();
      g.arc(-3, 1, i * 1.7, -0.7, 0.7);
      g.stroke();
    }
  });
  T(g, "Control Panel", 58, 10.6, 3.2, INK, "left", 500);
  ear(g, 60, 15, null);
  ear(g, 77, 15, "#1f74d0");
  ear(g, 94, 15, "#eba01c");
  T(g, "Normal", 82.6, 51, 3.2, INK, "center", 500);
  T(g, "State", 82.6, 55, 3.2, INK, "center", 500);
  T(g, "Fault", 99.6, 51, 3.2, INK, "center", 500);
  T(g, "State", 99.6, 55, 3.2, INK, "center", 500);
  // two people that lift a box
  R(g, 0.6, 64, 23, 40, "#f2cf13");
  for (const s of [-1, 1]) {
    const x = 12.2 + s * 6.4;
    dot(g, x - s * 0.6, 75.6, 1.9, "#1b1b1b");
    L(g, "#1b1b1b", 2.6, [x, 78.6], [x + s * 2.2, 85.4], [x - s * 0.8, 90], [x + s * 2, 95]);
    L(g, "#1b1b1b", 1.5, [x, 79.6], [x - s * 3.4, 84.4]);
  }
  R(g, 8, 82.4, 8.4, 6.8, "#1b1b1b");
  R(g, 24, 64, 37, 40, "#f4f4f0");
  warning(g, 28, 71.6, 2.7, "#f2cf13", "#1b1b1b");
  T(g, "CAUTION", 32, 71.8, 5.6, INK, "left", 700);
  ["Heavy chassis.", "Three person lift", "required."].forEach((s, i) => T(g, s, 26, 81 + i * 6, 4, INK, "left", 500));
  // how a drive comes out
  R(g, 61.4, 64, 48.8, 40, "#f4f4f0");
  R(g, 61.4, 64, 5.6, 40, TC);
  turned(g, 64.4, 102.6, -Math.PI / 2, () => T(g, "EDSFF Carrier Removal", 0, 0, 3.3, "#fff", "left", 700));
  for (let i = 0; i < 5; i++) {
    box(g, 88 + i * 4.3, 67, 4.3, 34, INK, 0.3);
    for (let j = 0; j < 3; j++) L(g, TC, 0.4, [88.9 + i * 4.3, 74 + j * 1.3], [90.1 + i * 4.3, 73 + j * 1.3], [91.3 + i * 4.3, 74 + j * 1.3]);
    round(g, 89 + i * 4.3, 84, 2.3, 10, 0.6, INK, 0.3);
  }
  round(g, 69, 72, 17, 21, 2, "#fff");
  round(g, 69, 72, 17, 21, 2, INK, 0.7);
  for (let i = 0; i < 4; i++) box(g, 71 + i * 3.4, 77 - i * 0.8, 3.4, 12, INK, 0.3);
  poly(g, INK, [78, 100], [82, 95.4], [82, 98.6], [87, 98.6], [87, 101.4], [82, 101.4], [82, 104]);
  // drive bays of every version
  R(g, 112, 6.4, 125.4, 97.6, PAPER);
  head(g, 112, 125.4, "Configuration and Layout");
  R(g, 115, 9.4, 2.6, 2.6, TC);
  T(g, "Hot Swap", 119, 10.8, 2.8, INK, "left", 500);
  R(g, 180, 9.4, 2.6, 2.6, "#3f8fe0");
  T(g, "Touchpoint", 184, 10.8, 2.8, INK, "left", 500);
  T(g, "Front View", 115, 17, 3, INK, "left", 600);
  box(g, 133, 27, 92, 18, INK, 0.4);
  for (const x of [128.6, 225]) {
    R(g, x, 27, 4.4, 18, "#f5f5f1");
    box(g, x, 27, 4.4, 18, INK, 0.4);
  }
  for (let i = 0; i < 5; i++) {
    R(g, 134.4 + i * 18, 28.6, 17, 14.8, "#f8f8f4");
    box(g, 134.4 + i * 18, 28.6, 17, 14.8, INK, 0.3);
    box(g, 134.4 + i * 18, 47.4, 17, 3.6, INK, 0.3);
    T(g, "SLOT " + (i + 1), 142.9 + i * 18, 49.3, 2.4, INK, "center", 500);
  }
  for (let i = 0; i < 3; i++) L(g, GR, 0.25, [227, 28 + i * 4], [231, 22 - i * 3], [206, 22 - i * 3]);
  T(g, "Configurations", 115, 63, 3, INK, "left", 600);
  [
    ["5", [1, 1, 1, 1, 1]],
    ["4", [1, 1, 0, 1, 1]],
    ["2", [1, 0, 0, 0, 1]],
    ["2", [1, 1, 0, 0, 0]],
    ["1", [1, 0, 0, 0, 0]],
  ].forEach(([n, on], j) => {
    const y = 68 + j * 6.8;
    R(g, 115, y, 3.4, 3.4, INK);
    T(g, "ABCDE"[j], 116.7, y + 1.9, 2.8, "#fff", "center", 700);
    T(g, n + "x EDSFF bay", 120, y + 1.9, 2.8, INK, "left", 500);
    on.forEach((q, i) => {
      R(g, 144.4 + i * 18, y - 0.6, 16.6, 4.6, q ? TC : "#c3c4c1");
      if (q) T(g, "Bay " + i, 152.7 + i * 18, y + 1.8, 2.6, "#fff", "center", 600);
    });
  });
  // the tag one pulls out of the front
  R(g, 239, 6.4, w - 239.6, 97.6, PAPER);
  head(g, 239, w - 239.6, "Express Service Tag");
  poly(g, "#f6f6f2", [244, 22], [262, 14], [276, 18], [262, 30]);
  L(g, INK, 0.45, [244, 22], [262, 14], [276, 18], [262, 30], [244, 22]);
  poly(g, "#a9aba8", [254, 34], [266, 26], [274, 32], [262, 42]);
  L(g, INK, 0.45, [270, 24], [290, 12]);
  L(g, INK, 0.45, [274, 31], [290, 22]);
  box(g, 248, 36, 15, 15, INK, 0.6);
  code2d(g, 249, 37, 13, 21, 77, "#111", "#f6f6f2");
  T(g, "Features:", 244, 62, 3.4, INK, "left", 700);
  ["Service Tag", "Express Service Code", "Network addresses", "Scan for videos and", "documentation for", "this device"].forEach((s, i) => {
    if (i < 4) dot(g, 245, 67.6 + i * 5.2, 0.5, INK);
    T(g, s, 247, 67.6 + i * 5.2, 3, INK, "left", 500);
  });
  box(g, 0.5, 0.5, w - 1, h - 1, "#5e6062", 0.6);
};

/** The label on the cage of a power supply; the slot above it is on its left or on its right. */
const cage = (riser, slot, way) => (g, w, h) => {
  R(g, 0, 0, w, h, "#c6c8c8");
  R(g, 0, h - 70, w, 70, "#f4f4f1");
  for (const [y, s] of [
    [h - 38, "60mm PSU"],
    [h - 1.4, "73.5mm PSU"],
  ]) {
    R(g, 0.8, y - 32, 5, 32, HEAD);
    turned(g, 3.4, y - 1.4, -Math.PI / 2, () => T(g, s, 0, 0, 3.5, "#fff", "left", 700));
  }
  // a hand that takes the cage off its hooks
  for (const [x, y] of [
    [22, h - 62],
    [44, h - 62],
    [22, h - 26],
  ]) {
    turned(g, x + 6, y + 12, -0.5, () => {
      R(g, -7, -9, 14, 19, "#e3e4e1");
      box(g, -7, -9, 14, 19, INK, 0.35);
      for (let i = 0; i < 3; i++) L(g, GR, 0.3, [-7, -4 + i * 5], [7, -4 + i * 5]);
    });
    L(g, INK, 1, [x + 12, y + 4], [x + 15, y + 9], [x + 12.4, y + 13]);
    ring(g, x - 2, y, 1.8, INK, 0.35);
    T(g, "12"[x > 30 ? 1 : 0], x - 2, y + 0.1, 2.4, INK, "center", 600);
  }
  turned(g, w - 5, h - 4, -Math.PI / 2, () => T(g, "PSU cage adapters MUST be installed", 0, 0, 3.1, INK, "left", 500));
  box(g, 9, 3, 24, 7.6, INK, 0.45);
  T(g, "RISER " + riser, 21, 7, 5.2, INK, "center", 500);
  T(g, "SLOT " + slot, 49, 7, 5.6, INK, "center", 500);
  tip(g, way === "right" ? 62 : 37, 7, 2, way, INK);
};

/** The black strips between the slots on the back: [name, column, name, name under it]. */
const slots = (a, b, c, side) => (g, w, h) => {
  const K = "#1a1b1d";
  R(g, 0, 0, 14, 7.4, K);
  R(g, 8, 4, w - 8, 2.8, K);
  R(g, w - 8.4, 0, 8.4, 7.4, K);
  T(g, a, 4, 3.4, 4.4, WH, "center", 500);
  tip(g, 9.4, 3.2, 1.7, "up", WH);
  tip(g, w - 6.4, 4.2, 1.6, "down", WH);
  T(g, b, w - 2.6, 4.2, 4.4, WH, "center", 500);
  const x = side === "left" ? 0 : w - 8.4;
  R(g, x, 7, 8.4, h - 7, K);
  if (c) {
    T(g, c, x + 4.6, h - 6.4, 4.4, WH, "center", 500);
    tip(g, x + 4.6, h - 2, 1.6, "down", WH);
  }
  T(g, "GEN 5", 21, 5.6, 2.3, WH, "center", 500);
};

export function prints(add) {
  add("info", 295.5, 104.5, 6, info);
  add("reg", 88, 32, 6, (g, w, h) => {
    R(g, 0, 0, w, h, "#47494c");
    const C = "#d9dadb";
    para(g, 2, 2, 33, 12, 7, C, 3);
    para(g, 52, 2, 34, 27, 14, C, 5);
    para(g, 2, 23, 24, 7, 4, C, 7);
    ring(g, 43, 16, 6, C, 0.7);
    round(g, 40.4, 12.4, 5.2, 7, 0.6, C, 0.6);
    L(g, C, 0.7, [38.8, 11.8], [47.2, 20.2]);
    warning(g, 30.6, 19, 2.4, C, "#47494c");
    round(g, 26, 23.4, 9, 6, 0.6, C, 0.5);
    T(g, "Regulatory information", 2, 18.4, 2.6, C, "left", 600);
  });

  // ---- drives and front
  add("strip", 6.2, 50, 16, (g) => {
    const C = "#d6d8da";
    turned(g, 3.1, 3, Math.PI / 2, () => T(g, "SSD", 0, 0, 3.5, C, "left", 600));
    for (const y of [19.6, 27]) {
      dot(g, 3.1, y, 0.8, "#0a0b0c");
      ring(g, 3.1, y, 0.8, "#5a5d61", 0.2);
    }
    turned(g, 3.1, 23.3, Math.PI / 2, () => pulse(g, 0, 0, 1.8, C));
    poly(g, "#1f2023", [1, 31.6], [5.2, 31.6], [5.2, 45], [4.2, 46.4], [2, 46.4], [1, 45]);
    L(g, "#5b5e63", 0.22, [1, 31.6], [5.2, 31.6], [5.2, 45], [4.2, 46.4], [2, 46.4], [1, 45], [1, 31.6]);
    turned(g, 3.1, 39, Math.PI / 2, () => T(g, "6.40TB", 0, 0, 3.5, C, "center", 600));
  });
  add("chev", 6, 8.4, 16, (g) => {
    for (let i = 0; i < 3; i++) L(g, "#f2662f", 1.05, [0.5, 3.6 + i * 2.1], [3, 1.1 + i * 2.1], [5.5, 3.6 + i * 2.1]);
  });
  add("sill0", 82, 3.4, 10, (g) => {
    for (let i = 0; i < 8; i++) T(g, String(i), 3.6 + i * 10.2, 1.8, 2.5, "#2a2b2e", "center", 600);
  });
  add("sill8", 20, 3.4, 10, (g) => {
    T(g, "8", 3.6, 1.8, 2.5, "#2a2b2e", "center", 600);
    T(g, "9-15", 13, 1.8, 2.5, "#2a2b2e", "center", 600);
    tip(g, 17.6, 1.7, 0.9, "right", "#2a2b2e");
  });
  add("tag", 62, 6.4, 12, (g) => {
    T(g, "R770", 3, 3.2, 3.4, "#2b2c2f", "left", 700);
    T(g, "PowerEdge", 59, 3.2, 3, "#2b2c2f", "right", 700);
    round(g, 23, 4.4, 15, 0.9, 0.4, "#63a9f2");
  });
  add("usb", 6, 3.4, 20, (g) => usbIcon(g, 2.7, 1.7, 1.8, INK));
  add("dp", 3.4, 3.4, 20, (g) => {
    L(g, INK, 0.55, [0.7, 3], [0.7, 0.6], [2, 0.6], [2.8, 1.4], [2, 2.3], [1.5, 2.3], [1.5, 1.4]);
  });
  add("power", 6, 6, 20, (g) => powerIcon(g, 3, 3.1, 1.9, "#25a544"));
  add("wrench", 3.4, 3.4, 20, (g) => {
    L(g, INK, 0.5, [0.7, 2.7], [2.1, 1.3]);
    L(g, INK, 0.45, [1.9, 0.6], [1.9, 1.5], [2.8, 1.5]);
  });
  add("id", 5, 5, 20, (g) => T(g, "i", 2.5, 2.7, 4.4, INK, "center", 800));

  // ---- behind the drives
  for (const n of [1, 5])
    add("bay" + n, 34, 9, 10, (g) => {
      round(g, 0.4, 0.4, 33.2, 8.2, 1, "#4b4d51");
      dot(g, 4.4, 5.4, 1.6, WH);
      ring(g, 4.4, 3.4, 1.1, WH, 0.5);
      T(g, "SLOT " + n, 19.4, 4.8, 6.2, WH, "center", 600);
    });
  for (const n of [2, 3, 4])
    add("floor" + n, 22, 7, 10, (g) => {
      box(g, 0.6, 0.6, 16, 5.8, "#26272a", 0.4);
      T(g, "SLOT " + n, 8.6, 3.6, 3.9, "#26272a", "center", 500);
      tip(g, 19.6, 3.5, 1.4, "down", "#26272a");
    });
  add("cloth", 9, 9, 11, (g) => {
    R(g, 0, 0, 9, 9, "#f0f0ec");
    code2d(g, 0.8, 0.8, 4, 13, 21, "#222", "#f0f0ec", false);
    para(g, 5.4, 1, 3, 7, 5, "#3a3c40", 22);
    para(g, 0.8, 5.6, 4, 2.6, 2, "#3a3c40", 23);
  });
  add("white", 14, 11, 10, (g) => {
    R(g, 0, 0, 14, 11, "#f1f1ed");
    code2d(g, 1, 1, 5.4, 15, 32, "#17181a", "#f1f1ed", false);
    para(g, 7.4, 1.2, 5.8, 8.6, 5, "#2c2e32", 31);
    para(g, 1, 7.4, 5.4, 2.6, 2, "#2c2e32", 33);
  });

  // ---- fans
  for (let i = 1; i <= 6; i++)
    add("f" + i, 14, 5.6, 14, (g) => {
      fanIcon(g, 3.6, 2.8, 2.3, "#1b1c1e");
      T(g, String(i), 9.4, 2.9, 5, "#1b1c1e", "center", 500);
    });
  add("lid", 42, 46, 8, (g) => {
    const K = "#08090a";
    L(g, K, 0.5, [21, 1.6], [25, 8.6], [17, 8.6], [21, 1.6]);
    fanIcon(g, 21, 6, 1.6, K);
    poly(g, K, [21, 10.6], [28, 18.4], [24, 18.4], [24, 27.6], [18, 27.6], [18, 18.4], [14, 18.4]);
    fanIcon(g, 21, 23, 2.4, "#2d2e31");
    T(g, "AIRFLOW", 21, 32.6, 4.4, K, "center", 600);
    R(g, 1.4, 38.2, 27.4, 5.6, "#cfae63");
    warning(g, 4.6, 41.2, 1.7, "#1b1b1b", "#cfae63");
    T(g, "HIGH", 17.6, 39.9, 2.2, "#1b1b1b", "center", 600);
    T(g, "PERFORMANCE", 17.6, 42.3, 2.2, "#1b1b1b", "center", 600);
    box(g, 29.2, 38.4, 10.2, 5.2, "#cfae63", 0.4);
    T(g, "Gold", 34.3, 39.9, 2.3, "#dcbd74", "center", 700);
    T(g, "Grade", 34.3, 42.2, 2.3, "#dcbd74", "center", 700);
  });
  add("access", 40, 5, 10, (g) => {
    T(g, "Cable Access", 20, 2.7, 2.7, "#c9cbce", "center", 600);
    tip(g, 36, 2.6, 1.4, "right", "#c9cbce");
  });

  // ---- cages and risers
  for (const n of [1, 3, 5])
    add("deck" + n, 40, 7, 8, (g) => {
      tip(g, 3, 3.6, 1.8, "up", "#08090a");
      T(g, "RISER " + n, 22, 3.7, 6.4, "#08090a", "center", 500);
    });
  add("cage9", 63, 89, 7, cage(4, 9, "right"));
  add("cage3", 63, 89, 7, cage(2, 3, "left"));
  add("door", 60, 86, 6, (g, w, h) => {
    R(g, 0, 0, w, h, "#f3f3ef");
    R(g, 0, h - 6, w, 6, "#c4c6c5");
    turned(g, w - 2, h - 3, Math.PI, () => T(g, "OCP Removal", 0, 0, 3.8, INK, "left", 600));
    for (const [y, n] of [
      [4, "2"],
      [43, "1"],
    ]) {
      poly(g, "#e2e3e0", [8, y + 8], [34, y + 2], [54, y + 22], [26, y + 32]);
      L(g, INK, 0.4, [8, y + 8], [34, y + 2], [54, y + 22], [26, y + 32], [8, y + 8]);
      poly(g, "#aeb1b1", [18, y + 11], [34, y + 7], [44, y + 19], [28, y + 24]);
      for (let i = 0; i < 7; i++) L(g, GR, 0.3, [10 + i * 3, y + 10 + i * 3.2], [4 + i * 3, y + 14 + i * 3.2]);
      poly(g, INK, [46, y + 6], [50, y + 11], [43, y + 11]);
      ring(g, 56, y + 30, 1.8, INK, 0.4);
      T(g, n, 56, y + 30.2, 2.6, INK, "center", 600);
    }
  });
  for (const n of [3, 4])
    add("riser" + n, 44, 10.4, 10, (g) => {
      R(g, 0, 0, 44, 10.4, "#141517");
      T(g, "RISER " + n, 22, 5.4, 8, "#f2f3f3", "center", 600);
    });

  // ---- back
  add("s12", 116, 20, 9, slots("1", "2", "3", "right"));
  add("s45", 116, 20, 9, slots("4", "5", "", "left"));
  add("s78", 116, 20, 9, slots("7", "8", "9", "left"));
  add("gen", 100, 3.4, 9, (g, w, h) => {
    R(g, 0, 0, w, h, "#1a1b1d");
    T(g, "GEN 5", 34, 1.8, 2.5, WH, "center", 500);
  });
  const K = "#232427";
  add("n6", 5, 10, 14, (g) => {
    T(g, "6", 2.5, 3, 5, K, "center", 500);
    tip(g, 2.5, 7.6, 1.7, "right", K);
  });
  add("n10", 8, 13, 14, (g) => {
    tip(g, 3.4, 1.6, 1.4, "up", K);
    T(g, "9", 3.4, 5, 4.2, K, "center", 500);
    T(g, "10", 2.9, 9.8, 4.2, K, "center", 500);
    tip(g, 6.8, 9.6, 1.3, "right", K);
  });
  add("m2", 15, 5, 14, (g) => {
    tip(g, 1.6, 2.5, 1.4, "left", K);
    T(g, "1", 4.4, 2.6, 4, K, "center", 500);
    box(g, 8.8, 0.7, 3, 3.6, K, 0.35);
    T(g, "0", 10.3, 2.6, 3.4, K, "center", 600);
    tip(g, 13.6, 2.5, 1.4, "right", K);
  });
  for (const n of [1, 2])
    add("psu" + n, 5, 9, 14, (g) => {
      box(g, 0.9, 0.6, 3.2, 3.2, K, 0.35);
      L(g, K, 0.4, [2.9, 1], [2, 2.3], [3, 2.3], [2.1, 3.5]);
      T(g, String(n), 2.5, 6.6, 4.4, K, "center", 500);
    });
  add("mon", 6, 3, 16, (g) => {
    box(g, 1.7, 0.5, 2.6, 2, K, 0.3);
    L(g, K, 0.3, [0.8, 0.4], [0.8, 2.6]);
    L(g, K, 0.3, [5.2, 0.4], [5.2, 2.6]);
  });
  add("ss", 3.4, 9, 16, (g) =>
    turned(g, 1.7, 8.4, -Math.PI / 2, () => {
      T(g, "SS", 0, 0, 2.6, K, "left", 700);
      usbIcon(g, 5.6, 0, 1.7, K);
    }));
  add("idrac", 3, 9.4, 16, (g) => turned(g, 1.5, 4.7, -Math.PI / 2, () => T(g, "iDRAC", 0, 0, 2.5, K, "center", 600)));
  add("idled", 3.4, 3.4, 18, (g) => {
    dot(g, 1.7, 1.7, 1.4, K);
    T(g, "i", 1.7, 1.8, 2.3, "#d9dadb", "center", 800);
  });
  add("boot", 22, 9, 14, (g) => {
    const C = "#b9bcc0";
    R(g, 0, 0, 14, 9, "#151618");
    round(g, 3, 3, 1.9, 2.6, 0.7, C, 0.35);
    L(g, C, 0.25, [3, 4], [4.9, 4]);
    pulse(g, 9.4, 4.4, 1.7, C);
    T(g, "480", 18, 3, 3.4, C, "center", 600);
    T(g, "GB", 18, 6.4, 3.2, C, "center", 600);
  });
  add("watt", 6.4, 17, 14, (g) => {
    round(g, 0, 0, 6.4, 17, 0.5, "#111214");
    turned(g, 3.3, 8.5, -Math.PI / 2, () => T(g, "1500W", 0, 0, 4.4, "#f4f4f2", "center", 700));
  });

  // ---- cards
  add("film", 34, 30, 10, (g) => {
    R(g, 0, 0, 34, 30, "rgba(0,0,0,0)");
    for (const [x, y] of [
      [3, 26],
      [30, 26],
    ])
      cross(g, x, y, 1.8, WH);
    ring(g, 17, 17, 2.4, WH, 0.6);
    for (const [x, y, q] of [
      [2.4, 2.4, "up"],
      [31, 2.4, "up"],
    ])
      tip(g, x, y, 1.6, q, WH);
  });
  const patch = (name, w, h, s, size) =>
    add(name, w, h, 11, (g) => {
      R(g, 0, 0, w, h, "#e4ebe4");
      T(g, s, w / 2, h / 2 + 0.15, size, "#164f2f", "center", 600);
    });
  patch("fscp", 13, 4.6, "fSCP", 3.8);
  patch("mng", 20, 4.4, "MNG USB1", 3.4);
}

// ---- the system board
/** Hold-down screws of the board: [x, z]. */
export const SCREWS = [
  [90, 236],
  [170, 236],
  [231, 233],
  [305, 236],
  [368, 236],
  [336, 564],
  [198, 570],
];

export function board(spec) {
  const mb = spec.parts.find((p) => p.type === "mainboard")?.opt;
  if (!mb) return null;
  const xs = mb.outline.map((p) => p[0]),
    zs = mb.outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0,
    S = 2048 / Math.max(w, h);
  return pcbCanvas(Math.round(w * S), Math.round(h * S), 77, {
    base: "#13804a",
    trace: "rgba(66,178,112,.4)",
    dense: 1.8,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W = "rgba(236,244,236,.92)";
      // white patch with green letters, as on this generation of boards
      const patch = (s, x, z, turn = 0, size = 3) =>
        turned(g, X(x), Y(z), (-Math.PI / 2) * turn, () => {
          const q = s.length * size * 0.62 + 1.6;
          R(g, -q / 2, -size * 0.72, q, size * 1.44, W);
          T(g, s, 0, 0.1, size, "#0f6338", "center", 600);
        });
      const word = (s, x, z, size, turn = 0) =>
        turned(g, X(x), Y(z), (-Math.PI / 2) * turn, () => T(g, s, 0, 0, size, W, "center", 600));
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W, lw);
      for (const p of spec.parts) {
        if (p.type === "dimm") {
          const x = p.pos[0] + p.size[0] / 2;
          fr(x - 3.1, 438.4, 6.2, 3.6, 0.22);
          word(p.tag, x, 440.2, 2.4);
        }
      }
      for (const [s, x, z, t] of [
        ["SL9", 113, 455, 0],
        ["SL11", 126, 482, 1],
        ["SL12", 126, 462, 1],
        ["SL13", 164, 486, 1],
        ["SL14", 164, 464, 1],
        ["SL15", 246, 497, 1],
        ["SL16", 246, 464, 1],
        ["SL17", 294, 500, 1],
        ["SL18", 294, 478, 1],
        ["SL10", 317, 474, 0],
        ["SL19", 327, 494, 1],
        ["SL20", 327, 464, 1],
        ["PWR11", 142, 521, 0],
        ["PWR13", 180, 521, 0],
        ["PWR15", 246, 526, 0],
        ["PWR18", 306, 530, 0],
        ["PWR20", 322, 540, 0],
        ["USB", 105, 499, 1],
        ["PDB", 118, 531, 1],
        ["SL21_DST", 146, 549, 0],
        ["OCP_A1", 120, 566, 0],
        ["BOSS", 201, 562, 0],
        ["DC-SCM", 318, 566, 0],
        ["PSU1", 341, 508, 1],
        ["PSU2", 97, 524, 1],
      ])
        patch(s, x, z, t);
      fr(258, 447, 26, 23, 0.4);
      word("HPM", 271, 464, 5);
      word("2 × LGA4710", 271, 458, 3);
      word("32 × DDR5", 271, 453, 3);
      fr(152, 449, 14, 7, 0.3);
      // rows of bare pads
      g.fillStyle = "rgba(214,206,160,.9)";
      for (const [x, z, n, m, a, b] of [
        [100, 528, 9, 2, 1.9, 3.6],
        [214, 552, 10, 2, 1.7, 3],
        [92, 470, 3, 6, 3, 2],
        [186, 542, 12, 3, 1.5, 3],
        [302, 545, 5, 4, 2, 2],
      ])
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.fillRect(X(x + i * a), Y(z + j * b), 0.9, 1.9);
      for (const [x, z] of [...SCREWS, ...(mb.posts || [])]) dot(g, X(x), Y(z), 4.6, "#c98a5c");
      g.restore();
    },
  });
}
