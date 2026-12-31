// Geometry kit. Everything is written in "data space": millimetres, x to the right seen from the
// front, y up, z from the front rack flange towards the rear. Conversion to three.js (z mirrored)
// happens once, in flush().
import * as THREE from "three";

const V2 = (p) => new THREE.Vector2(p[0], p[1]);

// ---- chamfered box template: 24 vertices, one normal per face, so the chamfer shades as a round edge
const F = [
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [2, 1],
  [2, -1],
];
const boxV = [],
  boxFace = [],
  boxEdge = [];
{
  const id = {};
  for (const [a, s] of F)
    for (const t of [-1, 1])
      for (const u of [-1, 1]) {
        const sg = [0, 0, 0];
        sg[a] = s;
        sg[(a + 1) % 3] = t;
        sg[(a + 2) % 3] = u;
        id[a + ":" + sg.join()] = boxV.length;
        boxV.push({ a, s: sg });
      }
  const P = (i) => {
    const v = boxV[i];
    return v.s.map((q, k) => (k === v.a ? q : q * 0.8));
  };
  const tri = (out, a, b, c) => {
    const [p, q, r] = [P(a), P(b), P(c)],
      u = q.map((x, i) => x - p[i]),
      v = r.map((x, i) => x - p[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const o = p.map((x, i) => x + q[i] + r[i]);
    if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] > 0) out.push(a, b, c);
    else out.push(a, c, b);
  };
  const at = (a, s) => id[a + ":" + s.join()];
  for (const [a, s] of F) {
    const q = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([t, u]) => {
      const g = [0, 0, 0];
      g[a] = s;
      g[(a + 1) % 3] = t;
      g[(a + 2) % 3] = u;
      return at(a, g);
    });
    tri(boxFace, q[0], q[1], q[2]);
    tri(boxFace, q[0], q[2], q[3]);
  }
  for (let e = 0; e < 3; e++)
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        const b = (e + 1) % 3,
          c = (e + 2) % 3,
          g = (d) => {
            const o = [0, 0, 0];
            o[e] = d;
            o[b] = s1;
            o[c] = s2;
            return o;
          };
        const q = [at(b, g(-1)), at(b, g(1)), at(c, g(1)), at(c, g(-1))];
        tri(boxEdge, q[0], q[1], q[2]);
        tri(boxEdge, q[0], q[2], q[3]);
      }
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) tri(boxEdge, at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z]));
}

class Buf {
  constructor() {
    this.p = [];
    this.n = [];
    this.t = [];
    this.i = [];
  }
  get count() {
    return this.p.length / 3;
  }
}

export class Kit {
  // off: absolute data position of the part, used to keep metal grain continuous and to log solids
  constructor(off = [0, 0, 0]) {
    this.off = off;
    this.bufs = new Map();
    this.solids = [];
    this.m = null;
    this.stack = [];
  }
  buf(mat) {
    let b = this.bufs.get(mat);
    if (!b) this.bufs.set(mat, (b = new Buf()));
    return b;
  }

  // --- local transforms (data space)
  push({ at = [0, 0, 0], rx = 0, ry = 0, rz = 0, s = 1 }) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
    m.setPosition(...at);
    if (s !== 1) m.scale(new THREE.Vector3(s, s, s));
    this.stack.push(this.m);
    this.m = this.m ? this.m.clone().multiply(m) : m;
    this.nm = new THREE.Matrix3().setFromMatrix4(this.m);
    return this;
  }
  pop() {
    this.m = this.stack.pop();
    this.nm = this.m ? new THREE.Matrix3().setFromMatrix4(this.m) : null;
    return this;
  }
  vert(b, x, y, z, nx, ny, nz, u, v) {
    if (this.m) {
      const e = this.m.elements,
        k = this.nm.elements;
      const X = e[0] * x + e[4] * y + e[8] * z + e[12],
        Y = e[1] * x + e[5] * y + e[9] * z + e[13],
        Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      const a = k[0] * nx + k[3] * ny + k[6] * nz,
        c = k[1] * nx + k[4] * ny + k[7] * nz,
        d = k[2] * nx + k[5] * ny + k[8] * nz;
      x = X;
      y = Y;
      z = Z;
      nx = a;
      ny = c;
      nz = d;
    }
    b.p.push(x, y, z);
    b.n.push(nx, ny, nz);
    b.t.push(u, v);
    return b.p.length / 3 - 1;
  }
  // remember an occupied volume (for baked occlusion and for picking)
  solid(x, y, z, w, h, d, k = 1) {
    let a = [x, y, z],
      c = [x + w, y + h, z + d];
    if (this.m) {
      const q = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(...c)).applyMatrix4(this.m);
      a = q.min.toArray();
      c = q.max.toArray();
    }
    this.solids.push([a[0], a[1], a[2], c[0], c[1], c[2], k]);
  }

  // --- chamfered box: min corner, size, chamfer (0 = plain box)
  box(mat, x, y, z, w, h, d, c = 0.4, occ = 1) {
    const b = this.buf(mat),
      hs = [w / 2, h / 2, d / 2],
      o = [x + hs[0], y + hs[1], z + hs[2]];
    c = Math.min(c, w * 0.45, h * 0.45, d * 0.45);
    const base = b.count,
      [ox, oy, oz] = this.off;
    for (const v of boxV) {
      const q = [0, 1, 2].map((k) => o[k] + v.s[k] * (k === v.a ? hs[k] : hs[k] - c)),
        n = [0, 0, 0];
      n[v.a] = v.s[v.a];
      const U = v.a === 0 ? q[2] + oz : q[0] + ox,
        W = v.a === 1 ? q[2] + oz : q[1] + oy;
      this.vert(b, q[0], q[1], q[2], n[0], n[1], n[2], U, W);
    }
    for (const i of boxFace) b.i.push(base + i);
    if (c > 0) for (const i of boxEdge) b.i.push(base + i);
    if (occ) this.solid(x, y, z, w, h, d, occ);
    return this;
  }
  // plain box, not logged: for tiny things
  chip(mat, x, y, z, w, h, d, c = 0) {
    return this.box(mat, x, y, z, w, h, d, c, 0);
  }

  // --- triangle with a wanted outward normal
  face(b, i, j, k, n) {
    const p = b.p,
      q = (a, c) => p[3 * a + c];
    const u = [0, 1, 2].map((c) => q(j, c) - q(i, c)),
      v = [0, 1, 2].map((c) => q(k, c) - q(i, c));
    const d =
      (u[1] * v[2] - u[2] * v[1]) * n[0] +
      (u[2] * v[0] - u[0] * v[2]) * n[1] +
      (u[0] * v[1] - u[1] * v[0]) * n[2];
    if (d >= 0) b.i.push(i, j, k);
    else b.i.push(i, k, j);
  }
  nrm(n) {
    if (!this.nm) return n;
    const v = new THREE.Vector3(...n).applyMatrix3(this.nm);
    return [v.x, v.y, v.z];
  }

  // --- sheet: 2D outline with holes, extruded. plane 'xy' (wall facing front), 'xz' (horizontal), 'zy' (side wall)
  sheet(mat, plane, outline, holes, w0, th, { fit = null, occ = 1, solid = true, soft = 0 } = {}) {
    const b = this.buf(mat),
      M = { xy: (u, v, w) => [u, v, w], xz: (u, v, w) => [u, w, v], zy: (u, v, w) => [w, v, u] }[plane];
    const [ox, oy, oz] = this.off,
      O = { xy: [ox, oy], xz: [ox, oz], zy: [oz, oy] }[plane];
    let C = outline.map(V2);
    if (THREE.ShapeUtils.isClockWise(C)) C.reverse();
    const H = (holes || []).map((h, i) => {
      const e = Math.sin(i * 7.7) * 0.012,
        q = h.map((p) => new THREE.Vector2(p[0] + e, p[1])); // tiny shift: earcut dislikes holes that share an edge line
      if (!THREE.ShapeUtils.isClockWise(q)) q.reverse();
      return q;
    });
    const tris = THREE.ShapeUtils.triangulateShape(C, H),
      all = C.concat(...H);
    const uv = (p) => (fit ? [(p.x - fit[0]) / fit[2], (p.y - fit[1]) / fit[3]] : [p.x + O[0], p.y + O[1]]);
    for (const s of [1, 0]) {
      const n = M(0, 0, s ? 1 : -1),
        base = b.count,
        N = this.nrm(n);
      for (const p of all) {
        const q = M(p.x, p.y, s ? w0 + th : w0);
        this.vert(b, ...q, ...n, ...uv(p));
      }
      for (const t of tris) this.face(b, base + t[0], base + t[1], base + t[2], N);
    }
    for (const loop of [C, ...H])
      for (let i = 0; i < loop.length; i++) {
        const p = loop[i],
          q = loop[(i + 1) % loop.length],
          du = q.x - p.x,
          dv = q.y - p.y,
          l = Math.hypot(du, dv) || 1;
        let n = M(dv / l, -du / l, 0);
        const N = this.nrm(n),
          base = b.count,
          [u0, v0] = uv(p),
          [u1, v1] = uv(q);
        if (soft) n = M((dv / l) * 0.62, (-du / l) * 0.62, 0.78 * soft); // pressed metal: the edge catches light instead of going dark
        this.vert(b, ...M(p.x, p.y, w0), ...n, u0, v0);
        this.vert(b, ...M(q.x, q.y, w0), ...n, u1, v1);
        this.vert(b, ...M(q.x, q.y, w0 + th), ...n, u1, v1);
        this.vert(b, ...M(p.x, p.y, w0 + th), ...n, u0, v0);
        this.face(b, base, base + 1, base + 2, N);
        this.face(b, base, base + 2, base + 3, N);
      }
    if (solid) {
      let a = [1e9, 1e9],
        c = [-1e9, -1e9];
      for (const p of C) {
        a = [Math.min(a[0], p.x), Math.min(a[1], p.y)];
        c = [Math.max(c[0], p.x), Math.max(c[1], p.y)];
      }
      const q = M(a[0], a[1], w0),
        r = M(c[0], c[1], w0 + th);
      this.solid(...q, r[0] - q[0], r[1] - q[1], r[2] - q[2], occ);
    }
    return this;
  }

  // --- bevelled extrusion of a simple outline (no holes): softer edges than sheet()
  prism(mat, plane, outline, w0, th, bev = 0.5, occ = 1, soft = 0) {
    const b = this.buf(mat),
      M = { xy: (u, v, w) => [u, v, w], xz: (u, v, w) => [u, w, v], zy: (u, v, w) => [w, v, u] }[plane];
    const [ox, oy, oz] = this.off,
      O = { xy: [ox, oy], xz: [ox, oz], zy: [oz, oy] }[plane];
    let C = outline.map(V2);
    if (THREE.ShapeUtils.isClockWise(C)) C.reverse();
    const n = C.length;
    const E = C.map((p, i) => {
      const q = C[(i + 1) % n],
        l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      return [(q.y - p.y) / l, -(q.x - p.x) / l];
    });
    const I = C.map((p, i) => {
      const a = E[(i + n - 1) % n],
        c = E[i],
        m = [a[0] + c[0], a[1] + c[1]],
        d = Math.max(0.5, (m[0] * m[0] + m[1] * m[1]) / 2);
      return new THREE.Vector2(p.x - (m[0] / d) * bev, p.y - (m[1] / d) * bev);
    });
    const tris = THREE.ShapeUtils.triangulateShape(I, []);
    for (const s of [1, 0]) {
      const c = M(0, 0, s ? 1 : -1),
        N = this.nrm(c),
        base = b.count,
        w = s ? w0 + th : w0,
        wi = s ? w - bev : w + bev;
      for (const p of I) this.vert(b, ...M(p.x, p.y, w), ...c, p.x + O[0], p.y + O[1]);
      for (const t of tris) this.face(b, base + t[0], base + t[1], base + t[2], N);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          e0 = M(E[i][0], E[i][1], 0),
          q = b.count,
          mid = this.nrm(e0.map((x, k) => x + c[k])),
          e = soft && soft === (s ? 1 : -1) ? e0.map((x, k) => x * 0.62 + c[k] * 0.78) : e0;
        this.vert(b, ...M(I[i].x, I[i].y, w), ...c, I[i].x + O[0], I[i].y + O[1]);
        this.vert(b, ...M(I[j].x, I[j].y, w), ...c, I[j].x + O[0], I[j].y + O[1]);
        this.vert(b, ...M(C[j].x, C[j].y, wi), ...e, C[j].x + O[0], C[j].y + O[1]);
        this.vert(b, ...M(C[i].x, C[i].y, wi), ...e, C[i].x + O[0], C[i].y + O[1]);
        this.face(b, q, q + 1, q + 2, mid);
        this.face(b, q, q + 2, q + 3, mid);
      }
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        e = M(E[i][0], E[i][1], 0),
        N = this.nrm(e),
        q = b.count,
        l = C[i].distanceTo(C[j]);
      for (const [p, w, u] of [
        [C[i], w0 + bev, 0],
        [C[j], w0 + bev, l],
        [C[j], w0 + th - bev, l],
        [C[i], w0 + th - bev, 0],
      ])
        this.vert(b, ...M(p.x, p.y, w), ...e, u, w);
      this.face(b, q, q + 1, q + 2, N);
      this.face(b, q, q + 2, q + 3, N);
    }
    if (occ) {
      const xs = C.map((p) => p.x),
        ys = C.map((p) => p.y),
        a = M(Math.min(...xs), Math.min(...ys), w0),
        c = M(Math.max(...xs), Math.max(...ys), w0 + th);
      this.solid(...a, c[0] - a[0], c[1] - a[1], c[2] - a[2], occ);
    }
    return this;
  }

  // --- sloped wall between two outlines with the same number of points; w0/w1 = depth, number or function of (u, v).
  // inner = the wall of a recess (looks towards the middle) instead of the outside of a body
  loft(mat, plane, A, w0, Z, w1, inner = false) {
    const b = this.buf(mat),
      M = { xy: (u, v, w) => [u, v, w], xz: (u, v, w) => [u, w, v], zy: (u, v, w) => [w, v, u] }[plane],
      f = (w, p) => (typeof w === "function" ? w(...p) : w),
      n = A.length,
      s = area(A) > 0 === !inner ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        P = [
          [A[i], w0],
          [A[j], w0],
          [Z[j], w1],
          [Z[i], w1],
        ].map(([p, w]) => [p[0], p[1], f(w, p)]),
        t = [0, 1, 2].map((k) => P[1][k] - P[0][k] + P[2][k] - P[3][k]),
        r = [0, 1, 2].map((k) => P[3][k] - P[0][k] + P[2][k] - P[1][k]);
      let c = [t[1] * r[2] - t[2] * r[1], t[2] * r[0] - t[0] * r[2], t[0] * r[1] - t[1] * r[0]];
      const l = Math.hypot(...c);
      if (l < 1e-9) continue;
      const o = [t[1] * s, -t[0] * s],
        d = c[0] * o[0] + c[1] * o[1];
      c = c.map((q) => (q / l) * (d < 0 ? -1 : 1));
      const N = M(...c),
        q = b.count;
      for (const p of P) this.vert(b, ...M(...p), ...N, p[0] + p[2], p[1]);
      this.face(b, q, q + 1, q + 2, this.nrm(N));
      this.face(b, q, q + 2, q + 3, this.nrm(N));
    }
    return this;
  }
  // --- flat face that looks to the front, at depth w(u, v); one plane per call
  relief(mat, outline, w) {
    const b = this.buf(mat),
      C = outline.map(V2),
      tris = THREE.ShapeUtils.triangulateShape(C, []),
      base = b.count,
      P = outline.map((p) => [p[0], p[1], w(...p)]);
    let n = [0, 0, 0];
    for (const [i, j, k] of tris) {
      const a = [0, 1, 2].map((q) => P[j][q] - P[i][q]),
        c = [0, 1, 2].map((q) => P[k][q] - P[i][q]),
        m = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]],
        s = m[2] > 0 ? -1 : 1;
      n = n.map((q, x) => q + m[x] * s);
    }
    const l = Math.hypot(...n);
    n = n.map((q) => q / l);
    for (const p of P) this.vert(b, ...p, ...n, p[0] + this.off[0], p[1] + this.off[1]);
    for (const t of tris) this.face(b, base + t[0], base + t[1], base + t[2], this.nrm(n));
    return this;
  }

  // --- cylinder along an axis, from its base centre
  cyl(mat, x, y, z, r, len, axis = "y", seg = 16, r2 = r, occ = 0, caps = true) {
    const b = this.buf(mat),
      A = { x: (a, c, l) => [l, a, c], y: (a, c, l) => [a, l, c], z: (a, c, l) => [a, c, l] }[axis];
    const base = b.count,
      sl = (r - r2) / len;
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * Math.PI * 2,
        c = Math.cos(t),
        s = Math.sin(t),
        n = A(c, s, sl),
        l = Math.hypot(...n),
        N = n.map((q) => q / l);
      for (const [k, R] of [
        [0, r],
        [len, r2],
      ]) {
        const o = A(c * R, s * R, k);
        this.vert(b, x + o[0], y + o[1], z + o[2], ...N, t * r, k);
      }
    }
    for (let i = 0; i < seg; i++) {
      const t = ((i + 0.5) / seg) * Math.PI * 2,
        N = this.nrm(A(Math.cos(t), Math.sin(t), 0)),
        q = base + i * 2;
      this.face(b, q, q + 1, q + 3, N);
      this.face(b, q, q + 3, q + 2, N);
    }
    if (caps)
      for (const [k, R, s] of [
        [0, r, -1],
        [len, r2, 1],
      ]) {
        if (R <= 0) continue;
        const n = A(0, 0, s),
          N = this.nrm(n),
          o = A(0, 0, k),
          c0 = this.vert(b, x + o[0], y + o[1], z + o[2], ...n, 0, 0),
          st = b.count;
        for (let i = 0; i <= seg; i++) {
          const t = (i / seg) * Math.PI * 2,
            q = A(Math.cos(t) * R, Math.sin(t) * R, k);
          this.vert(b, x + q[0], y + q[1], z + q[2], ...n, Math.cos(t) * R, Math.sin(t) * R);
        }
        for (let i = 0; i < seg; i++) this.face(b, c0, st + i, st + i + 1, N);
      }
    if (occ) {
      const a = A(-Math.max(r, r2), -Math.max(r, r2), 0),
        c = A(Math.max(r, r2), Math.max(r, r2), len);
      this.solid(x + a[0], y + a[1], z + a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2], occ);
    }
    return this;
  }

  // --- tube through points (Catmull-Rom), with occupancy samples
  tube(mat, pts, r, { seg = 8, step = 6, flat = 1, occ = 0.7, closed = false, tension = 0.5 } = {}) {
    const b = this.buf(mat),
      c = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(...p)),
        closed,
        "catmullrom",
        tension,
      );
    const N = Math.max(4, Math.ceil(c.getLength() / step)),
      f = c.computeFrenetFrames(N, closed),
      base = b.count;
    let L = 0,
      last = null;
    for (let i = 0; i <= N; i++) {
      const p = c.getPointAt(i / N),
        n = f.normals[i],
        q = f.binormals[i];
      if (last) L += p.distanceTo(last);
      last = p;
      for (let j = 0; j <= seg; j++) {
        const t = (j / seg) * Math.PI * 2,
          u = Math.cos(t),
          v = Math.sin(t);
        const d = n
          .clone()
          .multiplyScalar(u * r)
          .addScaledVector(q, v * r);
        d.y *= flat;
        const m = n.clone().multiplyScalar(u).addScaledVector(q, v);
        m.y /= flat;
        m.normalize();
        this.vert(b, p.x + d.x, p.y + d.y, p.z + d.z, m.x, m.y, m.z, (j / seg) * r * 6.28, L);
      }
      if (occ && i % 2 === 0) this.solid(p.x - r, p.y - r * flat, p.z - r, r * 2, r * 2 * flat, r * 2, occ);
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < seg; j++) {
        const a = base + i * (seg + 1) + j,
          e = a + seg + 1,
          n = [b.n[3 * a] + b.n[3 * e + 3], b.n[3 * a + 1] + b.n[3 * e + 4], b.n[3 * a + 2] + b.n[3 * e + 5]];
        this.face(b, a, a + 1, e + 1, n);
        this.face(b, a, e + 1, e, n);
      }
    return this;
  }

  // --- flat printed label from the atlas. plane: 'top' | 'front' | 'back' | 'left' | 'right'; uv = [u0,v0,u1,v1]; turn = quarter turns
  // A label knows the sheet it is printed on, when that is not the common one.
  label(plane, x, y, z, w, h, uv, turn = 0, mat = uv.sheet ?? "decal") {
    const b = this.buf(mat),
      [u0, v0, u1, v1] = uv;
    const S = {
      // a = reading direction, b = up direction, n = normal
      top: [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      front: [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      back: [
        [-1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      left: [
        [0, 0, -1],
        [0, 1, 0],
        [-1, 0, 0],
      ],
      right: [
        [0, 0, 1],
        [0, 1, 0],
        [1, 0, 0],
      ],
    }[plane];
    let [A, B] = S;
    const n = S[2],
      N = this.nrm(n);
    for (let i = 0; i < turn; i++) [A, B] = [B, A.map((q) => -q)];
    const base = b.count,
      C = [x, y, z];
    for (const [s, t] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ]) {
      const p = C.map((q, k) => q + A[k] * s * w + B[k] * t * h);
      this.vert(b, ...p, ...n, s < 0 ? u0 : u1, t < 0 ? v0 : v1);
    }
    this.face(b, base, base + 1, base + 2, N);
    this.face(b, base, base + 2, base + 3, N);
    return this;
  }

  // --- to three.js: mirror z, flip winding
  flush() {
    const out = [];
    for (const [mat, b] of this.bufs) {
      if (!b.i.length) continue;
      const p = new Float32Array(b.p),
        n = new Float32Array(b.n),
        i = b.count > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i);
      for (let k = 2; k < p.length; k += 3) {
        p[k] = -p[k];
        n[k] = -n[k];
      }
      for (let k = 0; k < i.length; k += 3) {
        const t = i[k + 1];
        i[k + 1] = i[k + 2];
        i[k + 2] = t;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(p, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(b.t), 2));
      g.setIndex(new THREE.BufferAttribute(i, 1));
      out.push({ mat, geo: g });
    }
    return out;
  }
}

// ---- 2D outlines
const area = (P) =>
  P.reduce((a, p, i) => {
    const q = P[(i + 1) % P.length];
    return a + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;
// the same outline moved inwards by d, point by point
export const inset = (P, d) => {
  const n = P.length,
    s = area(P) > 0 ? 1 : -1,
    E = P.map((p, i) => {
      const q = P[(i + 1) % n],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(-(q[1] - p[1]) / l) * s, ((q[0] - p[0]) / l) * s];
    });
  return P.map((p, i) => {
    const a = E[(i + n - 1) % n],
      c = E[i],
      m = [a[0] + c[0], a[1] + c[1]],
      k = Math.max(0.5, (m[0] * m[0] + m[1] * m[1]) / 2);
    return [p[0] + (m[0] / k) * d, p[1] + (m[1] / k) * d];
  });
};
// honeycomb holes: a = distance between centres, r = radius
export const hexes = (x, y, w, h, a, r) => {
  const o = [],
    dy = a * 0.866;
  for (let j = 0; (j + 0.5) * dy < h; j++)
    for (let i = 0; (i + (j % 2 ? 1 : 0.5)) * a + r < w + 0.4; i++) {
      const cx = x + (i + (j % 2 ? 1 : 0.5)) * a,
        cy = y + (j + 0.5) * dy;
      if (cy + r > y + h) continue;
      o.push(
        [0, 1, 2, 3, 4, 5].map((k) => [
          cx + Math.cos(((k + 0.5) * Math.PI) / 3) * r,
          cy + Math.sin(((k + 0.5) * Math.PI) / 3) * r,
        ]),
      );
    }
  return o;
};
export const rect = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
export const rrect = (x, y, w, h, r, s = 4) => {
  const o = [];
  r = Math.min(r, w / 2, h / 2);
  for (const [cx, cy, a] of [
    [x + w - r, y + r, -90],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, 90],
    [x + r, y + r, 180],
  ])
    for (let i = 0; i <= s; i++) {
      const t = ((a + (90 * i) / s) * Math.PI) / 180;
      o.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
  return o;
};
export const circle = (x, y, r, s = 24) =>
  Array.from({ length: s }, (_, i) => {
    const t = (i / s) * Math.PI * 2;
    return [x + Math.cos(t) * r, y + Math.sin(t) * r];
  });
export const grid = (x, y, w, h, nx, ny, a, b = a, r = 0) => {
  const o = [],
    px = w / nx,
    py = h / ny;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const cx = x + (i + 0.5) * px - a / 2,
        cy = y + (j + 0.5) * py - b / 2;
      o.push(r ? rrect(cx, cy, a, b, r, 2) : rect(cx, cy, a, b));
    }
  return o;
};
export const rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
