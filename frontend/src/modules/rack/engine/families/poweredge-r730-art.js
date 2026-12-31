// Printed things of the PowerEdge R730 and R730xd: labels and the artwork of the system board.
// Text on the labels is generic: no service tag, serial number, MAC or IP address anywhere.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, code2d, bars, usbIcon, pulse, INK, GR } from "../pen.js";

const TC = "#d9482b", // terracotta: what one may take out while the server is on
  PAPER = "#e9e7e1",
  HEAD = "#2d2f34",
  WH = "#e9ebec";

const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const ring = (g, x, y, r, col, lw) => {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
};
const dot = (g, x, y, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const wrench = (g, x, y, s, col) => {
  L(g, col, s * 0.42, [x - s * 0.7, y + s * 0.7], [x + s * 0.35, y - s * 0.35]);
  L(g, col, s * 0.36, [x + s * 0.2, y - s * 0.95], [x + s * 0.2, y - s * 0.2], [x + s * 0.95, y - s * 0.2]);
};
// a white panel with a dark strip on top and its title
const panel = (g, w, h, title, size, al = "left") => {
  R(g, 0, 0, w, h, HEAD);
  R(g, 0.8, size * 2, w - 1.6, h - size * 2 - 0.8, PAPER);
  T(g, title, al === "left" ? 2.4 : w / 2, size * 1.05, size, "#fff", al, 700);
};

// ---- the labels on the front cover
// the server seen from the front and from the back, with what comes out while it runs in terracotta
const layout = (g, w, h, xd) => {
  panel(g, w, h, "Configuration and Layout", 3.7);
  R(g, 2.6, 9.4, 1.8, 1.8, TC);
  T(g, "Hot Swap (terracotta)", 5.4, 10.4, 1.8, INK, "left", 500);
  T(g, "Front View", 2.6, 14.4, 2.3, INK, "left", 700);
  T(g, "Rear View", 2.6, 37, 2.3, INK, "left", 700);
  L(g, GR, 0.3, [0.8, 34], [w - 0.8, 34]);
  const a = w * 0.24,
    b = w * 0.6;
  box(g, a, 17, b, 13, GR, 0.3);
  const rows = xd ? 3 : 2,
    top = xd ? 17.6 : 21.4,
    d = (29.4 - top) / rows;
  if (!xd) {
    R(g, a + 0.6, 17.6, b - 1.2, 3.2, "#c9c9c4");
    R(g, a + b * 0.62, 18.2, b * 0.3, 2, "#a7a9aa");
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < rows; j++) {
      R(g, a + 0.6 + (i * (b - 0.9)) / 4, top + j * d, b / 4 - 0.8, d - 0.4, TC);
      T(g, String(i * rows + j), a + b / 8 + (i * b) / 4, top + (j + 0.45) * d, 2, "#fff");
    }
  para(g, a, 12.8, b, 2.6, 2, GR, 12);
  T(g, "Hard Drives", a + b / 2, 31.8, 1.6, GR, "center", 500);
  // back: slots, ports, power supplies
  box(g, a, 40.6, b, 12, GR, 0.3);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 8; j++) R(g, a + 2 + (i * b) / 4.6 + j * 1.35, 42, 0.95, 2.4, "#a9acae");
  for (let i = 0; i < 4; i++) R(g, a + b * 0.26 + i * 3.4, 48.6, 2.4, 2.2, "#fff");
  for (const q of [0.63, 0.815]) {
    R(g, a + b * q, 47, b * 0.175, 5, TC);
    if (xd) R(g, a + b * q, 43.4, b * 0.16, 2.8, TC);
  }
  para(g, a, 36.4, b, 2.6, 2, GR, 14);
  para(g, a, 54.4, b * 0.5, 3.4, 3, GR, 15);
  T(g, "Power Supplies", a + b * 0.8, 54.6, 1.6, GR, "center", 500);
};
// how a drive and a power supply come out: four small drawings
const swap = (g, w, h) => {
  R(g, 0, 0, w, h, PAPER);
  poly(g, TC, [0, 0], [17, 0], [19, 3], [0, 3]);
  T(g, "Hot Swap", 8.4, 1.6, 2.1, "#fff");
  R(g, 0, 3, w, 0.5, TC);
  const c = (w - 1.6) / 2;
  ["3.5″ Hard Drive", "Power Supply"].forEach((s, q) => {
    const x = q * (c + 1.6);
    R(g, x, 4.6, c, 3, TC);
    T(g, s, x + 1.4, 6.2, 2, "#fff", "left");
    for (let i = 0; i < 2; i++) {
      const y = 9 + i * 26.4,
        t = 0.32,
        s1 = c / 36;
      R(g, x, y, c, 25, "#dcdad4");
      dot(g, x + 3, y + 3, 1.6, INK);
      T(g, String(i + 1), x + 3, y + 3.1, 2, "#fff");
      const P = ([u, v]) => [x + u * s1, y + v];
      poly(g, "#8d8f90", ...[[4, 14], [20, 20], [20, 24], [4, 18]].map(P));
      poly(g, "#b9bab8", ...[[20, 20], [34, 12], [34, 16], [20, 24]].map(P));
      poly(g, "#f3f2ee", ...[[4, 14], [18, 7], [34, 12], [20, 20]].map(P));
      L(g, "#4d5054", t, ...[[4, 14], [18, 7], [34, 12], [20, 20], [4, 14], [4, 18], [20, 24], [34, 16], [34, 12]].map(P));
      L(g, "#4d5054", t, ...[[20, 20], [20, 24]].map(P));
      for (let j = 1; j < 5; j++)
        L(g, "#6b6e71", 0.22, ...[[4 + j * 3.2, 14 + j * 1.2], [4 + j * 3.2, 18 + j * 1.2]].map(P));
      poly(g, INK, ...(i ? [[24, 4], [30, 2], [29, 7]] : [[22, 7], [28, 5], [23, 3]]).map(P));
      L(g, INK, 0.9, ...(i ? [[21, 10], [27, 4.6]] : [[23, 5], [31, 9]]).map(P));
    }
  });
};
const legend = (g, w, h) => {
  panel(g, w, h, "Icon Legend", 3);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const x = 6 + j * w * 0.5,
        y = 14 + i * 16;
      if (!i && !j) pulse(g, x, y, 2.2, INK);
      else if (i === 1 && !j) dot(g, x, y, 2, INK);
      else box(g, x - 1.8, y - 1.8, 3.6, 3.6, INK, 0.45);
      para(g, x + 4, y - 1.6, w * 0.24, 3.4, 2, GR, 30 + i * 2 + j);
    }
};
const quick = (g, w, h, icons) => {
  R(g, 0, 0, w, h, HEAD);
  T(g, "Quick Resource Locator", w / 2, 3.4, Math.min(3.6, w / 13.4), "#fff", "center", 700);
  R(g, 1, 6.4, w - 2, h - (icons ? 27 : 17), PAPER);
  const s = Math.min(24, h * 0.4);
  code2d(g, w - s - 4, 9, s, 29, 77, "#111", PAPER);
  // a telephone in a hand
  poly(g, "#8e9092", [4, 13], [10, 10], [14, 25], [8, 28]);
  poly(g, "#d6d6d2", [5.4, 14], [9.6, 12], [12.4, 23.4], [8, 25.4]);
  L(g, INK, 0.4, [4, 13], [10, 10], [14, 25], [8, 28], [4, 13]);
  L(g, INK, 0.5, [2, 30], [6, 24], [10, 30], [15, 27]);
  const y = h - (icons ? 19 : 9);
  para(g, 3, y, w - 6, icons ? 5 : 6.6, 3, "#d8d9da", 5);
  if (!icons) return;
  R(g, 1, h - 12.4, w - 2, 11.4, PAPER);
  for (let i = 0; i < 6; i++) {
    const x = 4.4 + (i % 3) * (w / 3 - 0.6),
      v = h - 9.6 + Math.floor(i / 3) * 5.4;
    if (i % 2) box(g, x - 1.2, v - 1.2, 2.4, 2.4, INK, 0.35);
    else pulse(g, x, v, 1.4, INK);
    para(g, x + 2.4, v - 1.1, w * 0.16, 2.2, 2, GR, 40 + i);
  }
};

export function prints(add) {
  add("none", 2, 2, 4, () => null);
  add("cfg", 157, 62, 6, (g, w, h) => layout(g, w, h, false));
  add("cfgxd", 114, 58, 6, (g, w, h) => layout(g, w, h, true));
  add("swap", 67, 62, 6, swap);
  add("swapxd", 80, 58, 6, swap);
  add("legend", 44, 58, 6, legend);
  add("qrl", 51, 62, 6, (g, w, h) => quick(g, w, h, true));
  add("qrlxd", 47, 58, 6, (g, w, h) => quick(g, w, h, false));

  // ---- front panel
  add("pe", 40, 5, 16, (g) => T(g, "PowerEdge R730", 20, 2.6, 4.3, "#eceeee", "center", 700));
  add("pexd", 18, 6, 14, (g) => {
    T(g, "PowerEdge", 9, 1.6, 3.2, "#eceeee", "center", 700);
    T(g, "R730xd", 9, 4.6, 3.2, "#eceeee", "center", 700);
  });
  add("est", 11, 2.6, 24, (g) => {
    g.fillStyle = "#5b8fdc";
    g.beginPath();
    g.roundRect(0, 0, 11, 2.6, 1);
    g.fill();
    T(g, "EST", 5.5, 1.42, 2, "#16305f", "center", 700);
  });
  add("card", 3.4, 4, 24, (g) => {
    poly(g, WH, [0.3, 0.2], [2.2, 0.2], [3.1, 1.1], [3.1, 3.8], [0.3, 3.8]);
    wrench(g, 1.8, 2.3, 0.9, "#111214");
  });
  add("wrench", 3, 3, 24, (g) => wrench(g, 1.4, 1.6, 1.1, WH));
  add("moni", 6, 3.4, 20, (g) => {
    box(g, 1.4, 0.7, 3.2, 2, WH, 0.35);
    L(g, WH, 0.35, [0.5, 0.7], [0.5, 2.7]);
    L(g, WH, 0.35, [5.5, 0.7], [5.5, 2.7]);
  });
  add("btns", 17, 5, 16, (g) => {
    for (let i = 0; i < 3; i++) {
      g.fillStyle = "#17191b";
      g.strokeStyle = "#4b4e53";
      g.lineWidth = 0.2;
      g.beginPath();
      g.roundRect(0.4 + i * 5.5, 0.4, 5.2, 4.2, 0.4);
      g.fill();
      g.stroke();
    }
    L(g, WH, 0.55, [3.7, 1.4], [2.3, 2.5], [3.7, 3.6]);
    L(g, WH, 0.55, [6.9, 2.5], [8, 3.6], [10.1, 1.4]);
    L(g, WH, 0.55, [13.3, 1.4], [14.7, 2.5], [13.3, 3.6]);
  });
  add("rw", 34, 7, 14, (g) => {
    box(g, 0.5, 0.8, 10, 4, WH, 0.5);
    T(g, "disc", 5.5, 2.9, 3.4, WH, "center", 700);
    para(g, 0.6, 5.7, 10, 0.9, 1, WH, 3);
    g.fillStyle = WH;
    g.beginPath();
    g.roundRect(13.6, 0.6, 7.6, 4.6, 0.9);
    g.fill();
    T(g, "RW", 17.4, 3, 3.3, "#111214", "center", 800);
    para(g, 13.4, 5.8, 8, 0.8, 1, WH, 4);
    T(g, "DVD", 28.6, 2, 3.2, WH, "center", 800);
    R(g, 24.6, 3.8, 8, 1.3, WH);
    para(g, 24.6, 5.7, 8, 0.9, 1, WH, 5);
  });
  // processor badge on the right ear, without a maker
  add("badge", 11, 12, 16, (g) => {
    R(g, 0, 0, 11, 12, "#1c6fb8");
    g.fillStyle = "#eef3f7";
    g.beginPath();
    g.roundRect(1, 1, 9, 10, 0.8);
    g.fill();
    box(g, 3.5, 2.8, 4, 4, "#1c6fb8", 0.5);
    for (let i = 0; i < 3; i++) {
      R(g, 3.9 + i * 1.35, 1.9, 0.5, 0.8, "#1c6fb8");
      R(g, 3.9 + i * 1.35, 6.9, 0.5, 0.8, "#1c6fb8");
    }
    T(g, "2 × CPU", 5.5, 9.4, 1.8, "#1c6fb8", "center", 700);
  });
  // ---- drives
  const drive = (kind, size) => (g, w, h) => {
    R(g, 0, 0, w, h * 0.52, "#cfd2d3");
    R(g, 0, h * 0.52, w, h * 0.48, "#0f1011");
    T(g, kind, w / 2, h * 0.28, h * 0.32, "#1a1b1d", "center", 600);
    T(g, size, w / 2, h * 0.78, h * 0.26, "#f0f1f1", "center", 600);
  };
  add("lff", 14.4, 11.2, 14, drive("SAS", "4 TB 7.2K"));
  add("sff", 14.8, 7.8, 14, drive("SAS", "600 GB 10K"));

  // ---- memory, power supplies
  add("dimm", 36, 12, 7, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR4 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
    code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
  });
  add("epp", 17, 17, 14, (g) => {
    g.beginPath();
    g.arc(8.5, 8.5, 8.5, 0, 7);
    g.clip();
    R(g, 0, 0, 17, 17, "#eceeed");
    R(g, 0, 0, 17, 7.4, "#1f9c86");
    g.save();
    g.transform(1, 0, -0.2, 1, 1, 0);
    T(g, "EPP", 8.5, 4.6, 4.4, "#fff", "center", 800);
    g.restore();
    T(g, "750W", 8.5, 10, 4.6, "#17181a", "center", 700);
    para(g, 4.6, 13, 8, 1.2, 1, "#4c4f52", 7);
  });

  // ---- inside
  // raised letters on black plastic and on bare metal
  const raised = (s, size, hi, lo) => (g, w, h) => {
    T(g, s, w / 2 + size * 0.05, h * 0.54 + size * 0.06, size, lo, "center", 700);
    T(g, s, w / 2, h * 0.54, size, hi, "center", 700);
  };
  add("riser1", 30, 8, 9, raised("RISER 1", 6, "rgba(244,247,248,.85)", "rgba(70,74,78,.8)"));
  add("riser2", 27, 8, 11, raised("RISER 2", 6, "#0b0b0c", "#4b4d51"));
  add("riser3", 27, 8, 11, raised("RISER 3", 6, "#0b0b0c", "#4b4d51"));
  add("holder", 40, 7, 9, (g, w, h) => {
    g.strokeStyle = "rgba(8,8,9,.95)";
    g.lineWidth = 0.5;
    g.beginPath();
    g.roundRect(0.6, 0.6, w - 1.2, h - 1.2, 1.4);
    g.stroke();
    raised("PCIe Card Holder", 3.8, "#0a0a0b", "#494b4f")(g, w, h);
  });
  // battery of the RAID card
  add("cell", 36, 42, 8, (g) => {
    R(g, 0, 0, 36, 42, "#17181a");
    [
      ["CAUTION", 2.6],
      ["PRÉCAUTION", 9.4],
      ["VORSICHT", 16.2],
    ].forEach(([s, y], i) => {
      T(g, s, 2, y, 1.9, "#e8e9ea", "left", 700);
      para(g, 2, y + 1.6, 30, 4, 3, "#b9bbbd", 60 + i);
    });
    box(g, 2, 23.4, 10.6, 5, WH, 0.35);
    para(g, 3, 24.4, 8.6, 3.2, 2, WH, 64);
    code2d(g, 13.6, 30, 7.6, 12, 66, "#111", "#f2f2ef", false);
    dot(g, 7, 35.6, 4.6, "#d5d8da");
    dot(g, 7, 35.6, 3, "#2f86cf");
    R(g, 23, 31, 10, 9.6, "#2f86cf");
    T(g, "Li-ion", 28, 38.6, 2.2, "#111214", "center", 700);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      L(g, "#111214", 0.9, [28 + Math.cos(a) * 2.6, 34.4 + Math.sin(a) * 2.6], [28 + Math.cos(a + 1.5) * 2.6, 34.4 + Math.sin(a + 1.5) * 2.6]);
    }
    L(g, WH, 0.5, [24, 23], [33, 29]);
    L(g, WH, 0.5, [33, 23], [24, 29]);
    box(g, 26, 24, 5, 4.6, WH, 0.4);
    ring(g, 17.4, 26, 2.4, WH, 0.5);
    T(g, "5", 17.4, 26.1, 2.6, WH);
  });
  add("perc", 32, 7, 10, (g) => {
    R(g, 0, 0, 32, 7, "#1d2433");
    R(g, 0.5, 0.5, 5, 6, WH);
    R(g, 26.5, 0.5, 5, 6, WH);
    dot(g, 3, 3.5, 1.5, "#4b86d8");
    dot(g, 29, 3.5, 1.5, "#4b86d8");
    poly(g, WH, [7, 2], [9.4, 3.5], [7, 5]);
    poly(g, WH, [25, 2], [22.6, 3.5], [25, 5]);
    T(g, "PERC", 16, 3.6, 4.4, "#fff", "center", 700);
  });
  add("ce", 20, 37, 9, (g) => {
    R(g, 0, 0, 20, 37, "#f0f0ee");
    T(g, "CE", 5.4, 5, 5.6, "#111", "center", 500);
    ring(g, 14.6, 5, 3, "#111", 0.55);
    L(g, "#111", 0.6, [13.2, 5], [14.4, 6.4], [16.2, 3.6]);
    para(g, 1.6, 10, 16.8, 13, 8, "#2b2d30", 23);
    bars(g, 1.6, 25, 16.8, 5, 24);
    para(g, 1.6, 31.4, 14, 4, 3, "#2b2d30", 25);
  });
  add("small", 13, 25, 9, (g) => {
    R(g, 0, 0, 13, 25, "#f0f0ee");
    code2d(g, 1.6, 1.4, 9.8, 16, 31, "#111", "#f0f0ee", false);
    para(g, 1.4, 12.8, 10.2, 10.4, 7, "#2b2d30", 32);
  });
  for (let i = 1; i <= 4; i++) add("p" + i, 4, 5, 14, (g) => T(g, String(i), 2, 2.6, 5, "#d6d7d6"));
  // rear: the sign of the fast USB ports
  add("ss", 12, 3, 18, (g) => {
    T(g, "SS", 2.6, 1.6, 2.4, "#e6ecff", "center", 700);
    usbIcon(g, 7.4, 1.5, 1.9, "#e6ecff");
  });
}

// ---- the system board
export const SCREWS = [
  [24, 255],
  [84, 250],
  [246, 250],
  [342, 250],
  [424, 256],
  [26, 446],
  [104, 452],
  [292, 446],
  [420, 430],
  [231, 556],
  [290, 556],
  [300, 590],
  [424, 545],
  [424, 662],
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
    S = 2048 / h;
  return pcbCanvas(Math.round(w * S), 2048, 37, {
    base: "#0b5233",
    trace: "rgba(40,124,80,.5)",
    dense: 2.4,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W = "rgba(232,238,230,.9)";
      const t = (s, x, z, size, turn = 0) => {
        g.save();
        g.translate(X(x), Y(z));
        if (turn) g.rotate((-Math.PI / 2) * turn);
        T(g, s, 0, 0, size, W, "center", 600);
        g.restore();
      };
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W, lw);
      for (const p of spec.parts) {
        if (p.type === "dimm") {
          t(p.tag, p.pos[0] + 3.5, 418.5, 2.7);
          fr(p.pos[0] - 0.4, 272.4, 7.8, 143.2, 0.2);
        }
        if (p.type === "heatsink") {
          fr(p.pos[0] - 1, 293, p.size[0] + 2, 126);
          t("CPU" + p.tag, p.pos[0] + (p.tag === "1" ? 22 : 40), 424.4, 4.6);
        }
      }
      t("A02", 352, 424, 4.6);
      t("BATTERY", 252, 434, 2.2);
      [38, 104, 170.6, 235, 301, 365].forEach((x, i) => t("J_FAN2U_" + (i + 1), x + 12, 262.4, 2.2));
      t("J_PIB", 60, 446, 2.2);
      t("J_RISER3", 190, 528, 2.4, 1);
      t("J_RISER2", 342, 560, 2.4, 1);
      t("J_NDC", 206, 596, 2.2, 1);
      t("J_SASX8", 408, 488, 2.4);
      t("J_IDRAC", 404, 650, 2.4, 1);
      // frames of the processor socket regulators and of the network card
      fr(204, 520, 98, 74, 0.25);
      poly(g, W, [X(300), Y(600)], [X(306), Y(600)], [X(306), Y(616)], [X(300), Y(616)]);
      poly(g, W, [X(297), Y(600)], [X(309), Y(600)], [X(303), Y(592)]);
      // rows of bare pads
      g.fillStyle = "rgba(206,196,150,.8)";
      for (const [x, z, n, m, a, b] of [
        [236, 520, 2, 20, 6, 1.6],
        [256, 524, 2, 11, 8, 1.8],
        [212, 530, 6, 4, 3, 3],
      ])
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.fillRect(X(x + i * a), Y(z + j * b), 2.2, 0.8);
      for (const [x, z] of SCREWS) dot(g, X(x), Y(z), 4.4, "#b9b48a");
      g.restore();
    },
  });
}
