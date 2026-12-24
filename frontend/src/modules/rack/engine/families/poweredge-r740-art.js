// Printed things of the PowerEdge R740 and R740xd: labels and the artwork of the system board.
// Text on the labels is generic: no service tag, serial number, MAC or IP address anywhere.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, code2d, bars, fanIcon, usbIcon, pulse, powerIcon, INK, GR } from "../pen.js";

const TC = "#dd4b22", // what one may take out while the server is on
  PAPER = "#dcddd9",
  HEAD = "#1b1c1f",
  WH = "#e9ebec";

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

// ---- the labels on the front cover: a dark strip on the left with the title, the drawings beside it
const sheet = (g, w, h, title) => {
  R(g, 0, 0, w, h, HEAD);
  R(g, 11, 1, w - 16, h - 2, PAPER);
  turned(g, 3.6, h / 2, -Math.PI / 2, () => T(g, title, 0, 0, 3.7, "#fff", "center", 700));
  turned(g, 8.4, h - 2, -Math.PI / 2, () => T(g, "Service Information", 0, 0, 2.2, "#c9cacc", "left", 500));
};
const lights = (g, w, h) => {
  sheet(g, w, h, "Front and Rear Panel System LEDs");
  const c = 11 + (w - 16) / 2;
  R(g, 11, 1, w - 16, 5.6, "#c4c6c4");
  T(g, "LED Behavior", c, 4, 3.2, INK, "center", 700);
  box(g, 14, 8.4, w - 22, 3.4, INK, 0.25);
  T(g, "System Status", c, 10.2, 2.2, INK);
  [
    ["OK", "#2f93cf", 17],
    ["Fault", "#c99a1e", 32],
  ].forEach(([s, col, y]) => {
    T(g, s, c, y, 2.4, INK, "center", 600);
    para(g, c - 5, y + 2.4, 10, 1.2, 1, GR, y);
    box(g, 16, y + 5, w - 26, 3, INK, 0.25);
    R(g, c - 9, y + 5.2, 18, 2.6, col);
  });
  L(g, GR, 0.3, [11, 44], [w - 5, 44]);
  for (let i = 0; i < 5; i++) i % 2 ? pulse(g, 18 + i * 7, 49, 1.5, INK) : box(g, 16.6 + i * 7, 47.6, 2.8, 2.8, INK, 0.4);
  box(g, 14, 53, w - 22, 3.4, INK, 0.25);
  T(g, "Quick Sync", c, 54.8, 2.2, INK);
  // a hand that brings a telephone near
  poly(g, "#f2f2ee", [13, 62], [22, 58], [27, 66], [20, 82], [13, 84]);
  L(g, INK, 0.4, [22, 58], [27, 66], [20, 82]);
  turned(g, 36, 86, -0.25, () => {
    round(g, -14, -6, 28, 12, 2, "#f2f2ee");
    round(g, -14, -6, 28, 12, 2, INK, 0.4);
    code2d(g, 0, -4, 8, 21, 7, "#111", "#f2f2ee");
  });
  for (const [x, y, d] of [
    [27, 60, 1],
    [34, 76, -1],
  ])
    L(g, INK, 1.1, [x, y], [x + 4, y + 12 * d], [x + 1.4, y + 9 * d], [x + 4, y + 12 * d], [x + 5.4, y + 8 * d]);
  para(g, 14, h - 7, w - 22, 4, 3, GR, 11);
};
const drives = (g, w, h, sff) => {
  sheet(g, w, h, "Configuration and Layout");
  const a = 14,
    b = w - 22;
  R(g, 11, 1, w - 16, 5.6, "#c4c6c4");
  T(g, "Hard Drive Layout", a + b / 2, 4, 3.2, INK, "center", 700);
  R(g, a, 9, 2, 2, TC);
  T(g, "Hot Swap", a + 3.4, 10.2, 2.2, INK, "left", 500);
  T(g, "Front", a, 15.4, 2.4, INK, "left", 700);
  box(g, a, 18, b, 38, INK, 0.3);
  if (sff) {
    for (let i = 0; i < 16; i++) {
      R(g, a + 0.8 + i * 1.72, 19, 1.4, 36, TC);
      if (i % 2 === 0) T(g, String(i), a + 1.5 + i * 1.72, 53, 1.3, "#fff");
    }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) R(g, a + 30 + i * 1.9, 30 + j * 2.6, 1.3, 1.9, "#8d9092");
  } else
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        R(g, a + 0.8 + (i * (b - 0.8)) / 4, 19 + j * 12.2, b / 4 - 1, 11.4, TC);
        T(g, String(j * 4 + i), a + b / 8 + (i * b) / 4, 25 + j * 12.2, 3, "#fff", "center", 700);
      }
  para(g, a, 58, b, 4.4, 3, GR, 12);
  L(g, GR, 0.3, [11, 66], [w - 5, 66]);
  T(g, "Rear", a, 69.4, 2.4, INK, "left", 700);
  box(g, a, 72, b, 18, INK, 0.3);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(g, a + 1 + (i * b) / 3, 73 + j * 3.6, b / 3 - 2, 2.8, "#9da0a2");
  for (const q of [0.6, 0.8]) R(g, a + b * q, 81, b * 0.18, 8, TC);
  for (let i = 0; i < 5; i++) R(g, a + 1.4 + i * 4, 84.6, 3, 4, "#fff");
  para(g, a, 92, b, 5, 3, GR, 14);
  for (let i = 0; i < 2; i++) {
    const x = a + (i * b) / 2;
    R(g, x, 100, b / 2 - 1, h - 104, "#cbccc8");
    poly(g, "#8d8f90", [x + 2, 108], [x + 12, 112], [x + 12, 115], [x + 2, 111]);
    poly(g, "#f3f2ee", [x + 2, 108], [x + 10, 104], [x + 18, 107], [x + 12, 112]);
    L(g, INK, 0.6, [x + 13, 104], [x + 17, 101.6]);
  }
};
const quick = (g, w, h) => {
  sheet(g, w, h, "Quick Links");
  poly(g, "#f2f2ee", [16, 12], [30, 8], [34, 26], [20, 30]);
  L(g, INK, 0.5, [16, 12], [30, 8], [34, 26], [20, 30], [16, 12]);
  code2d(g, 20, 13, 9, 21, 77, "#111", "#f2f2ee");
  poly(g, "#c9cac6", [30, 24], [44, 20], [54, 34], [40, 44], [32, 34]);
  L(g, INK, 0.5, [30, 24], [44, 20], [54, 34]);
  para(g, 14, h - 16, w - 22, 5, 3, GR, 5);
  R(g, 11, h - 8, w - 16, 7, "#c4c6c4");
  T(g, "Quick Resource Locator", 11 + (w - 16) / 2, h - 4.4, 3, INK, "center", 700);
};

export function prints(add) {
  add("none", 2, 2, 4, () => null);
  add("led", 63, 102, 6, lights);
  add("cfgl", 63, 121, 6, (g, w, h) => drives(g, w, h, false));
  add("cfgs", 63, 121, 6, (g, w, h) => drives(g, w, h, true));
  add("qrl", 63, 61, 6, quick);
  add("arrow", 8, 12, 12, (g) => {
    poly(g, WH, [4, 1.4], [7, 5], [5.2, 5], [5.2, 10.6], [2.8, 10.6], [2.8, 5], [1, 5]);
  });

  // ---- front panel
  add("status", 4, 30, 18, (g) => {
    const c = g.createLinearGradient(0, 2, 0, 28);
    c.addColorStop(0, "#1d6fd8");
    c.addColorStop(0.28, "#3aa5ff");
    c.addColorStop(0.5, "#55b6ff");
    c.addColorStop(0.62, "#dfeeff");
    c.addColorStop(1, "#ffffff");
    round(g, 0.5, 0.5, 3, 29, 1, "#0c0d0e");
    round(g, 0.9, 6.4, 2.2, 17.4, 0.6, c);
    L(g, WH, 0.3, [1.2, 3.6], [2, 2.6], [2.8, 3.6]);
    box(g, 1.2, 25.6, 1.6, 1.6, WH, 0.25);
  });
  add("signs", 4, 34, 18, (g) => {
    const G = "#a9acaf";
    box(g, 1, 2, 2, 2.4, G, 0.3);
    pulse(g, 2, 10, 1.1, G);
    L(g, G, 0.3, [2, 15], [2, 19]);
    dot(g, 2, 19, 0.7, G);
    L(g, G, 0.35, [2.4, 23], [1.2, 25.4], [2.8, 25.4], [1.6, 27.8]);
    box(g, 0.9, 31, 2.2, 1.7, G, 0.3);
  });
  add("power", 6, 6, 22, (g) => powerIcon(g, 3, 3.1, 1.9, "#37d13c"));
  add("mon", 4, 3, 22, (g) => {
    box(g, 0.9, 0.5, 2.2, 1.6, WH, 0.28);
    L(g, WH, 0.28, [0.4, 0.5], [0.4, 2.2]);
    L(g, WH, 0.28, [3.6, 0.5], [3.6, 2.2]);
  });
  add("usb3", 7, 3.4, 20, (g) => {
    usbIcon(g, 4.4, 1.7, 1.6, WH);
    T(g, "SS", 1.4, 1.8, 1.9, WH, "center", 700);
  });
  add("usb2", 6, 3, 20, (g) => usbIcon(g, 2.6, 1.5, 1.6, WH));
  add("wrench", 3, 3, 24, (g) => {
    L(g, WH, 0.45, [0.6, 2.4], [1.75, 1.25]);
    L(g, WH, 0.4, [1.6, 0.5], [1.6, 1.4], [2.5, 1.4]);
  });
  // processor badge on the right ear, without a maker
  add("badge", 16, 16, 16, (g) => {
    round(g, 0, 0, 16, 16, 1, "#1470b5");
    round(g, 1, 1, 14, 14, 0.7, "#5fb0e6");
    round(g, 1, 9.4, 14, 5.6, 0.7, "#0d5c9c");
    box(g, 5.6, 2.6, 4.8, 4.8, "#f3f7fa", 0.6);
    for (let i = 0; i < 3; i++) {
      R(g, 6.3 + i * 1.5, 1.5, 0.5, 0.8, "#f3f7fa");
      R(g, 6.3 + i * 1.5, 7.7, 0.5, 0.8, "#f3f7fa");
    }
    T(g, "2 × CPU", 8, 12.4, 2.6, "#f3f7fa", "center", 700);
  });

  // ---- drives
  add("act35", 5, 18, 16, (g) => {
    pulse(g, 2.5, 4.4, 1.7, "#3fdc45");
    round(g, 1.4, 12.2, 2.2, 2.8, 0.7, "#3fdc45", 0.4);
    L(g, "#3fdc45", 0.3, [1.4, 13.2], [3.6, 13.2]);
  });
  add("act25", 14, 4, 16, (g) => {
    round(g, 2.4, 0.9, 1.9, 2.3, 0.6, "#3fdc45", 0.36);
    L(g, "#3fdc45", 0.26, [2.4, 1.7], [4.3, 1.7]);
    pulse(g, 10.6, 2, 1.3, "#3fdc45");
  });
  const size = (rows) => (g, w, h) => {
    const p = h / (rows.length + 0.2);
    rows.forEach((s, i) => T(g, s, 0.5, p * (i + 0.6), p * (i ? 0.72 : 0.95), "#b6b9bc", "left", 600));
  };
  add("lff", 13, 12, 14, size(["4TB", "SAS", "7.2K"]));
  add("sff", 10, 11, 14, size(["1.2TB", "SAS", "10K"]));
  add("nums", 284, 4, 7, (g) => {
    for (let i = 0; i < 16; i++) {
      const x = 8.1 + i * 17.75;
      poly(g, "#1a1b1d", [x - 2.4, 0.9], [x - 1, 3.1], [x - 3.8, 3.1]);
      T(g, String(i), x + 1.4, 2.1, 3, "#1a1b1d", "center", 700);
    }
  });

  // ---- fans
  add("air", 26, 24, 10, (g) => {
    round(g, 0.2, 0.2, 25.6, 23.6, 1, "#141517");
    poly(g, "#f4f4f2", [8.4, 2], [14.4, 8.4], [11.6, 8.4], [11.6, 15.6], [5.2, 15.6], [5.2, 8.4], [2.4, 8.4]);
    fanIcon(g, 8.4, 12, 2.3, "#141517");
    T(g, "AIRFLOW", 8.6, 20, 3.4, "#f4f4f2", "center", 700);
    R(g, 17.6, 2, 6.8, 6.2, "#f0c419");
    poly(g, "#1a1a1a", [21, 2.8], [23.6, 7.4], [18.4, 7.4]);
    T(g, "!", 21, 6, 3, "#f0c419", "center", 800);
    R(g, 17.6, 8.8, 6.8, 6.2, "#f4f4f2");
    fanIcon(g, 21, 12, 1.9, "#1a1a1a");
    L(g, "#1a1a1a", 0.5, [18.6, 13.6], [23.4, 10.2]);
  });
  for (let i = 1; i <= 6; i++)
    add("f" + i, 12, 4.6, 16, (g) => {
      fanIcon(g, 3.4, 2.3, 1.9, "#1b1c1e");
      T(g, String(i), 8.4, 2.4, 4, "#1b1c1e", "center", 700);
    });
  add("hub", 24, 24, 11, (g) => {
    g.beginPath();
    g.arc(12, 12, 11.8, 0, 7);
    g.clip();
    R(g, 0, 0, 24, 24, "#e3e4e4");
    poly(g, "#1a1b1d", [12, 2.4], [15.4, 8], [8.6, 8]);
    T(g, "DC BRUSHLESS", 12, 10.4, 1.9, "#1a1b1d");
    T(g, "12 V", 12, 13.6, 2.6, "#1a1b1d");
    para(g, 6, 16, 12, 4, 3, "#33353a", 6);
  });

  // ---- cards and cage
  add("cage", 11, 118, 8, (g) => {
    R(g, 0, 0, 11, 118, "#0f1012");
    turned(g, 4, 59, -Math.PI / 2, () =>
      T(g, "Release the latch at the rear of the chassis before", 0, 0, 3.2, "#e6e7e7", "center", 600));
    turned(g, 7.8, 59, -Math.PI / 2, () =>
      T(g, "removing the PCIe card from slot 8", 0, 0, 3.2, "#e6e7e7", "center", 600));
  });
  add("ssd", 40, 19, 11, (g) => {
    R(g, 0, 0, 40, 19, "#f2f2ee");
    T(g, "M.2 SATA SSD", 1.6, 2.8, 2.7, "#17181a", "left", 700);
    T(g, "240 GB  6 Gb/s", 1.6, 6.2, 2.2, "#17181a", "left", 600);
    para(g, 1.6, 8.6, 22, 5, 4, "#3a3c40", 21);
    bars(g, 1.6, 14.8, 22, 2.8, 22);
    code2d(g, 28, 2, 9, 19, 23, "#17181a", "#f2f2ee", false);
    T(g, "CE", 32, 15, 4, "#17181a");
  });
  for (const i of [0, 1])
    add("m" + i, 12, 4, 14, (g) => {
      R(g, 0, 0, 12, 4, "#e9eee8");
      T(g, "SLOT" + i, 6, 2.1, 2.9, "#123a22", "center", 700);
    });
  add("white", 16, 12, 11, (g) => {
    R(g, 0, 0, 16, 12, "#f1f1ed");
    para(g, 1, 1.2, 8, 9, 5, "#2c2e32", 31);
    code2d(g, 10, 1.6, 5, 15, 32, "#17181a", "#f1f1ed", false);
    para(g, 10, 8, 5, 2.6, 2, "#2c2e32", 33);
  });
  add("ce", 22, 40, 9, (g) => {
    R(g, 0, 0, 22, 40, "#f1f1ed");
    T(g, "CE", 5, 5, 6, "#17181a", "center", 700);
    box(g, 11, 2, 8, 6, "#17181a", 0.5);
    para(g, 2, 11, 18, 10, 6, "#2c2e32", 41);
    bars(g, 2, 24, 18, 5, 42);
    code2d(g, 2, 31, 7, 17, 43, "#17181a", "#f1f1ed", false);
    para(g, 11, 31, 9, 6, 4, "#2c2e32", 44);
  });
  for (const i of [1, 2, 3])
    add("riser" + i, 24, 6, 11, (g) => T(g, "RISER " + i, 12, 3.1, 4.6, WH, "center", 700));

  // ---- back
  for (let i = 1; i <= 8; i++) add("n" + i, 4, 4.6, 18, (g) => T(g, String(i), 2, 2.4, 4.4, "#2a2c2f", "center", 600));
  add("epp", 17, 17, 14, (g) => {
    g.beginPath();
    g.arc(8.5, 8.5, 8.4, 0, 7);
    g.clip();
    R(g, 0, 0, 17, 17, "#d9dad8");
    R(g, 0, 0, 17, 8.2, "#0d7a4d");
    turned(g, 0, 0, 0, () => T(g, "EPP", 8.7, 5, 5, "#f2f4f2", "center", 800));
    T(g, "1100W", 8.5, 10.6, 4, "#1b1c1e", "center", 800);
    T(g, "94.5% efficiency", 8.5, 13.6, 1.4, "#1b1c1e", "center", 600);
  });
  add("idrac", 20, 3.6, 18, (g) => {
    R(g, 0, 0, 20, 3.6, "#101113");
    T(g, "iDRAC", 10, 1.9, 2.4, WH, "center", 600);
  });
  add("serial", 33, 3.6, 16, (g) => {
    R(g, 0, 0, 33, 3.6, "#0c7f86");
    T(g, "IOIOI", 20, 1.9, 2.4, "#e8f4f3", "center", 700);
  });
  add("video", 32, 3.6, 16, (g) => {
    R(g, 0, 0, 32, 3.6, "#1a4fa8");
    box(g, 4, 0.8, 3.4, 2, "#e6ecff", 0.35);
    L(g, "#e6ecff", 0.35, [3, 0.8], [3, 2.8]);
    L(g, "#e6ecff", 0.35, [8.4, 0.8], [8.4, 2.8]);
    usbIcon(g, 28, 1.8, 1.3, "#e6ecff");
    T(g, "SS", 24.6, 1.9, 1.7, "#e6ecff", "center", 700);
  });
}

// ---- the system board
/** Screws of the board: [x, z]. */
export const SCREWS = [
  [30, 236],
  [218, 238],
  [406, 240],
  [106, 236],
  [328, 236],
  [30, 420],
  [150, 474 - 26],
  [232, 540],
  [286, 540],
  [312, 610],
  [408, 500],
  [404, 668],
  [218, 612],
  [276, 500],
];

/** The five coils before each processor start here, x from its middle. */
export const COILS = [-20, -11.4, -2.8, 5.8, 14.4];

export function board(spec) {
  const mb = spec.parts.find((p) => p.type === "mainboard")?.opt;
  if (!mb) return null;
  const xs = mb.outline.map((p) => p[0]),
    zs = mb.outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0,
    S = 2048 / h;
  return pcbCanvas(Math.round(w * S), 2048, 53, {
    base: "#0b5a37",
    trace: "rgba(44,134,86,.5)",
    dense: 2.4,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W = "rgba(232,238,230,.9)";
      const t = (s, x, z, size, turn = 0) =>
        turned(g, X(x), Y(z), (-Math.PI / 2) * turn, () => T(g, s, 0, 0, size, W, "center", 600));
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W, lw);
      for (const p of spec.parts) {
        if (p.type === "dimm") t(p.tag, p.pos[0] + 3.5, 411, 2.5);
        if (p.type === "heatsink") {
          fr(p.pos[0] - 0.6, 293, p.size[0] + 1.2, 118);
          const x = p.pos[0] + p.size[0] / 2 + 16;
          R(g, X(x - 10), Y(420.6), 20, 6.4, W);
          turned(g, X(x), Y(417.4), 0, () => T(g, "CPU" + p.tag, 0, 0, 5, "#0b4a2d", "center", 800));
        }
      }
      mb.fans.forEach((x, i) => t("J_FAN2U_" + (i + 1), x + 13, 238, 2));
      t("J_RISER3", 45, 468, 2.2);
      t("J_PIB1", 156, 453, 2);
      t("SATA_A", 330, 438, 2);
      t("SATA_B", 330, 462, 2);
      t("NDC", 224, 545, 3, 1);
      t("IDSDM", 205, 562, 2.2, 1);
      t("J_RISER2", 292, 470, 2.2, 1);
      t("J_RISER1", 393, 560, 2.4, 1);
      t("BAT", 372, 596, 2.4);
      // frames of the storage card and of the network card
      fr(288, 424, 86, 60, 0.3);
      fr(206, 530, 84, 88, 0.25);
      for (let i = 0; i < 4; i++) R(g, X(330 + i * 6), Y(436), 5.4, 6, "rgba(232,238,230,.75)");
      // rows of bare pads
      g.fillStyle = "rgba(210,202,160,.85)";
      for (const [x, z, n, m, a, b] of [
        [344, 540, 4, 14, 4, 2.4],
        [300, 500, 2, 12, 7, 1.7],
        [318, 640, 7, 3, 3, 3],
        [232, 560, 8, 8, 4.4, 4.4],
      ])
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.fillRect(X(x + i * a), Y(z + j * b), 2, 0.9);
      for (const [x, z] of SCREWS) dot(g, X(x), Y(z), 4.6, "#b9b48a");
      g.restore();
    },
  });
}
