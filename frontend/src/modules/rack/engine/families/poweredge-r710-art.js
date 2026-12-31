// Printed things of the PowerEdge R710: its labels and the artwork of the system board.
import { pcbCanvas } from "../materials.js";
import { T, R, L, box, para, bars, code2d, fanIcon, usbIcon } from "../pen.js";
import { rng } from "../kit.js";

const WH = "#e9ebec",
  INK = "#1f2124",
  SKY = "#5b95e0";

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
const round = (g, x, y, w, h, r, col) => {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
// the sign of a processor: a square with a rounder one inside
const chipSign = (g, x, y, s, col) => {
  g.save();
  g.translate(x, y);
  g.rotate(Math.PI / 4);
  box(g, -s / 2, -s / 2, s, s, col, s * 0.12);
  R(g, -s * 0.22, -s * 0.22, s * 0.44, s * 0.44, col);
  g.restore();
};
const net = (g, x, y, s, col) => {
  L(g, col, s * 0.18, [x - s, y + s * 0.5], [x, y - s * 0.6], [x + s, y + s * 0.5]);
  for (const a of [-1, 0, 1]) R(g, x + a * s - s * 0.28, a ? y + s * 0.3 : y - s, s * 0.56, s * 0.56, col);
};

/** The labels: add(name, width mm, height mm, pixels per mm, draw). */
export function r710Prints(add) {
  add("name", 38, 4.6, 22, (g) => T(g, "PowerEdge R710", 19, 2.5, 4.5, WH, "center", 700));
  add("keys", 17, 13, 20, (g) => {
    L(g, WH, 0.55, [7.2, 3.4], [8.1, 4.7], [9.9, 1.7]);
    L(g, WH, 0.55, [3.7, 7.6], [2.3, 9.2], [3.7, 10.8]);
    L(g, WH, 0.55, [13.3, 7.6], [14.7, 9.2], [13.3, 10.8]);
  });
  add("info", 3.6, 3.6, 24, (g) => {
    dot(g, 1.8, 1.8, 1.7, WH);
    T(g, "i", 1.8, 1.95, 2.9, "#0c0d0f", "center", 800);
  });
  for (let i = 0; i < 8; i++)
    add("bay" + i, 6, 4, 22, (g) => {
      T(g, String(i), 2, 2.15, 4.2, WH, "center", 700);
      poly(g, WH, [3.9, 0.9], [3.9, 3.1], [5.6, 2]);
    });
  for (const [id, w, h, a, b] of [["disk35", 14.2, 11, "SATA", "2 TB 7.2K"], ["disk25", 14.4, 7.8, "SAS", "300 GB 10K"]])
    add(id, w, h, 20, (g) => {
      round(g, 0, 0, w, h, 0.7, "#2b2b2d");
      R(g, 0.5, 0.5, w - 1, h * 0.47, "#e6e6e2");
      T(g, a, 1.4, h * 0.3, h * 0.33, INK, "left", 600);
      T(g, b, w / 2, h * 0.76, h * 0.24, WH, "center", 700);
    });
  add("dvd", 14, 7, 20, (g) => {
    g.save();
    g.transform(1, 0, -0.18, 1, 0.6, 0);
    T(g, "DVD", 7, 2.4, 4.6, WH, "center", 800);
    g.restore();
    g.fillStyle = WH;
    g.beginPath();
    g.ellipse(7, 5.1, 5, 0.75, 0, 0, 7);
    g.fill();
    T(g, "ROM", 7, 6.4, 1.3, WH, "center", 700);
  });
  add("est", 10, 3, 18, (g) => {
    round(g, 0.1, 0.1, 9.8, 2.8, 1.4, SKY);
    T(g, "EST", 5, 1.6, 2.2, "#10264a", "center", 700);
  });

  // ---- inside, in front of the fans
  for (let i = 1; i <= 5; i++)
    add("fan" + i, 12, 5, 16, (g) => {
      fanIcon(g, 3, 2.6, 2.1, WH);
      T(g, String(i), 8.4, 2.75, 5, WH, "center", 700);
    });
  // plate over the optical drive, with the map of the system board: 141 x 117 mm
  add("map", 141, 117, 7, (g) => {
    R(g, 0, 0, 141, 117, "#222427");
    const X = (x) => 47 + (x - 7) * 0.2,
      Y = (z) => 108 - (z - 204) * 0.2;
    dot(g, 73, 5, 2.6, SKY);
    dot(g, 73, 5, 1.6, "#222427");
    dot(g, 73, 5, 0.9, SKY);
    poly(g, SKY, [71.4, 7.6], [74.6, 7.6], [73, 10]);
    T(g, "DVD REMOVAL", 77.4, 5.2, 3.5, SKY, "left", 700);
    g.strokeStyle = WH;
    g.lineWidth = 0.4;
    g.beginPath();
    [[7, 204], [437, 204], [437, 670], [168, 670], [168, 464], [7, 464]].forEach(([x, z], i) =>
      i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)),
    );
    g.closePath();
    g.stroke();
    const bar = (x, z, w, d, col = WH) => R(g, X(x), Y(z + d), w * 0.2, d * 0.2, col),
      t = (s, x, z, al = "center", col = WH) => T(g, s, X(x), Y(z), 2.1, col, al, 700);
    for (let i = 0; i < 9; i++) {
      const w = i % 3 ? 0.35 : 1;
      R(g, X(20 + i * 11.4) - w / 2, Y(426), w, 28, WH);
      R(g, X(424 - i * 11.4) - w / 2, Y(426), w, 28, WH);
    }
    for (const [x, s] of [[20, "A1"], [43, "A7"], [66, "A5"], [89, "A3"], [111, "A9"], [424, "B1"], [401, "B7"], [378, "B5"], [355, "B3"], [333, "B9"]])
      T(g, s, X(x), Y(438), 1.7, WH, "center", 700);
    for (const [x, s] of [[31, "A4"], [54, "A2"], [77, "A8"], [100, "A6"], [413, "B4"], [390, "B2"], [367, "B8"], [344, "B6"]])
      T(g, s, X(x), Y(276), 1.7, WH, "center", 700);
    for (const [x, n] of [[126, 1], [224, 2]]) {
      round(g, X(x), Y(404), 18, 18, 0.8, "#dfe2e4");
      chipSign(g, X(x) + 6.6, Y(404) + 9, 2.6, INK);
      T(g, String(n), X(x) + 12, Y(404) + 9.2, 3, INK, "center", 700);
    }
    bar(18, 440, 66, 22);
    bar(88, 440, 66, 22);
    T(g, "PS 2", X(51), Y(451), 2, INK, "center", 700);
    T(g, "PS 1", X(121), Y(451), 2, INK, "center", 700);
    bar(168, 501, 10, 92);
    t("RISER 2", 184, 512, "left");
    bar(300, 501, 10, 92);
    t("RISER 1", 292, 548, "right");
    ["SYSTEM", "BOARD", "RELEASE"].forEach((s, i) => t(s, 250, 606 - i * 13));
    dot(g, X(218), Y(580), 1.1, SKY);
    g.setLineDash([1.4, 0.9]);
    box(g, X(316), Y(603), 22, 30, WH, 0.35);
    box(g, X(369), Y(672), 11, 9, WH, 0.35);
    g.setLineDash([]);
    bar(316, 600, 110, 7, SKY);
    t("RAID", 371, 530);
    t("iDRAC6", 364, 655, "right");
    t("ENTERPRISE", 364, 642, "right");
    bar(303, 424, 5, 14, SKY);
    bar(311, 424, 5, 14, SKY);
    t("SATA", 297, 431, "right");
    dot(g, X(272), Y(230), 1.9, WH);
    t("BATTERY", 286, 230, "left");
    for (const [x, w, s] of [[68, 46, "CTRL_PNL"], [119, 10, "USB"], [190, 10, "DVD/TBU"], [335, 32, "BACKPLANE"]]) {
      bar(x - w / 2, 204, w, 9);
      t(s, x, 193);
    }
  });
  add("sdcard", 46, 26, 9, (g) => {
    R(g, 0, 0, 46, 26, "#e8eaeb");
    R(g, 0, 0, 3, 26, SKY);
    poly(g, "#c9cdd0", [10, 17], [28, 8], [40, 12], [22, 22]);
    L(g, INK, 0.4, [10, 17], [28, 8], [40, 12], [22, 22], [10, 17]);
    L(g, INK, 0.4, [10, 17], [10, 19.4], [22, 24.4], [22, 22]);
    poly(g, INK, [32, 21], [38, 18.4], [37, 21.6]);
  });
  add("slide", 8, 22, 9, (g) => {
    round(g, 0, 0, 8, 22, 0.8, SKY);
    poly(g, "#10264a", [4, 1.6], [6.2, 5], [1.8, 5]);
    poly(g, "#10264a", [4, 20.4], [6.2, 17], [1.8, 17]);
    R(g, 3, 6.4, 2, 9, "#10264a");
  });
  add("cell", 74, 34, 7, (g) => {
    R(g, 0, 0, 74, 34, "#17181a");
    para(g, 3, 3, 48, 12, 5, "#9b9ea2", 41);
    para(g, 3, 18, 66, 12, 5, "#83868a", 42);
    R(g, 53, 2, 19, 13, "#eceeed");
    code2d(g, 54, 3, 8, 12, 43, "#111", "#eceeed", false);
    para(g, 63.4, 3.4, 7.6, 8, 4, "#2b2d30", 44);
  });
  add("sasA", 15, 3.6, 16, (g) => T(g, "SAS A", 7.5, 1.9, 3.4, WH, "center", 700));
  add("sasB", 15, 3.6, 16, (g) => T(g, "SAS B", 7.5, 1.9, 3.4, WH, "center", 700));
  // pressed into black plastic
  add("airflow", 26, 38, 8, (g) => {
    const c = "rgba(3,3,4,.92)";
    poly(g, c, [13, 5], [20, 13], [16, 13], [16, 25], [10, 25], [10, 13], [6, 13]);
    T(g, "AIRFLOW", 13, 32, 4.6, c, "center", 700);
  });
  add("hub", 27, 27, 10, (g) => {
    dot(g, 13.5, 13.5, 13.4, "#e9eae8");
    T(g, "DC BRUSHLESS", 13.5, 7, 2.6, INK, "center", 800);
    para(g, 5, 10, 17, 7.4, 4, "#3a3c40", 45);
    T(g, "12 V", 13.5, 20.8, 2.8, INK, "center", 700);
    box(g, 9.4, 23, 8, 1.6, INK, 0.25);
  });

  // ---- board and cards
  add("qr", 16, 13, 14, (g) => {
    R(g, 0, 0, 16, 13, "#eef0ee");
    code2d(g, 0.9, 0.9, 9, 14, 46, "#111", "#eef0ee", false);
    para(g, 10.8, 1.2, 4.4, 8, 4, "#2b2d30", 47);
    para(g, 1, 10.6, 13.6, 1.6, 1, "#2b2d30", 48);
  });
  add("dimm", 36, 12, 8, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR3 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
    code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
  });
  add("raid", 60, 13, 9, (g) => {
    round(g, 0, 0, 60, 13, 0.8, "#eef0ee");
    T(g, "RAID", 8, 4.6, 4.6, INK, "center", 800);
    para(g, 2, 8.4, 13, 3, 2, "#3a3c40", 53);
    for (let i = 0; i < 4; i++) {
      const x = 21.5 + i * 10.4;
      g.strokeStyle = INK;
      g.lineWidth = 0.5;
      g.beginPath();
      if (i % 2) g.roundRect(x - 3.6, 3, 7.2, 7, 1.2);
      else g.arc(x, 6.5, 3.8, 0, 7);
      g.stroke();
      para(g, x - 2, 5, 4, 3, 2, INK, 54 + i);
    }
  });
  add("riser1", 60, 7, 12, (g) => T(g, "RISER 1", 30, 3.7, 6, WH, "center", 700));
  add("riser2", 40, 7, 12, (g) => T(g, "RISER 2", 20, 3.7, 6, WH, "center", 700));
  add("release", 30, 7, 12, (g) => {
    poly(g, WH, [5, 1.6], [7.2, 5], [2.8, 5]);
    T(g, "RELEASE", 19, 3.7, 4, WH, "center", 700);
  });
  // on the cage of the power supplies, seen through the window of the lid
  add("rating", 84, 66, 7, (g) => {
    R(g, 0, 0, 84, 66, "#151618");
    para(g, 4, 5, 42, 13, 5, "#d4d7d9", 55);
    para(g, 52, 5, 27, 8, 3, "#d4d7d9", 56);
    para(g, 4, 53, 76, 8, 3, "#a9acaf", 57);
    for (let i = 0; i < 12; i++) {
      const x = 9 + (i % 6) * 13.2,
        y = 28 + Math.floor(i / 6) * 14;
      g.strokeStyle = "#e3e5e6";
      g.lineWidth = 0.6;
      g.beginPath();
      if (i % 3 === 0) g.arc(x, y, 4, 0, 7);
      else if (i % 3 === 1) g.roundRect(x - 4.6, y - 3, 9.2, 6, 1);
      else {
        g.moveTo(x, y - 4);
        g.lineTo(x + 4.6, y + 3.4);
        g.lineTo(x - 4.6, y + 3.4);
        g.closePath();
      }
      g.stroke();
      para(g, x - 2, y - 1.2, 4, 2.8, 2, "#e3e5e6", 60 + i);
    }
  });
  add("psutop", 66, 124, 6, (g) => {
    // read from the side: turned a quarter
    round(g, 0, 0, 66, 124, 1.4, "#eeefed");
    g.translate(0, 124);
    g.rotate(-Math.PI / 2);
    T(g, "870 W", 104, 24, 8, INK, "center", 800);
    T(g, "AC POWER SUPPLY", 58, 7, 4, INK, "center", 700);
    para(g, 30, 13, 56, 14, 5, "#2b2d30", 71);
    para(g, 30, 32, 40, 14, 5, "#2b2d30", 72);
    para(g, 78, 34, 38, 10, 4, "#2b2d30", 73);
    code2d(g, 5, 6, 16, 16, 74, "#111", "#eeefed", false);
    bars(g, 5, 28, 20, 6, 75);
    for (let i = 0; i < 6; i++) {
      g.strokeStyle = INK;
      g.lineWidth = 0.6;
      g.beginPath();
      if (i % 2) g.roundRect(26 + i * 14, 51, 9, 8, 1.4);
      else g.arc(30 + i * 14, 55, 4.4, 0, 7);
      g.stroke();
      para(g, 28 + i * 14, 53.4, 4.6, 3, 2, INK, 76 + i);
    }
  });
  // on the lid
  add("care", 82, 30, 7, (g) => {
    R(g, 0, 0, 82, 30, "#17181a");
    para(g, 2, 2, 78, 8, 3, "#d0d3d5", 91);
    para(g, 2, 11, 62, 17, 6, "#b4b7ba", 92);
    dot(g, 73, 19.4, 6.4, "#d0d3d5");
    dot(g, 73, 19.4, 5.2, "#17181a");
    L(g, "#d0d3d5", 0.9, [69.4, 15.8], [76.6, 23]);
  });
  add("lock", 26, 8, 12, (g) => {
    for (const [x, open] of [[4, 0], [22, 1]]) {
      g.strokeStyle = "#83868a";
      g.lineWidth = 0.7;
      g.beginPath();
      g.arc(x + open * 1.6, 3, 1.5, Math.PI, 0);
      g.stroke();
      round(g, x - 2, 3.4, 4, 3.4, 0.4, "#83868a");
    }
  });

  // ---- rear
  for (let i = 1; i <= 4; i++)
    add("slot" + i, 6, 7, 18, (g) => T(g, String(i), 3, 3.8, 7.4, INK, "center", 800));
  add("wrench", 6.6, 22, 14, (g) => {
    R(g, 0, 0, 6.6, 22, "#17181a");
    box(g, 1.4, 2, 3.8, 3, WH, 0.5);
    L(g, WH, 0.5, [2, 6.4], [4.6, 6.4]);
    L(g, WH, 1.2, [2, 19], [4.4, 15]);
    dot(g, 4.6, 14.2, 1.5, WH);
    dot(g, 5.1, 13.4, 0.8, "#17181a");
  });
  add("serial", 38, 8, 14, (g) => {
    R(g, 0, 0, 38, 8, "#2f86c6");
    for (let i = 0; i < 5; i++)
      if (i % 2) {
        g.strokeStyle = WH;
        g.lineWidth = 0.5;
        g.beginPath();
        g.ellipse(14.6 + i * 2.2, 5.8, 0.75, 1.15, 0, 0, 7);
        g.stroke();
      } else L(g, WH, 0.55, [14.6 + i * 2.2, 4.6], [14.6 + i * 2.2, 7]);
  });
  add("video", 41, 8, 14, (g) => {
    R(g, 0, 0, 41, 8, "#4146b9");
    box(g, 18, 4.6, 5, 2.4, WH, 0.5);
    for (const x of [16.6, 24.4]) L(g, WH, 0.5, [x, 4.4], [x, 7.2]);
  });
  add("usb", 49, 7, 14, (g) => {
    R(g, 0, 0, 49, 7, "#17181a");
    usbIcon(g, 38, 4.2, 2, WH);
  });
  add("lan", 64, 5.4, 16, (g) => {
    R(g, 0, 0, 64, 5.4, "#f0f1f0");
    net(g, 2.6, 2.9, 1.2, INK);
    [9.4, 25.3, 41.2, 57.1].forEach((x, i) => {
      T(g, "Gb", x - 2, 2.9, 3, INK, "center", 800);
      R(g, x + 0.8, 0.9, 3.4, 3.8, INK);
      T(g, String(i + 1), x + 2.5, 2.95, 3.2, WH, "center", 800);
    });
  });
  add("mgmt", 3, 3, 16, (g) => {
    dot(g, 1.5, 1.5, 1.4, INK);
    T(g, "i", 1.5, 1.6, 2.4, WH, "center", 800);
  });
  add("paper", 15, 38, 9, (g) => {
    round(g, 0, 0, 15, 38, 1, "#f1f1ee");
    g.translate(0, 38);
    g.rotate(-Math.PI / 2);
    bars(g, 5, 2, 28, 5, 95);
    para(g, 6, 9, 26, 4, 2, INK, 96);
  });
}

/** Where the board lies on its picture. */
export const boardFit = (outline) => {
  const xs = outline.map((p) => p[0]),
    zs = outline.map((p) => p[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs);
  return [x0, z0, Math.max(...xs) - x0, Math.max(...zs) - z0];
};

/** The artwork of the system board, or null when the model has another one. */
export function r710Board(spec) {
  const part = spec.parts.find((p) => p.type === "r7board");
  if (!part) return null;
  const [x0, z0, w, h] = boardFit(part.opt.outline),
    S = 4.4;
  return pcbCanvas(Math.round(w * S), Math.round(h * S), 71, {
    base: "#11502f",
    trace: "rgba(84,146,84,.42)",
    dense: 2.7,
    draw: (g) => {
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W1 = "rgba(228,236,226,.86)",
        r = rng(12);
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
      // wide copper under the regulators
      for (const [x, z, a, b] of [
        [126, 208, 96, 70],
        [232, 208, 92, 74],
        [20, 212, 90, 60],
        [336, 212, 92, 60],
        [206, 500, 84, 60],
      ])
        round(g, X(x), Y(z + b), a, b, 3, "rgba(116,140,58,.26)");
      for (const p of spec.parts) {
        const c = p.pos[0] + p.size[0] / 2;
        if (p.type === "dimm") {
          t(p.tag, c, p.pos[2] - 3.4, 2.6);
          fr(p.pos[0] - 0.6, p.pos[2] - 1, p.size[0] + 1.2, p.size[2] + 2, 0.2);
        }
        if (p.type === "r7sink") {
          t("CPU" + p.tag, c, p.pos[2] - 9, 3.4);
          fr(p.pos[0] + 6, p.pos[2] - 4, p.size[0] - 12, p.size[2] + 8, 0.3);
        }
        if (p.type === "r7fan") t("FAN" + p.tag, c + 13, 224, 2.6);
      }
      t("PS2", 51, 436, 2.6);
      t("PS1", 121, 436, 2.6);
      t("RISER2", 182, 546, 2.6, 1);
      t("RISER1", 291, 546, 2.6, 1);
      t("SYSTEM BOARD RELEASE", 212, 589, 2);
      t("BATTERY", 272, 246.6, 2.2);
      t("CTRL_PNL", 68, 219, 2.2);
      t("BACKPLANE", 335, 219, 2.2);
      t("SATA_A", 307, 444, 2);
      t("iDRAC6 ENTERPRISE", 396, 658, 2.2);
      // tables of part names, where there is room
      for (const [x, z, a, b] of [
        [214, 510, 26, 26],
        [250, 556, 40, 20],
        [178, 640, 24, 16],
        [332, 612, 26, 30],
        [366, 616, 34, 14],
        [320, 430, 40, 12],
      ]) {
        fr(x, z, a, b, 0.3);
        for (let i = 0; i < Math.floor(b / 2.6) - 1; i++)
          for (let j = 0; j < Math.floor(a / 7); j++)
            if (r() < 0.86)
              t("RCUL"[Math.floor(r() * 4)] + Math.floor(100 + r() * 890), x + 4 + j * 7, z + b - 2.6 - i * 2.6, 1.7);
      }
      // rows of open holes beside the slots of the risers
      for (const [x, z] of [
        [180, 512],
        [314, 508],
      ])
        for (let i = 0; i < 34; i++)
          for (let j = 0; j < 4; j++) dot(g, X(x + j * 2), Y(z + i * 2.4), 0.55, "rgba(206,196,120,.8)");
      for (const [x, z] of part.opt.screws) dot(g, X(x), Y(z), 4.6, "#bfc2b4");
      g.restore();
    },
  });
}
