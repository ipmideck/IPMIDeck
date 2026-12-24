// Parts of the HPE ProLiant DL360 Gen9 (names in h1) and of the DL380p Gen8 (names in g8). Same rules as in
// ../builders.js: millimetres, x to the right seen from the front, y up, z towards the rear. What the two share with
// the DL380 Gen9 (drives, memory, board, supplies, cables) is taken from its family.
import { circle, hexes, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import proliant from "./proliant.js";
import { boardFit, hpLabels } from "./proliant-art.js";
import { MOVE, asTall, dlBoard, dlPrints } from "./proliant-dl360-art.js";

const HP = proliant.parts,
  TOP = 5.6; // upper face of the system board

// ---------------------------------------------------------------- small things
// printed label from the strip beside the artwork of the board
const inner = (k, plane, x, y, z, w, h, uv, turn = 0) => k.label(plane, x, y, z, w, h, uv, turn, "pcbMain");
const ringPart = (cx, cy, r0, r1, a, b, n = 8) => [...arc(cx, cy, r1, a, b, n), ...arc(cx, cy, r0, b, a, n)];
// hole with a thread, on a wall that looks to the rear
const thread = (k, x, y, z, r = 1.5) => {
  k.cyl("steelLight", x, y, z, r + 1, 0.5, "z", 16, r + 0.7);
  k.cyl("dark", x, y, z + 0.5, r, 0.05, "z", 12);
};
// flat plug of a SAS cable: nickel shell, black grip. The cable leaves towards -z
const sasPlug = (k) => {
  k.box("nickel", -10.6, -4.4, 0, 21.2, 8.8, 15, 0.4);
  k.box("blackSoft", -10.8, -4.8, -17, 21.6, 9.6, 18, 0.9);
  k.box("nickel", -3, 4.7, -12, 6, 0.8, 16, 0.2, 0);
};
// connector on the rear wall whose outer face is at z
const port = (k, x, y, z, s, f) => {
  k.push({ at: [x, y, z], ry: PI });
  k.push({ s });
  f();
  k.pop();
  k.pop();
};
// network socket with the clip at the top and two small lights
const jack = (k, x, y, z, s) =>
  port(k, x, y, z, s, () => {
    k.push({ rz: PI });
    rj45(k, false);
    k.pop();
    for (const a of [-5.6, 5.6]) {
      k.chip("sticker", a - 1.5, 4.2, -0.1, 3, 1.6, 0.2);
      k.chip("green", a - 1.1, 4.5, -0.14, 2.2, 1, 0.1);
    }
  });
// a drive that lies flat: the one of the DL380 Gen9 turned on its side, handle on the left and latch on the right
const lying = (k, p, uv) => {
  const [W, H, D] = p.size;
  k.push({ at: [W, 0, 0], rz: PI / 2 });
  HP.hpdrive(k, { ...p, size: [H, W, D] }, uv);
  k.pop();
};
// the lit quarter around the button of a lying drive whose lower left corner is x, y
const lit = (k, x, y, z, quarter) => {
  const a = quarter * (PI / 2) + 0.12;
  k.sheet("ledGreen", "xy", ringPart(x + 46.3, y + 7.15, 3.6, 4.8, a, a + PI / 2 - 0.24), [], z, 0.4, { solid: false });
};
// quick-release ear. o = distance from the drives going outwards, face = z of its front
const ear = (k, s, w, H, face, inset) => {
  const X = (o, a = 0) => (s > 0 ? o : -o - a),
    out = (P) => P.map(([o, q]) => [X(o), q]);
  k.prism(
    "hpSilver",
    "xz",
    out([[0.2, 4], [0.2, face + 7], [1.2, face + 5.6], [inset, face + 0.4], [inset + 1.4, face], [w - 1.2, face], [w, face + 1.4], [w, 4]]),
    0.6,
    H - 1.2,
    0.8,
  );
  // catch that locks on the rack, behind the face
  k.box("steelLight", X(0.4, 1.4), 4, 4, 1.4, H - 10, 18, 0.4);
  k.box("blackSoft", X(3, 15), 7, 4, 15, Math.min(24, H - 16), 9, 1);
  k.box("nickel", X(6, 9), 11, 12, 9, 12, 9, 0.6);
  return X;
};

// ---------------------------------------------------------------- DL360 Gen9: where the drives are
const COLS = [7.9, 88.4, 169.6, 250.6, 330.9],
  ROWS = [2.9, 20.1],
  BAYS = [[0, 1], [0, 0], [1, 1], [1, 0], [2, 1], [2, 0], [3, 0], [4, 0]]; // drives 1 to 8: column, row
const FANS = [41, 92, 150, 226, 285, 343, 393]; // axis of each fan module

const DL360 = {
  h1chassis(k, p) {
    const [W, , D] = p.size,
      H = 31;
    k.sheet("steel", "xz", rect(0, 0, W, D), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 1.2 : 0,
        dir = s ? 1 : -1,
        out = s ? W : 0,
        holes = [...hexes(600, 7, 86, 20, 5.4, 2.2), circle(520, 20, 2, 10), circle(430, 9, 2.4, 10), rrect(210, 12, 18, 5, 1.4), rrect(300, 12, 18, 5, 1.4)];
      k.sheet("steel", "zy", rect(0, 0, D, H), holes, x, 1.2, { solid: false });
      k.solid(x, 0, 0, 1.2, H, D);
      // strip inside, that the hooks of the lid go behind
      const cut = [109, 176, 190, 292, 306, 420, 434, 560, 574, D - 3];
      for (let i = 0; i < cut.length; i += 2) k.box("steelLight", s ? W - 2.4 : 1.3, 24, cut[i], 1.1, 16.2, cut[i + 1] - cut[i], 0.3, 0.6);
      // studs that hang in the rails of the rack
      for (const [z, y] of [[128, 19], [330, 19], [566, 19]]) {
        k.cyl("nickel", s ? out : out - 0.8, y, z, 4.4, 0.8, "x", 20);
        k.cyl("blackMat", s ? out + 0.8 : out - 3, y, z, 3.2, 2.2, "x", 16);
      }
      for (const [z, y] of [[18, 22], [18, 7], [96, 12], [250, 24], [470, 24], [650, 26]]) screw(k, out, y, z, "x", dir, 2);
    }
    k.box("hpSilver", 0.2, 0, -1.6, W - 0.4, 1.7, 9, 0.4);
    // walls between the columns of drives
    for (const x of [84.9, 166, 247.1, 327.4]) k.sheet("steelLight", "zy", rect(5, 1.2, 102, 39), [rrect(40, 8, 26, 8, 3), rrect(40, 25, 26, 8, 3)], x, 0.8);
  },
  h1frontcover(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv),
      small = [[17, 44], [17, 74], [66, 38], [66, 92], [120, 38], [120, 92], [166, 38], [166, 92], [232, 38], [232, 92], [262, 60], [268, 60], [330, 38], [392, 38], [392, 74], [420, 60]];
    // band of honeycomb holes along the front
    const row = 6.062,
      band = hexes(16, 6.4, W - 32, row * 4, 7, 2.75);
    for (let j = 0; j < 4; j++) {
      const z = 6.4 + j * row;
      k.sheet("steelLight", "xz", rect(0, z, W, row), band.filter((q) => q[0][1] > z && q[0][1] < z + row), H - 1.2, 1.2, { solid: false });
    }
    const z1 = 6.4 + 4 * row;
    k.sheet("steelLight", "xz", rect(0, -0.6, W, 7), [], H - 1.2, 1.2, { solid: false });
    k.sheet("steelLight", "xz", rect(0, z1, W, D - z1), small.map(([x, z]) => circle(x, z, 1.7, 12)), H - 1.2, 1.2, { solid: false });
    k.solid(0, H - 1.2, -0.6, W, 1.2, D + 0.6);
    k.box("blackMat", 8, H - 1.8, 1, W - 16, 0.4, D - 4, 0, 0);
    for (const x of [0, W - 1.2]) k.box("steelLight", x, 31, 0, 1.2, H - 32, D, 0.3, 0.7);
    for (const s of [0, 1]) for (const z of [16, 84]) screw(k, s ? W : 0, 37, z, "x", s ? 1 : -1, 2);
    k.label("top", 387, H + 0.04, 62, 46, 12, hp.white1);
    k.label("top", 34, H + 0.04, 66, 36, 21, hp.white2, 1);
    k.label("top", 217, H + 0.04, 70, 40, 14.4, hp.surface);
  },
  h1ear(k, p, uv) {
    const hp = hpLabels(uv),
      s = p.opt.side,
      z = -p.pos[2];
    k.push({ at: [s > 0 ? 1 : 0, 0, z] });
    const X = ear(k, s, 23.9, 42.6, -13, 1.6);
    // raised field with the name, and the lip one pulls
    k.prism("hpSilver", "xy", rrect(X(4.4, 16.4), 9.4, 16.4, 29, 1.6, 4), -13.5, 1, 0.45, 0);
    k.prism("hpSilver", "zy", [[-12.4, 4], [-14.6, 4.4], [-15.2, 5.8], [-14.4, 7.2], [-12.4, 7.4]], X(2.6, 20), 20, 0.5, 0);
    if (s > 0) k.label("front", X(12.6), 17, -13.54, 14.4, 11.6, hp.name360);
    else k.label("front", X(12.6), 27.6, -13.54, 11.4, 14.4, hp.xeon);
    k.pop();
  },
  // the black frame of the front: numbers, bars, vent strip with the pull-out tab, blank over drives 7 and 8, lights
  h1front(k, p, uv) {
    const hp = hpLabels(uv);
    k.push({ at: [-p.pos[0], -p.pos[1], -p.pos[2]] });
    const posts = [[2.2, 5.5], [82.6, 5.6], [163.1, 6.3], [244.3, 6.1], [325.3, 5.4], [405.6, 2.2]];
    for (const [i, [x, w]] of posts.entries()) k.box("blackSoft", x, 1.8, -0.8, w, i > 2 ? 17 : 34.6, 6, 0.3);
    k.box("blackSoft", 2.2, 17.5, 0.2, 405.6, 2.2, 6, 0.3);
    k.box("blackMat", 2.2, 1.8, 36, 405.6, 38.6, 1, 0, 0);
    BAYS.forEach(([c, r], i) => {
      k.label("front", posts[c][0] + posts[c][1] / 2 + 0.2, ROWS[r] + 7.2, -0.84, 4.6, 2.6, hp["bay" + (i + 1)]);
      lit(k, COLS[c], ROWS[r], -2.86, (i + 1) % 4);
      // springs of the slot
      for (let j = 0; j < 12; j++) k.chip("nickel", COLS[c] + 3 + j * 6, ROWS[r] - 0.5, 3, 4, 0.4, 2);
    });
    // vent strip over the first six drives
    const slots = [];
    for (let x = 5.6; x < 243; x += 5.7) if (x < 188 || x > 228) slots.push(rrect(x, 37.9, 4.1, 2.3, 0.4, 1));
    k.sheet("blackSoft", "xy", rect(2.2, 34.9, 242.6, 6.5), slots, -0.8, 1.6, { solid: false });
    k.solid(2.2, 34.9, -0.8, 242.6, 6.5, 4);
    k.prism("black", "xy", rrect(193.4, 37.1, 33.4, 3.7, 0.8, 3), -2.2, 5, 0.5, 0);
    for (const x of [195.4, 214.4]) k.chip("sticker", x, 38.8, -2.24, 10.4, 0.34, 0.05);
    k.label("front", 210.1, 38.95, -2.25, 3, 3, hp.info);
    // blank of the media bay
    const x0 = 244.9,
      x1 = 407.8,
      field = [];
    for (let i = 0; i < 23; i++) for (let j = 0; j < 6; j++) field.push(rrect(x0 + 5.2 + i * 6.7, 21.3 + j * 3.34, 5.4, 2.4, 0.6, 1));
    k.sheet("hpDark", "xy", rect(x0, 19.8, x1 - x0, 21.6), field, -1.2, 1.4, { solid: false });
    k.solid(x0, 19.8, -1.2, x1 - x0, 21.6, 8);
    for (const y of [19.8, 40.4]) k.box("hpDark", x0, y, -1.1, x1 - x0, 1, 6, 0.3, 0);
    for (const x of [x0, x1 - 1]) k.box("hpDark", x, 19.8, -1.1, 1, 21.6, 6, 0.3, 0);
    k.box("dark", x0 + 1, 20.6, 7, x1 - x0 - 2, 20, 0.6, 0, 0);
    k.pop();
  },
  h1drive: lying,
  h1control(k, p, uv) {
    const [W, H] = p.size,
      hp = hpLabels(uv);
    k.sheet("blackSoft", "xy", rect(0, 0, W, H), [36.2, 32.3, 28.5].map((y) => rrect(14, y - 1.2, 6.4, 2.4, 0.4, 1)).concat([rect(13.8, 4.2, 6.4, 13.6)]), 0, 1.6);
    for (const x of [0, W - 0.8]) k.box("blackSoft", x, 0, 0.1, 0.8, H, 7, 0.3, 0);
    k.box("dark", 0.8, 0.6, 14, W - 1.6, H - 1.2, 1, 0, 0);
    const light = (mat, y, s) => {
      k.box("black", 7.3 - s / 2 - 0.5, y - s / 2 - 0.5, -0.16, s + 1, s + 1, 0.6, 0.2, 0);
      k.box(mat, 7.3 - s / 2, y - s / 2, -0.6, s, s, 1, 0.35, 0);
    };
    light("ledGreen", 32.4, 4.2);
    light("ledGreen", 24, 2.6);
    light("ledGreen", 17.4, 2.6);
    light("ledBlue", 8.2, 4);
    k.label("front", 7.3, 36.8, -0.04, 2.9, 2.9, hp.power);
    k.label("front", 7.3, 27.4, -0.04, 3.2, 2.3, hp.health);
    k.label("front", 7.3, 20.6, -0.04, 3.2, 2.5, hp.nic);
    k.label("front", 7.3, 12.4, -0.04, 4.4, 1.8, hp.uid);
    screw(k, 17, 23.8, 0, "z", -1, 2);
    k.label("front", 17, 19.8, -0.04, 6, 2.4, hp.ss);
    k.push({ at: [17, 11, -0.3], rz: PI / 2 });
    usbA(k, "blue");
    k.pop();
    k.solid(0, 0, 0, W, H, 30);
  },
  // two rows of sockets behind the drives, the ports of the two cables
  h1backplane(k, p) {
    const [W, H] = p.size,
      [ox, oy] = p.pos;
    k.sheet("pcb", "xy", rect(0, 0, W, H), BAYS.map(([c, r]) => rrect(COLS[c] - ox + 18, ROWS[r] - oy + 5.6, 36, 3.2, 1.4, 3)), 0, 1.6);
    k.chip("yellow", 0.4, H, 0.1, W - 0.8, 0.3, 1.4);
    for (const [c, r] of BAYS) {
      const x = COLS[c] - ox,
        y = ROWS[r] - oy;
      k.box("black", x + 16, y + 4.6, -7, 40, 5.2, 7, 0.4);
      k.box("nickel", x + 17, y + 4.8, 1.6, 38, 4.8, 0.3, 0.1, 0);
    }
    // steel strip that holds it, with its hooks
    k.box("steelLight", -1, H - 2.4, -4.6, W + 2, 2, 4.4, 0.3);
    for (const x of [22, 104, 186, 268, 350, 398]) {
      k.box("steelLight", x - 7, H + 0.4, -4, 14, 0.8, 12, 0.3, 0.6);
      k.box("steelLight", x - 7, H - 7, 7.2, 14, 8, 0.8, 0.3, 0);
      screw(k, x + 12, H - 5, 1.6, "z", 1, 2.4);
    }
    const r = rng(6);
    for (let i = 0; i < 70; i++) k.chip(i % 3 ? "grey" : "chip", 4 + r() * (W - 10), 1.6 + r() * 3, 1.6, 2, 1, 0.8);
    for (let i = 0; i < 40; i++) k.chip(i % 3 ? "grey" : "chip", 4 + r() * (W - 10), 15.4 + r() * 3, 1.6, 2, 1.1, 0.8);
    for (const x of [286, 352]) {
      k.push({ at: [x, 24, 16.6], ry: PI });
      sasPlug(k);
      k.pop();
    }
    k.box("ivory", 8, 20, 1.6, 15, 10, 9, 0.5);
    for (let i = 0; i < 4; i++) k.chip("dark", 9.6 + i * 3.4, 21.4, 10.56, 2.4, 7, 0.1);
  },
  // battery that keeps the memory of the storage controller when the power fails
  h1battery(k, p, uv) {
    const [W, H, D] = p.size;
    k.prism("black", "zy", [[0, 0], [D, 0], [D, H - 7], [D - 5, H], [5, H], [0, H - 7]], 0, W - 12, 1);
    k.prism("blackSoft", "zy", [[2, 0], [D - 2, 0], [D - 2, H - 6], [D - 6, H - 2], [6, H - 2], [2, H - 6]], W - 12, 12, 0.6);
    for (const x of [6, 78, 148]) k.box("blackSoft", x, 2, -0.6, 3, H - 9, D + 1.2, 0.4, 0);
    k.label("top", W / 2 - 4, H + 0.04, D / 2, 92, 13.8, hpLabels(uv).cellK);
    k.box("blue", -3.4, 3, 3, 6, H - 8, D - 6, 0.8);
    k.box("blue", -6, H - 10, 7, 6, 3, D - 14, 0.8, 0);
    ["red", "yellow", "wire", "green"].forEach((m, i) =>
      k.tube(m, [[W - 2, 8 + i, 6 + i * 2], [W + 10, 11 + i, 3 + i * 2], [W + 24, 9 + i, -1 + i], [W + 30, 8 + i, -5]], 0.7, { seg: 5, step: 5, occ: i ? 0 : 0.5 }),
    );
  },
  // floor under the seven fans with their numbers
  h1fanfloor(k, p, uv) {
    const hp = hpLabels(uv);
    k.box("steelLight", 4, 1.2, 142, 427, 0.9, 86, 0.2);
    k.box("blackMat", 14, 2.1, 146.4, 408, 0.3, 9, 0.1, 0);
    FANS.forEach((x, i) => k.label("top", x, 2.46, 151, 13, 6, hp["no" + (i + 1)]));
    for (const x of [186, 191]) k.label("top", x, 2.46, 151, 4.6, 4, hp.warn1);
    // posts between the modules
    for (const x of [66.5, 121, 188, 255.5, 314, 368]) {
      const w = x === 188 ? 24 : 4;
      k.box("steelLight", x - w / 2, 2.1, 176, w, 5, 30, 0.3);
      k.cyl("blackMat", x, 7.1, 191, 1.8, 4, "y", 12);
    }
    k.box("ivory", 181, 2.1, 160, 14, 9, 9, 0.5);
    for (const [i, m] of ["yellow", "wire", "yellow", "wire"].entries())
      k.tube(m, [[183 + i * 3, 8, 168], [183 + i * 3, 13, 180], [184 + i * 3, 12, 205], [186 + i * 2.4, 14, 222]], 1, { seg: 6, step: 5, occ: 0.4 });
  },
  // fan module: two rotors one behind the other, dark red frames, an arm that reaches its socket on the board
  h1fan(k, p) {
    const [, H, D] = p.size,
      cx = 23,
      cy = 19.4,
      face = [[8, 1.6], [38, 1.6], [42.6, 6.2], [42.6, 32.6], [38, 37.2], [8, 37.2], [3.4, 32.6], [3.4, 6.2]],
      bore = circle(cx, cy, 17.4, 28);
    const deep = 64;
    // rotors
    for (const z of [4.4, 33]) {
      k.sheet("black", "xy", rrect(2.6, 0.8, 40.8, H - 1.2, 1.4, 2), [bore], z, 26.6, { solid: false });
      for (const x of [2, 42.4]) k.box("black", x, 6, z + 8, 1.6, H - 12, 10, 0.4, 0);
    }
    k.solid(2.6, 0.8, 4, 40.8, H - 1.2, 56);
    k.box("blackMat", 5, 2, 30.6, 36, H - 4, 2.8, 0, 0);
    // on top: the slanted ribs that lead the air
    for (const z of [6, 34.6]) {
      k.prism("blackSoft", "xz", [[6, z], [24, z], [32, z + 11], [32, z + 24], [6, z + 24]], H - 0.6, 0.9, 0.35, 0);
      k.prism("blackMat", "xz", [[27, z], [40, z], [40, z + 24], [35, z + 24], [35, z + 10.4]], H - 0.6, 0.5, 0.3, 0);
    }
    // red frames at both ends, clips at the sides
    for (const z of [0, deep - 4]) {
      k.sheet("hpRed", "xy", rrect(0.8, 0.2, 44.4, H, 3, 3), [face], z, 4, { solid: false });
      for (const x of [-0.6, 43.4])
        for (const y of [7, 25]) k.box("hpRed", x, y, z ? z - 5 : 3, 3.2, 7, 6, 0.6, 0);
      for (const x of [6, 32]) k.box("hpRed", x, H - 0.4, z ? z - 3 : 3, 8, 1.2, 4, 0.4, 0);
    }
    k.solid(0.8, 0.2, 0, 44.4, H, 4);
    k.solid(0.8, 0.2, deep - 4, 44.4, H, 4);
    // guard at the rear: an eight-sided ring and four diagonals
    for (let i = 0; i < 4; i++) {
      k.push({ at: [cx, cy, deep - 1.6], rz: PI / 4 + (i * PI) / 2 });
      k.box("hpRed", 7, -0.7, 0, 15, 1.4, 1.4, 0.2, 0);
      k.pop();
    }
    k.sheet("hpRed", "xy", circle(cx, cy, 8.4, 16), [circle(cx, cy, 6.6, 16)], deep - 1.6, 1.4, { solid: false });
    k.cyl("blackMat", cx, cy, 57, 7.4, 1.2, "z", 20);
    // arm with the plug, and its wires
    k.box("hpRed", 42, 25.6, deep - 6, 10.6, 5.6, 12, 0.7);
    k.box("hpRed", 41.4, 19, deep + 5, 11.8, 13.6, 13, 0.9);
    k.box("hpRed", 43.6, 32.4, deep + 7, 7.4, 1.4, 9, 0.5, 0);
    k.box("black", 43, 13.4, deep + 5.6, 8.6, 6.4, 7, 0.4);
    ["red", "wire", "yellow", "cableBlue"].forEach((m, i) =>
      k.tube(m, [[38 + i, 6, deep - 1], [41 + i, 8, deep + 2], [44 + i * 1.6, 12, deep + 6], [44 + i * 1.8, 16, deep + 9]], 0.6, { seg: 5, step: 4, occ: 0 }),
    );
    k.solid(0, 0, 0, 46, H, D - 14, 0.2);
  },
  // low heatsink with four heat pipes, that carry the heat to two rows of fins in front of the memory
  h1sink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      hp = hpLabels(uv),
      cut = 23;
    k.box("nickel", 5, 0, 10, W - 10, 3.4, D - 20, 0.6);
    k.box("steel", -3, 3.4, 2, W + 6, 1.4, D - 4, 0.4);
    k.box("alu", 0, 4.8, 0, W, 4.4, D, 0.5);
    k.solid(20, 9, 0, W - 40, H - 9, D);
    k.solid(0.4, 9, cut, W - 0.8, H - 9, D - 2 * cut);
    const fin = (x, z, d, t = 0.8) => k.box("alu", x - t / 2, 9, z, t, H - 9, d, 0.2, 0);
    for (let i = -8; i <= 8; i++) fin(c + i * 2.35, 0.6, D - 1.2);
    for (let i = 9; i <= 17; i++) for (const s of [-1, 1]) fin(c + s * i * 2.35, cut, D - 2 * cut, i === 17 ? 1.3 : 0.8);
    for (const x of [9.6, W - 9.6])
      for (const z of [11, D - 11]) {
        for (let i = 0; i < 4; i++) k.cyl("nickel", x, 10.4 + i * 2.6, z, 4, 1.3, "y", 14);
        k.cyl("wire", x, 9, z, 2.6, 12, "y", 10);
        k.cyl("nickel", x, 20.6, z, 4.6, 4.6, "y", 18, 4.3, 0.6);
        k.cyl("dark", x, 25.16, z, 2.4, 0.1, "y", 6);
      }
    // black frame that guides it on the processor
    for (const s of [0, 1]) k.prism("blackMat", "zy", [[4, 1.4], [D - 4, 1.4], [D - 4, 6], [D - 20, 6], [D - 26, 11], [26, 11], [20, 6], [4, 6]], s ? W + 0.2 : -1.8, 1.6, 0.4, 0);
    // pipes and the two rows they feed
    for (const s of [-1, 1]) {
      const from = s > 0 ? 84.5 : 57,
        to = s > 0 ? 139 : 2.5,
        a = s > 0 ? from - c : -(c + from),
        b = s > 0 ? to - c : -(c + to),
        near = Math.min(Math.abs(a), Math.abs(b)),
        far = Math.max(Math.abs(a), Math.abs(b));
      for (const [i, z] of [-49, -55.4].entries()) {
        const x = 12 + i * 11,
          y = 17;
        k.tube(
          "copper",
          [
            [c + s * x, 13, 16],
            [c + s * x, 14, 2],
            [c + s * (x + 0.6), 15.4, -14],
            [c + s * (x + 5 - i * 2), y + 2, -32 - i * 3],
            [c + s * (near - 6 + i * 2), y + 6, z + 2.4],
            [c + s * (near + 4), y + 7, z],
            [c + s * (far - 2), y + 7, z],
          ],
          2.7,
          { seg: 10, step: 4, tension: 0.4 },
        );
      }
      const n = 21;
      for (let i = 0; i < n; i++) k.box("alu", c + s * (near + 1.5 + (i * (far - near - 2)) / (n - 1)) - 0.45, 13.6, -60, 0.9, H - 14.6, 15.4, 0.2, 0);
      k.solid(s > 0 ? c + near : c - far, 13.6, -60, far - near, H - 14.6, 15.4);
    }
    k.label("top", c, H + 0.05, D / 2, 24, 14, hp.white2);
  },
  h1board(k, p, uv) {
    k.push({ at: MOVE.h1board });
    HP.hpboard(k, p, uv);
    k.pop();
    // black sheet over the board in front of the supplies
    k.sheet("blackSoft", "xz", [[62, 470], [143, 470], [143, 506], [40, 506], [40, 482], [62, 482]], [circle(120, 480, 4, 16)], 24.4, 0.8);
  },
  // steel box around the two supplies, with the openings that show them
  h1psucage(k, p) {
    const [W, H, D] = p.size,
      y = H - 1;
    k.sheet(
      "steelLight",
      "xz",
      rect(0, 0, W, D),
      [rrect(4, 44, 62, 82, 2, 3), rrect(77, 60, 30, 48, 2, 3), rrect(112, 14, 5, 26, 1.4), rrect(18, 12, 26, 6, 1.4), rrect(89, 12, 16, 6, 1.4), circle(62, 22, 3, 16), circle(126, 118, 3, 16)],
      y,
      1,
      { solid: false },
    );
    k.solid(0, y, 0, W, 1, D, 0.6);
    for (const x of [0, W / 2 - 0.4, W - 1]) k.box("steelLight", x, 0, 0, 1, y, D, 0.2);
    for (const [x, z] of [[8, 8], [W - 8, 8], [8, D - 34], [W - 8, D - 34], [W / 2, 30]]) k.cyl("dark", x, H, z, 1.8, 0.05, "y", 12);
    for (const x of [30, 100]) k.prism("steelLight", "xz", rrect(x, D - 40, 24, 5, 2.5, 4), H - 0.1, 0.5, 0.3, 0, 1);
    for (const x of [58, 122]) k.cyl("teal", x, H, 24, 2.6, 0.1, "y", 16);
  },
  h1psu(k, p, uv) {
    const s = p.size[1] / 40,
      hp = hpLabels(uv);
    k.push({ s });
    HP.hppsu(k, { ...p, size: [68.3, 40, p.size[2] / s] }, { ...uv, own: { ...uv.own, watt: hp.watt500 } });
    k.pop();
    k.label("top", p.size[0] / 2, p.size[1] - 0.3, 76, 60, 46, hp.psuTop);
  },
  // cage of slots 1 and 2: black strip with instructions, the board of the slots standing under it
  h1riser(k, p, uv) {
    const hp = hpLabels(uv),
      Y = 39.6;
    k.sheet("steelLight", "xz", [...arc(311, 495, 7, PI, PI * 1.5, 4), ...arc(323, 495, 7, -PI / 2, 0, 4), [330, 662], [304, 662]], [], Y, 1, { solid: false });
    k.solid(304, Y, 488, 26, 1.2, 174);
    k.box("blackSoft", 305, Y + 1, 492, 24, 0.3, 169, 0.1, 0);
    k.label("top", 317, Y + 1.36, 577, 22, 164, hp.riser360, 0);
    k.sheet("blue", "xz", [[308, 489.4], [326, 489.4], [328, 492.6], [306, 492.6]], [], Y + 1, 0.3, { solid: false });
    // plate at the rear over slot 1, rounded towards the strip
    k.sheet(
      "steelLight",
      "xz",
      [[304, 660], [330, 660], ...arc(344, 646, 14, PI, PI / 2, 8), [431, 660], [431, 697], [304, 697]],
      [352, 377, 402].map((x) => rrect(x, 668, 14, 4.4, 2.2, 5)).concat([circle(312, 688, 2, 12), circle(424, 690, 2, 12)]),
      Y,
      1,
      { solid: false },
    );
    k.solid(304, Y, 660, 127, 1, 37);
    // plate over slot 2
    k.sheet(
      "steelLight",
      "xz",
      [[238, 664], [252, 664], ...arc(262, 654, 10, PI, PI * 1.5, 5).reverse().map(([x, z]) => [x, 664 + (654 - z) * 0.4]), [284, 650], [302, 650], [302, 697], [238, 697]],
      [252, 274].map((x) => rrect(x, 676, 14, 4.4, 2.2, 5)).concat([circle(296, 658, 2, 12)]),
      Y - 0.2,
      1,
      { solid: false },
    );
    k.solid(238, Y - 0.2, 650, 64, 1, 47);
    // board with a slot on each side
    k.box("hpBrown", 309.6, 16, 500, 1.6, 23, 146, 0.2);
    for (const [x, a, d, y] of [[311.2, 540, 92, 25], [298.8, 540, 92, 25]]) {
      k.box("black", x, y, a, 10.8, 7.4, d, 0.5);
      k.chip("dark", x > 310 ? x + 10.78 : x - 0.04, y + 2.8, a + 3, 0.06, 1.8, d - 6);
      k.box("black", x > 310 ? x : x - 4, y - 1, a + d, 14.8, 9.4, 5, 0.8, 0);
    }
    k.sheet("steelLight", "zy", rect(490, 14, 14, 25.6), [], 309, 2.4);
    k.box("steelLight", 304, 12, 646, 8, 27.6, 1.2, 0.3);
    for (const z of [496, 652]) {
      k.cyl("nickel", 306, 12, z, 2.6, 27, "y", 14);
      k.cyl("blue", 306, 35.4, z, 5, 4, "y", 20, 4.6);
    }
    k.box("ivory", 311.2, 20, 508, 9, 14, 10, 0.5);
    for (const [y, z] of [[20, 526], [34, 526], [22, 638]]) k.cyl("nickel", 311.2, y, z, 2.6, 5, "x", 12);
  },
  h1rear(k, p, uv) {
    const hp = hpLabels(uv),
      Z = p.opt.z,
      z0 = Z - 1.2,
      m = "steelLight",
      e = Z + 0.05,
      back = (x, y, w, h, u, turn) => k.label("back", x, y, e, w, h, u, turn);
    // lower strip with the ports of the board
    k.sheet(
      m,
      "xy",
      [[146.6, 0], [434.4, 0], [434.4, 19.4], [146.6, 19.4]],
      [
        rect(352.4, 3.4, 58.4, 13.4),
        rect(318.4, 11, 15.8, 6.6),
        rect(318.4, 2.4, 15.8, 6.6),
        rect(257.8, 3.4, 18.6, 13),
        rect(194.4, 3.4, 58.8, 13),
        [[160, 5], [189, 5], [189, 16.6], [160, 16.6]],
        [[284, 4.4], [313, 4.4], [313, 16.4], [284, 16.4]],
        circle(421, 11.4, 2.2, 14),
        rrect(428.4, 12, 2.2, 4, 0.4, 2),
        rrect(428.4, 5, 2.2, 4, 0.4, 2),
      ],
      z0,
      1.2,
      { solid: false },
    );
    k.solid(146.6, 0, z0, 287.8, 19.4, 1.2);
    k.box("nickel", 352.6, 2.6, Z - 14, 58, 0.9, 14, 0.2, 0);
    for (let i = 0; i < 4; i++) jack(k, 403 - i * 14.27, 10, Z - 0.2, 0.9);
    for (let i = 0; i < 4; i++) jack(k, 245.2 - i * 14.27, 9.8, Z - 0.2, 0.9);
    jack(k, 267.1, 9.8, Z - 0.2, 0.98);
    k.sheet("ear", "xy", rect(316.6, 1.8, 19.4, 17), [rect(318.4, 11, 15.8, 6.6), rect(318.4, 2.4, 15.8, 6.6)], Z, 0.12, { solid: false });
    for (const y of [14.2, 5.6]) port(k, 326.3, y, Z - 0.2, 1.06, () => usbA(k, "blue"));
    k.box("black", 338, 6.3, Z - 0.4, 3.4, 2.8, 0.7, 0.2, 0);
    k.box("ledBlue", 338.3, 6.6, Z - 0.2, 2.8, 2.2, 0.8, 0.2, 0);
    back(340.4, 12, 4.8, 2.1, hp.uidk);
    back(344.6, 7, 7, 2.8, hp.ss);
    port(k, 298.5, 10.4, Z - 0.2, 0.9, () => {
      k.push({ at: [0, 0, -0.9] });
      dsub(k, 9, "blackMat");
      k.pop();
    });
    back(279.6, 10, 3, 6.8, hp.lan1);
    back(255.4, 1.8, 7.6, 2.7, hp.ilo);
    back(191.4, 10, 3.2, 7.4, hp.lan4);
    back(415.6, 9.4, 3.2, 7.4, hp.lan4);
    back(348.6, 14.4, 3, 6.8, hp.lan1l);
    k.sheet("vga", "xy", [[150, 1], [186.4, 1], [189.6, 4], [189.6, 18.8], [150, 18.8]], [], Z, 0.14, { solid: false });
    port(k, 174.6, 10.8, Z - 0.2, 0.92, () => {
      k.push({ at: [0, 0, -0.9] });
      dsub(k, 15, "vga");
      k.pop();
    });
    // row of small windows under the slots
    for (let x = 150; x < 416; x += 5.4) k.chip("dark", x, 20.4, Z + 0.01, 3, 1.8, 0.05);
    // slots: a plate in each, the wall around them
    k.sheet(
      m,
      "xy",
      rect(146.6, 19.4, 287.8, 21),
      [rect(320, 23.4, 97.6, 14), rect(243, 23.4, 60, 14), rect(168.6, 23.4, 58.4, 14)],
      z0,
      1.2,
      { solid: false },
    );
    for (const [x, w, ribs] of [[320, 97.6, 1], [243, 60, 1], [168.6, 58.4, 2]]) {
      k.box(m, x, 23, Z - 2.8, w, 14.8, 1.2, 0.2);
      if (ribs === 1) {
        k.prism(m, "xy", rrect(x + 9, 26, w - 22, 8.4, 4.2, 6), Z - 1.7, 0.9, 0.8, 0, 1);
        for (const y of [26.6, 33.8]) k.cyl("dark", x + w - 6, y, Z - 1.58, 1.2, 0.05, "z", 10);
      } else for (const y of [25.4, 31.4]) k.prism(m, "xy", rrect(x + 4, y, w - 8, 4.2, 2, 4), Z - 1.7, 0.7, 0.6, 0, 1);
    }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) k.chip("dark", 307 + i * 5, 23.6 + j * 3.6, Z + 0.01, 3, 2.2, 0.05);
    for (const [i, x, y] of [[1, 422.6, 30], [2, 312, 38.8], [3, 233.6, 38.8]]) back(x, y, 5, 3, hp["slot" + i]);
    // latch that frees the cage of the slots
    k.box("steelLight", 230.4, 20.6, Z, 9.6, 20, 4.4, 0.7);
    k.box("blue", 231.8, 35, Z + 4.2, 6.8, 5, 1.2, 0.5, 0);
    k.cyl("nickel", 157, 31, Z, 4, 1.6, "z", 24, 3.6);
    k.cyl("dark", 157, 31, Z + 1.6, 2, 0.05, "z", 6);
    for (const x of [428, 300.6]) thread(k, x, 30, Z, 1.4);
    // frame around the supplies
    k.box(m, 0.3, 0, z0, 146.4, 1.3, 1.2, 0.2);
    k.box(m, 0.3, 40.2, z0, 146.4, 0.9, 1.2, 0.2);
    for (const [x, w] of [[0.3, 4], [70.8, 4.9], [142.2, 4.5]]) k.box(m, x, 0, z0, w, 41, 1.2, 0.2);
    back(73.4, 34, 5, 1.7, hp.ps1);
    back(73.4, 8, 5, 1.7, hp.ps2);
  },
  h1cover(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv),
      z0 = p.pos[2],
      top = H - 1.2,
      Q = [72, 556 - z0, 38, 22]; // latch: x, z, width, depth
    // fields of honeycomb holes: two near the rear, one beside the latch
    const cutCorner = (list, x, z) => list.filter((q) => (q[0][0] - x) * 0.62 + (q[0][1] - z) > 0);
    const fields = [
      ...cutCorner(hexes(322, 644 - z0, 92, 30, 6.4, 2.5), 322, 664 - z0),
      ...cutCorner(hexes(176, 644 - z0, 122, 30, 6.4, 2.5), 176, 664 - z0),
      ...hexes(120, 556 - z0, 52, 21, 5.6, 2.2),
    ];
    const cuts = [630 - z0, 690 - z0, 548 - z0, 584 - z0];
    const strip = (a, b, holes) => k.sheet("steelLight", "xz", rect(0, a, W, b - a), holes, top, 1.2, { solid: false });
    const slots = [[196, 592], [220, 610]].map(([x, z]) => rrect(x, z - z0, 12, 6, 1));
    strip(0, cuts[2], []);
    strip(cuts[2], cuts[3], [rrect(Q[0], Q[1], Q[2], Q[3], 3, 4), ...fields.slice(-hexes(120, 556 - z0, 52, 21, 5.6, 2.2).length)]);
    strip(cuts[3], cuts[0], slots);
    strip(cuts[0], cuts[1], fields.slice(0, -hexes(120, 556 - z0, 52, 21, 5.6, 2.2).length));
    strip(cuts[1], D, []);
    k.solid(0, top, 0, W, 1.2, D);
    for (const x of [0, W - 1.2]) k.box("steelLight", x, 0, 0, 1.2, H - 0.6, D, 0.3);
    k.box("steelLight", 0.4, H - 2.6, D - 1, W - 0.8, 2.2, 1, 0.3);
    k.box("steelLight", 2, H - 2, -3, W - 4, 0.7, 5, 0.2, 0);
    // latch, lying in its well
    k.box("blackMat", Q[0] - 1, top - 1, Q[1] - 1, Q[2] + 2, 0.9, Q[3] + 2, 0.2, 0.6);
    k.prism("hpSilver", "xz", rrect(Q[0] + 1, Q[1] + 1.4, Q[2] - 12, Q[3] - 2.8, 2.4, 4), top - 0.2, 1.5, 0.5, 0.6);
    k.cyl("nickel", Q[0] + Q[2] - 6, top - 0.1, Q[1] + Q[3] / 2, 4.2, 1, "y", 24);
    k.cyl("dark", Q[0] + Q[2] - 6, top + 0.9, Q[1] + Q[3] / 2, 2, 0.05, "y", 6);
    for (const x of [246, 262, 278]) k.cyl("dark", x, H, 560 - z0, 1.5, 0.04, "y", 12);
    for (const [x, z] of [[62, 548], [116, 548], [62, 588], [116, 588]]) k.cyl("steel", x, H - 0.1, z - z0, 2.2, 0.3, "y", 14, 1.6);
    k.label("top", 58, H + 0.04, D - 16, 50, 18, hp.surface);
    k.label("top", 217, H + 0.04, 26, 46, 24, hp.hot1);
  },
};

// ---------------------------------------------------------------- DL380p Gen8: where things are
const COLS8 = [193.1, 281.6],
  ROWS8 = [62, 44.2, 26.3, 8.9], // drives 1 to 4 from the top on the left, 5 to 8 on the right
  FAN8 = { first: 15, pitch: 69 },
  RISERS8 = [[414, 301.7], [255.5, 143.6]]; // openings of the two riser cages on the rear, high and low x
const bay8 = (i) => [COLS8[i >> 2], ROWS8[i % 4]];

const DL380P = {
  g8chassis(k, p) {
    const [W, , D] = p.size,
      H = 73;
    k.sheet("steel", "xz", rect(4, 0, W - 8, D), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 5.2 : 4,
        out = s ? W - 4 : 4,
        dir = s ? 1 : -1,
        holes = [...hexes(628, 10, 60, 26, 4.8, 1.9), circle(512, 34, 2, 10), circle(420, 22, 2.4, 10)];
      for (const [z, y] of [[52, 57], [64, 60], [210, 14], [292, 60], [470, 60], [566, 58]]) holes.push(rrect(z, y, 2.6, 6, 1.3, 3));
      k.sheet("steel", "zy", rect(0, 0, D, H), holes, x, 1.2, { solid: false });
      k.solid(x, 0, 0, 1.2, H, D);
      // ledge the lid slides on, open where its hooks go in
      const cut = [104, 150, 158, 236, 250, 318, 332, 420, 434, 520, 534, 612, 626, D];
      k.box("steelLight", s ? W - 5.2 : 0, H - 1, 0, 5.2, 1.2, 104, 0.3, 0.6);
      for (let i = 0; i < cut.length; i += 2) k.box("steelLight", s ? W - 5.2 : 0, H - 1, cut[i], 5.2, 1.2, cut[i + 1] - cut[i], 0.3, 0.6);
      for (const z of [262, 344, 446]) {
        k.box("steelLight", s ? W - 6.4 : 5.2, H - 14, z, 1.2, 19, 13, 0.4, 0);
        k.cyl("nickel", s ? W - 7 : 6.4, H - 5, z + 6.5, 2.6, 0.7, "x", 12);
      }
      // studs that hang in the rails of the rack
      for (const z of [132, 332, 570]) {
        k.cyl("nickel", s ? out : out - 0.8, 50, z, 5, 0.8, "x", 20);
        k.cyl("blackMat", s ? out + 0.8 : out - 3.2, 50, z, 3.6, 2.4, "x", 16);
      }
      for (const [z, y] of [[16, 34], [16, 8], [92, 66], [180, 10], [470, 12], [612, 12], [684, 64]]) screw(k, out, y, z, "x", dir, 2.2);
    }
    // front edge and the two walls between the boxes of the front
    k.box("hpSilver", 8, 0, -1.4, W - 16, 2.4, 9, 0.5);
    for (const x of [184.6, 362.8]) k.sheet("steelLight", "zy", rect(8, 1.2, 96, 82), [rrect(40, 20, 26, 10, 3), rrect(40, 50, 26, 10, 3)], x, 0.8);
    k.prism("steelLight", "xz", rrect(40, 126, 116, 5, 2.5, 5), 1, 1.1, 0.9, 0, 1);
    for (const x of [20, 74, 134, 214, 272, 380]) screw(k, x, 1.2, 142, "y", 1, 2.6);
  },
  // quick-release ears: the screen port on the left one, power button, USB and lights on the right one
  g8ear(k, p, uv) {
    const hp = hpLabels(uv),
      s = p.opt.side,
      F = -12;
    k.push({ at: [s > 0 ? 0 : p.size[0], 0, -p.pos[2]] });
    const X = ear(k, s, 26.6, 87.3, F, 7.6);
    // lower tile, and the ridge above it one pulls with a finger
    k.box("hpSilver", X(8.7, 16.7), 2, F - 0.9, 16.7, 31, 1.6, 0.7, 0.4);
    k.prism("hpSilver", "zy", [[F + 0.4, 33.4], [F - 2, 33.8], [F - 2.6, 35.4], [F - 1.6, 37.2], [F + 0.4, 37.4]], X(8.2, 17.6), 17.6, 0.5, 0);
    if (s < 0) {
      k.label("front", X(17), 13.6, F - 0.94, 11.4, 14.4, hp.xeon);
      k.push({ at: [X(17.9), 62.7, F - 0.1], rz: PI / 2 });
      k.box("dark", -13, -5.4, -0.02, 26, 10.8, 0.3, 0.1, 0);
      dsub(k, 15, "vga");
      k.pop();
    } else {
      k.label("front", X(17), 13.4, F - 0.94, 14.4, 11.6, hp.name380p);
      k.box("black", X(17) - 4.8, 72.2, F - 0.9, 9.6, 9.6, 1.6, 1);
      k.label("front", X(17), 77, F - 0.94, 7, 7, hp.powerG);
      // the port is shallow: the ear is full behind it
      k.prism("black", "xy", rrect(X(17) - 8.4, 60.2, 16.8, 8.8, 1.6, 3), F - 0.5, 1, 0.3, 0);
      k.sheet("nickel", "xy", rrect(X(17) - 6.7, 61.5, 13.4, 6.2, 0.5, 2), [rrect(X(17) - 6.1, 62.1, 12.2, 5, 0.3, 2)], F - 1.5, 1.2, { solid: false });
      k.chip("dark", X(17) - 6.2, 62, F - 0.6, 12.4, 5.2, 0.2);
      k.chip("ivory", X(17) - 5.4, 64.8, F - 1.3, 10.8, 1.7, 0.8);
      k.prism("ledBlue", "xy", rrect(X(17) - 4, 52.6, 8, 4.4, 1.6, 4), F - 0.6, 1, 0.3, 0);
      k.label("front", X(17), 54.8, F - 0.64, 7, 3.6, hp.uidP);
      for (const [y, icon, w, h] of [[73, "pulseK", 3.6, 2.6], [64.2, "nicK", 3.6, 2.8]]) {
        // these two lie on the slanted strip beside the drives
        k.push({ at: [X(5.2), y, F + 2.7], ry: s * 0.72 });
        k.box("ledGreen", -1.2, -1.2, -0.7, 2.4, 2.4, 1, 0.3, 0);
        k.label("front", 0, 4, -0.62, w, h, hp[icon]);
        k.pop();
      }
    }
    k.pop();
  },
  // left box: disc drive over a field of small openings
  g8media(k, p, uv) {
    const [W, H] = p.size,
      holes = [];
    for (let i = 0; i < 26; i++) for (let j = 0; j < 11; j++) holes.push(rrect(6.7 + i * 6.2, 2.4 + j * 4.42, 5, 3.2, 0.6, 1));
    tiled(k, "hpDark", "xy", [[0.6, 0.6, 87, 24], [87, 0.6, W - 0.6, 24], [0.6, 24, 87, 53], [87, 24, W - 0.6, 53]], holes, 0, 1.6);
    k.sheet("hpDark", "xy", rect(0.6, 53, W - 1.2, H - 53.6), [rrect(22.8, 56.6, 133, 18.6, 1.6, 3)], 0, 1.6, { solid: false });
    for (const y of [0, H - 1.6]) k.box("hpDark", 0, y, 0.12, W, 1.6, 6, 0.5, 0);
    for (const x of [0, W - 1.6]) k.box("hpDark", x, 0, 0.12, 1.6, H, 6, 0.5, 0);
    k.box("dark", 2, 2, 7, W - 4, H - 4, 1, 0, 0);
    // disc drive: front plate, slot, button, light
    k.prism("black", "xy", rrect(23.4, 57.2, 131.8, 17.4, 1.2, 3), -0.7, 4, 0.5, 0.6);
    k.prism("blackSoft", "xy", rrect(26, 59.4, 126.6, 11.6, 0.8, 3), -1.2, 1, 0.3, 0);
    k.chip("dark", 27, 72.2, -0.74, 124.6, 0.7, 0.1);
    k.label("front", 47, 65.4, -1.24, 34, 6.4, hpLabels(uv).dvd);
    k.box("black", 104, 62.6, -1.9, 10.4, 4.6, 1.4, 0.6, 0);
    k.chip("sticker", 97, 62.8, -1.24, 4, 1.7, 0.1);
    k.cyl("dark", 120, 63.6, -1.23, 0.6, 0.06, "z", 8);
    k.solid(0, 0, 0, W, H, 9);
  },
  // box of the eight drives: openings above, numbers beside each drive, bright rails, lights that turn
  g8bay(k, p, uv) {
    const [W, H, D] = p.size,
      [ox, oy] = p.pos,
      hp = hpLabels(uv),
      slots = [];
    for (let i = 0; i < 27; i++) slots.push(rrect(4.4 + i * 6.3, H - 5.4, 5, 3.4, 0.6, 1));
    k.sheet("hpDark", "xy", rect(0, H - 7, W, 7), slots, 0, 1.6, { solid: false });
    k.solid(0, H - 7, 0, W, 7, 5);
    k.box("dark", 1, H - 6.6, 7, W - 2, 6, 0.6, 0, 0);
    k.box("hpDark", 0, 0, 0.2, W, 1.8, 5, 0.4);
    for (const [x, w] of [[0, 4], [82.4, 11.4], [171, W - 171]]) k.box("hpDark", x, 1.8, 0.2, w, H - 8.8, 5, 0.4);
    k.box("blackMat", 0.6, 1.8, 34, W - 1.2, H - 8, 1, 0, 0);
    for (const c of COLS8) {
      const x = c - ox;
      k.box("nickel", x - 3.4, 2, -0.2, 2.6, 72.4, 3, 0.3);
      k.box("nickel", x - 3.4, 2, -0.1, 80.6, 1.4, 3, 0.3, 0);
      for (const y of [23.2, 41.2, 59.2]) k.box("blackSoft", x - 0.6, y - oy + 0.2, 0.8, 75, 1.6, 30, 0.2, 0);
      k.box("steelLight", x - 2, 1.8, 5, 0.8, H - 9, D - 6, 0.2, 0.6);
    }
    for (let i = 0; i < 8; i++) {
      const [x, y] = bay8(i);
      lit(k, x - ox, y - oy, -0.86, (i + 1) % 4);
      k.label("front", (i < 4 ? 273.6 : 360) - ox, y - oy + 7.4, 0.16, 5.6, 3.2, hp["bay" + (i + 1)]);
    }
  },
  // right box: the panel that shows which part has failed, a USB port, the tab with the serial numbers
  g8sid(k, p, uv) {
    const [W, H] = p.size,
      hp = hpLabels(uv),
      holes = [];
    const field = (x0, y0, nx, ny) => {
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) holes.push(rrect(x0 + i * 6.2, y0 + j * 4.42, 5, 3.2, 0.6, 1));
    };
    field(5.4, 73.4, 10, 1);
    field(3.6, 1.8, 3, 5);
    field(53.2, 1.8, 3, 5);
    field(3.4, 24, 1, 11);
    field(65.4, 24, 1, 11);
    holes.push(rrect(29.5, 12, 13.8, 6.8, 0.4, 2));
    tiled(k, "hpDark", "xy", [[0.6, 0.6, W - 0.6, 23.8], [0.6, 23.8, 10, 72.6], [10, 23.8, 63.8, 72.6], [63.8, 23.8, W - 0.6, 72.6], [0.6, 72.6, W - 0.6, H - 0.6]], holes, 0, 1.6);
    for (const y of [0, H - 1.6]) k.box("hpDark", 0, y, 0.12, W, 1.6, 6, 0.5, 0);
    for (const x of [0, W - 1.6]) k.box("hpDark", x, 0, 0.12, 1.6, H, 6, 0.5, 0);
    k.box("dark", 2, 2, 7, W - 4, H - 4, 1, 0, 0);
    k.prism("black", "xy", rrect(9.8, 22.8, 53.6, 48, 2.4, 4), -0.5, 1.4, 0.4, 0.5);
    k.label("front", 36.6, 46.8, -0.54, 52, 46.4, hp.sid);
    for (let i = 0; i < 4; i++) k.chip("ledGreen", 36.6 - 26 + 27.4 + i * 6.2 - 0.6, 46.8 + 23.2 - 5.2 - 0.6, -0.62, 1.2, 1.2, 0.1);
    k.label("front", 36.4, 20.6, -0.04, 5, 2.6, hp.usbW);
    k.push({ at: [36.4, 15.4, -0.3] });
    usbA(k, "black");
    k.pop();
    k.prism("black", "xy", rrect(23, 1.8, 26, 6.6, 1, 3), -1.6, 4, 0.5, 0);
    for (const x of [25.4, 38.4]) k.chip("sticker", x, 4.9, -1.64, 8.2, 0.34, 0.05);
    k.label("front", 36, 5.05, -1.65, 3.2, 3.2, hp.info);
    k.solid(0, 0, 0, W, H, 9);
  },
  g8backplane(k, p) {
    const [W, H] = p.size,
      [ox, oy] = p.pos;
    k.sheet("pcb", "xy", rect(0, 0, W, H), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => rrect(bay8(i)[0] - ox + 18, bay8(i)[1] - oy + 5.6, 36, 3.2, 1.4, 3)), 0, 1.6);
    k.chip("yellow", 0.4, H, 0.1, W - 0.8, 0.35, 1.4);
    k.box("steelLight", -1, H - 5, -6, W + 2, 4, 5.8, 0.4);
    for (let i = 0; i < 8; i++) {
      const [x, y] = [bay8(i)[0] - ox, bay8(i)[1] - oy];
      k.box("black", x + 16, y + 4.6, -7, 40, 5.2, 7, 0.4);
      k.box("nickel", x + 17, y + 4.8, 1.6, 38, 4.8, 0.3, 0.1, 0);
      for (let j = 0; j < 5; j++) k.chip(j % 2 ? "chip" : "grey", x + 6 + j * 9, y + 13, 1.6, 2, 1.2, 0.8);
    }
    for (const x of [10, 88, 172]) screw(k, x, H - 3, 1.6, "z", 1, 3);
    for (const x of [96, 154]) {
      k.push({ at: [x, 34, 16.6], ry: PI });
      sasPlug(k);
      k.pop();
    }
    k.box("ivory", 12, 30, 1.6, 22, 12, 11, 0.6);
    for (let i = 0; i < 5; i++) for (const y of [31.6, 36.6]) k.chip("dark", 13.6 + i * 4.1, y, 12.55, 3, 3.6, 0.1);
  },
  // cage of the six fans, that comes out in one piece by its blue bar
  g8fancage(k, p, uv) {
    const { first, pitch } = FAN8,
      x0 = 11.4,
      W = 419,
      Y = 80.6,
      n = [0, 1, 2, 3, 4, 5],
      mid = (i) => first + pitch * i + 31.6,
      eight = (x) => [[x - 29, 20], [x - 19, 9], [x + 19, 9], [x + 29, 20], [x + 29, 56], [x + 19, 67], [x - 19, 67], [x - 29, 56]];
    k.box("steelLight", 8, 1.2, 172, 428, 1.4, 84, 0.3);
    k.sheet("steelLight", "xy", rect(x0, 3, W, 77), n.map((i) => circle(mid(i), 38, 29, 30)), 178.2, 1.4);
    k.sheet("steelLight", "xy", rect(x0, 3, W, 74), n.map((i) => eight(mid(i))), 231, 1.4);
    k.box("steelLight", x0, 72, 172, W, Y - 72, 7.4, 0.5);
    for (let i = 0; i <= 6; i++) {
      const x = first + pitch * i - 3.4;
      k.box("steelLight", x, 3, 179, 0.8, Y - 3.4, 53, 0.2, 0.8);
      // black hooks that hold each fan
      if (i && i < 6) k.prism("black", "xz", [[x - 2.2, 196], [x, 191], [x + 1.4, 191], [x + 3.4, 196], [x + 3.4, 214], [x + 1.4, 219], [x, 219], [x - 2.2, 214]], Y - 9, 9.6, 0.5, 0);
    }
    // black strip with the numbers, then the bar
    k.box("steelLight", x0, 71, 230.6, W, Y - 71, 13.6, 0.5);
    k.box("blackMat", x0 + 3, Y - 0.2, 232.4, W - 6, 0.36, 10, 0.1, 0);
    for (const i of n) k.label("top", mid(i), Y + 0.2, 237.4, 12.4, 5.7, uv["fan" + (i + 1)]);
    k.box("blue", x0 - 3, Y - 6, 244.4, W + 6, 6.6, 12, 0.8);
    k.label("top", 329, Y + 0.64, 250.4, 200, 9, hpLabels(uv).cageBar);
    // ends: black guides with a white arrow, held by the walls of the case
    for (const s of [0, 1]) {
      const x = s ? 430.6 : 5.6;
      k.box("steelLight", s ? 430.4 : 10.6, 3, 176, 0.9, 72, 66, 0.3);
      k.box("blackSoft", s ? 435.4 : 5.6, 20, 190, 4, 46, 40, 0.6);
      k.prism("sticker", "xz", [[x + (s ? -9 : 9), 234.6], [x + (s ? -5 : 13), 234.6], [x + (s ? -7 : 11), 239.6]], Y + 0.16, 0.08, 0.01, 0);
    }
  },
  g8dimm(k, p, uv) {
    HP.hpdimm(k, p, uv);
    if (p.opt.filled) k.label("left", p.size[0] / 2 - 2, 22.6, (p.size[2] - 133.35) / 2 + 36, 36, 12, hpLabels(uv).ddr3);
  },
  // tall heatsink of fins folded at the top, held by a steel strap; the blue plate is the handle that opens it
  g8sink(k, p, uv) {
    const [W, H, D] = p.size,
      c = W / 2,
      hp = hpLabels(uv),
      top = H - 6;
    // steel frame around the processor
    for (const s of [0, 1]) {
      const x = s ? W - 1.6 : 0;
      k.prism("steelLight", "zy", [[2, 0], [D, 0], [D, 16], [D - 8, 24], [D - 30, 24], [70, 14], [30, 14], [18, 26], [2, 26]], x, 1.6, 0.4);
      k.cyl("nickel", s ? W : -1, 18, D - 10, 3.4, 1, "x", 16);
      // legs of the strap and of the blue plate
      k.prism("steelLight", "zy", [[46, 10], [80, 10], [80, H], [46, H]], s ? W - 0.4 : -1, 1.4, 0.4, 0.6);
      k.prism("steelLight", "zy", [[1, 4], [10, 4], [17, 30], [17, H - 3], [1, H - 3]], x, 1.6, 0.4, 0.6);
      for (const [y, z] of [[H - 12, 54], [H - 12, 72], [H - 14, 9]]) k.cyl("nickel", s ? W + 1 : -1.5, y, z, 2, 0.5, "x", 12);
    }
    k.box("steelLight", 0, 0, D - 2, W, 13, 1.8, 0.4);
    k.box("black", 5, 0, 26, W - 10, 5, D - 32, 0.5);
    // fins, each with its edge folded over the next one
    k.box("alu", 6, 5, 32, W - 12, 4, D - 38, 0.4);
    k.solid(6, 9, 32, W - 12, top - 9, D - 38);
    const n = 27,
      step = (W - 12) / n;
    for (let i = 0; i < n; i++) {
      const x = 6 + i * step;
      k.chip("alu", x, 9, 32, 0.6, top - 9, D - 38);
      k.chip("alu", x + 0.7, top - 0.5, 32.4, step - 0.9, 0.5, D - 38.8);
    }
    for (const z of [42, D - 16]) k.box("nickel", 6.4, top - 0.1, z, W - 12.8, 0.5, 1.8, 0.2, 0);
    k.box("blackMat", c - 14, top, 33, 28, 0.3, 21, 0.1, 0);
    k.label("top", c, top + 0.34, 40, 15, 13, hp.wavew);
    k.label("top", c + 12, top + 0.06, D - 38, 24, 14, hp.white2, 1);
    // strap with a raised window
    k.sheet("steelLight", "xz", rect(-1, 44, W + 2, 38), [rrect(c - 14, 52, 11, 12, 2, 3), rrect(c + 3, 52, 11, 12, 2, 3)], H - 1.4, 1.4);
    k.prism("steelLight", "xz", rrect(c - 21, 47, 42, 5, 2, 3), H - 0.2, 2, 1.4, 0, 1);
    k.prism("steelLight", "xz", rrect(c - 21, 64, 42, 7, 2, 3), H - 0.2, 2, 1.4, 0, 1);
    for (const x of [c - 21, c - 3, c + 14]) k.prism("steelLight", "xz", rrect(x, 49, x < c - 10 ? 7 : x > c ? 7 : 6, 18, 1.4, 3), H - 0.2, 2, 1.2, 0, 1);
    // blue plate
    k.sheet("steelLight", "xz", [[-1, 0], [W + 1, 0], [W + 1, 19], [-1, 19]], [], H - 3, 1);
    k.sheet("blue", "xz", [[2, 0.6], [W - 2, 0.6], [W - 2, 12], [W - 7, 18], [7, 18], [2, 12]], [], H - 2, 0.9, { solid: false });
    k.box("blue", 2, H - 9, -0.6, W - 4, 7.8, 1, 0.3, 0);
    k.sheet("sticker", "xz", rect(c - 3, 6, 6, 6), [rect(c - 2.4, 6.6, 4.8, 4.8)], H - 1.08, 0.04, { solid: false });
    k.chip("sticker", c - 1, H - 1.08, 8, 2, 0.04, 2);
  },
  g8board(k, p, uv) {
    const o = p.opt,
      hp = hpLabels(uv),
      t = TOP,
      { x0, z0, h } = boardFit(asTall(o.outline));
    k.push({ at: MOVE.g8board });
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: [x0, z0, h, h], solid: false });
    k.pop();
    // from here on the measures of the server itself
    k.solid(9, t - 1.6, 258, 427, 1.6, 228);
    k.solid(104, t - 1.6, 486, 332, 1.6, 89);
    k.solid(104, t - 1.6, 575, 246, 1.6, 115);
    k.box("blackMat", 351, 1.2, 570, 86, 0.8, 120, 0.2, 0);
    const busy = [[176, 446, 74, 18]];
    const put = (x, z, w, d) => busy.push([x, z, w, d]);
    for (const [x, z] of o.screws) {
      screw(k, x, t + 1.4, z, "y", 1, 3);
      put(x - 5, z - 5, 10, 10);
    }
    for (const x of [121.5, 320]) {
      k.cyl("blue", x, t, 271, 5.6, 1.8, "y", 20, 5);
      screw(k, x, t + 1.8, 271, "y", 1, 3.6);
      // plate of the socket and the coils in front of it
      k.box("steel", x - 40, t, 306, 80, 2.4, 108, 0.5, 0);
      for (const a of [-34, -20, 12, 26]) k.box("grey", x + a, t, 286, 10, 6.6, 10, 0.8, 0.8);
    }
    // finned blocks of the processors' power supply
    for (const x of [41, 176, 236, 368]) {
      k.box("finDark", x, t, 259.6, 30, 3, 7, 0.3);
      for (let i = 0; i < 9; i++) k.box("steelLight", x + 0.6 + i * 3.5, t + 2.8, 259.8, 0.9, 9, 6.6, 0.2, 0);
    }
    // capacitors with a coloured mark on top
    for (const [x, z, r, e] of [[34, 263, 3.6, 9], [168, 263, 3.6, 9], [229, 263, 3.6, 9], [361, 263, 3.6, 9], [96, 452, 6, 16], [104, 466, 6, 16], [70, 446, 4, 10], [66, 456, 4, 10], [34, 446, 4, 10], [222, 546, 4, 10], [158, 474, 3.4, 8], [286, 474, 3.4, 8], [420, 480, 4, 9], [420, 492, 4, 9]]) {
      k.cyl("blackMat", x, t, z, r, e, "y", 18, r, 0.8);
      k.cyl("sticker", x, t + e, z, r * 0.88, 0.2, "y", 18, r * 0.84);
      k.chip("vga", x - r * 0.2, t + e + 0.2, z - r * 0.8, r * 0.4, 0.05, r * 1.6);
      put(x - r - 1, z - r - 1, r * 2 + 2, r * 2 + 2);
    }
    // rails along the walls
    for (const x of [10, 15]) k.box("steelLight", x, t, 264, 2.4, 9, 152, 0.3, 0.7);
    k.box("blackSoft", 425, t, 264, 9, 4, 152, 0.5);
    for (const z of [280, 340, 400]) k.box("blackSoft", 425, t + 3, z, 9, 9, 6, 0.8, 0.6);
    // bar behind the processors, with the handle that lifts the board
    k.box("steelLight", 80, t + 2, 436.4, 284, 11, 1.6, 0.3);
    for (const x of [88, 158, 272, 356]) {
      k.box("steelLight", x - 6, t, 436, 12, 1.4, 10, 0.3, 0);
      screw(k, x, t + 1.4, 441, "y", 1, 3);
      put(x - 7, 434, 14, 14);
    }
    k.box("steelLight", 168, t + 11, 434.6, 84, 7, 2, 0.4);
    k.box("blue", 170, t + 17, 433.8, 80, 2.4, 11, 0.6);
    k.box("blue", 170, t + 11, 443.4, 80, 7, 1.4, 0.4, 0);
    k.label("top", 210, t + 19.44, 439.3, 78, 8, hp.boardBar);
    // sockets of the two risers
    for (const c of [146, 304]) {
      k.box("black", c - 4.3, t, 462, 8.6, 11, 206, 0.5);
      k.chip("dark", c - 0.9, t + 10.96, 465, 1.8, 0.08, 200);
      for (let z = 466; z < 663; z += 6) k.chip("gold", c - 2, t + 10.98, z, 0.6, 0.05, 3.6);
      k.chip("black", c - 1.7, t + 10.9, 566, 3.4, 0.4, 3);
      put(c - 6, 460, 13, 212);
    }
    // battery of the clock, sounder, row of pins
    k.cyl("blackMat", 121, t, 543, 11.6, 3.4, "y", 28);
    k.cyl("nickel", 121, t + 3.4, 543, 10, 1.6, "y", 30, 9.6, 0.8);
    k.box("nickel", 118.6, t + 1, 553, 4.8, 3.6, 3.4, 0.4, 0);
    k.label("top", 121, t + 5.03, 543, 12.4, 12.4, uv.bat);
    k.cyl("black", 122, t, 520, 6, 9, "y", 22);
    k.cyl("dark", 122, t + 9, 520, 1.2, 0.05, "y", 10);
    plug(k, "black", 112, t, 498, 22, 3, 5, 9, 2);
    put(108, 494, 28, 62);
    // holder of the memory card
    k.box("nickel", 109, t, 634, 18, 2, 25, 0.4);
    k.chip("dark", 112, t + 1.98, 640, 5, 0.06, 12);
    put(106, 612, 34, 50);
    // management chip and its neighbours
    k.box("pcb", 198, t, 611, 26, 1, 26, 0.2, 0);
    k.box("dieTop", 199.6, t + 1, 612.6, 22.8, 1.8, 22.8, 0.4, 0.6);
    k.label("top", 211, t + 2.84, 624, 14, 7, hp.ilo4);
    put(195, 608, 32, 32);
    plug(k, "black", 172, t, 596, 10, 5, 22, 2, 8);
    put(170, 594, 14, 26);
    for (const [x, z, w, d] of [[242, 606, 17, 17], [270, 612, 12, 18], [242, 636, 14, 14], [168, 632, 16, 16], [232, 574, 13, 13], [262, 560, 14, 9], [190, 566, 9, 16], [268, 588, 9, 9], [326, 600, 13, 13], [326, 640, 12, 16], [330, 540, 14, 14], [384, 548, 14, 12], [330, 480, 10, 12], [236, 492, 11, 11], [262, 500, 14, 14], [160, 540, 9, 9], [114, 580, 12, 12], [110, 440, 12, 8], [416, 510, 9, 14], [300 - 24, 530, 12, 12], [400, 420, 10, 8], [28, 424, 10, 8]]) {
      chipQ(k, x, t, z, w, d);
      put(x - 1.4, z - 1.4, w + 2.8, d + 2.8);
    }
    for (const [x, z] of [[182, 540], [250, 540], [318, 566], [318, 580], [336, 566], [186, 650], [226, 650], [262, 650], [410, 552], [350, 420], [160, 430]]) {
      k.box("grey", x, t, z, 9, 5, 9, 0.7, 0.6);
      put(x - 1, z - 1, 11, 11);
    }
    for (const [x, z, turn] of [[238, 548, 0], [186, 588, 1], [276, 646, 1], [394, 566, 0], [336, 622, 0]]) {
      k.prism("nickel", "xz", rrect(x, z, turn ? 4.4 : 10, turn ? 10 : 4.4, 2, 4), t, 3.2, 0.5, 0);
      put(x - 1, z - 1, 12, 12);
    }
    // ports of the storage controller, with the plugs of the two cables lying across them
    for (const z of [444, 465]) {
      k.box("nickel", 352, t, z - 8, 18, 6, 16, 0.4);
      put(344, z - 10, 62, 20);
    }
    put(174, 468, 48, 54);
    put(362, 488, 50, 46);
    k.box("ivory", 414, t, 536, 9, 8, 24, 0.5);
    put(412, 534, 13, 28);
    // internal USB port and the socket of the front panel
    k.push({ at: [54, t + 6.6, 442], ry: PI });
    usbA(k, "black");
    k.pop();
    k.box("black", 84, t, 430, 6, 12, 18, 0.5);
    put(40, 424, 52, 30);
    // tiny parts, wherever there is room
    const r = rng(21),
      free = (x, z) => !busy.some(([a, b, w, d]) => x > a - 2.4 && x < a + w && z > b - 2 && z < b + d);
    for (const [a, b, w, d, n] of [[22, 413, 400, 20, 170], [106, 446, 34, 160, 110], [152, 446, 146, 226, 520], [312, 474, 112, 96, 260], [312, 576, 34, 100, 90]])
      for (let i = 0; i < n; i++) {
        const x = a + r() * w,
          z = b + r() * d,
          q = r(),
          turn = r() < 0.5;
        if (!free(x, z)) continue;
        if (q < 0.5) k.chip("chip", x, t, z, turn ? 2 : 1.1, 0.6, turn ? 1.1 : 2);
        else if (q < 0.8) k.chip("grey", x, t, z, turn ? 1.9 : 1, 0.9, turn ? 1 : 1.9);
        else if (q < 0.93) k.chip("chip", x, t, z, 3.2, 1.1, 3.8, 0.1);
        else k.chip("sticker", x, t, z, 1.6, 0.8, 1);
        put(x, z, 2.4, 2.4);
      }
  },
  // plain aluminium heatsink: fins on one half, fins cut into pins on the other
  g8pins(k, p) {
    const [W, H, D] = p.size,
      n = Math.round(W / 3.2),
      step = (W - 1) / (n - 1);
    k.box("alu", 0, 0, 0, W, 3.4, D, 0.4);
    k.solid(0, 3.4, 0, W, H - 3.4, D, 0.8);
    for (let i = 0; i < n; i++) {
      const x = i * step;
      if (i % 2 && p.opt.pins) for (let j = 0; j < 4; j++) k.box("alu", x, 3.2, 0.6 + (j * (D - 0.6)) / 4, 1, H - 3.2, D / 4 - 1.6, 0.2, 0);
      else k.box("alu", x, 3.2, 0.6, 1, H - 3.2, D - 1.2, 0.2, 0);
    }
    for (const [x, z] of [[-3, 6], [W + 3, D - 6]]) {
      k.box("nickel", Math.min(x, x < 0 ? 0 : W) - (x < 0 ? 0.6 : 0), 1.6, z - 1, 4, 0.8, 2, 0.3, 0);
      k.cyl("nickel", x, 0, z, 1.4, 3.6, "y", 10);
    }
  },
  // the cage of the DL380 Gen9, there from x 300 on: here it stands where the part is
  g8riser(k, p, uv) {
    k.push({ at: [-300, 0, 0] });
    HP.hpriser(k, p, uv);
    k.pop();
  },
  // board standing in front of the two supplies: they plug into it from behind
  g8power(k, p) {
    const [W, H] = p.size;
    const windows = [[6, 48, 20, 20], [32, 52, 26, 14], [64, 48, 22, 20], [6, 6, 20, 14], [64, 6, 22, 18]].map((q) => rrect(...q, 2, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), windows, 26, 1.8);
    k.chip("yellow", 0.4, H, 26.1, W - 0.8, 0.3, 1.6);
    k.box("blackMat", 4, 4, 28, W - 8, 34, 7, 0.4, 0);
    k.box("blackMat", 4, 45, 28, W - 8, 30, 7, 0.4, 0);
    for (let i = 0; i < 28; i++) for (const y of [36, 39.4]) k.chip("gold", 5 + i * 3, y, 25.92, 1.3, 1.3, 0.1);
    for (const x of [8, 48]) k.cyl("yellow", x, 43.6, 25.9, 2.6, 0.12, "z", 16);
    // power plug on the board: seven black blocks side by side
    for (let i = 0; i < 7; i++) {
      k.box("black", 16 + i * 7.4, 0, 2, 7, 28, 23.8, 0.6);
      k.chip("dark", 17.4 + i * 7.4, 27.98, 5, 4.2, 0.06, 16);
      k.chip("nickel", 17 + i * 7.4, 28, 12, 5, 0.3, 1);
    }
    // blue knob
    k.cyl("nickel", 45, 62, 18, 2.6, 8, "z", 14);
    k.cyl("blue", 45, 62, 12, 5.6, 11, "z", 24, 5.2);
    k.cyl("nickel", 45, 62, 11.4, 3.4, 0.8, "z", 18);
    // steel tongue of the cage that holds it from above
    k.sheet("steelLight", "xz", [[30, 25], [58, 25], [58, 36], [72, 36], [72, 50], [16, 50], [16, 36], [30, 36]], [], H + 2.2, 0.9);
    k.box("steelLight", 30, H - 8, 24.4, 28, 11, 1, 0.3, 0);
  },
  g8psucage(k, p, uv) {
    const [W, H, D] = p.size;
    // wall towards the board, with its long openings
    k.sheet("steelLight", "zy", rect(0, 0, D, H), [rect(24, 14, 58, 7), rect(100, 14, 56, 7), ...[0, 1, 2, 3].map((i) => rect(5, 8 + i * 8, 6, 5)), ...[0, 1, 2].map((i) => rect(5, 46 + i * 8, 6, 5)), circle(90, 40, 3, 14), circle(170, 52, 3, 14)], W - 1, 1);
    k.box("steelLight", 0, H - 1, 12, W, 1, D - 12, 0.3);
    k.box("steelLight", 0, 40.7, 2, W - 1, 0.8, D - 4, 0.2);
    k.label("top", W / 2 - 0.5, H + 0.05, 20 + 81, 84 * 1.08, 162, hpLabels(uv).psu380p);
  },
  // supply that is wider than deep on its face: fan on the left, inlet, red latch on the right
  g8psu(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv);
    k.box("steelLight", 0.4, 0.4, 14, W - 0.8, H - 0.8, D - 44, 0.5);
    for (const y of [0.4, H - 1.4]) k.box("steelLight", 0.4, y, D - 31, W - 0.8, 1, 30.4, 0.2);
    for (const x of [0.4, W - 1.4]) k.box("steelLight", x, 0.4, D - 31, 1, H - 0.8, 30.4, 0.2);
    k.box("blackMat", 3, 4, 2, W - 6, 26, 13, 0.6);
    rear(k, W, 0, D, () => {
      const cx = 25,
        cy = 20,
        ring = [[cx - 9, 2.6], [cx + 9, 2.6], [cx + 17.6, 11], [cx + 17.6, 29], [cx + 9, H - 2.6], [cx - 9, H - 2.6], [cx - 17.6, 29], [cx - 17.6, 11]];
      k.sheet("steelLight", "xy", rrect(0, 0, W, H, 0.8, 2), [ring, rrect(57, 5, 23, 30, 1, 2)], 0, 1);
      k.box("dark", 1, 1, 26, W - 2, H - 2, 1, 0, 0);
      k.cyl("black", cx, cy, 4, 11, 18, "z", 26);
      for (let i = 0; i < 7; i++) {
        k.push({ at: [cx, cy, 5], rz: (i / 7) * PI * 2 });
        k.push({ at: [10, 0, 0], rx: 0.7 });
        k.chip("black", 0, -0.4, 0, 7.6, 0.8, 13);
        k.pop();
        k.pop();
      }
      k.cyl("blackMat", cx, cy, 0.6, 12, 1.4, "z", 30);
      k.label("front", cx, cy, 0.55, 22, 22, hp.watt750);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + 0.5;
        k.tube("nickel", [0, 0.33, 0.66, 1].map((q) => [cx + Math.cos(a + q * 0.55) * (11 + q * 9), cy + Math.sin(a + q * 0.55) * (11 + q * 8), 0.5]), 0.8, { seg: 5, step: 3, occ: 0 });
      }
      for (const x of [cx - 16, cx + 16])
        for (const y of [4.2, H - 4.2]) {
          k.cyl("blackMat", x, y, -1.2, 4, 1.6, "z", 22, 4.2);
          k.cyl("screw", x, y, -2.1, 2.6, 1, "z", 18, 3.3);
          k.chip("dark", x - 1.7, y - 0.4, -2.14, 3.4, 0.8, 0.1);
          k.chip("dark", x - 0.4, y - 1.7, -2.14, 0.8, 3.4, 0.1);
        }
      // handle: a bar in front of the fan
      for (const x of [0.8, 53]) k.prism("blackMat", "xy", [[x, 13], [x + 6, 15], [x + 6, 25], [x, 27]], -9, 10, 0.6);
      k.prism("blackSoft", "xz", [[0.8, -9], [4, -16], [56, -16], [59.6, -9], [59.6, -5.6], [54.6, -12], [6, -12], [0.8, -5.6]], 17.4, 5.4, 0.8);
      // light, warning sign, small screw
      k.cyl("blackMat", 50, 33.6, -0.6, 3.2, 1.2, "z", 20);
      k.cyl("ledGreen", 50, 33.6, -0.9, 1.7, 0.5, "z", 14);
      k.chip("yellow", 46.4, 3, -0.08, 8.4, 7.4, 0.1);
      k.label("front", 50.6, 6.6, -0.12, 6.4, 5.6, hp.warnk);
      // inlet of the mains cable
      k.sheet("black", "xy", rrect(56.6, 4.4, 24, 31.2, 0.8, 2), [[[62.6, 8], [74.6, 8], [77.6, 11.4], [77.6, 28], [74.6, 31.4], [62.6, 31.4], [60.6, 29.4], [60.6, 10]]], -2.6, 3.6);
      k.box("blackMat", 58, 6, 10, 21, 28, 1, 0, 0);
      for (const [x, y] of [[64.6, 13], [69.2, 19.6], [64.6, 26.2]]) k.box("nickel", x, y - 0.8, 0.6, 4.6, 1.8, 9, 0.2, 0);
      // red latch, standing out at the side
      k.box("steelLight", 82.4, 6, -1.4, 10, 28, 1.8, 0.4, 0);
      k.prism("hpRed", "xy", [[82.6, 12], [93.6, 10.6], [93.6, 29.6], [82.6, 28]], -4.4, 3.2, 0.7);
      k.prism("hpRed", "xz", [[90, -15], [93.4, -15], [93.4, -1.4], [90, -1.4]], 11.6, 17, 0.8);
    });
  },
  g8rear(k, p, uv) {
    const hp = hpLabels(uv),
      Z = p.opt.z,
      z0 = Z - 1.2,
      m = "steelLight",
      e = Z + 0.05,
      yc = 12.6,
      back = (x, y, w, h, u, turn) => k.label("back", x, y, e, w, h, u, turn);
    // --- lower strip with the ports
    const usb = [190.5, 170.3, 150, 130.2];
    k.sheet(
      m,
      "xy",
      rect(101.2, 0, 339.8, 21.4),
      [rect(364, 4.6, 58.8, 14.2), rect(309.6, yc - 5.7, 28.8, 11.4), rect(239.6, 6, 18.8, 13.2), rect(205.4, yc - 5.7, 29, 11.4), ...usb.map((x) => rect(x - 7.3, yc - 3.4, 14.6, 6.8)), rrect(434, 12, 2.2, 4, 0.4, 2), rrect(434, 5, 2.2, 4, 0.4, 2)],
      z0,
      1.2,
      { solid: false },
    );
    k.solid(101.2, 0, z0, 339.8, 21.4, 1.2);
    k.box("nickel", 364, 3.4, Z - 14, 58.6, 0.9, 14, 0.2, 0);
    for (let i = 0; i < 4; i++) jack(k, 414.8 - i * 14.27, 11.4, Z - 0.2, 0.9);
    k.sheet("teal", "xy", rect(301.3, 3.4, 45.5, 17.4), [rect(309.6, yc - 5.7, 28.8, 11.4)], Z, 0.14, { solid: false });
    k.sheet("ear", "xy", rect(238, 3.4, 22, 17.4), [rect(239.6, 6, 18.8, 13.2)], Z, 0.14, { solid: false });
    k.sheet("vga", "xy", rect(201.3, 3.4, 36.7, 17.4), [rect(205.4, yc - 5.7, 29, 11.4)], Z, 0.14, { solid: false });
    k.sheet("ear", "xy", [[122, 3.4], [201.3, 3.4], [201.3, 20.8], [119, 20.8], [119, 6.4]], usb.map((x) => rect(x - 7.3, yc - 3.4, 14.6, 6.8)), Z, 0.14, { solid: false });
    port(k, 324, yc, Z - 0.2, 0.92, () => {
      k.push({ at: [0, 0, -0.9] });
      dsub(k, 9, "blackMat");
      k.pop();
    });
    jack(k, 249, 12.6, Z - 0.2, 0.98);
    port(k, 219.9, yc, Z - 0.2, 0.92, () => {
      k.push({ at: [0, 0, -0.9] });
      dsub(k, 15, "vga");
      k.pop();
    });
    for (const x of usb) {
      port(k, x, yc, Z - 0.2, 1.02, () => usbA(k, "black"));
      k.label("back", x, 6.2, Z + 0.2, 5, 2.6, hp.usbW);
    }
    k.label("back", 324, 5, Z + 0.2, 9, 3, hp.comW);
    k.label("back", 249, 4.7, Z + 0.2, 7, 2.4, hp.iloW);
    k.label("back", 220, 5, Z + 0.2, 9, 2.6, uv.mon);
    k.cyl("nickel", 112, yc + 0.4, Z - 0.4, 3.6, 1, "z", 22, 3.4);
    k.cyl("ledBlue", 112, yc + 0.4, Z + 0.5, 2, 0.5, "z", 16);
    back(112, 5.4, 5, 2.2, hp.uidk);
    back(360, 11.6, 3.2, 7.4, hp.lan1l);
    back(426.4, 11.6, 3.2, 7.4, hp.lan4);
    // --- the two riser cages: three plates each, with bars and small windows between them
    for (const [left, right] of RISERS8) {
      const w = left - right;
      k.box(m, right, 21, Z - 3, w, 63.2, 1.2, 0.2);
      for (const y of [66.2, 46.4, 26.6]) {
        k.prism(m, "xy", rrect(left - 97, y, 78, 10.6, 5.3, 6), Z - 1.9, 1, 0.9, 0, 1);
        k.chip("steel", left - 13, y - 1.4, Z - 1.84, 0.9, 13.4, 0.3);
      }
      for (const y of [62, 42.2]) {
        const at = [8, 15, 35.7, 42.6, 49.6, 56.5, 63.4, 70.3, 98, 105];
        k.sheet(m, "xy", rect(right, y - 4, w, 7.8), at.map((a) => rect(left - a - 1.9, y - 1.1, 3.8, 2.2)), Z - 1.9, 1.2, { solid: false });
        for (const a of at) k.chip("dark", left - a - 1.9, y - 1.1, Z - 1.85, 3.8, 2.2, 0.3);
        for (const a of [24.7, 83.5]) {
          k.chip("dark", left - a - 3.8, y - 2, Z - 0.72, 7.6, 4, 0.06);
          k.box("nickel", left - a - 3.8, y - 0.8, Z - 1, 7.6, 1.5, 0.8, 0.4, 0);
        }
      }
      k.box(m, right, 23, Z - 1.9, w, 2, 1.2, 0.3, 0);
      k.box(m, right, 82, Z - 1.9, w, 2.2, 1.9, 0.3, 0);
    }
    // --- walls beside them
    const wall = (a, b, holes) => k.sheet(m, "xy", rect(a, 21.4, b - a, 63), holes, z0, 1.2);
    wall(414, 441, [...hexes(430.4, 26, 9, 44, 6.2, 2.6), circle(434.6, 76, 2, 12)]);
    wall(255.5, 301.7, [...hexes(268, 24, 31, 17, 6.4, 2.7), ...hexes(277, 41, 17, 30, 6.4, 2.7)]);
    wall(101.2, 143.6, [...hexes(110, 24, 31, 15, 6.4, 2.7), ...hexes(116, 41, 14, 24, 6.4, 2.7), circle(136, 68, 2.4, 12), circle(120, 74, 2.4, 12)]);
    k.box("dark", 262, 22, Z - 7, 38, 56, 0.4, 0, 0);
    k.box("dark", 108, 22, Z - 7, 35, 56, 0.4, 0, 0);
    // pale strips with the numbers of the slots
    for (const [x, from] of [[422.6, 1], [262, 4]]) {
      k.prism("hpSilver", "xy", rrect(x - 4.4, 23, 8.8, 50, 0.8, 2), Z - 0.1, 0.3, 0.1, 0);
      for (let i = 0; i < 3; i++) k.label("back", x, 67 - i * 19, Z + 0.24, 5, 3.2, hp["slot" + (from + i)]);
    }
    k.prism("hpSilver", "xy", rrect(102.4, 44, 8, 34, 0.8, 2), Z - 0.1, 0.3, 0.1, 0);
    k.label("back", 106.4, 68, Z + 0.24, 7, 2.3, hp.ps1);
    k.label("back", 106.4, 50, Z + 0.24, 7, 2.3, hp.ps2);
    for (const x of [420, 296, 262, 138]) {
      k.cyl("nickel", x, 79, Z, 3.2, 0.7, "z", 18, 2.9);
      k.cyl("nickel", x, 79, Z + 0.7, 1.7, 0.7, "z", 14, 1.4);
    }
    for (const [x, y] of [[279, 79], [136, 60], [262, 38.5]]) thread(k, x, y, Z, 1.5);
    // --- frame around the supplies
    k.box(m, 4, 0, z0, 97.2, 2, 1.2, 0.3);
    k.box(m, 4, 42.3, z0, 97.2, 1, 1.2, 0.2);
    k.box(m, 4, 83.5, z0, 97.2, 1, 1.2, 0.2);
    k.box(m, 4, 0, z0, 1.7, 84.4, 1.2, 0.3);
    // tabs at the upper corners, where the lid is held
    for (const x of [434.6, 1]) {
      k.box(m, x, 73, Z - 0.1, 9.4, 11, 1, 0.5, 0);
      k.cyl("nickel", x + 4.7, 79, Z + 0.9, 2.6, 0.7, "z", 6);
    }
  },
};

export default {
  parts: { ...HP, ...DL360, ...DL380P },
  spin: {
    ...proliant.spin,
    // two rotors on the same axis
    h1fan: {
      center: [23, 19.4, 0],
      build(k) {
        for (const [z, dir] of [[8, 1], [38, -1]]) {
          for (let i = 0; i < 7; i++) {
            k.push({ at: [0, 0, z + 7], rz: (i / 7) * PI * 2 });
            k.push({ at: [8.4, 0, 0], rx: 0.75 * dir });
            k.box("blade", 0, -4.6, -0.4, 8.2, 9.2, 0.8, 0.2, 0);
            k.pop();
            k.pop();
          }
          k.cyl("black", 0, 0, z - 1, 8.8, 16, "z", 22);
        }
      },
    },
  },
  labels: dlPrints,
  board: dlBoard,
  materials: proliant.materials,
};
