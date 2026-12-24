// Printed things of the ProLiant DL360 Gen9 and DL380p Gen8, beside the ones they share with the DL380 Gen9.
import { T, R, L, box, para, bars, usbIcon, pulse, powerIcon, fanIcon, INK } from "../pen.js";
import { boardFit, proliantBoard, proliantPrints } from "./proliant-art.js";

const WH = "#eceded",
  YEL = "#f3cf1b",
  SKY = "#2f7fc4",
  DEEP = "#25506f",
  GREY = "#2c2e32";

const poly = (g, col, ...p) => {
  g.fillStyle = col;
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
  g.fill();
};
const tile = (g, x, y, w, h, r, col, line) => {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
  if (!line) return;
  g.strokeStyle = line;
  g.lineWidth = 0.25;
  g.stroke();
};
const warn = (g, x, y, s, col, ink) => {
  poly(g, col, [x, y - s], [x + s * 1.12, y + s * 0.9], [x - s * 1.12, y + s * 0.9]);
  R(g, x - s * 0.1, y - s * 0.35, s * 0.2, s * 0.7, ink);
  R(g, x - s * 0.1, y + s * 0.5, s * 0.2, s * 0.2, ink);
};
const net = (g, x, y, s, col) => {
  L(g, col, s * 0.16, [x - s, y], [x + s, y]);
  L(g, col, s * 0.16, [x, y - s * 0.6], [x, y]);
  for (const a of [-0.8, 0, 0.8]) {
    if (a) L(g, col, s * 0.16, [x + a * s, y], [x + a * s, y + s * 0.4]);
    R(g, x + a * s - s * 0.28, a ? y + s * 0.34 : y - s * 1.1, s * 0.56, s * 0.56, col);
  }
};
// small drawing of a cage that comes out, for the instruction labels
const cage = (g, x, y, up) => {
  poly(g, "#8f959a", [x - 6, y + 3], [x - 3.6, y - 2], [x + 4.4, y - 2], [x + 6.2, y + 3]);
  poly(g, "#5d6469", [x - 6, y + 3], [x + 6.2, y + 3], [x + 6.2, y + 4.8], [x - 6, y + 4.8]);
  R(g, x - 1.4, y - 0.8, 2.8, 1.6, SKY);
  L(g, INK, 0.5, [x, y - 2.6], [x, y - 5.6]);
  poly(g, INK, ...(up ? [[x - 1.3, y - 5], [x + 1.3, y - 5], [x, y - 7]] : [[x - 1.3, y - 4], [x + 1.3, y - 4], [x, y - 2.2]]));
};
const name = (model, gen) => (g) => {
  tile(g, 0.1, 0.1, 14.2, 11.4, 1.3, "#d3d5d6", "#97999c");
  ["ProLiant", model, gen].forEach((s, i) => T(g, s, 7.2, 2.4 + i * 3.5, 2.8, "#3a3c40", "center", 600));
};

const LABELS = [
  // numbers of the fans, with the arrow of the air
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => ["no" + i, 13, 6, 9, (g) => {
    fanIcon(g, 3, 3, 2, WH);
    T(g, String(i), 7, 3.2, 4.4, WH, "center", 700);
    poly(g, WH, [9.4, 4.4], [12.2, 4.4], [10.8, 1.6]);
  }]),
  ["name360", 14.4, 11.6, 9.6, name("DL360", "Gen9")],
  ["name380p", 14.4, 11.6, 9.6, name("DL380p", "Gen8")],
  // black strip on the riser cage of the DL360, read from the side
  ["riser360", 22, 168, 5, (g) => {
    R(g, 0, 0, 22, 168, "#232324");
    g.translate(0, 168);
    g.rotate(-Math.PI / 2);
    T(g, "NIC Module Removal", 70, 3.4, 3.7, WH, "center", 700);
    T(g, "Slot 1", 24, 5, 4, WH, "center", 700);
    poly(g, WH, [30.6, 6.4], [34, 6.4], [32.3, 3.4]);
    T(g, "Slot 2", 24, 16.6, 4, WH, "center", 700);
    poly(g, WH, [30.6, 15.2], [34, 15.2], [32.3, 18.2]);
    for (let i = 0; i < 3; i++) {
      const x = 44 + i * 18;
      tile(g, x, 6.6, 17, 13.6, 0.8, "#f0f0ee");
      T(g, String(i + 1), x + 2, 9, 3.2, INK, "center", 700);
      if (i < 2) cage(g, x + 9.4, 15.2, i === 1);
      else {
        g.strokeStyle = SKY;
        g.lineWidth = 1.7;
        g.beginPath();
        g.arc(x + 9.4, 13.8, 3.6, 0, 7);
        g.stroke();
        R(g, x + 8.8, 11.2, 1.2, 5.2, DEEP);
      }
    }
    R(g, 101, 1.6, 47, 18.8, YEL);
    box(g, 101.6, 2.2, 45.8, 17.6, INK, 0.4);
    warn(g, 109, 5.6, 1.9, INK, YEL);
    T(g, "CAUTION:", 125, 5.8, 3.7, INK, "center", 800);
    T(g, "Shut down server and disconnect", 124.6, 10.2, 2.4, INK, "center", 600);
    T(g, "all power before removing", 124.6, 13.4, 2.4, INK, "center", 600);
    T(g, "this PCI riser cage.", 124.6, 16.6, 2.4, INK, "center", 600);
  }],
  // top of a supply: the green field one sees through the cage
  ["psuTop", 60, 46, 3.4, (g) => {
    R(g, 0, 0, 60, 46, "#8fdccb");
    T(g, "500W", 45, 7, 7, INK, "center", 700);
    para(g, 3, 4, 26, 8, 3, "#28423c", 61);
    para(g, 3, 16, 30, 26, 8, "#28423c", 62);
    tile(g, 40, 14, 15, 17, 1, "#e9ecec", "#6d7476");
    T(g, "80", 47.5, 19.4, 7, "#4b5053", "center", 800);
    T(g, "PLUS", 47.5, 25.2, 3.4, "#4b5053", "center", 700);
    bars(g, 40, 35, 16, 6, 63);
  }],
  ["watt500", 20, 20, 6.4, (g) => {
    g.beginPath();
    g.arc(10, 10, 10, 0, 7);
    g.clip();
    R(g, 0, 0, 20, 20, "#2b2c33");
    R(g, 0, 0, 20, 10.6, "#ffcf33");
    T(g, "500W", 10, 7.4, 5.4, "#33332f", "center", 800);
  }],
  ["cellK", 80, 12, 4, (g) => {
    R(g, 0, 0, 80, 12, "#1a1b1d");
    T(g, "Smart Storage Battery", 21, 3, 3.2, WH, "center", 700);
    para(g, 2, 6, 40, 5, 3, "#c9cbcd", 64);
    T(g, "96W", 50, 6.4, 5, WH, "center", 800);
    box(g, 60, 2, 8, 8, WH, 0.4);
    warn(g, 74, 6.4, 3, WH, "#1a1b1d");
  }],
  ["dvd", 34, 6.4, 9, (g) => {
    const w = "#c9cbcd";
    box(g, 0.6, 0.8, 7.6, 4.8, w, 0.4);
    T(g, "RW", 4.4, 3.4, 3.4, w, "center", 700);
    T(g, "DVD", 15, 2.4, 3.6, w, "center", 800);
    T(g, "ROM", 15, 5.2, 2.2, w, "center", 600);
    T(g, "disc", 26.6, 2.6, 3.8, w, "center", 800);
    T(g, "RECORDABLE", 26.6, 5.3, 1.6, w, "center", 600);
  }],
  // the panel that shows which part has failed
  ["sid", 52, 46.4, 9, (g) => {
    const w = "#e6e8e9";
    R(g, 0, 0, 52, 46.4, "#141517");
    const led = (x, y, a = 1.6, b = 1.6) => box(g, x - a / 2, y - b / 2, a, b, w, 0.24);
    for (const [i, y] of [4.6, 11.8].entries()) {
      box(g, 3, y - 2.4, 11.6, 4.8, w, 0.3);
      led(5.2, y);
      T(g, "PS" + (i + 1), 10.6, y + 0.1, 2.4, w, "center", 700);
    }
    T(g, "NIC", 21.4, 5, 2.4, w, "center", 700);
    net(g, 21.4, 2, 1.2, w);
    for (let i = 0; i < 4; i++) {
      T(g, String(i + 1), 27.4 + i * 6.2, 2.4, 2.4, w, "center", 700);
      led(27.4 + i * 6.2, 5.2);
    }
    for (const [i, s] of [["POWER", "CAP"], ["OVER", "TEMP"], ["AMP", "STATUS"]].entries()) {
      tile(g, 16.6 + i * 11.8, 9.2, 10.8, 5, 2.4, "#141517", w);
      s.forEach((q, j) => T(g, q, 22 + i * 11.8, 10.8 + j * 1.9, 1.6, w, "center", 700));
    }
    T(g, "PROCS", 26, 22, 2.4, w, "center", 700);
    for (const x of [16.4, 35.6]) {
      box(g, x - 2, 20, 4, 4, w, 0.3);
      led(x, 22);
    }
    T(g, "2", 12.6, 22, 2.6, w, "center", 700);
    T(g, "1", 39.6, 22, 2.6, w, "center", 700);
    T(g, "DIMMS", 6.4, 25.4, 2.2, w, "center", 700);
    for (const [x, q] of [[2.6, 0], [27.4, 1]])
      for (let i = 0; i < 12; i++) {
        L(g, w, 0.3, [x + i * 1.95 + 0.4, 29], [x + i * 1.95 + 0.4, 37.4]);
        led(x + i * 1.95 + 0.4, 29.6, 1, 1.6);
        led(x + i * 1.95 + 0.4, 36.8, 1, 1.6);
        if (i % 2) T(g, String(q ? 12 - i : i + 1), x + i * 1.95 + 0.4, 27.4, 1.6, w, "center", 600);
        else T(g, String(q ? 12 - i : i + 1), x + i * 1.95 + 0.4, 39, 1.6, w, "center", 600);
      }
    T(g, "FANS", 7.4, 43.4, 2.2, w, "center", 700);
    fanIcon(g, 2.8, 43.4, 1.2, w);
    for (let i = 0; i < 6; i++) {
      box(g, 11.4 + i * 6.4, 41.6, 5.6, 3.4, w, 0.26);
      led(13 + i * 6.4, 43.3, 1.2, 1.2);
      T(g, String(i + 1), 15.4 + i * 6.4, 43.4, 2, w, "center", 700);
    }
  }],
  ["powerG", 7, 7, 14, (g) => powerIcon(g, 3.5, 3.8, 2.6, "#5dff48")],
  ["pulseK", 3.6, 2.6, 16, (g) => pulse(g, 1.8, 1.3, 1.2, GREY)],
  ["nicK", 3.6, 2.8, 16, (g) => net(g, 1.8, 1.5, 1.2, GREY)],
  ["uidP", 7, 3.6, 14, (g) => T(g, "UID", 3.5, 1.9, 2.3, "#dff6ff", "center", 700)],
  ["usbW", 5, 2.6, 16, (g) => usbIcon(g, 2.3, 1.3, 1.5, WH)],
  // long strip on the fan cage of the DL380p, and its blue bar
  ["cageBar", 200, 9, 4.4, (g) => {
    T(g, "Fan Cage Handle", 160, 4.8, 5.4, "#f3f7fb", "center", 700);
    tile(g, 130, 2, 4, 5.4, 1.4, "#f3f7fb");
    tile(g, 127.4, 2.4, 5, 1.6, 0.8, "#f3f7fb");
  }],
  ["boardBar", 78, 8, 5, (g) => {
    T(g, "System Board Removal Handle", 39, 4.2, 4.1, "#f3f7fb", "center", 700);
  }],
  // how the power backplane comes out: lies on the supplies
  ["psu380p", 84, 150, 4, (g) => {
    R(g, 0, 0, 84, 150, "#2a2a2c");
    g.translate(0, 150);
    g.rotate(-Math.PI / 2);
    T(g, "Power Backplane Removal", 72, 74, 5.4, WH, "center", 700);
    tile(g, 20, 12, 106, 54, 3, "#f1f1ef");
    for (let i = 0; i < 3; i++) {
      const x = 38 + i * 35;
      if (i) L(g, INK, 0.5, [x - 17.6, 12], [x - 17.6, 66]);
      g.save();
      g.translate(x, 41);
      g.scale(2, 2);
      cage(g, 0, 0, i > 0);
      g.restore();
      T(g, String(i + 1), x - 12, 18, 5, INK, "center", 700);
    }
    R(g, 130, 8, 17, 66, YEL);
    box(g, 130.8, 8.8, 15.4, 64.4, INK, 0.5);
    g.translate(138.5, 41);
    g.rotate(Math.PI / 2);
    T(g, "CAUTION", 3, -4, 5, INK, "center", 800);
    warn(g, -17, -3.6, 2.4, INK, YEL);
    para(g, -28, 1, 56, 5, 2, INK, 65);
  }],
  ["ddr3", 36, 12, 6, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR3 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 32, 5.4, 4, "#2b2d30", 66);
  }],
  ["ilo4", 14, 7, 9, (g) => T(g, "iLO 4", 7, 3.6, 4.6, "#cfd3d4", "center", 700)],
  // signs on the rear of the DL380p
  ...[4, 5, 6].map((i) => ["slot" + i, 5.4, 3.4, 12, (g) => {
    T(g, String(i), 1.6, 1.8, 3.3, GREY, "center", 700);
    poly(g, GREY, [3.4, 0.9], [3.4, 2.7], [5, 1.8]);
  }]),
  ["iloW", 8, 2.8, 14, (g) => T(g, "iLO", 4, 1.5, 2.6, WH, "center", 700)],
  ["comW", 9, 3, 14, (g) => T(g, "IOIOI", 4.5, 1.6, 2.7, WH, "center", 800)],
  ["watt750", 24, 24, 6, (g) => {
    g.beginPath();
    g.arc(12, 12, 12, 0, 7);
    g.clip();
    R(g, 0, 0, 24, 24, "#2b2c33");
    R(g, 1.4, 5, 21.2, 14, "#f39a1e");
    T(g, "750W", 12, 12.4, 7, "#26262a", "center", 800);
  }],
];

/** The labels of the family's own sheet, together with the ones of the DL380 Gen9. */
export function dlPrints(add) {
  proliantPrints(add);
  for (const label of LABELS) add(...label);
}

// The boards are written with the measures of the one of the DL380 Gen9, then moved to their place. The DL360
// Gen9 holds that very board; the one of the DL380p has the memory and the processors in the same positions.
export const MOVE = { h1board: [-5, 0, 19.5], g8board: [0, 0, 24] };
const LIKE = { h1board: "hpboard", g8board: "hpboard", h1sink: "hpheatsink", g8sink: "hpheatsink", hpdimm: "hpdimm", g8dimm: "hpdimm" };

// The board of the DL380p is shorter: its picture is taken as tall as the one of the DL380 Gen9, so that the
// labels of the inside find the same strip beside it.
export const asTall = (outline) => [...outline, [outline[0][0], outline[0][1] + 479]];

/** The artwork of the system board of either model. */
export function dlBoard(spec) {
  const board = spec.parts.find((p) => p.type === "h1board" || p.type === "g8board");
  if (!board) return null;
  const [dx, , dz] = MOVE[board.type];
  const parts = spec.parts
    .filter((p) => LIKE[p.type])
    .map((p) => ({ ...p, type: LIKE[p.type], pos: [p.pos[0] - dx, p.pos[1], p.pos[2] - dz] }))
    .map((p) => (p.type === "hpboard" && board.type === "g8board" ? { ...p, opt: { ...p.opt, outline: asTall(p.opt.outline) } } : p));
  const picture = proliantBoard({ ...spec, parts });
  if (board.type === "g8board") gen8(picture, asTall(board.opt.outline));
  return picture;
}

// what only the board of the DL380p has printed on it
function gen8(picture, outline) {
  const g = picture.getContext("2d"),
    { x0, z0, h, S } = boardFit(outline),
    ink = "rgba(230,237,230,.86)";
  g.save();
  g.scale(S, S);
  g.textBaseline = "middle";
  const X = (x) => x - x0,
    Y = (z) => h - (z - MOVE.g8board[2] - z0);
  // field of the memory card
  R(g, X(108), Y(640), 40, 26, "#0f6b45");
  T(g, "SD", X(140), Y(628), 11, ink, "center", 800);
  // white name plates under the blue handle
  for (const [x, z] of [[178, 434], [214, 434], [178, 426], [214, 426]]) {
    R(g, X(x), Y(z), 33, 6, "rgba(236,241,236,.94)");
    bars(g, X(x) + 2, Y(z) + 1, 28, 2.4, x + z, "#20352b");
  }
  g.restore();
}
