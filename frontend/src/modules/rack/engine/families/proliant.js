// Parts that only the HPE ProLiant servers have. Same rules as in ../builders.js: millimetres, x to the
// right seen from the front, y up, z towards the rear. The parts that belong to the whole server
// (sheet metal, board, risers, cables) start at 0,0,0 and use the measures of the server itself.
import { circle, grid, hexes, inset, rect, rng, rrect } from "../kit.js";
import { PI, arc, chipQ, dsub, plug, rear, rj45, screw, tiled, usbA } from "../pieces.js";
import { boardFit, hpLabels, proliantBoard, proliantPrints } from "./proliant-art.js";

const TOP = 5.6; // upper face of the system board

// ---------------------------------------------------------------- small things
// printed label from the strip beside the artwork of the board
const inner = (k, plane, x, y, z, w, h, uv, turn = 0) => k.label(plane, x, y, z, w, h, uv, turn, "pcbMain");
// flat cable made of round strands. Points: [x, y, z, roll], roll 0 = lying flat, 1 = standing on its edge
function ribbon(k, mat, pts, n = 6, r = 0.85, step = 8) {
  const side = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1,
      t = ((p[3] || 0) * PI) / 2;
    return [(-(b[2] - a[2]) / l) * Math.cos(t), Math.sin(t), ((b[0] - a[0]) / l) * Math.cos(t)];
  });
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * r * 1.9;
    k.tube(
      mat,
      pts.map((p, j) => [0, 1, 2].map((q) => p[q] + side[j][q] * o)),
      r,
      { seg: 5, step, occ: i === n >> 1 ? 0.7 : 0 },
    );
  }
}
// ring segment, seen from the front
const ringPart = (cx, cy, r0, r1, a, b, n = 8) => [...arc(cx, cy, r1, a, b, n), ...arc(cx, cy, r0, b, a, n)];
// hole with a thread: a bright ring around a dark hole, on a wall that looks to the rear
const thread = (k, x, y, z, r = 1.5, mat = "steelLight") => {
  k.cyl(mat, x, y, z, r + 1, 0.5, "z", 16, r + 0.7);
  k.cyl("dark", x, y, z + 0.5, r, 0.05, "z", 12);
};
// screw with a blue ring: may be opened without tools
const blueScrew = (k, x, y, z, r = 3.4) => {
  k.cyl("blue", x, y, z, r + 1.4, 1.6, "y", 18, r + 1);
  screw(k, x, y + 1.6, z, "y", 1, r);
};
// flat plug of a SAS cable (SFF-8087): nickel shell, black grip. The cable leaves towards -z
const sasPlug = (k) => {
  k.box("nickel", -4.4, -10.6, 0, 8.8, 21.2, 15, 0.4);
  k.box("dark", 4.35, -6, 3, 0.1, 12, 8, 0, 0);
  k.box("blackSoft", -4.8, -10.8, -17, 9.6, 21.6, 18, 0.9);
  k.box("nickel", 4.7, -3, -12, 0.8, 6, 16, 0.2, 0);
};

// ---------------------------------------------------------------- 0 to 1 along the slots of a riser, as seen on the rear
const RAIL = [8, 15, 35.7, 42.6, 49.6, 56.5, 63.4, 70.3, 98, 105];

const PARTS = {
  // ---------------------------------------------------------------- sheet metal
  hpchassis(k, p) {
    const [W, , D] = p.size,
      H = 73;
    k.sheet("steel", "xz", rect(4, 0, W - 8, D), [], 0, 1.2);
    for (const s of [0, 1]) {
      const x = s ? W - 5.2 : 4,
        out = s ? W - 4 : 4,
        dir = s ? 1 : -1,
        holes = [...hexes(588, 22, 64, 34, 4.6, 1.9), circle(500, 34, 2, 10), circle(420, 22, 2.4, 10)];
      for (const [z, y] of [
        [52, 57],
        [64, 60],
        [210, 14],
        [286, 60],
        [458, 60],
      ])
        holes.push(rrect(z, y, 2.6, 6, 1.3, 3));
      k.sheet("steel", "zy", rect(0, 0, D, H), holes, x, 1.2, { solid: false });
      k.solid(x, 0, 0, 1.2, H, D);
      // ledge the lid slides on, open where its hooks go in
      const cut = [104, 150, 158, 236, 250, 318, 332, 420, 434, 520, 534, 612, 626, D];
      k.box("steelLight", s ? W - 5.2 : 0, H - 1, 0, 5.2, 1.2, 104, 0.3, 0.6);
      for (let i = 0; i < cut.length; i += 2)
        k.box("steelLight", s ? W - 5.2 : 0, H - 1, cut[i], 5.2, 1.2, cut[i + 1] - cut[i], 0.3, 0.6);
      for (const z of [262, 344, 446, 546]) {
        k.box("steelLight", s ? W - 6.4 : 5.2, H - 14, z, 1.2, 19, 13, 0.4, 0);
        k.cyl("nickel", s ? W - 7 : 6.4, H - 5, z + 6.5, 2.6, 0.7, "x", 12);
      }
      // studs that hang in the rails of the rack
      for (const [z, y] of [
        [132, 50],
        [332, 50],
        [560, 50],
      ]) {
        k.cyl("nickel", s ? out : out - 0.8, y, z, 5, 0.8, "x", 20);
        k.cyl("blackMat", s ? out + 0.8 : out - 3.2, y, z, 3.6, 2.4, "x", 16);
      }
      for (const [z, y] of [
        [16, 34],
        [16, 8],
        [92, 66],
        [180, 10],
        [470, 12],
        [664, 12],
        [664, 64],
      ])
        screw(k, out, y, z, "x", dir, 2.2);
    }
    // front edge and the bars between the three drive boxes
    k.box("hpSilver", 8, 0, -1.4, W - 16, 2.4, 9, 0.5);
    for (const x of [144.7, 280.7, 414]) {
      k.box("hpSilver", x, 2.4, -2.2, 1.2, 81.6, 8, 0.3);
      k.sheet(
        "steelLight",
        "zy",
        rect(5, 1.2, 100, 82),
        [rrect(40, 20, 26, 10, 3), rrect(40, 50, 26, 10, 3)],
        x + 0.2,
        0.8,
      );
    }
    // pressed ribs and screws on the floor behind the empty boxes
    for (const [x, z, w] of [
      [22, 122, 96],
      [160, 122, 96],
    ])
      k.prism("steelLight", "xz", rrect(x, z, w, 5, 2.5, 5), 1, 1.1, 0.9, 0, 1);
    for (const x of [20, 74, 134, 156, 214, 272]) screw(k, x, 1.2, 138, "y", 1, 2.6);
  },
  hpfrontcover(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv),
      at = ([x, y]) => [W - (x - 60) / 2.91, (y - 60) / 2.6],
      small = [
        [507, 78],
        [550, 78],
        [909, 72],
        [943, 72],
        [181, 107],
        [321, 105],
        [462, 101],
        [102, 120],
        [176, 181],
        [460, 175],
        [504, 193],
        [549, 192],
        [913, 186],
        [948, 186],
        [123, 232],
        [169, 284],
        [242, 265],
        [387, 262],
        [633, 258],
        [830, 255],
        [1036, 252],
        [1234, 249],
        [503, 303],
        [548, 303],
        [917, 297],
        [952, 296],
      ].map(at),
      dimples = [
        [633, 77],
        [825, 73],
        [1026, 70],
        [1219, 67],
        [633, 113],
        [827, 108],
        [1028, 105],
        [1221, 103],
        [96, 200],
        [92, 267],
        [313, 281],
        [457, 279],
      ].map(at),
      [bx, bz] = at([130, 122]);
    k.sheet(
      "steelLight",
      "xz",
      rect(0, -0.6, W, D + 0.6),
      [...small.map(([x, z]) => circle(x, z, 1.5, 10)), circle(bx, bz, 3.4, 16)],
      H - 1.2,
      1.2,
    );
    for (const [x, z] of dimples) k.cyl("steelLight", x, H, z, 2.6, 0.35, "y", 14, 1.6);
    k.box("blackMat", 10, H - 3.4, 3, W - 20, 0.6, D - 6, 0, 0);
    k.box("steelLight", 8, H - 3.4, -0.8, W - 16, 3.2, 1.2, 0.4, 0.5);
    for (const x of [0, W - 1.2]) {
      k.box("steelLight", x, 73, 0, 1.2, H - 74, D, 0.3, 0.7);
      for (const z of [24, 84]) k.cyl("dark", x ? W : -0.05, 80, z, 1.2, 0.05, "x", 10);
    }
    k.label("top", 405, H + 0.04, 36, 49, 12, hp.white1);
    k.label("top", 35, H + 0.04, 34.5, 41, 23, hp.white2);
  },
  // quick-release ear. side -1 = left seen from the front, 1 = right
  hpear(k, p, uv) {
    const hp = hpLabels(uv),
      s = p.opt.side,
      W = p.size[0],
      // o = distance from the edge near the drives, going outwards
      X = (o, w = 0) => (s > 0 ? o : W - o - w),
      out = (P) => P.map(([o, q]) => [X(o), q]);
    // body: a slanted strip next to the drives, then the flat face
    k.prism(
      "hpSilver",
      "xz",
      out([
        [0, 16],
        [0, 8.6],
        [1.2, 7.2],
        [7.6, 0.9],
        [8.6, 0.6],
        [25.6, 0.6],
        [26.8, 2],
        [26.8, 16],
      ]),
      0.6,
      86.4,
      0.8,
    );
    k.box("hpSilver", X(6.6, 19.8), 1.2, -0.4, 19.8, 31.6, 1.6, 0.7, 0.4);
    // ridge one pulls with a finger
    k.prism(
      "hpSilver",
      "zy",
      [
        [1, 32.2],
        [-1.4, 32.6],
        [-2, 34.2],
        [-1, 36],
        [1, 36.2],
      ],
      X(5.8, 21),
      21,
      0.5,
      0,
    );
    k.chip("dark", X(6.8, 19.4), 31.6, -0.46, 19.4, 0.4, 0.2);
    // catch that locks on the rack, behind the face
    k.box("steelLight", X(3.6, 1.6), 5, 15, 1.6, 74, 13, 0.4);
    k.box("blackSoft", X(6, 16), 8, 15.4, 16, 24, 8, 1);
    k.box("nickel", X(9, 9), 12, 23, 9, 14, 7, 0.6);
    for (const y of [48, 72]) screw(k, X(5.2), y, 22, "x", s, 2.4);
    if (s > 0) k.label("front", X(16.4), 11, -0.44, 15.4, 11.6, hp.name);
    else k.label("front", X(16.6), 15.4, -0.44, 11.4, 14.4, hp.xeon);
  },
  // ---------------------------------------------------------------- front boxes
  // closed panel with a field of small holes, on a box that has no drives
  hpblank(k, p) {
    const [W, H] = p.size,
      holes = [],
      N = [17, 16],
      P = [6.6, 3.57],
      x0 = 11,
      y0 = 13.4;
    for (let i = 0; i < N[0]; i++)
      for (let j = 0; j < N[1]; j++) holes.push(rrect(x0 + i * P[0], y0 + j * P[1], 5.4, 2.6, 0.7, 1));
    const xm = x0 + 8 * P[0] - 0.6,
      ym = y0 + 8 * P[1] - 0.5;
    tiled(
      k,
      "hpDark",
      "xy",
      [
        [0.6, 0.6, xm, ym],
        [xm, 0.6, W - 0.6, ym],
        [0.6, ym, xm, H - 0.6],
        [xm, ym, W - 0.6, H - 0.6],
      ],
      holes,
      0,
      1.6,
    );
    // rounded border
    for (const y of [0, H - 1.6]) k.box("hpDark", 0, y, 0.12, W, 1.6, 6, 0.5, 0);
    for (const x of [0, W - 1.6]) k.box("hpDark", x, 0, 0.12, 1.6, H, 6, 0.5, 0);
    k.box("dark", 2, 2, 7, W - 4, H - 4, 1, 0, 0);
    for (const y of [28, 58]) {
      k.chip("dark", 1.6, y, -0.05, 1.6, 6, 0.1);
      k.chip("black", 1.9, y + 1, -0.3, 1, 4, 0.4, 0.2);
    }
    k.solid(0, 0, 0, W, H, 9);
  },
  // the box of the eight drives: strip with the numbers, walls, bars between the drives, lights that turn
  hpbay(k, p, uv) {
    const hp = hpLabels(uv),
      [W, H, D] = p.size,
      { first, pitch, quarter } = p.opt;
    k.box("blackSoft", 0, H - 6.4, 0, W, 6.4, 5, 0.5);
    k.box("blackSoft", 0, 0, 0.6, W, 1.6, 5, 0.3);
    k.box("blackMat", 0.6, 1.6, 34, W - 1.2, H - 8, 1, 0, 0);
    k.box("blackMat", 0.6, H - 6.8, 3, W - 1.2, 0.8, 32, 0, 0);
    for (const x of [0, W - 1]) k.box("steelLight", x, 0, 1, 1, H - 6.4, D, 0.2, 0.7);
    for (let i = 0; i <= 8; i++) {
      const x = first + i * pitch - 1.35;
      k.box("blackMat", x, 1.6, 3.4, 0.8, H - 8, 30, 0, 0);
      for (let j = 0; j < 15; j++) k.chip("nickel", x, 3 + j * 4.9, 1.6, 0.8, 3.4, 2);
    }
    for (let i = 0; i < 8; i++) {
      const x = first + i * pitch;
      k.label("front", x + 7.6, H - 3.3, -0.04, 4.6, 2.6, hp["bay" + (i + 1)]);
      const a = quarter[i] * (PI / 2) + 0.12;
      k.sheet("ledGreen", "xy", ringPart(x + 7.15, 28.7, 3.6, 4.8, a, a + PI / 2 - 0.24), [], -0.86, 0.4, {
        solid: false,
      });
    }
  },
  hpdrive(k, p, uv) {
    const hp = hpLabels(uv),
      [, , D] = p.size,
      cx = 7.15,
      cy = 27.1;
    // handle, narrow in the middle to let the air in
    k.prism(
      "hpDark",
      "xy",
      [
        [0.2, 73.2],
        [14.1, 73.2],
        [14.1, 64.6],
        [10.9, 60.5],
        [10.9, 37.1],
        [14.1, 33],
        [14.1, 17.2],
        [0.2, 17.2],
        [0.2, 33],
        [3.4, 37.1],
        [3.4, 60.5],
        [0.2, 64.6],
      ],
      0,
      6,
      0.5,
    );
    for (const x of [0.2, 10.9]) {
      k.chip("dark", x, 33, 3, 3.2, 31.6, 0.4);
      for (let i = 0; i < 6; i++) {
        for (const a of [0, 2]) k.chip("hexGrid", x + 0.6, 39.4 + i * 3.7 + a, 2.9, 2, 0.4, 0.2);
        k.chip("hexGrid", x + 1.4, 39.4 + i * 3.7, 2.9, 0.4, 2.4, 0.2);
      }
    }
    k.label("front", cx, 66.6, -0.04, 11.2, 9.2, hp.disk);
    // ring of lights around the centre button
    k.cyl("dark", cx, cy, -0.06, 5.5, 0.2, "z", 28);
    k.sheet("blackMat", "xy", circle(cx, cy, 5, 28), [circle(cx, cy, 3.4, 22)], -0.3, 0.4, { solid: false });
    k.cyl("black", cx, cy, -0.3, 2.9, 0.4, "z", 22);
    for (const [x, h] of [
      [-1.35, 2.7],
      [0, 3.7],
      [1.35, 2.7],
    ])
      k.prism("ledGreen", "xy", rrect(cx + x - 0.55, cy - h / 2, 1.1, h, 0.55, 3), -0.5, 0.3, 0.1, 0);
    // latch with its button
    k.box("hpDark", 0.2, 0, 0, 13.9, 16.4, 6, 0.6);
    k.sheet("black", "xy", rrect(1, 3.9, 12.3, 10.4, 0.8), [rrect(1.8, 4.7, 10.7, 8.8, 0.6)], -0.35, 0.5, {
      solid: false,
    });
    k.prism("hpPlum", "xy", rrect(2.1, 5, 10.1, 8.2, 0.7), -0.3, 1.6, 0.35, 0);
    // the drive behind it
    k.box("black", 0.6, 1.4, 6, 13.1, 70, 6, 0.4);
    k.box("alu", 0.9, 2, 12, 12.5, 68, D - 12, 0.6);
    k.chip("black", 0.4, 4, 14, 0.6, 5, D - 20);
    k.chip("black", 13.3, 4, 14, 0.6, 5, D - 20);
  },
  hpcontrol(k, p, uv) {
    const hp = hpLabels(uv),
      [W, H] = p.size,
      vents = Array.from({ length: 8 }, (_, i) => rrect(4.1, 46 + i * 3.5, 3.9, 2.3, 0.3, 1));
    k.sheet(
      "blackSoft",
      "xy",
      rect(0, 0, W, H),
      [...vents, rect(11.3, 10, 6.2, 13.2), rrect(3.8, 5, 5.2, 37.4, 0.5, 2)],
      0,
      1.6,
    );
    k.box("blackSoft", 0, 0, 0.1, 0.8, H, 7, 0.3, 0);
    k.box("blackSoft", W - 0.8, 0, 0.1, 0.8, H, 7, 0.3, 0);
    k.box("dark", 0.8, 0.6, 5, W - 1.6, H - 1.2, 1, 0, 0);
    // buttons and lights, with their signs above
    const light = (mat, y, s) => {
      k.box("black", 14.1 - s / 2 - 0.5, y - s / 2 - 0.5, -0.16, s + 1, s + 1, 0.6, 0.2, 0);
      k.box(mat, 14.1 - s / 2, y - s / 2, -0.6, s, s, 1, 0.35, 0);
    };
    light("ledGreen", 72.2, 4.4);
    light("ledGreen", 63, 3);
    light("ledGreen", 56.6, 3);
    light("ledBlue", 47.7, 4.2);
    k.label("front", 14.1, 77, -0.04, 3.1, 3.1, hp.power);
    k.label("front", 14.1, 66.3, -0.04, 3.4, 2.4, hp.health);
    k.label("front", 14.1, 59.8, -0.04, 3.4, 2.6, hp.nic);
    k.label("front", 14.1, 51.6, -0.04, 4.6, 1.9, hp.uid);
    // pull-out tab with the service information
    k.prism("black", "xy", rrect(4.1, 5.3, 4.6, 36.8, 0.5, 2), -0.9, 6, 0.4, 0);
    for (const y of [10, 27.6]) k.chip("sticker", 6.25, y, -0.93, 0.3, 10.4, 0.04);
    k.label("front", 6.4, 23.8, -0.94, 3.3, 3.3, hp.info, 3);
    // USB 3.0 port, on its side
    k.push({ at: [14.4, 16.6, -0.3], rz: PI / 2 });
    usbA(k, "blue");
    k.pop();
    k.label("front", 14.2, 25.6, -0.04, 7, 2.8, hp.ss);
    k.solid(0, 0, 0, W, H, 40);
  },
  // ---------------------------------------------------------------- behind the drives
  hpbackplane(k, p, uv) {
    const [W, H] = p.size,
      hp = hpLabels(uv),
      { first, pitch } = p.opt,
      slots = [];
    for (let i = 0; i < 8; i++) slots.push(rrect(first + i * pitch - 1.6, 12, 3.2, 36, 1.4, 3));
    k.sheet("pcb", "xy", rect(0, 0, W, H), slots, 0, 1.6);
    k.chip("yellow", 0.4, H, 0.1, W - 0.8, 0.35, 1.4);
    for (let i = 0; i < 8; i++) {
      const x = first + i * pitch;
      k.box("black", x - 2.6, 10, -7, 5.2, 40, 7, 0.4);
      k.sheet("nickel", "xy", rrect(x - 2, 11.6, 4, 36.8, 1.8, 3), [slots[i]], 1.6, 0.12, { solid: false });
      for (let j = 0; j < 5; j++) k.chip(j % 2 ? "chip" : "grey", x + 4.6, 14 + j * 6.4, 1.6, 2, 1.2, 0.8);
    }
    // steel strip that holds it, with its screws
    k.box("steelLight", -1, H - 6, -6, W + 2, 4, 5.8, 0.4);
    for (const x of [15, 66, 100]) screw(k, x, H - 8, 1.6, "z", 1, 3);
    k.box("chip", 46, 57, 1.6, 9, 9, 1.4, 0.2, 0);
    k.box("grey", 76, 58, 1.6, 8, 8, 5, 0.6, 0);
    for (let i = 0; i < 26; i++) k.chip(i % 3 ? "grey" : "chip", 6 + ((i * 37) % 118), 52 + ((i * 13) % 14), 1.6, 1.8, 1, 0.7);
    for (const [x, n] of p.opt.ports) {
      k.push({ at: [x, 59, 16.6], ry: PI });
      sasPlug(k);
      k.pop();
      inner(k, "back", x + (n === 1 ? -9 : 9), 60, 1.75, 5.6, 13, hp.in["port" + n]);
    }
    k.box("blackSoft", p.opt.power - 6, 52, 1.6, 12, 18, 13, 0.6);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 4; j++) k.chip("dark", p.opt.power - 4.6 + i * 5.2, 54 + j * 4, 14.55, 3.6, 2.8, 0.1);
  },
  // battery that keeps the memory of the storage controllers when the power fails
  hpbattery(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv);
    k.box("blackMat", 0, 0, 0, W, 5, D, 0.8);
    for (const x of [0, W / 2 - 4, W - 8]) k.box("black", x, 4, 0, 8, H - 4, D, 0.8);
    for (const x of [8.5, W / 2 + 4.5]) {
      for (const y of [10, 17.4])
        for (const z of [7, D - 7]) k.cyl("teal", x, y, z, 6.2, W / 2 - 13.5, "x", 18, 6.2, 0);
      k.box("teal", x, 7, 4, W / 2 - 13.5, 14, D - 8, 0.4);
      k.box("pcb", x, 22.6, D - 3, W / 2 - 13.5, 1, 2.4, 0.1, 0);
    }
    k.box("black", 2, H - 2.6, 3, W - 4, 2.6, 13, 0.5);
    k.box("grey", 30, H - 0.1, 4, W - 62, 0.3, 11, 0.1, 0);
    k.box("blackMat", 8, 4, D - 0.8, W / 2 - 12, 15, 0.9, 0.3, 0);
    inner(k, "back", W / 2 - 46, 11.6, D + 0.18, 56, 14, hp.in.cell);
    k.box("blackSoft", W - 30, H - 0.6, 1, 20, 3, D - 6, 0.8);
  },
  // ---------------------------------------------------------------- fans
  hpfancage(k, p, uv) {
    const hp = hpLabels(uv),
      { first, pitch, count } = p.opt,
      x0 = first - 1,
      W = pitch * count + 1.2,
      Y = 80.6;
    k.box("steelLight", 6, 1.2, 150, 431, 1.4, 84, 0.3);
    // walls in front of the fans and behind them, with a round and a square opening for each
    const mid = (i) => first + pitch * i + 31.6,
      n = Array.from({ length: count }, (_, i) => i);
    k.sheet("steelLight", "xy", rect(x0, 3, W, 76), n.map((i) => circle(mid(i), 38, 29, 30)), 168.4, 1.4);
    k.sheet("steelLight", "xy", rect(x0, 3, W, 74), n.map((i) => rrect(mid(i) - 29, 9, 58, 58, 6, 3)), 220.6, 1.4);
    k.box("blackSoft", x0 - 1, 66, 155.4, W + 2, Y - 66, 12, 0.6);
    k.box("steelLight", x0, 71, 167.4, W, Y - 71, 2.6, 0.5);
    k.box("steelLight", x0, 70, 220.6, W, Y - 70, 13, 0.5);
    k.box("blackMat", x0 + 4, Y - 0.2, 223.4, W - 8, 0.36, 8, 0.1, 0);
    for (const i of n) k.label("top", mid(i), Y + 0.2, 227.4, 12.4, 5.7, uv["fan" + (i + 1)]);
    for (const x of [-4.4, 4.4]) k.label("top", first + pitch * 3 + x, Y + 0.2, 227.4, 5.6, 5, hp.warn1);
    for (let i = 0; i <= count; i++) {
      const x = first + pitch * i - 0.8;
      k.box("steelLight", x, 3, 169, 0.8, Y - 3.4, 53, 0.2, 0.8);
      if (i && i < count)
        for (const z of [167.6, 219.4]) k.box("black", x - 4.2, Y - 1.6, z, 9.2, 1.9, 3.6, 0.4, 0);
    }
    // blocks at the ends, with the blue levers that free the cage
    for (const s of [0, 1]) {
      const a = s ? 411.4 : 6.2,
        X = (x, w) => (s ? 411.4 + 26.4 - x - w : 6.2 + x);
      k.box("blackSoft", a, 3, 150, 26.4 - (s ? 0 : 5.6), 68, 86, 0.8);
      k.box("black", s ? a : a, 60, 212, 26.4 - (s ? 0 : 5.6), 19, 23, 1);
      const w = s ? 21.6 : 20,
        lx = s ? X(1.4, w) : 6.6,
        e = s ? lx : lx + w, // edge towards the fans
        turn = s ? 1 : -1;
      const cut = arc(e, 195, 9.6, turn * (PI / 2), -turn * (PI / 2), 12);
      k.prism(
        "blue",
        "xz",
        s
          ? [[lx, 148.6], [lx + w, 148.6], [lx + w, 210.6], [lx, 210.6], ...cut.map(([x, z]) => [Math.max(x, e), z])]
          : [[lx + w, 148.6], [lx, 148.6], [lx, 210.6], [lx + w, 210.6], ...cut.map(([x, z]) => [Math.min(x, e), z])],
        75,
        6.6,
        0.7,
      );
      k.box("blue", s ? e : e - 10, 76, 186, 10, 2.6, 18.6, 0.4, 0);
      // arrow: pull this way
      const m = lx + w / 2;
      k.prism("blue", "xz", [[m - 1.5, 153], [m + 1.5, 153], [m + 1.5, 162], [m + 3.4, 162], [m, 166], [m - 3.4, 162], [m - 1.5, 162]], 81.4, 0.6, 0.2, 0);
    }
  },
  hpfan(k, p, uv) {
    const hp = hpLabels(uv),
      [W, H, D] = p.size,
      cx = 31.6,
      cy = 33;
    // lid, cut on both sides to reach the grip
    const lid = [
      [0, 0],
      [W, 0],
      [W, 13],
      [51, 16.3],
      [51, 32.7],
      [W, 37.5],
      [W, D],
      [0, D],
      [0, 37.5],
      [12, 32.7],
      [12, 16.3],
      [0, 13],
    ];
    k.prism("hpDark", "xz", lid, H - 3, 3, 0.6, 0);
    for (const [x, z, w, d] of [
      [0, 0, W, 14],
      [0, 36, W, 12],
      [12, 14, 39, 22],
    ])
      k.solid(x, H - 3, z, w, 3, d);
    k.box("blackMat", 13, 62, 2, 37, H - 65, 43, 0, 0);
    k.box("blackMat", 1, 58, 5, W - 2, 3, 38, 0.3, 0.6);
    for (const x of [2, 5, 8]) k.chip("black", x, 61, 12, 0.7, 4, 25);
    k.label("top", cx, H + 0.03, 24, 11, 14, hp.wave);
    // grip and side panel one pulls the fan out with
    k.box("hpRed", 53.4, H - 5, 15, 7, 4.4, 18.6, 0.7);
    k.box("hpRed", 59.8, H - 8, 14.6, 3, 9.4, 19.4, 0.8);
    k.box("hpRed", 53.6, H - 16, 15.2, 1.6, 12, 18.2, 0.4, 0);
    k.chip("dark", 55.4, H - 0.62, 18.6, 3.2, 0.06, 11.4);
    k.box("hpRed", W - 1.6, 4, 5, 1.4, 56, 37, 0.4, 0);
    // frame
    const body = rrect(cx - 30, cy - 30, 60, 60, 2.4, 3),
      bore = circle(cx, cy, 28.3, 32);
    k.sheet("black", "xy", body, [bore], 5, 38, { solid: false });
    for (const [a, b, c, d] of [
      [-30, -30, 60, 3],
      [-30, 27, 60, 3],
      [-30, -27, 3, 54],
      [27, -27, 3, 54],
    ])
      k.solid(cx + a, cy + b, 5, c, d, 38);
    k.sheet("blackSoft", "xy", rrect(0.4, 1, W - 0.8, H - 4, 1.4, 2), [circle(cx, cy, 28.8, 32)], 1.4, 2.6, {
      solid: false,
    });
    k.sheet("blackSoft", "xy", rrect(0.4, 1, W - 0.8, H - 4, 1.4, 2), [circle(cx, cy, 28.8, 32)], 43.4, 2.8, {
      solid: false,
    });
    // rear: curved vanes, motor with its label
    for (let i = 0; i < 9; i++) {
      k.push({ at: [cx, cy, 0], rz: (i / 9) * PI * 2 });
      for (let j = 0; j < 3; j++) {
        k.push({ at: [13.8 + j * 4.9, j * j * 0.9, 0], rz: j * 0.28 + 0.12 });
        k.chip("black", 0, -0.45, 36, 5.8, 0.9, 6.6);
        k.pop();
      }
      k.pop();
    }
    k.cyl("black", cx, cy, 36, 14.4, 7, "z", 30, 14.4, 1);
    k.label("back", cx, cy, 43.1, 25, 25, uv.hub);
    for (const a of [-25.4, 25.4])
      for (const b of [-25.4, 25.4]) k.cyl("dark", cx + a, cy + b, 46.2, 1.7, 0.1, "z", 12);
    ["hpRed", "wire", "yellow", "cableBlue"].forEach((m, q) =>
      k.tube(
        m,
        [
          [cx + 10 + q, cy - 9, 43.4],
          [cx + 13 + q, cy - 14, 44.4],
          [cx + 18 + q, cy - 22, 44],
          [cx + 24 + q * 0.6, cy - 29, 43],
        ],
        0.55,
        { seg: 5, step: 4, occ: 0 },
      ),
    );
    k.box("black", 44, -2, 8, 14, 5, 12, 0.4);
  },
  // ---------------------------------------------------------------- memory and processors
  hpdimm(k, p, uv) {
    const [W, , D] = p.size,
      { color, filled } = p.opt,
      c = W / 2;
    k.box(color, 0.4, 0, 3, W - 0.8, 7.4, D - 6, 0.4);
    for (const z of [1, D - 9]) k.box(color, 0.5, 0, z, W - 1, 13, 8, 0.6);
    for (const s of [0, 1]) {
      const tilt = filled ? 0 : 0.5;
      k.push({ at: [c, 6, s ? D - 3.4 : 3.4], rx: s ? tilt : -tilt });
      k.box(color, -2, 0, -2.6, 4, 14.4, 5.2, 0.7, 0.7);
      k.box(color, -2.6, 13, s ? -1.8 : -4, 5.2, 4.2, 5.8, 0.8, 0.7);
      k.pop();
    }
    if (!filled) {
      k.chip("dark", c - 0.9, 7.42, 9, 1.8, 0.06, D - 18);
      for (let i = 0; i < 20; i++) k.chip("gold", c - 1.7, 7.42, 11 + i * 6.2, 0.7, 0.05, 3.4);
      return;
    }
    const L = 133.35,
      z0 = (D - L) / 2;
    k.box("pcbDimm", c - 0.65, 3.6, z0, 1.3, 30.6, L, 0.12);
    for (const s of [-1, 1]) {
      const x = s < 0 ? c - 1.85 : c + 0.65;
      for (let i = 0; i < 9; i++)
        if (i !== 4) k.chip("chip", x, 13.4, z0 + 5 + i * 13.9, 1.2, 11.4, 9.6, 0.15);
      k.chip("chip", x, 15, z0 + 60, 1.2, 8, 13, 0.15);
      for (let i = 0; i < 20; i++) k.chip("grey", s < 0 ? c - 1.1 : c + 0.65, 27.6, z0 + 6 + i * 6.2, 0.5, 0.8, 1.5);
      k.chip("gold", s < 0 ? c - 0.72 : c + 0.62, 7.4, z0 + 5, 0.1, 1.6, L - 10);
    }
    inner(k, "left", c - 1.95, 22.6, z0 + 36, 36, 12, hpLabels(uv).in.dimm);
  },
  // aluminium heatsink: a deep block of fins, two shorter ones beside it, a sprung screw on each corner
  hpheatsink(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv),
      c = W / 2,
      cut = 24;
    k.box("nickel", 5, 0, 10, W - 10, 3.4, D - 20, 0.6);
    k.box("black", 1, 3.4, 4, W - 2, 3.4, D - 8, 0.6);
    k.box("alu", 0, 6.6, 0, W, 4.6, D, 0.5);
    k.solid(c - 18, 11, 0, 36, H - 11, D);
    k.solid(0.4, 11, cut, W - 0.8, H - 11, D - 2 * cut);
    const fin = (x, z, d, t = 0.9) => k.box("alu", x - t / 2, 11, z, t, H - 11, d, 0.22, 0);
    for (let i = -6; i <= 6; i++) fin(c + i * 3, 0.6, D - 1.2);
    for (let i = 7; i <= 13; i++) for (const s of [-1, 1]) fin(c + s * i * 3, cut, D - 2 * cut, i === 13 ? 1.4 : 0.9);
    // screws on springs
    for (const x of [10.4, W - 10.4])
      for (const z of [11, D - 11]) {
        for (let i = 0; i < 5; i++) k.cyl("nickel", x, 12.4 + i * 2.7, z, 4, 1.3, "y", 16);
        k.cyl("wire", x, 11, z, 2.6, 16, "y", 10);
        k.cyl("nickel", x, 26, z, 4.6, 5.4, "y", 18, 4.3, 0.6);
        k.cyl("dark", x, 31.35, z, 2.4, 0.1, "y", 6);
      }
    // black frame that guides it on the processor
    for (const s of [0, 1]) {
      k.prism(
        "blackMat",
        "zy",
        [
          [2, 2],
          [D - 2, 2],
          [D - 2, 6.6],
          [D - 19, 6.6],
          [D - 27, 13],
          [27, 13],
          [19, 6.6],
          [2, 6.6],
        ],
        s ? W : -1.6,
        1.6,
        0.4,
        0,
      );
      for (const x of [21, W - 27]) k.prism("blackMat", "xy", [...arc(x + 3, 17, 3, PI, 0, 6), [x + 6, 4], [x, 4]], s ? D : -1.8, 1.8, 0.4, 0);
    }
    k.label("right", c + 39.76, 40, 52, 40, 15, hp.white2);
    k.label("left", c - 39.76, 40, 52, 40, 15, hp.white2);
  },

  // ---------------------------------------------------------------- system board with what is soldered on it
  hpboard(k, p, uv) {
    const o = p.opt,
      { x0, z0, h } = boardFit(o.outline),
      hp = hpLabels(uv),
      t = TOP;
    k.sheet("pcbMain", "xz", o.outline, [], t - 1.6, 1.6, { fit: [x0, z0, h, h], solid: false });
    k.solid(9, t - 1.6, 192, 425, 1.6, 286);
    k.solid(152, t - 1.6, 478, 282, 1.6, 70);
    k.solid(152, t - 1.6, 548, 188, 1.6, 110);
    // black sheets that keep the board off the floor
    k.box("blackMat", 345, 1.2, 512, 91, 0.8, 112, 0.2, 0);
    k.box("blackMat", 6, 1.2, 470, 146, 0.8, 40, 0.2, 0);
    for (const [x, z] of o.screws) screw(k, x, t + 1.4, z, "y", 1, 3);

    // what already takes a place: [x, z, width, depth]
    const busy = o.keep.map((q) => [...q]);
    const put = (x, z, w, d) => busy.push([x, z, w, d]);
    // bar that stiffens the board behind the memory
    k.box("steelLight", 79, t + 2, 399.4, 290, 10, 1.6, 0.3);
    put(76, 390, 296, 14);
    for (const x of [83.5, 190.7, 260, 361.5]) {
      k.box("steelLight", x - 7, t, 390, 14, 1.4, 11, 0.3, 0);
      screw(k, x, t + 1.6, 394.5, "y", 1, 3.4, "blackMat");
    }
    // black rails along the two sides
    for (const x of [8, 421.6]) {
      k.box("blackSoft", x, t, 194, 12.4, 5, 200, 0.6);
      k.box("blackSoft", x < 99 ? x : x + 10, t, 194, 2.4, 26, 200, 0.6);
      for (const z of [214, 300, 378]) k.box("blackSoft", x, t + 4, z, 12.4, 12, 5, 0.8, 0.6);
    }
    // two sockets of the power supplies
    for (const [x, w] of [
      [14.6, 52],
      [85.6, 55],
    ]) {
      k.box("blackMat", x, t, 463, w, 13.4, 26, 0.8);
      for (let i = 0; i < 9; i++) k.chip("dark", x + 2.4 + i * ((w - 3) / 9), t + 13.36, 466, 3, 0.08, 9);
      k.box("steelLight", x + w / 2 - 4, t + 13, 478, 8, 0.6, 9, 0.2, 0);
      put(x - 2, 460, w + 4, 32);
    }
    // power for the backplane, turned by 45 degrees
    k.push({ at: [28, t, 443], ry: -PI / 4 });
    plug(k, "black", -10, 0, -4.4, 20, 10, 8.8, 5, 2);
    k.pop();
    put(17, 432, 22, 22);
    // microSD, two USB ports inside
    k.box("nickel", 40, t, 393.6, 14, 1.8, 13.4, 0.3, 0);
    k.box("blackMat", 40.6, t, 391.6, 12.8, 1.4, 4, 0.2, 0);
    put(38, 390, 18, 19);
    for (const y of [0, 8]) {
      k.push({ at: [62.7, t + 3.4 + y, 429.4], ry: PI });
      usbA(k, "blue");
      k.pop();
    }
    k.box("nickel", 55, t, 416, 15.4, 15, 1, 0.2, 0.6);
    put(52, 413, 22, 20);
    // sockets of the two risers
    for (const [x, a, b] of [
      [157, 427, 622],
      [311.4, 484, 627],
    ]) {
      k.box("black", x, t, a, 8.6, 11, b - a, 0.5);
      k.chip("dark", x + 3.4, t + 10.96, a + 3, 1.8, 0.08, b - a - 6);
      for (let z = a + 4; z < b - 5; z += 6) k.chip("gold", x + 2.3, t + 10.98, z, 0.6, 0.05, 3.6);
      const m = x < 200 ? 540 : 556;
      k.chip("black", x + 2.6, t + 10.9, m, 3.4, 0.4, 3);
      k.box("black", x + 1, t, b - 1, 6.6, 16, 6, 0.8, 0);
      put(x - 2, a - 2, 13, b - a + 10);
    }
    // connector of the storage controller
    k.box("ivory", 217.6, t, 467, 52.4, 5, 9, 0.6);
    k.chip("dark", 220, t + 4.96, 469.6, 47.6, 0.08, 3.6);
    put(214, 464, 59, 15);
    // battery of the clock
    k.cyl("blackMat", 189, t, 542, 11.6, 3.4, "y", 28);
    k.cyl("nickel", 189, t + 3.4, 542, 10, 1.6, "y", 30, 9.6, 0.8);
    k.box("nickel", 186.6, t + 1, 552, 4.8, 3.6, 3.4, 0.4, 0);
    k.label("top", 189, t + 5.03, 542, 12.4, 12.4, uv.bat);
    put(176, 529, 26, 28);
    plug(k, "black", 201.4, t, 558, 6.6, 6, 22, 2, 8);
    put(199, 556, 11, 26);
    // blue knob that holds the storage controller
    k.cyl("nickel", 236, t, 529, 11, 0.5, "y", 30);
    k.cyl("blue", 236, t + 0.5, 529, 5.6, 9, "y", 20, 5);
    k.prism("blue", "xz", [[225.6, 526.4], [246.4, 526.4], [248.4, 529], [246.4, 531.6], [225.6, 531.6], [223.6, 529]], t + 7.4, 3, 0.7, 0);
    screw(k, 236, t + 10.6, 529, "y", 1, 3);
    put(223, 516, 27, 27);
    // graphics and management chips
    k.box("pcb", 247.4, t, 578.6, 26, 1, 29.4, 0.2, 0);
    k.box("dieTop", 249, t + 1, 580.4, 22.8, 1.8, 25.8, 0.4, 0.6);
    chipQ(k, 249, t, 537, 21, 21, 2);
    k.label("top", 260.4, t + 2.84, 593, 12, 9, uv.flag);
    k.chip("yellow", 246, t + 1, 608, 5, 0.6, 1);
    put(245, 534, 30, 78);
    // network chip and the two transformers behind the ports
    chipQ(k, 214, t, 612, 16, 16);
    put(211, 609, 22, 22);
    for (const x of [197.6, 226]) {
      k.box("chip", x, t, 640, 26.6, 9, 17, 0.5);
      for (let i = 0; i < 13; i++) for (const z of [638.4, 657]) k.chip("nickel", x + 1.2 + i * 1.95, t + 0.4, z, 0.9, 2.4, 1.6);
    }
    put(194, 634, 62, 26);
    // SATA ports: two cages with four lanes each
    for (const x of [397, 419]) {
      k.push({ at: [x, t + 10.8, 506], rz: 0 });
      k.box("nickel", -8, -10.6, 0, 16, 11, 19, 0.5);
      k.box("dark", -6.6, -9, -0.06, 13.2, 7.6, 0.1, 0, 0);
      k.box("blackMat", -7.2, 0.2, 2, 14.4, 1, 6, 0.3, 0);
      for (const a of [-5.4, 1.6]) k.box("steel", a, 0.3, 9, 3.8, 0.5, 7, 0.2, 0);
      k.pop();
      put(x - 10, 498, 20, 30);
    }
    // small sockets of the fans and of the drives along the front edge
    for (const x of [30, 62, 94, 128, 160, 194, 226, 258, 292, 324, 356, 390]) {
      k.box("black", x, t, 200, 12, 7, 6.4, 0.5);
      k.chip("dark", x + 1.4, t + 6.96, 201.4, 9.2, 0.08, 3.6);
      put(x - 1.5, 197, 15, 12);
    }
    // coils and capacitors of the processors' power supply
    for (const X of [0, 198.5]) {
      for (const x of [86.6, 101.4, 116.2, 131]) {
        k.box("grey", X + x, t, 259, 11, 7, 11.4, 0.8, 0.8);
        k.chip("chip", X + x + 1, t, 251.6, 8, 1.2, 5.6, 0.1);
      }
      for (let i = 0; i < 9; i++) k.cyl("nickel", X + 88 + i * 8, t, 246, 2.9, 7, "y", 12, 2.8, 0.5);
      for (let i = 0; i < 9; i++) k.chip("black", X + 86.6 + i * 8, t + 6.98, 243.4, 1.6, 0.06, 5.2);
      put(X + 82, 240, 80, 34);
      // plate of the processor socket
      k.box("steel", X + 84.6, t, 288, 74, 2.6, 94, 0.6, 0);
    }
    for (const [x, z, r, e] of [
      [48, 222, 4, 9],
      [58, 222, 4, 9],
      [152, 222, 4, 9],
      [172, 226, 3.2, 8],
      [276, 222, 4, 9],
      [286, 222, 4, 9],
      [392, 224, 4, 9],
      [402, 224, 4, 9],
      [20, 418, 4, 9],
      [20, 407, 4, 9],
      [342, 552, 3.2, 8],
      [296, 420, 3.2, 8],
      [292, 498, 3.2, 8],
    ]) {
      k.cyl("nickel", x, t, z, r, e, "y", 16, r * 0.95, 0.7);
      k.chip("black", x + r * 0.35, t + e - 0.02, z - r * 0.7, r * 0.5, 0.06, r * 1.4);
      put(x - r - 1, z - r - 1, r * 2 + 2, r * 2 + 2);
    }
    // a small socket, coils, switches
    plug(k, "black", 338, t, 428, 25, 5, 8, 10, 2);
    put(336, 425, 29, 14);
    plug(k, "ivory", 342, t, 412, 15, 4, 6, 6, 1);
    put(340, 410, 19, 10);
    k.box("black", 392, t, 404, 6, 9, 25, 0.5);
    k.box("black", 404, t, 408, 6, 9, 25, 0.5);
    put(389, 402, 24, 34);
    k.box("cableBlue", 372, t, 436, 14, 3.4, 6, 0.3, 0);
    for (let i = 0; i < 6; i++) k.chip("sticker", 373 + i * 2.2, t + 3.38, 437.6, 1.2, 0.3, 2.6);
    put(370, 434, 18, 10);
    for (const [x, z] of [
      [414, 444],
      [414, 458],
      [100, 412],
      [118, 430],
      [100, 440],
      [296, 540],
      [282, 616],
      [180, 612],
    ]) {
      k.box("grey", x, t, z, 9, 5, 9, 0.7, 0.6);
      put(x - 1, z - 1, 11, 11);
    }
    for (const [x, z, w, d] of [
      [134, 410, 12, 8],
      [182, 566, 8, 16],
      [216, 556, 14, 9],
      [282, 560, 13, 18],
      [282, 588, 11, 11],
      [222, 588, 11, 9],
      [180, 590, 10, 9],
      [350, 530, 12, 8],
      [380, 470, 12, 12],
      [330, 470, 10, 10],
      [196, 440, 10, 10],
      [280, 440, 12, 9],
      [30, 230, 9, 6],
      [240, 226, 8, 8],
      [330, 226, 9, 7],
    ]) {
      chipQ(k, x, t, z, w, d);
      put(x - 1.4, z - 1.4, w + 2.8, d + 2.8);
    }
    k.box("nickel", 236, t, 612, 4.4, 3.4, 11, 1.4, 0);
    put(234, 610, 9, 15);
    put(248, 623, 28, 10); // two printed labels
    put(279, 510, 11, 28);
    // tiny parts, wherever there is room
    const r = rng(12),
      free = (x, z) => !busy.some(([a, b, w, d]) => x > a - 2.4 && x < a + w && z > b - 2 && z < b + d);
    for (const [a, b, w, d, n] of [
      [24, 210, 400, 30, 210],
      [14, 402, 134, 56, 130],
      [170, 406, 136, 58, 120],
      [170, 482, 136, 172, 380],
      [326, 406, 104, 130, 220],
      [342, 536, 88, 10, 14],
    ])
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
    k.label("top", 262, t + 0.06, 628, 24, 6.4, hp.white1);
    k.label("top", 284, t + 0.06, 524, 7, 26, hp.white1, 0);
  },
  // black heatsink with bright tops on the chipset
  hpsink(k, p) {
    const [W, H, D] = p.size;
    k.box("black", 0, 0, 0, W, 4, D, 0.4);
    for (let i = 0; i < 13; i++) {
      const x = 0.6 + (i * (W - 2)) / 12.6;
      k.box("black", x, 4, 0.6, 1, H - 4.4, D - 1.2, 0.2, 0);
      k.chip("alu", x + 0.1, H - 0.5, 1.4, 0.8, 0.5, D - 2.8);
    }
    k.solid(0, 0, 0, W, H, D, 0.8);
  },
  // storage controller standing on the board, with its heatsink and the two ports
  hpraid(k, p, uv) {
    const [W, , D] = p.size,
      hp = hpLabels(uv),
      t = 1.6;
    k.sheet("pcb", "xz", [[0, 4], [4, 0], [W, 0], [W, D], [0, D]], [], 0, t);
    for (const [x, z] of [
      [8, 9],
      [W - 8, D - 8],
      [10, D - 9],
    ])
      blueScrew(k, x, t, z, 2.8);
    k.box("ivory", 36, -6, D - 14, 54, 6, 9, 0.5, 0);
    // heatsink: plain fins on the left, fins cut into pins on the right
    k.box("alu", 10, t + 1.6, 16, 78, 3, 52, 0.5);
    for (let i = 0; i < 14; i++) k.box("alu", 10.8 + i * 2.7, t + 4.4, 17, 0.9, 17, 50, 0.2, 0);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 4; j++) k.box("alu", 50.4 + i * 3.1, t + 4.4, 17 + j * 12.9, 1, 20, 11, 0.2, 0);
    k.solid(10, t, 16, 38, 21, 52, 0.8);
    k.solid(50, t, 16, 38, 24, 52, 0.8);
    // memory and small parts
    for (const [x, z, w, d] of [
      [92, 48, 5, 9],
      [20, 4, 14, 9],
      [38, 4, 14, 9],
      [56, 4, 14, 9],
      [74, 4, 14, 9],
    ])
      k.box("chip", x, t, z, w, 1.1, d, 0.1, 0);
    const r = rng(5);
    for (let i = 0; i < 90; i++) {
      const x = 4 + r() * (W - 36),
        z = 70 + r() * 11;
      if (z < 72 || (x > 78 && x < 96) || (x > 35 && x < 45)) k.chip(r() < 0.6 ? "chip" : "grey", x, t, z, 1.8, 0.8, 1.1);
    }
    k.box("grey", 91, t, 60, 7, 4, 7, 0.5, 0);
    // the ports look to the side
    for (const [i, z] of [10, 36].entries()) {
      k.box("nickel", W - 27, t, z, 20, 11, 21, 0.5);
      k.box("blackMat", W - 7.4, t, z - 0.4, 8.4, 11.6, 21.8, 0.6);
      k.box("black", W - 5.4, t + 11.4, z + 5, 7.4, 2, 11, 0.6, 0);
      inner(k, "top", W - 14, t + 11.14, z + 10.5, 6.6, 16, hp.in["port" + (i + 1)]);
    }
    k.label("top", W - 23, t + 11.06, 33.5, 44, 7, hp.white1, 1);
    inner(k, "top", 62, t + 0.12, D - 6.6, 30, 6, hp.in.push);
    inner(k, "top", 24, t + 0.12, 73, 20, 6.6, hp.in.card);
  },
  // ---------------------------------------------------------------- expansion
  // cage of the first riser: L-shaped plate under the lid, two wing screws, the board with its three slots
  hpriser(k, p, uv) {
    const Y = p.opt.top,
      hp = hpLabels(uv);
    const plate = [
      ...arc(332, 482, 7, -PI / 2, 0, 5),
      ...arc(353, 637, 14, PI, PI / 2, 6),
      [440, 651],
      [443, 654],
      [443, 677.5],
      [312, 677.5],
      ...arc(316, 654, 4, PI, PI * 1.5, 3),
      ...arc(322, 646, 4, PI / 2, 0, 3),
      ...arc(322, 630, 4, 0, -PI / 2, 3),
      [316.5, 626],
      [316.5, 506],
      ...arc(322, 502, 4, PI / 2, 0, 3),
      ...arc(322, 487, 4, 0, -PI / 2, 3),
      [312, 483],
      [312, 475],
    ];
    k.sheet("steelLight", "xz", plate, [], Y - 1.4, 1.4, { solid: false });
    k.sheet("blackSoft", "xz", inset(plate, 1.5), [], Y, 0.12, { solid: false });
    for (const [x, z, w, d] of [
      [316, 476, 23, 176],
      [312, 652, 131, 25],
    ])
      k.solid(x, Y - 1.4, z, w, 1.4, d);
    inner(k, "top", 327.6, Y + 0.24, 566, 19.6, 116, hp.in.riser);
    // blue corners with a hand: grab here
    k.sheet("blue", "xz", [[318, 477], [331, 477], [336.6, 480], [337.4, 486], [337.4, 490]], [], Y + 0.1, 0.1, { solid: false });
    k.sheet("blue", "xz", [[333, 676.4], [427, 676.4], [421, 669.4], [339, 669.4]], [], Y + 0.1, 0.1, { solid: false });
    for (const [x, z, a] of [
      [330.6, 490, 0.5],
      [383, 666, 0.9],
    ]) {
      k.push({ at: [x, Y + 0.24, z], ry: a });
      k.prism("sticker", "xz", rrect(-3, -3.4, 5.4, 7.4, 1.6, 2), 0, 0.12, 0.02, 0);
      k.prism("sticker", "xz", rrect(-1.6, 2, 1.9, 5.4, 0.9, 2), 0, 0.12, 0.02, 0);
      k.prism("sticker", "xz", rrect(1.4, -4.6, 3.6, 1.9, 0.9, 2), 0, 0.12, 0.02, 0);
      k.pop();
    }
    inner(k, "top", 384, Y + 0.26, 657.4, 10, 56, hp.in.shut, 3);
    for (const x of [351, 412]) {
      k.cyl("blue", x, Y + 0.1, 666, 5.4, 0.3, "y", 22);
      screw(k, x, Y + 0.3, 666, "y", 1, 4.2);
    }
    // wing screws on their black posts
    for (const z of [489, 633]) {
      k.cyl("blackSoft", 305.4, 8, z, 6.4, 62, "y", 18, 5.8, 1);
      k.cyl("nickel", 305.4, 6, z, 3, 3, "y", 12);
      k.cyl("nickel", 305.4, 70, z, 3.4, 13, "y", 16);
      for (let i = 0; i < 4; i++) k.cyl("nickel", 305.4, 71 + i * 1.8, z, 4, 0.9, "y", 14);
      k.prism(
        "blue",
        "xz",
        [
          [300, z - 8],
          [318, z - 9],
          [320, z - 7],
          [320, z + 7],
          [318, z + 9],
          [300, z + 8],
        ],
        77.4,
        5,
        1,
        0.8,
      );
      k.cyl("nickel", 305.4, 82.4, z, 4.4, 2, "y", 20, 4);
    }
    // plate with the locating pin, air guide in front of it
    k.sheet("steelLight", "xz", [[279, 531], [282, 528], [312, 528], [312, 584], [279, 584]], [circle(286, 536, 2, 12)], 71, 1.4);
    k.cyl("nickel", 288, 72.4, 566, 3, 7, "y", 16, 2.2);
    k.prism("blackSoft", "xz", [[279, 508], [284, 505], [311, 505], [311, 527], [294, 527], [281, 518]], 26, 46, 1);
    // side wall and the riser board with its slots
    k.sheet("steelLight", "zy", rect(478, 14, 199, 68), [rrect(520, 40, 16, 10, 2), rrect(560, 40, 16, 10, 2), rrect(600, 40, 16, 10, 2)], 310.6, 1.2);
    k.box("hpBrown", 315, 13, 480, 1.6, 66, 152, 0.2);
    for (const [y, d] of p.opt.slots) {
      k.box("black", 316.6, y, 512, 11, 7.4, d, 0.5);
      k.chip("dark", 327.56, y + 2.8, 515, 0.08, 1.8, d - 6);
      k.box("black", 316.6, y - 1, 512 + d, 16, 9.4, 5, 0.8, 0);
    }
    k.box("ivory", 316.6, 40, 482, 13, 25, 12, 0.5);
    for (let i = 0; i < 5; i++) for (const x of [318, 323.6]) k.chip("dark", x, 41.8 + i * 4.5, 481.94, 4.6, 3.4, 0.1);
    k.box("grey", 316.6, 20, 486, 6, 9, 9, 0.6, 0);
    for (const [y, z] of [
      [26, 500],
      [60, 500],
      [24, 616],
      [62, 616],
    ])
      k.cyl("nickel", 316.6, y, z, 3, 6, "x", 12);
    // blue bar that holds the brackets of the cards
    k.box("blue", 425.4, 20, 664, 7, 62, 9, 0.8);
    k.box("blue", 416, 77, 666, 12, 4, 8, 0.8, 0);
  },
  // cover plate in the place of the second riser
  hpriserblank(k, p, uv) {
    const hp = hpLabels(uv),
      Y = 82.4;
    k.sheet("steelLight", "xz", rect(155, 618, 116, 40), [circle(262, 626, 1.8, 12), circle(163, 626, 1.8, 12)], Y - 4, 1.2);
    k.box("steelLight", 155, 60, 618, 116, 19, 1.2, 0.4);
    for (let i = 0; i < 5; i++) k.prism("steel", "xz", rrect(166 + i * 19, 619.2, 12, 2.6, 1.3, 4), Y - 2.9, 0.5, 0.2, 0, 1);
    for (const x of [155, 269.8]) k.box("steelLight", x, 21, 618, 1.2, Y - 25, 60, 0.3);
    k.box("steelLight", 154, Y - 1, 658, 118, 2.4, 20, 0.5);
    for (const x of [181, 243]) {
      k.cyl("blue", x, Y + 1.3, 668, 5, 0.4, "y", 22);
      screw(k, x, Y + 1.6, 668, "y", 1, 4);
    }
    for (const x of [160, 265]) k.cyl("dark", x, Y + 1.38, 668, 1.9, 0.06, "y", 14);
    inner(k, "top", 212, Y - 2.6, 641, 32, 12, hp.in.cage);
    // narrow channel between the two risers
    k.sheet("steelLight", "xz", rect(274, 618, 34, 40), hexes(284, 620, 9, 36, 6.4, 2.2), 58, 1.2);
    for (const x of [274, 307]) k.box("steelLight", x, 21, 612, 1.2, 60, 66, 0.3);
    k.box("steelLight", 274, Y - 1, 660, 34, 2.4, 18, 0.5);
    screw(k, 291, Y + 1.4, 668, "y", 1, 3);
  },
  // network card of the server: four ports on a small board
  hpflexlom(k, p, uv) {
    const [W, , D] = p.size,
      hp = hpLabels(uv),
      t = 1.6;
    k.sheet("pcb", "xz", rect(0, 0, W, D), [], 0, t);
    k.box("black", 1, t, 5, 12, 12, 58, 0.6);
    k.chip("dark", 5, t + 11.96, 8, 3, 0.08, 52);
    k.box("nickel", 13, t + 11.4, D - 17, 60, 1, 16.4, 0.3);
    k.box("nickel", 13, t, D - 17, 60, 12, 1, 0.3, 0.8);
    for (let i = 0; i < 3; i++) k.chip("dark", 27.6 + i * 15, t + 12.36, D - 16, 0.5, 0.08, 14);
    for (const x of [14, 44]) k.box("chip", x, t, D - 36, 27, 7, 15, 0.5, 0.8);
    k.box("finDark", 24, t, 14, 32, 4, 32, 0.4);
    for (let i = 0; i < 11; i++) k.box("black", 24.4 + i * 3, t + 3.8, 14.6, 1.1, 7, 30.8, 0.2, 0);
    const r = rng(9);
    for (let i = 0; i < 60; i++) k.chip(r() < 0.6 ? "chip" : "grey", 16 + r() * 64, t, 2 + r() * 11, 1.8, 0.8, 1.1);
    for (const [x, z] of [
      [62, 18],
      [62, 32],
      [74, 26],
    ])
      k.box("chip", x, t, z, 7, 1.2, 7, 0.1, 0);
    k.label("top", 71, t + 0.08, 46, 24, 6, hp.white1);
    screw(k, W - 6, t + 1.4, D - 26, "y", 1, 3.4);
  },
  // ---------------------------------------------------------------- power supplies
  // steel box around them; behind, above them, there is an empty bay
  hppsucage(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv);
    const holes = [
      [120, 14],
      [120, 74],
      [120, 134],
      [16, 134],
      [16, 60],
    ].map(([x, z]) => circle(x, z, 3, 14));
    k.sheet(
      "steelLight",
      "xz",
      rect(0, 0, W, D),
      [...holes, rrect(76, 6, 24, 4, 0.6), rrect(20, 6, 24, 4, 0.6), rrect(66, 60, 2.4, 7, 1), rrect(66, 116, 2.4, 7, 1)],
      H - 1.2,
      1.2,
    );
    for (const x of [0, W / 2 - 0.6, W - 1.2]) k.box("steelLight", x, 1.2, 0, 1.2, H - 1.2, D, 0.3);
    for (const [x, z] of [
      [120, 14],
      [120, 74],
      [120, 134],
      [16, 134],
      [16, 60],
    ]) {
      k.prism("steelLight", "xz", rrect(x - 7, z - 7, 14, 14, 3, 3), H - 0.1, 1, 0.9, 0, 1);
      k.cyl("blackMat", x, H + 0.9, z, 3.4, 0.3, "y", 6);
      k.cyl("dark", x, H + 1.2, z, 1.7, 0.06, "y", 12);
    }
    for (const z of [14, 134]) {
      k.prism("steelLight", "xz", rrect(W - 11, z - 9, 8, 22, 3, 3), H - 0.1, 0.9, 0.8, 0, 1);
      for (const a of [-5, 2, 9]) k.cyl("dark", W - 7, H + 0.82, z + a, 1.6, 0.06, "y", 12);
    }
    for (const x of [58, 88]) k.cyl("teal", x, H, 116, 3.2, 0.12, "y", 16);
    inner(k, "top", 98, H + 0.14, 30, 40, 15, hp.in.cage);
    // empty bay
    const y1 = 83;
    k.box("steelLight", 0, H, D, W, y1 - H, 1.2, 0.4);
    k.box("steelLight", 0, H - 1.2, D, W, 1.2, 39, 0.3);
    k.box("steelLight", W - 1.2, H, D, 1.2, y1 - H, 38, 0.3);
    k.box("steelLight", 97, H, D, 1.2, y1 - H, 38, 0.3);
    k.box("steelLight", 0, H, D, 1.2, y1 - H, 38, 0.3);
    k.box("steelLight", 97, y1 - 1.2, D, W - 97, 1.2, 38, 0.4);
    k.prism("steelLight", "xy", rrect(16, H + 10, 66, 18, 5, 4), D + 1, 1, 0.9, 0, 1);
    for (const [x, z] of [
      [106, 26],
      [140, 26],
    ])
      screw(k, x, y1 + 0.2, D + z, "y", 1, 3);
    k.box("nickel", 116, H, D + 6, 13, 5, 12, 0.5);
    for (const x of [12, 84]) screw(k, x, H + 0.2, D + 14, "y", 1, 2.6);
  },
  hppsu(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv);
    k.box("steelLight", 0.4, 0.4, 20, W - 0.8, H - 0.8, D - 50, 0.5);
    for (const y of [0.4, H - 1.4]) k.box("steelLight", 0.4, y, D - 31, W - 0.8, 1, 30.4, 0.2);
    for (const x of [0.4, W - 1.4]) k.box("steelLight", x, 0.4, D - 31, 1, H - 0.8, 30.4, 0.2);
    k.box("blackMat", 3, 4, 0, W - 6, 26, 20, 0.6);
    for (let i = 0; i < 14; i++) k.chip("gold", 7 + i * 4, 29.9, 1, 2.2, 0.2, 15);
    // from here on the face, seen from the rear: x from its left edge, the handle comes out towards -z
    rear(k, W, 0, D, () => {
      const cx = 21.7,
        cy = 19.8,
        round = [
          [10.6, 3],
          [32.8, 3],
          [40.6, 10.6],
          [40.6, 29.4],
          [32.8, 37],
          [10.6, 37],
          [2.8, 29.4],
          [2.8, 10.6],
        ];
      k.sheet("steelLight", "xy", rrect(0, 0, W, H, 0.8, 2), [round, rrect(44, 3, 22.2, 29.6, 1, 2), rect(49, 34.6, 9, 2.4)], 0, 1);
      k.box("dark", 1, 1, 26, W - 2, H - 2, 1, 0, 0);
      // fan and its thin guard
      k.cyl("black", cx, cy, 4, 11, 18, "z", 26);
      for (let i = 0; i < 7; i++) {
        k.push({ at: [cx, cy, 5], rz: (i / 7) * PI * 2 });
        k.push({ at: [10, 0, 0], rx: 0.7 });
        k.chip("black", 0, -0.4, 0, 9, 0.8, 13);
        k.pop();
        k.pop();
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + 0.5;
        k.tube(
          "nickel",
          [0, 0.33, 0.66, 1].map((q) => [cx + Math.cos(a + q * 0.55) * (9 + q * 13), cy + Math.sin(a + q * 0.55) * (9 + q * 11), 0.5]),
          0.8,
          { seg: 5, step: 3, occ: 0 },
        );
      }
      k.cyl("nickel", cx, cy, -0.1, 10.9, 1.4, "z", 30);
      k.label("front", cx, cy, -0.16, 20.4, 20.4, hp.watt);
      ["cableBlue", "yellow", "red", "wire"].forEach((m, i) =>
        k.tube(m, [[3, 28 - i * 1.3, 3], [8, 28.6 - i * 1.5, 1.8], [13, 26 - i * 1.4, 3]], 0.55, { seg: 5, step: 3, occ: 0 }),
      );
      // screws on their rubber rings
      for (const x of [6, 38])
        for (const y of [4.1, 35.9]) {
          k.cyl("blackMat", x, y, -1.2, 4.3, 1.6, "z", 22, 4.5);
          k.cyl("screw", x, y, -2.1, 2.6, 1, "z", 18, 3.3);
          k.chip("dark", x - 1.7, y - 0.4, -2.14, 3.4, 0.8, 0.1);
          k.chip("dark", x - 0.4, y - 1.7, -2.14, 0.8, 3.4, 0.1);
        }
      // handle: a bar in front of the fan
      for (const x of [0.4, 40]) k.prism("blackMat", "xy", [[x, 12.4], [x + 6, 14.6], [x + 6, 23.4], [x, 25.6]], -9, 10, 0.6);
      k.prism("blackSoft", "xz", [[0.4, -9], [3, -15], [43, -15], [46, -9], [46, -5.6], [41.6, -11.4], [5, -11.4], [0.4, -5.6]], 16.8, 4.8, 0.6);
      // inlet of the mains cable
      k.sheet(
        "black",
        "xy",
        rrect(43.6, 2.4, 23.2, 30.6, 0.8, 2),
        [[[49, 6], [61, 6], [64, 9.4], [64, 26], [61, 29.4], [49, 29.4], [47, 27.4], [47, 8]]],
        -2.6,
        3.6,
      );
      k.box("blackMat", 45, 4, 10, 21, 28, 1, 0, 0);
      for (const [x, y] of [
        [51, 11],
        [55.6, 17.6],
        [51, 24.2],
      ])
        k.box("nickel", x, y - 0.8, 0.6, 4.6, 1.8, 9, 0.2, 0);
      // light and red latch
      k.cyl("blackMat", 48, 35.2, -0.6, 3, 1.2, "z", 20);
      k.cyl("ledGreen", 48, 35.2, -0.9, 1.3, 0.5, "z", 14);
      k.box("steelLight", 56.6, 33.4, -1.2, 9.6, 4.4, 1.6, 0.3, 0);
      k.prism("hpRed", "xy", [[57.4, 33.6], [60, 31.4], [66, 31.4], [66, 36.8], [60, 36.8], [57.4, 35.4]], -6, 6.4, 0.6);
    });
  },
  // ---------------------------------------------------------------- rear wall
  hprearwall(k, p, uv) {
    const hp = hpLabels(uv),
      Z = p.opt.z, // outer face
      z0 = Z - 1.2,
      m = "steelLight",
      e = Z + 0.05,
      back = (x, y, w, h, u, turn) => k.label("back", x, y, e, w, h, u, turn),
      port = (x, y, s, f) => {
        k.push({ at: [x, y, Z - 0.2], ry: PI });
        k.push({ s });
        f();
        k.pop();
        k.pop();
      },
      // network socket with the clip at the top and two small lights
      jack = (x, y, s) =>
        port(x, y, s, () => {
          k.push({ rz: PI });
          rj45(k, false);
          k.pop();
          for (const a of [-5.6, 5.6]) {
            k.chip("sticker", a - 1.5, 4.2, -0.1, 3, 1.6, 0.2);
            k.chip("green", a - 1.1, 4.5, -0.14, 2.2, 1, 0.1);
          }
        });

    // --- lower strip with the ports of the board
    k.sheet(
      m,
      "xy",
      [[152.6, 0], [440, 0], [441, 1], [441, 19.4], [152.6, 19.4]],
      [
        rect(357.4, 3.4, 58.4, 13.4),
        rect(323.4, 11, 15.8, 6.6),
        rect(323.4, 2.4, 15.8, 6.6),
        rect(262.8, 3.4, 18.6, 13),
        rect(199.4, 3.4, 58.8, 13),
        [[165, 5], [194, 5], [194, 16.6], [165, 16.6]],
        circle(425, 11.4, 2.2, 14),
        rrect(434.6, 12, 2.2, 4, 0.4, 2),
        rrect(434.6, 5, 2.2, 4, 0.4, 2),
        circle(285.6, 9.7, 1.6, 12),
      ],
      z0,
      1.2,
      { solid: false },
    );
    k.solid(152.6, 0, z0, 288.4, 19.4, 1.2);
    k.box("nickel", 357.6, 2.6, Z - 14, 58, 0.9, 14, 0.2, 0);
    for (let i = 0; i < 4; i++) jack(386.6 + 21.4 - i * 14.27, 10, 0.9);
    for (let i = 0; i < 4; i++) jack(228.8 + 21.4 - i * 14.27, 9.8, 0.9);
    jack(272.1, 9.8, 0.98);
    for (let i = 0; i < 3; i++) k.prism("nickel", "xy", rrect(375 + i * 14.3 - 5, 16.4, 9.4, 3.6, 1.2, 3), Z - 0.1, 0.6, 0.2, 0);
    // dark field of the two USB ports
    k.sheet("ear", "xy", rect(313.8, 1.8, 25.9, 17.4), [rect(323.4, 11, 15.8, 6.6), rect(323.4, 2.4, 15.8, 6.6)], Z, 0.12, { solid: false });
    for (const y of [14.2, 5.6]) {
      port(331.3, y, 1.06, () => usbA(k, "blue"));
      k.label("back", 319, y, Z + 0.16, 7, 2.8, hp.ss);
    }
    k.box("black", 341.2, 6.3, Z - 0.4, 3.4, 2.8, 0.7, 0.2, 0);
    k.box("ledBlue", 341.5, 6.6, Z - 0.2, 2.8, 2.2, 0.8, 0.2, 0);
    back(342.8, 4.4, 4.8, 2.1, hp.uidk);
    // small plate with two threaded holes
    k.prism(m, "xy", rrect(292.4, 4.6, 20.4, 15.4, 0.8, 2), Z - 0.2, 1.1, 0.4, 0);
    for (const x of [306, 296.6]) thread(k, x, 12.2, Z + 0.9, 1.3);
    back(258.8, 18, 8.4, 3, hp.ilo);
    back(260.3, 9, 3.2, 7.4, hp.lan1);
    back(196.4, 3.3, 8.2, 2.9, hp.lan4l);
    back(420.4, 9.4, 3.2, 7.4, hp.lan4);
    back(353.6, 9.4, 3.2, 7.4, hp.lan1l);
    k.sheet("vga", "xy", [[154.4, 1], [191.6, 1], [191.6, 5.2], [194.6, 5.6], [197, 8.4], [197, 18.8], [154.4, 18.8]], [], Z, 0.14, { solid: false });
    port(179.8, 10.8, 0.92, () => {
      k.push({ at: [0, 0, -0.9] });
      dsub(k, 15, "vga");
      k.pop();
    });
    k.label("back", 179, 2.9, Z + 0.2, 9, 2.6, uv.mon);

    // --- slots of the first riser, closed by their plates
    const riser = (left, right) => {
      const w = left - right;
      k.box(m, right, 19.6, Z - 3, w, 64.6, 1.2, 0.2);
      for (const y of [66.2, 46.4, 26.6]) {
        k.prism(m, "xy", rrect(left - 97, y, 78, 10.6, 5.3, 6), Z - 1.9, 1, 0.9, 0, 1);
        k.chip("steel", left - 13, y - 1.4, Z - 1.84, 0.9, 13.4, 0.3);
        k.chip("dark", left - 13.4, y - 1.4, Z - 1.84, 0.4, 13.4, 0.2);
      }
      // bars between them, with their small windows
      for (const y of [62, 42.2]) {
        k.sheet(m, "xy", rect(right, y - 4, w, 7.8), RAIL.map((a) => rect(left - a - 1.9, y - 1.1, 3.8, 2.2)), Z - 1.9, 1.2, { solid: false });
        for (const a of RAIL) k.chip("dark", left - a - 1.9, y - 1.1, Z - 1.85, 3.8, 2.2, 0.3);
        for (const a of [24.7, 83.5]) {
          k.chip("dark", left - a - 3.8, y - 2, Z - 0.72, 7.6, 4, 0.06);
          k.box("nickel", left - a - 3.8, y - 0.8, Z - 1, 7.6, 1.5, 0.8, 0.4, 0);
        }
      }
      for (let i = 0; i < 14; i++) {
        const x = left - 14 - i * 7;
        k.box(m, x - 5, 81.4, Z - 1.9, 5, 2.6, 1.2, 0.3, 0);
        k.box(m, x - 2.8, 19.8, Z - 1.9, 2.6, 3.4, 1.2, 0.3, 0);
        k.chip("dark", x - 6.8, 19.8, Z - 1.75, 3.8, 1.5, 0.3);
      }
      k.box(m, right, 23, Z - 1.9, w, 2, 1.2, 0.3, 0);
    };
    riser(424.6, 313.8);
    // edge with the numbers of the slots
    k.box(m, 424.4, 19.4, z0, 16.8, 65, 1.2, 0.4);
    for (const [i, y] of [
      [1, 69.2],
      [2, 53.6],
      [3, 33.4],
    ])
      back(434, y, 5.4, 3.4, hp["slot" + i]);
    // plates between the risers and at the second one
    const row = (x, from, to) => {
      const o = [];
      for (let y = from; y < to; y += 6.1) o.push([0, 1, 2, 3, 4, 5].map((q) => [x + Math.cos((q * PI) / 3) * 2.7, y + Math.sin((q * PI) / 3) * 2.7]));
      return o;
    };
    k.sheet(m, "xy", rect(274.6, 19.4, 38.8, 65), row(293.8, 28, 76), z0, 1.2);
    k.sheet(m, "xy", rect(166, 19.4, 108, 65), [], Z - 2.6, 1.2);
    k.prism(m, "xy", rrect(176, 26, 88, 50, 5, 4), Z - 1.5, 0.9, 0.8, 0, 1);
    k.sheet(m, "xy", rect(152.6, 19.4, 13.6, 65), row(157.8, 34, 72), z0, 1.2);
    for (const [x, y] of [
      [432.6, 80],
      [308, 78],
      [280, 78],
      [162, 78],
    ]) {
      k.cyl("nickel", x, y, Z, 3.2, 0.7, "z", 18, 2.9);
      k.cyl("nickel", x, y, Z + 0.7, 1.7, 0.7, "z", 14, 1.4);
    }
    for (const [x, y] of [
      [280, 25],
      [162, 26],
    ])
      thread(k, x, y, Z, 1.5);

    // --- above the power supplies: vent, serial port cover, empty bay
    k.sheet(
      m,
      "xy",
      [[98, 44.4], [152.6, 44.4], [152.6, 84.4], [98, 84.4]],
      [...hexes(110.6, 62.6, 37, 19.6, 6.3, 2.7), circle(104.6, 54, 2.2, 14), circle(104.6, 73, 2.2, 14)],
      z0,
      1.2,
    );
    k.box("dark", 109, 62, Z - 9, 40, 20, 0.4, 0, 0);
    k.prism(m, "xy", rrect(113.6, 48.2, 32, 10.2, 2.4, 4), Z - 0.1, 0.9, 0.4, 0);
    for (let i = 0; i < 7; i++) for (const y of [50, 54]) k.chip("dark", 122.3 + i * 2.5, y, Z + 0.78, 1.4, 2.6, 0.06);
    for (const x of [117, 142.2]) thread(k, x, 53.3, Z + 0.7, 1.3);
    back(129.6, 60.4, 8, 2.6, hp.com);
    back(146.8, 46.6, 8.4, 2.7, hp.ps2);
    back(104.6, 47, 8.4, 2.7, hp.ps1);
    k.sheet(m, "xy", rect(4, 44.4, 13.8, 40), row(10.9, 50, 80), z0, 1.2);
    k.box(m, 17.8, 44.4, Z - 2, 80.2, 1.6, 2, 0.4);
    // frame around the power supplies
    k.box(m, 4, 0, z0, 148.6, 2, 1.2, 0.3);
    k.box(m, 4, 42.8, z0, 148.6, 1.8, 1.2, 0.3);
    for (const [x, w] of [
      [4, 7],
      [80, 2.4],
      [151.2, 1.6],
    ])
      k.box(m, x, 0, z0, w, 44, 1.2, 0.3);
    // tabs at the upper corners, where the lid is held
    for (const x of [434.6, 1]) {
      k.box(m, x, 73, Z - 0.1, 9.4, 11, 1, 0.5, 0);
      k.cyl("nickel", x + 4.7, 79, Z + 0.9, 2.6, 0.7, "z", 6);
    }
    k.box(m, 285, 75, Z + 0.1, 18, 7.6, 1, 0.8, 0);
    k.cyl("nickel", 293.8, 79, Z + 1.1, 2.2, 0.6, "z", 6);
  },
  // ---------------------------------------------------------------- cables
  hpcable(k, p) {
    const { kind, points, tags = [] } = p.opt;
    if (kind === "sas") ribbon(k, "hpCable", points, 6, 0.85);
    else if (kind === "bundle") k.tube("sleeve", points, p.opt.r || 4, { seg: 10, step: 6 });
    else
      ["red", "orange", "yellow", "green", "cableBlue", "wire"].forEach((m, i) => {
        const at = points.map(([x, y, z]) => [x, y + (i % 2) * 1.4, z + Math.floor(i / 2) * 1.4]);
        k.tube(m, at, 0.65, { seg: 5, step: 7, occ: i ? 0 : 0.5 });
      });
    // sleeves and white tags around the cable: [x, y, z, width, height, depth, turn, material]
    for (const [x, y, z, w, h, d, turn, mat] of tags) {
      k.push({ at: [x, y, z], ry: turn });
      k.box(mat, -w / 2, -h / 2, -d / 2, w, h, d, Math.min(w, h) * 0.3, 0.6);
      k.pop();
    }
  },
  // ---------------------------------------------------------------- lid
  hpcover(k, p, uv) {
    const [W, H, D] = p.size,
      hp = hpLabels(uv),
      // the part starts at the front edge of the lid
      z0 = p.pos[2],
      q = p.opt.latch;
    const lz = q.z - z0,
      notch = [
        ...arc(q.x + q.w / 2, lz + q.w / 2, q.w / 2, PI, PI * 2, 12),
        [q.x + q.w, lz + q.d],
        [q.x, lz + q.d],
      ];
    const spots = [
      [q.x - 5, lz + 13],
      [q.x + q.w + 5, lz + 13],
      [q.x - 5, lz + q.d + 5],
      [q.x + q.w + 5, lz + q.d + 5],
    ].map(([x, z]) => circle(x, z, 1.9, 14));
    k.sheet("steelLight", "xz", rect(0, 0, W, D), [notch, ...spots], H - 1.2, 1.2);
    for (const x of [0, W - 1.2]) k.box("steelLight", x, 0, 0, 1.2, H - 0.6, D, 0.4);
    k.box("steelLight", 0.4, H - 4.6, D - 1.2, W - 0.8, 4.2, 1.2, 0.4);
    k.box("steelLight", 2, H - 4, -4, W - 4, 0.9, 6, 0.3, 0);
    // latch: black lever, open and bright at its front end
    k.box("blackMat", q.x - 1, H - 11, lz - 1, q.w + 2, 1.4, q.d + 2, 0.4, 0.6);
    k.cyl("nickel", q.x + q.w / 2, H - 5, lz + q.w / 2, q.w / 2 - 1.2, 1, "y", 26);
    k.prism("blackSoft", "xz", [[q.x + 0.5, lz + 13], [q.x + q.w - 0.5, lz + 13], [q.x + q.w - 0.5, lz + q.d - 0.5], [q.x + 0.5, lz + q.d - 0.5]], H - 7, 7.2, 0.8, 0.6);
    k.box("nickel", q.x + 1.5, H + 0.1, lz + q.d - 16, q.w - 3, 0.5, 0.8, 0.2, 0);
    k.box("black", q.x + 1.5, H + 0.1, lz + q.d - 15, q.w - 3, 0.3, 13, 0.1, 0);
    k.cyl("black", q.x + q.w / 2, H + 0.1, lz + 28, 4.6, 0.4, "y", 24);
    screw(k, q.x + q.w / 2, H + 0.5, lz + 28, "y", 1, 3.4);
    for (const z of [44, 58]) k.label("top", q.x + q.w / 2, H + 0.24, lz + z, 10, 9, hp.warnk);
    k.label("top", q.x - 47, H + 0.04, lz + 20, 60, 36, hp.hot1);
    k.label("top", q.x - 47, H + 0.04, lz + 58, 60, 36, hp.hot2);
    k.label("top", 63, H + 0.04, D - 22, 50, 18, hp.surface);
  },
  // ---------------------------------------------------------------- bezel
  // Security bezel, the same drawing for 1U and 2U: it stands between the ears, with a steel band full of
  // slots in the middle and an open frame at each end. x from its left edge, z 0 = its front face.
  // opt.rim = how wide the outer edge of the right frame is
  hpbezel(k, p) {
    const [W, H, D] = p.size,
      rim = p.opt?.rim ?? 11,
      lo = 10.5,
      hi = H - 8,
      a = 46, // where the band starts
      m = "hpSilver",
      flip = (P, s) => (s ? P.map(([x, y]) => [W - x, y]) : P);
    for (const s of [0, 1]) {
      const e = s ? rim : 11,
        shape = (d) => flip([[d, d], [24.5, d], [38.6, lo], [a, lo], [a, hi], [29.6, H - d], [d, H - d]], s),
        hole = (d) =>
          flip([[e - d, 6.8 - d], [24.4 + d, 6.8 - d], [33.4 + d, 14.6 - d], [33.4 + d, H - 14.6 + d], [24.4 + d, H - 6.8 + d], [e - d, H - 6.8 + d]], s);
      k.sheet(m, "xy", shape(0), [hole(0)], 0, 1.2);
      // black frame behind the steel, as deep as the bezel
      k.sheet("blackSoft", "xy", shape(0.5), [hole(0.5)], 1.2, D - 1.2);
      // the two pins that hold it on the ear
      for (const y of [H * 0.3, H * 0.7]) k.chip("blackMat", s ? W - 0.5 : 0, y - 1.6, D - 7, 0.5, 3.2, 4);
    }
    // band: rows of slots, thinned out towards the ends, none around the lock and the badge
    const n = Math.round((hi - lo) / 4.5),
      step = (hi - lo) / n,
      pitch = 7.4,
      mid = (lo + hi) / 2,
      r = rng(41),
      lock = [72, mid - (H > 60 ? 1.6 : 0)],
      badge = [98.6, lock[1]],
      slots = [];
    for (let j = 0; j < n; j++) {
      const row = [],
        y = lo + (j + 0.5) * step;
      for (let x = a + 5 + (j % 2) * (pitch / 2); x < W - a - 4; x += pitch) {
        const edge = Math.min((x - a) / 52, (W - a - x) / 44),
          skip = r() > edge * 0.9 + (edge > 0.96 ? 1 : 0),
          near = [lock, badge].some(([u, v]) => Math.abs(x - u) < 11.6 && Math.abs(y - v) < 10);
        if (!skip && !near) row.push(rrect(x - 2.6, y - 1.35, 5.2, 2.7, 0.6, 1));
      }
      slots.push(row);
    }
    for (let j = 0; j < n; j += 3) {
      const q = Math.min(n, j + 3);
      k.sheet(m, "xy", rect(a, lo + j * step, W - 2 * a, (q - j) * step), slots.slice(j, q).flat(), 0, 1.2, { solid: false });
    }
    k.solid(a, lo, 0, W - 2 * a, hi - lo, 1.2);
    // slanted top, and on the tall one a slanted bottom too, that go back to the server
    const back = D - 2,
      fold = (up) => {
        const rise = up ? H - 0.6 - hi : lo - 0.6,
          deep = back - 0.6,
          L = Math.hypot(rise, deep),
          o = up ? 29.6 : 24.5,
          holes = [];
        for (const [i, v] of [0.42, 0.72].entries())
          for (let x = a + 6 + i * 3.7; x < W - a - 6; x += pitch * 1.5) holes.push(rect(x, L * v - 1.3, 6.6, 2.6));
        k.push({ at: [0, up ? hi : lo, 0.6], rx: Math.atan2(deep, up ? rise : -rise) });
        k.sheet(m, "xy", [[a, 0], [W - a, 0], [W - o, L], [o, L]], holes, up ? 0 : -1, 1, { solid: false });
        k.pop();
        k.solid(a, up ? hi : 0.6, 0, W - 2 * a, rise, back, 0.5);
      };
    fold(true);
    if (H > 60) fold(false);
    else k.box(m, 38, lo, 1.2, W - 76, 1, 5, 0.3, 0);
    // round key lock, and a plain badge beside it
    k.cyl("nickel", lock[0], lock[1], -0.9, 7.4, 1, "z", 36, 7.8);
    k.cyl(m, lock[0], lock[1], -1.1, 6.3, 0.3, "z", 32);
    k.sheet("dark", "xy", circle(lock[0], lock[1], 3.9, 24), [circle(lock[0], lock[1], 2.5, 18)], -1.16, 0.1, { solid: false });
    k.chip("dark", lock[0] - 0.7, lock[1] + 3, -1.17, 1.4, 1.8, 0.1);
    k.cyl("nickel", badge[0], badge[1], -0.9, 7.2, 1, "z", 36, 7.8);
    k.cyl("alu", badge[0], badge[1], -1.1, 6.2, 0.3, "z", 32, 6.6);
  },
};

// ---------------------------------------------------------------- moving part of the fan: origin on its axis
const SPIN = {
  hpfan: {
    center: [31.6, 33, 0],
    build(k) {
      const N = 5,
        R0 = 13.6,
        R1 = 27.4,
        z0 = 8,
        z1 = 33,
        n = 6,
        b = k.buf("blade");
      const P = (i, r, t) => {
        const u = (r - R0) / (R1 - R0),
          a = (i / N) * PI * 2 + t * 1.25 - u * 0.7;
        return [Math.cos(a) * r, Math.sin(a) * r, z0 + t * (z1 - z0) + u * 2 * (1 - t)];
      };
      for (let i = 0; i < N; i++) {
        const base = b.count;
        for (let u = 0; u <= n; u++)
          for (let v = 0; v <= n; v++) {
            const r = R0 + ((R1 - R0) * u) / n,
              t = v / n,
              q = P(i, r, t),
              e = P(i, r + 0.1, t).map((c, j) => c - q[j]),
              f = P(i, r, t + 0.02).map((c, j) => c - q[j]),
              m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
              l = Math.hypot(...m);
            k.vert(b, ...q, ...m.map((c) => c / l), 0, 0);
          }
        for (let u = 0; u < n; u++)
          for (let v = 0; v < n; v++) {
            const q = base + u * (n + 1) + v,
              m = [b.n[3 * q], b.n[3 * q + 1], b.n[3 * q + 2]];
            k.face(b, q, q + 1, q + n + 2, m);
            k.face(b, q, q + n + 2, q + n + 1, m);
          }
      }
      k.cyl("black", 0, 0, 6.4, 13.8, 28, "z", 30, 13.8);
      k.cyl("blackMat", 0, 0, 5.8, 9, 0.7, "z", 24, 10);
    },
  },
};

export default {
  parts: PARTS,
  spin: SPIN,
  labels: proliantPrints,
  board: proliantBoard,
  materials({ plastic, make, textures }) {
    make("hpSilver", { color: "#cfd1d3", metalness: 0.5, roughness: 0.44, bumpMap: textures.pl, bumpScale: 0.25 });
    plastic("hpDark", "#3a3b3f", 0.58, 0.9);
    plastic("hpRed", "#8c1c39", 0.46, 0.35); // what one may touch while the server is on
    plastic("hpPlum", "#632533", 0.5, 0.35); // the release button of a drive, darker than the rest
    plastic("hpCable", "#5fb2cb", 0.5, 0);
    plastic("hpBrown", "#43231b", 0.5, 0);
  },
};
