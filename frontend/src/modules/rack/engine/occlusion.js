// Baked ambient occlusion: solids are voxelised, then visibility is swept along 26 directions and
// stored as six values per voxel (one per axis direction) in two small 3D textures.
import * as THREE from "three";

export async function bakeOcclusion(ao, solids, min, max, cell, pause) {
  const n = [0, 1, 2].map((k) => Math.ceil((max[k] - min[k]) / cell)),
    [X, Y, Z] = n,
    N = X * Y * Z,
    sx = 1,
    sy = X,
    sz = X * Y;
  const T = new Float32Array(N).fill(1); // transmittance of each voxel
  for (const [x0, y0, z0, x1, y1, z1, k] of solids) {
    const r = [
      [x0, x1],
      [y0, y1],
      [z0, z1],
    ].map(([a, b], i) => {
      const lo = (a - min[i]) / cell,
        hi = (b - min[i]) / cell;
      let p = Math.round(lo),
        q = Math.round(hi);
      if (q <= p) {
        p = Math.floor((lo + hi) / 2);
        q = p + 1;
      }
      return [Math.max(0, p), Math.min(n[i], q)];
    });
    // thin things only fill part of a voxel
    const thin = Math.min(1, Math.max(0.25, Math.min(x1 - x0, y1 - y0, z1 - z0) / cell + 0.55)) * k,
      t = 1 - Math.min(1, thin);
    for (let z = r[2][0]; z < r[2][1]; z++)
      for (let y = r[1][0]; y < r[1][1]; y++) {
        let i = z * sz + y * sy + r[0][0];
        for (let x = r[0][0]; x < r[0][1]; x++, i++) T[i] = Math.min(T[i], t + 0.0);
      }
  }
  const acc = Array.from({ length: 6 }, () => new Float32Array(N)),
    W = new Float64Array(6),
    V = new Float32Array(N);
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dy && !dz) continue;
        if (dz === -1) await pause();
        const l = Math.hypot(dx, dy, dz),
          sky = dy > 0 ? 1 : dy === 0 ? 0.72 : 0.3,
          solid = 1 / (l * l);
        const off = dx * sx + dy * sy + dz * sz,
          w = [dx, -dx, dy, -dy, dz, -dz].map((q) => (Math.max(0, q) / l) * solid * 1);
        const zs = dz > 0 ? [Z - 1, -1, -1] : [0, Z, 1],
          ys = dy > 0 ? [Y - 1, -1, -1] : [0, Y, 1],
          xs = dx > 0 ? [X - 1, -1, -1] : [0, X, 1];
        for (let z = zs[0]; z !== zs[1]; z += zs[2])
          for (let y = ys[0]; y !== ys[1]; y += ys[2])
            for (let x = xs[0]; x !== xs[1]; x += xs[2]) {
              const i = z * sz + y * sy + x,
                a = x + dx,
                b = y + dy,
                c = z + dz;
              V[i] = a < 0 || b < 0 || c < 0 || a >= X || b >= Y || c >= Z ? sky : V[i + off] * T[i + off];
            }
        for (let k = 0; k < 6; k++)
          if (w[k]) {
            W[k] += w[k] * (sky || 1);
            const q = acc[k],
              u = w[k];
            for (let i = 0; i < N; i++) q[i] += V[i] * u;
          }
      }
  const mk = (a, b, c) => {
    const d = new Uint8Array(N * 4),
      s = [a, b, c].map((k) => 255 / W[k]);
    for (let i = 0; i < N; i++) {
      d[i * 4] = acc[a][i] * s[0];
      d[i * 4 + 1] = acc[b][i] * s[1];
      d[i * 4 + 2] = acc[c][i] * s[2];
      d[i * 4 + 3] = 255;
    }
    const t = new THREE.Data3DTexture(d, X, Y, Z);
    t.format = THREE.RGBAFormat;
    t.type = THREE.UnsignedByteType;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    return t;
  };
  ao.tAo0.value = mk(0, 1, 2);
  ao.tAo1.value = mk(3, 4, 5);
  ao.uAoMin.value.set(...min);
  ao.uAoInv.value.set(1 / (X * cell), 1 / (Y * cell), 1 / (Z * cell));
}
