// Printed things of the PowerEdge R620 and R630: labels and the artwork of the system board.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, code2d, bars, fanIcon, INK } from "../pen.js";
import { rng } from "../kit.js";

const WH = "#e9eaea",
  OR = "#d9662c",
  YEL = "#efd531",
  SKY = "#5d8fe0",
  FILM = "#1c1d1f";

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
const ring = (g, x, y, r, col, lw) => {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
};

// numbers of the drives, one above the other: "<" is the drive on the left, ">" the one on the right
const MARKS = ["0<>1", "2<>4", "3<>5", "6>", "7>", "2<", "3<", "4<", "5<", "6<", "7<"];
/** Name and height of the label with the numbers of the drives next to it. */
export const markOf = (s) => ["m" + s, s.length * 2.5];

// a server drawn with a few boxes, as on the label under the lid
const row = (g, x, y, w, h, n, col) => {
  box(g, x, y, w, h, "#8a8d92", 0.3);
  for (let i = 0; i < n; i++) R(g, x + 0.8 + (i * (w - 1.2)) / n, y + 0.8, (w - 1.2) / n - 0.5, h - 1.6, col);
};
const keys = (g, x, y, n, step) => {
  for (let i = 0; i < n; i++) {
    R(g, x + i * step, y, 2, 2, INK);
    para(g, x + i * step + 2.6, y + 0.4, step - 4, 1.4, 1, "#74777c", 40 + i);
  }
};

function lidLabel(g, sizes) {
  R(g, 0, 0, 230, 55, "#eff0ee");
  box(g, 0.6, 0.6, 228.8, 53.8, INK, 1);
  R(g, 0.6, 0.6, 228.8, 5, INK);
  T(g, "Configuration and Layout", 24, 3.2, 3.2, WH, "center", 700);
  // left: the front of the server with each kind of drive cage
  L(g, INK, 0.7, [88, 5], [88, 54]);
  T(g, "Front View", 3, 8.4, 2.4, INK, "left", 700);
  keys(g, 3, 10.6, 5, 16);
  sizes.forEach((n, i) => {
    const y = 16.4 + i * 9.4;
    T(g, n + " Drive System", 84, y - 0.6, 2.4, INK, "right", 700);
    row(g, 18, y + 1, 66, 5.6, Math.min(n, 12), OR);
    if (n < 10) R(g, 18.6, y + 1.7, 26, 2, "#86a7d8");
    keys(g, 4, y + 3, 2, 7);
  });
  R(g, 2, 46.6, 84.6, 5.6, YEL);
  T(g, "Do not operate longer than 5 minutes with cover removed", 44, 49.6, 2.4, INK, "center", 600);
  // middle: the rear, and how a drive and a supply come out
  T(g, "Rear View", 91, 8.4, 2.4, INK, "left", 700);
  keys(g, 91, 10.6, 5, 15);
  row(g, 100, 17, 52, 6, 9, "#c9cbcd");
  R(g, 100.8, 17.8, 18, 4.4, OR);
  L(g, INK, 0.7, [88, 27], [229, 27]);
  for (const [x, s] of [
    [90, "Hard Drive"],
    [160, "Power Supply"],
  ]) {
    R(g, x, 28.4, 4, 24.6, OR);
    g.save();
    g.translate(x + 2.1, 41);
    g.rotate(-Math.PI / 2);
    T(g, s, 0, 0, 2.6, "#fff", "center", 700);
    g.restore();
    for (const a of [0, 31]) {
      const q = x + 7 + a;
      poly(g, "#d4d6d8", [q, 44], [q + 22, 34], [q + 27, 38], [q + 5, 49]);
      L(g, "#5c5f64", 0.4, [q, 44], [q + 22, 34], [q + 27, 38], [q + 5, 49], [q, 44]);
      poly(g, a ? OR : "#9b9ea3", [q + 7, 42.4], [q + 14, 39.2], [q + 18, 42.6], [q + 11, 46]);
      L(g, INK, 0.7, [q + 16, 46], [q + 22, 49.4]);
      T(g, a ? "2" : "1", q + 1.4, 31.4, 2.8, INK, "center", 700);
    }
  }
  // right: where to read more
  R(g, 156, 5, 74, 22, INK);
  T(g, "Quick Resource Locator", 178, 23, 3.4, "#fff", "center", 700);
  para(g, 160, 8.4, 34, 6.4, 3, "#b9bbbe", 63);
  R(g, 203.4, 6.6, 19.4, 19.4, "#fff");
  code2d(g, 204.4, 7.6, 17.4, 25, 64);
}

const supplyLabel = (g, seed) => {
  round(g, 0, 0, 66, 31, 1.2, FILM);
  para(g, 3, 2.6, 34, 8, 4, WH, seed);
  para(g, 42, 2.6, 21, 6, 3, WH, seed + 1);
  for (let i = 0; i < 5; i++) ring(g, 6.4 + i * 8, 16.4, 2.6, WH, 0.5);
  poly(g, WH, [46, 19], [50, 12.6], [54, 19]);
  R(g, 49.6, 14.8, 0.8, 2.4, FILM);
  box(g, 57, 13.4, 5.6, 5.6, WH, 0.5);
  L(g, WH, 0.6, [57, 13.4], [62.6, 19]);
  para(g, 3, 22, 60, 6.4, 3, WH, seed + 2);
};

/** The labels of the family's own sheet: add(name, width mm, height mm, pixels per mm, draw). */
export function labels(add) {
  for (const n of ["620", "630"])
    add("name" + n, 40, 5, 16, (g) => T(g, "PowerEdge R" + n, 20, 2.6, 4.3, "#eceeee", "center", 700));
  for (const s of MARKS)
    add(markOf(s)[0], 3.2, s.length * 2.5, 14, (g) => {
      [...s].forEach((c, i) => {
        const y = i * 2.5 + 1.3;
        if (c === "<") poly(g, WH, [2.3, y - 0.8], [2.3, y + 0.8], [0.9, y]);
        else if (c === ">") poly(g, WH, [0.9, y - 0.8], [0.9, y + 0.8], [2.3, y]);
        else T(g, c, 1.6, y, 2.6, WH, "center", 700);
      });
    });
  for (const [n, a, b] of [
    ["disk620", "SAS", "600 GB 10K"],
    ["disk630", "SAS 12Gb", "1.2 TB 10K"],
  ])
    add(n, 15, 7.6, 14, (g) => {
      R(g, 0, 0, 15, 7.6, "#151618");
      R(g, 0, 0, 15, 3.9, "#c9cbcc");
      T(g, a, 7.5, 2.1, 2.9, "#1b1c1e", "center", 700);
      T(g, b, 7.5, 5.8, 2.3, WH, "center", 700);
    });
  // film on the drive cage
  add("release", 46, 4, 10, (g) => {
    T(g, "BACKPLANE RELEASE", 20, 2.1, 2.9, SKY, "center", 700);
    poly(g, SKY, [42, 3.4], [44.6, 3.4], [43.3, 0.6]);
  });
  for (const s of ["A", "B"])
    add("plug" + s, 17, 5.4, 11, (g) => {
      round(g, 0, 0, 17, 5.4, 0.8, "#dedfdf");
      for (let i = 0; i < 3; i++) R(g, 1.6 + i * 1.4, 1.2 + i * 0.4, 0.7, 3 - i * 0.8, INK);
      ring(g, 7.4, 2.7, 1.1, INK, 0.5);
      round(g, 11, 0.9, 4, 3.6, 0.5, INK);
      T(g, s, 13, 2.8, 2.9, "#fff", "center", 700);
    });
  // ventilation
  for (let i = 1; i <= 7; i++)
    add("fan" + i, 12, 3.2, 14, (g) => {
      T(g, String(i), 1.7, 1.7, 3, WH, "center", 700);
      poly(g, WH, [5.8, 0.6], [5.8, 2.6], [3.9, 1.6]);
      fanIcon(g, 8.8, 1.6, 1.4, WH);
    });
  add("push", 9, 9, 10, (g) => {
    L(g, "#8d9094", 0.5, [1, 1.6], [8, 1.6], [4.5, 7.6], [1, 1.6]);
    L(g, "#8d9094", 0.5, [3.2, 3.4], [4.4, 4.4], [5.8, 3.4]);
  });
  // lid
  add("lid620", 230, 55, 5.4, (g) => lidLabel(g, [4, 8, 10]));
  add("lid630", 230, 55, 5.4, (g) => lidLabel(g, [8, 10, 24]));
  add("notice", 80, 20, 7, (g) => {
    R(g, 0, 0, 80, 20, FILM);
    para(g, 3, 2.4, 48, 15.4, 7, "#d3d5d6", 71);
    ring(g, 64, 10, 6.4, "#d3d5d6", 0.8);
    L(g, "#d3d5d6", 0.8, [59.6, 5.6], [68.4, 14.4]);
    para(g, 60.6, 7.4, 7, 5, 3, "#d3d5d6", 72);
  });
  add("supplyA", 66, 31, 7, (g) => supplyLabel(g, 73));
  add("supplyB", 66, 31, 7, (g) => {
    round(g, 0, 0, 66, 31, 1.2, FILM);
    para(g, 3, 2.6, 60, 9, 4, WH, 78);
    para(g, 3, 13.6, 38, 14, 6, WH, 79);
    poly(g, WH, [47, 27], [52, 18], [57, 27]);
    R(g, 51.5, 21, 1, 3.6, FILM);
    ring(g, 61, 22.6, 2.8, WH, 0.5);
  });
  // supplies seen from behind
  add("watt630", 17, 17, 14, (g) => {
    g.save();
    g.beginPath();
    g.arc(8.5, 8.5, 8.4, 0, 7);
    g.clip();
    R(g, 0, 0, 17, 17, "#c7c9ca");
    R(g, 0, 0, 17, 6.6, "#1f9a72");
    T(g, "EPP", 8.5, 4, 3.6, "#fff", "center", 700);
    T(g, "750W", 8.5, 9.6, 4.2, "#1b1c1e", "center", 700);
    T(g, "94% efficiency", 8.5, 13, 1.7, "#1b1c1e", "center", 600);
    g.restore();
  });
  // names on the cages of the cards
  for (const i of [1, 3])
    add("riser" + i, 17, 4, 12, (g) => T(g, "RISER " + i, 8.5, 2.1, 3, "#eaf0fa", "center", 700));
  // white and black labels of the cards
  add("ddr4", 36, 12, 6, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR4 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
    code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
  });
  add("perc", 46, 14.6, 9, (g) => {
    round(g, 3, 2, 40, 10.6, 1.6, "#1b1c1e");
    T(g, "< PERC >", 23, 7.5, 6.4, "#e6e7e8", "center", 700);
  });
  add("cell", 13, 13, 12, (g) => {
    R(g, 0, 0, 13, 13, "#26282b");
    R(g, 0, 0, 13, 4.4, "#2f7fd0");
    T(g, "Li-ion", 6.5, 2.4, 2.8, "#fff", "center", 700);
    para(g, 1, 5.6, 11, 6.4, 5, "#cfd1d3", 83);
  });
  add("slip", 20, 11, 8, (g) => {
    R(g, 0, 0, 20, 11, "#eeeeeb");
    code2d(g, 1.4, 1.6, 7.6, 14, 84, "#111", "#eeeeeb", false);
    para(g, 10.6, 1.8, 8, 7.4, 4, "#2b2d30", 85);
  });
  add("code", 24, 8, 8, (g) => {
    R(g, 0, 0, 24, 8, "#eeeeeb");
    bars(g, 1.6, 1.2, 20.6, 3.4, 86);
    para(g, 1.6, 5.4, 19, 1.8, 1, "#2b2d30", 87);
  });
  add("pull", 6.6, 17, 9, (g) => {
    R(g, 0, 0, 6.6, 17, "#1b1c1e");
    g.translate(0.9, 16);
    g.rotate(-Math.PI / 2);
    para(g, 0, 0, 14.6, 5, 3, "#c9cbcc", 88);
  });
}

/** The artwork of the system board, or null when the model has another one. */
export function board(spec) {
  const part = spec.parts.find((p) => p.type === "slimboard");
  if (!part) return null;
  const xs = part.opt.outline.map((p) => p[0]),
    zs = part.opt.outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0,
    S = 2048 / h;
  return pcbCanvas(Math.round(w * S), 2048, 47, {
    base: "#0c3b2a",
    trace: "rgba(56,124,88,.42)",
    dense: 2.4,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      g.textBaseline = "middle";
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W1 = "rgba(230,237,230,.86)";
      const t = (s, x, z, size, turn = 0) => {
        g.save();
        g.translate(X(x), Y(z));
        if (turn) g.rotate((-Math.PI / 2) * turn);
        T(g, s, 0, 0, size, W1, "center", 600);
        g.restore();
      };
      const frame = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W1, lw);
      for (const p of spec.parts) {
        if (p.kind === "dimm") {
          const c = p.pos[0] + p.size[0] / 2,
            end = p.pos[2] + p.size[2];
          t(p.tag, c, end + 3.4, 2.7);
          frame(p.pos[0] - 0.2, p.pos[2] - 0.8, p.size[0] + 0.4, p.size[2] + 1.6, 0.2);
        }
        if (p.kind === "cpu") t("CPU" + p.tag, p.pos[0] + p.size[0] / 2, p.pos[2] + p.size[2] + 5, 4);
        if (p.kind === "fan") t("FAN" + p.tag, p.pos[0] + 12, 232, 2.6);
      }
      for (const [s, x, z, size, turn] of [
        ["J_STORAGE", 340, 494, 2.4, 0],
        ["J_SASX8", 408, 434, 2.4, 0],
        ["J_RISER_1A", 361, 560, 2.4, 1],
        ["J_RISER_2A", 331, 560, 2.4, 1],
        ["J_RISER_3A", 200, 545, 2.4, 1],
        ["J_NDC", 246, 566, 2.4, 0],
        ["J_BP0", 70, 435, 2.2, 0],
        ["J_CP", 24, 435, 2.2, 0],
        ["J_USB_INT", 194, 435, 2.2, 0],
        ["iDRAC", 398, 594, 3, 0],
        ["BAT", 218, 432, 2.4, 1],
      ])
        t(s, x, z, size, turn);
      // names of small parts, printed where there is room
      const r = rng(8);
      for (const [x, z, a, b] of [
        [96, 236, 40, 18],
        [290, 236, 40, 18],
        [20, 414, 40, 14],
        [300, 500, 30, 40],
        [368, 500, 30, 40],
        [376, 610, 50, 40],
        [204, 440, 60, 40],
      ])
        for (let i = 0; i < Math.floor(b / 2.8); i++)
          for (let j = 0; j < Math.floor(a / 7); j++)
            if (r() < 0.6) t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 4 + j * 7, z + 2 + i * 2.8, 1.6);
      // copper around the regulators, white slip with a code
      g.fillStyle = "rgba(168,150,70,.2)";
      for (const c of part.opt.cpu) g.fillRect(X(c - 37), Y(284), 74, 22);
      R(g, X(150), Y(422), 9, 9, "#e9ebe8");
      code2d(g, X(150.6), Y(421.4), 7.8, 14, 90, "#111", "#e9ebe8", false);
      g.restore();
    },
  });
}
