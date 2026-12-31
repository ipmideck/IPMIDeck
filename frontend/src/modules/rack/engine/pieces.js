// Small hardware shared by the builders: screws, ports, chips, plugs, perforated sheet metal.
import { rect, rrect } from "./kit.js";

export const PI = Math.PI;
export const arc = (x, y, r, a, b, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [x + Math.cos(t) * r, y + Math.sin(t) * r];
  });

// ---------------------------------------------------------------- small hardware
// screw head: axis 'x' | 'y' | 'z', dir = +1/-1 side the head looks at
export function screw(k, x, y, z, axis = "y", dir = 1, r = 2.6, mat = "screw") {
  const h = r * 0.55,
    o = { x: [dir > 0 ? 0 : -h, 0, 0], y: [0, dir > 0 ? 0 : -h, 0], z: [0, 0, dir > 0 ? 0 : -h] }[axis];
  k.cyl(mat, x + o[0], y + o[1], z + o[2], dir > 0 ? r : r * 0.82, h, axis, 14, dir > 0 ? r * 0.82 : r);
  const s = r * 1.05,
    t = r * 0.26,
    e = 0.05,
    a = h * dir;
  for (const q of [0, 1]) {
    const w = q ? s : t,
      v = q ? t : s;
    if (axis === "y") k.chip("dark", x - w / 2, y + a - (dir > 0 ? 0.02 : e), z - v / 2, w, e, v);
    if (axis === "z") k.chip("dark", x - w / 2, y - v / 2, z + a - (dir > 0 ? 0.02 : e), w, v, e);
    if (axis === "x") k.chip("dark", x + a - (dir > 0 ? 0.02 : e), y - w / 2, z - v / 2, e, w, v);
  }
}
// connectors: the mating face looks towards -z, origin in the centre of the face
export function rj45(k, led = true) {
  const T = [
    [-5.9, -4.6],
    [5.9, -4.6],
    [5.9, 2.6],
    [3.2, 2.6],
    [3.2, 4.2],
    [1.8, 4.2],
    [1.8, 5.4],
    [-1.8, 5.4],
    [-1.8, 4.2],
    [-3.2, 4.2],
    [-3.2, 2.6],
    [-5.9, 2.6],
  ].map(([x, y]) => [x, -y]);
  k.sheet("nickel", "xy", rrect(-7.9, -6.7, 15.8, 13.4, 0.6), [T], 0, 1);
  k.box("blackMat", -7.7, -6.5, 8, 15.4, 13, 7, 0);
  k.chip("black", -7.7, -6.5, 1, 1.6, 13, 7);
  k.chip("black", 6.1, -6.5, 1, 1.6, 13, 7);
  k.chip("black", -6.2, 4.8, 1, 12.4, 1.6, 7);
  k.chip("black", -6.2, -6.4, 1, 12.4, 1, 7);
  for (let i = 0; i < 8; i++) k.chip("gold", -3.6 + i * 1.02 - 0.2, 3.1, 1.6, 0.4, 0.7, 6);
  if (led) {
    k.chip("ledGreen", -7.1, 4.9, -0.12, 2.2, 1.4, 0.2);
    k.chip("grey", 4.9, 4.9, -0.12, 2.2, 1.4, 0.2);
  }
}
export const dShape = (w, h, s) => [
  ...arc(-w / 2 + 2, h / 2 - 2, 2, PI, PI / 2, 4),
  ...arc(w / 2 - 2, h / 2 - 2, 2, PI / 2, 0, 4),
  ...arc(w / 2 - 2 - s, -h / 2 + 2, 2, 0, -PI / 2, 4),
  ...arc(-w / 2 + 2 + s, -h / 2 + 2, 2, -PI / 2, -PI, 4),
];
export function dsub(k, pins, insert) {
  k.sheet("nickel", "xy", rrect(-15.4, -6.2, 30.8, 12.4, 1), [dShape(17.6, 9, 1.3)], -0.8, 0.8);
  k.sheet("nickel", "xy", dShape(18.4, 9.8, 1.3), [dShape(17.4, 8.8, 1.3)], -5.6, 5);
  k.sheet(insert, "xy", dShape(17.5, 8.9, 1.3), [], pins === 9 ? -2.4 : -5, 1);
  const rows =
      pins === 9
        ? [
            [5, 1.5],
            [4, -1.5],
          ]
        : [
            [5, 2.1],
            [5, 0],
            [5, -2.1],
          ],
    p = pins === 9 ? 2.77 : 2.3,
    z = pins === 9 ? -5 : -5.06;
  rows.forEach(([n, y], q) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * p + (pins === 15 ? (q === 1 ? -0.6 : 0.5) : 0);
      if (pins === 9) k.cyl("gold", x, y, z, 0.5, 3, "z", 6);
      else k.cyl("dark", x, y, z, 0.5, 0.1, "z", 6);
    }
  });
  for (const s of [-1, 1]) {
    k.cyl("nickel", s * 12.6, 0, -5, 2.7, 4.2, "z", 6);
    k.cyl("dark", s * 12.6, 0, -5.06, 1.3, 0.1, "z", 10);
  }
}
export function usbA(k, tongue = "black") {
  // 13.2 x 5.8 port
  k.sheet("nickel", "xy", rrect(-6.7, -3.1, 13.4, 6.2, 0.4), [rrect(-6.1, -2.5, 12.2, 5, 0.2)], 0, 11);
  k.box("blackMat", -6.2, -2.6, 9, 12.4, 5.2, 1, 0);
  k.chip(tongue, -5.6, 0.2, 1.4, 11.2, 1.9, 8);
  for (let i = 0; i < 4; i++) k.chip("gold", -4.1 + i * 2.5, 0.1, 1.8, 1, 0.12, 6);
}
export const rear = (k, x, y, z, f) => {
  k.push({ at: [x, y, z], ry: PI });
  f();
  k.pop();
};
export function cap(k, x, y, z, r, h) {
  k.cyl("maroon", x, y, z, r, h - 0.5, "y", 16, r, 0.8);
  k.cyl("nickel", x, y + h - 0.5, z, r * 0.94, 0.5, "y", 16);
  k.chip("maroon", x + r * 0.45, y + h - 0.02, z - r * 0.6, r * 0.42, 0.06, r * 1.2);
}
export function chipQ(k, x, y, z, w, d, h = 1.4) {
  k.box("grey", x - 0.7, y, z - 0.7, w + 1.4, 0.35, d + 1.4, 0, 0);
  k.box("chip", x, y + 0.2, z, w, h, d, 0.25, 0);
}
export function plug(k, mat, x, y, z, w, h, d, nx, nz) {
  k.box(mat, x, y, z, w, h, d, 0.4);
  const a = w / nx,
    c = d / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++)
      k.chip("dark", x + a * (i + 0.24), y + h - 0.02, z + c * (j + 0.24), a * 0.52, 0.06, c * 0.52);
}
// large perforated panel: cut into flush tiles, each with its own holes, so triangulation stays reliable
export const tiled = (k, mat, plane, tiles, holes, w0, th) => {
  for (const [x0, y0, x1, y1] of tiles)
    k.sheet(
      mat,
      plane,
      rect(x0, y0, x1 - x0, y1 - y0),
      holes.filter((h) => {
        const x = h.reduce((a, q) => a + q[0], 0) / h.length,
          y = h.reduce((a, q) => a + q[1], 0) / h.length;
        return x > x0 && x < x1 && y > y0 && y < y1;
      }),
      w0,
      th,
      { solid: false },
    );
};
// raised rib in sheet metal
export const rib = (k, mat, x, y, z, w, d, h = 0.7) =>
  k.prism(mat, "xz", rrect(x, z, w, d, Math.min(w, d) / 2, 4), y - 0.1, h + 0.1, h, 0, 1);
