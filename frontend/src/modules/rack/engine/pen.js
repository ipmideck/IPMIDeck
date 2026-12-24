// Small drawing helpers for printed things. Text on the labels is generic: no service tag, serial
// number, MAC or IP address anywhere.
import { rng } from "./kit.js";

const FONT = '"Helvetica Neue",Arial,sans-serif';
export const T = (g, s, x, y, size, col = "#fff", al = "center", wt = 600) => {
  g.fillStyle = col;
  g.textAlign = al;
  g.font = `${wt} ${size}px ${FONT}`;
  g.fillText(s, x, y);
};
export const R = (g, x, y, w, h, col) => {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
};
export const L = (g, col, lw, ...pts) => {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.stroke();
};
export const box = (g, x, y, w, h, col, lw) => {
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.strokeRect(x, y, w, h);
};
// grey lines standing in for paragraphs that are too small to read on the real label
export const para = (g, x, y, w, h, n, col, seed) => {
  const r = rng(seed),
    p = h / n;
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    let a = x;
    const end = x + w * (i === n - 1 ? 0.5 : 0.93 + r() * 0.07);
    while (a < end) {
      const q = Math.min(end - a, p * (0.8 + r() * 3.2));
      g.fillRect(a, y + i * p, q, p * 0.52);
      a += q + p * 0.42;
    }
  }
};
export const code2d = (g, x, y, s, n, seed, fg = "#111", bg = "#fff", finder = true) => {
  const r = rng(seed),
    c = s / n;
  R(g, x, y, s, s, bg);
  g.fillStyle = fg;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) if (r() < 0.48) g.fillRect(x + i * c, y + j * c, c * 1.04, c * 1.04);
  if (finder)
    for (const [a, b] of [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]) {
      R(g, x + (a - 0.5) * c, y + (b - 0.5) * c, 8 * c, 8 * c, bg);
      R(g, x + a * c, y + b * c, 7 * c, 7 * c, fg);
      R(g, x + (a + 1) * c, y + (b + 1) * c, 5 * c, 5 * c, bg);
      R(g, x + (a + 2) * c, y + (b + 2) * c, 3 * c, 3 * c, fg);
    }
};
export const bars = (g, x, y, w, h, seed, col = "#111") => {
  const r = rng(seed);
  g.fillStyle = col;
  for (let a = x; a < x + w;) {
    const q = 0.12 + r() * 0.3;
    g.fillRect(a, y, Math.min(q, x + w - a), h);
    a += q + 0.12 + r() * 0.3;
  }
};
export const fanIcon = (g, x, y, s, col) => {
  g.fillStyle = col;
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(x, y);
    g.rotate((i * Math.PI) / 2);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-s * 0.32, -s * 0.5, -s * 0.05, -s);
    g.quadraticCurveTo(s * 0.42, -s * 0.85, s * 0.12, -s * 0.12);
    g.fill();
    g.restore();
  }
};
export const usbIcon = (g, x, y, s, col) => {
  L(g, col, s * 0.12, [x - s, y], [x + s, y]);
  L(g, col, s * 0.1, [x - s * 0.4, y], [x, y - s * 0.45], [x + s * 0.35, y - s * 0.45]);
  L(g, col, s * 0.1, [x - s * 0.1, y], [x + s * 0.25, y + s * 0.45], [x + s * 0.55, y + s * 0.45]);
  g.fillStyle = col;
  g.beginPath();
  g.arc(x - s, y, s * 0.2, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(x + s * 1.25, y);
  g.lineTo(x + s * 0.9, y - s * 0.2);
  g.lineTo(x + s * 0.9, y + s * 0.2);
  g.fill();
};
export const pulse = (g, x, y, s, col) =>
  L(
    g,
    col,
    s * 0.16,
    [x - s, y],
    [x - s * 0.35, y],
    [x, y - s],
    [x + s * 0.1, y + s],
    [x + s * 0.4, y],
    [x + s, y],
  );
export const powerIcon = (g, x, y, s, col) => {
  g.strokeStyle = col;
  g.lineWidth = s * 0.2;
  g.beginPath();
  g.arc(x, y, s * 0.75, -0.9, Math.PI + 0.9);
  g.stroke();
  L(g, col, s * 0.2, [x, y - s], [x, y - s * 0.1]);
};

export const RED = "#b8382c";
export const INK = "#25262a";
export const GR = "#74777c";
