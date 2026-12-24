// Materials and textures, all generated in code. A part names its material by key.
import * as THREE from "three";
import { rng } from "./kit.js";

const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
const tex = (c, mm, srgb, aniso = 8) => {
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (mm) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / mm[0], 1 / mm[1]);
  }
  return t;
};

// zinc spangle: soft crystal patches plus fine rolling lines
function spangle() {
  const S = 512,
    c = canvas(S, S),
    g = c.getContext("2d"),
    im = g.createImageData(S, S),
    r = rng(7),
    N = 1500,
    P = [];
  for (let i = 0; i < N; i++) P.push([r() * S, r() * S, r(), r() * Math.PI]);
  const C = 32,
    cell = S / C,
    B = Array.from({ length: C * C }, () => []);
  P.forEach((p, i) => {
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        B[((Math.floor(p[1] / cell) + b + C) % C) * C + ((Math.floor(p[0] / cell) + a + C) % C)].push(i);
  });
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let d1 = 1e9,
        k = 0;
      for (const i of B[Math.floor(y / cell) * C + Math.floor(x / cell)]) {
        let dx = Math.abs(P[i][0] - x),
          dy = Math.abs(P[i][1] - y);
        dx = Math.min(dx, S - dx);
        dy = Math.min(dy, S - dy);
        const d = dx * dx + dy * dy;
        if (d < d1) {
          d1 = d;
          k = i;
        }
      }
      const q = P[k],
        f = Math.sin((x * Math.cos(q[3]) + y * Math.sin(q[3])) * 0.9) * 0.03;
      const v = 0.6 + (q[2] - 0.5) * 0.06 + f * 0.5 + (r() - 0.5) * 0.05,
        o = (y * S + x) * 4;
      im.data[o] =
        255 *
        (0.955 + (q[2] - 0.5) * 0.016 + Math.sin(y * 1.9 + Math.sin(x * 0.05)) * 0.004 + (r() - 0.5) * 0.012);
      im.data[o + 1] = 255 * Math.min(1, v * 1.5);
      im.data[o + 2] = 255;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  const col = canvas(S, S),
    h = col.getContext("2d"),
    k = h.createImageData(S, S);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = im.data[i];
    k.data[i] = k.data[i + 1] = k.data[i + 2] = v;
    k.data[i + 3] = 255;
  }
  h.putImageData(k, 0, 0);
  return { rough: c, col };
}
const noise = (S, lo, hi, seed, blur) => {
  const c = canvas(S, S),
    g = c.getContext("2d"),
    im = g.createImageData(S, S),
    r = rng(seed);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = lo + (hi - lo) * r();
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  if (!blur) return c;
  const d = canvas(S, S),
    h = d.getContext("2d");
  h.filter = `blur(${blur}px)`;
  for (const x of [-S, 0, S]) for (const y of [-S, 0, S]) h.drawImage(c, x, y);
  return d;
};
const braid = () => {
  const c = canvas(64, 64),
    g = c.getContext("2d");
  g.fillStyle = "#17181a";
  g.fillRect(0, 0, 64, 64);
  g.lineWidth = 5;
  for (let i = -64; i < 128; i += 16) {
    g.strokeStyle = "#34363a";
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 64, 64);
    g.stroke();
    g.strokeStyle = "#25272a";
    g.beginPath();
    g.moveTo(i + 64, 0);
    g.lineTo(i, 64);
    g.stroke();
  }
  return c;
};

// printed circuit board artwork. draw(g, W, H, px) may add silkscreen and pads on top
export function pcbCanvas(
  W,
  H,
  seed,
  { base = "#0d4a30", trace = "rgba(46,128,84,.55)", dense = 1, draw = null } = {},
) {
  const c = canvas(W, H),
    g = c.getContext("2d"),
    r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26 * dense; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "6,40,26" : "26,98,62"},${0.1 + r() * 0.16})`;
    g.fillRect(r() * W, r() * H, W * (0.05 + r() * 0.2), H * (0.04 + r() * 0.16));
  }
  const U = Math.max(W, H) / 512;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let k = 0; k < 74 * dense; k++) {
    const n = 3 + Math.floor(r() * 11),
      sp = U * (1.5 + r()),
      hor = r() < 0.5;
    let x = r() * W,
      y = r() * H;
    const a = (0.12 + r() * 0.3) * Math.max(W, H) * 0.6,
      d = (r() < 0.5 ? -1 : 1) * U * (6 + r() * 34);
    g.strokeStyle = trace;
    g.lineWidth = U * 0.55;
    for (let i = 0; i < n; i++) {
      g.beginPath();
      if (hor) {
        const Y = y + i * sp;
        g.moveTo(x, Y);
        g.lineTo(x + a * 0.4, Y);
        g.lineTo(x + a * 0.4 + Math.abs(d), Y + d);
        g.lineTo(x + a, Y + d);
      } else {
        const X = x + i * sp;
        g.moveTo(X, y);
        g.lineTo(X, y + a * 0.4);
        g.lineTo(X + d, y + a * 0.4 + Math.abs(d));
        g.lineTo(X + d, y + a);
      }
      g.stroke();
    }
  }
  for (let k = 0; k < 1500 * dense; k++) {
    const x = r() * W,
      y = r() * H,
      s = U * (0.5 + r() * 0.35);
    g.fillStyle = "rgba(150,170,120,.5)";
    g.beginPath();
    g.arc(x, y, s, 0, 7);
    g.fill();
    g.fillStyle = "rgba(4,26,16,.9)";
    g.beginPath();
    g.arc(x, y, s * 0.45, 0, 7);
    g.fill();
  }
  g.fillStyle = "rgba(226,234,222,.72)";
  g.font = `${Math.round(U * 3.4)}px sans-serif`;
  for (let k = 0; k < 120 * dense; k++)
    g.fillText("CRULQ"[Math.floor(r() * 5)] + Math.floor(10 + r() * 890), r() * W, r() * H);
  if (draw) draw(g, W, H, r);
  return c;
}

// ---- atlas of printed labels: name -> uv
const A = 2048;
export function buildAtlas(list) {
  const uv = {},
    spots = [];
  let x = 4,
    y = 4,
    row = 0;
  // a label added later has a group number: it goes after the others, which keep their place
  const order = (a, b) => (a[5] || 0) - (b[5] || 0) || b[2] * b[3] - a[2] * a[3];
  for (const l of [...list].sort(order)) {
    const W = Math.round(l[1] * l[3]),
      H = Math.round(l[2] * l[3]);
    if (x + W + 4 > A) {
      x = 4;
      y += row + 6;
      row = 0;
    }
    spots.push([l, x, y, W, H]);
    x += W + 6;
    row = Math.max(row, H);
  }
  // the sheet is as tall as it needs to be
  const B = Math.min(A * 2, Math.ceil((y + row + 4) / 256) * 256),
    c = canvas(A, B),
    g = c.getContext("2d");
  for (const [[name, w, h, k, draw], x, y, W, H] of spots) {
    if (y + H > B) console.warn("atlas full", name);
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.scale(k, k);
    g.textBaseline = "middle";
    g.textAlign = "center";
    draw(g, w, h);
    g.restore();
    uv[name] = [x / A, 1 - (y + H) / B, (x + W) / A, 1 - y / B];
  }
  return { canvas: c, uv };
}

// ---- baked ambient occlusion: one volume per model, read in the model's own space, so that the
// same shapes can be drawn at any height of the rack
export const makeOcclusion = () => ({
  tAo0: { value: null },
  tAo1: { value: null },
  uAoMin: { value: new THREE.Vector3() },
  uAoInv: { value: new THREE.Vector3(1, 1, 1) },
});
function patch(m, ao) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ao);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMp;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n{ vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvMp=q.xyz; }",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vMp; uniform highp sampler3D tAo0; uniform highp sampler3D tAo1; uniform vec3 uAoMin,uAoInv;
float aoCube(vec3 w, vec3 n){ vec3 p=vec3(w.x,w.y,-w.z); n.z=-n.z; vec3 c=(p-uAoMin)*uAoInv; vec3 a=texture(tAo0,c).rgb,b=texture(tAo1,c).rgb,q=n*n;
return q.x*(n.x>0.?a.r:a.g)+q.y*(n.y>0.?a.b:b.r)+q.z*(n.z>0.?b.g:b.b); }`,
      )
      .replace(
        "#include <aomap_fragment>",
        `#include <aomap_fragment>
{ vec3 wn=inverseTransformDirection(normalize(vNormal)*(gl_FrontFacing?1.:-1.),viewMatrix); vec3 wm=inverseTransformDirection(normal,viewMatrix); vec3 wr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
vec3 q=vMp+wn*2.6; float d=aoCube(q,wm); float s=aoCube(q+wr*3.,normalize(wr+wm*.35));
d=.09+.91*d; s=.08+.92*s;
reflectedLight.indirectDiffuse*=d; reflectedLight.indirectSpecular*=mix(s,s*d,.35); reflectedLight.directSpecular*=mix(.35,1.,d); }`,
      );
  };
  m.customProgramCacheKey = () => "ao" + (m.side || 0);
}

// Every model has its own materials, all of them made from the same few textures.
let shared = null;
function textures(art) {
  if (shared) return shared;
  const sp = spangle(),
    T = {
      sr: tex(sp.rough, [110, 110]),
      sc: tex(sp.col, [110, 110], true),
      pl: tex(noise(256, 90, 165, 3, 0.7), [14, 14]),
      br: tex(braid(), [7, 7], true),
      at: tex(art.atlas, null, true, 16),
      brush: tex(noise(128, 120, 200, 5), [3, 160]),
      tile: tex(art.tile, [70, 70], true),
      tile2: tex(art.tile2, [40, 40], true),
    };
  shared = T;
  return T;
}

// board: the artwork of the model's own system board, when it has one. ao: leave it out for things without baked light.
// family: the labels and colours of the servers that have some of their own
export function makeMaterials(art, board, ao, family) {
  const T = textures(art),
    M = {},
    S = (k, o) => {
      M[k] = new THREE.MeshStandardMaterial(o);
      M[k].name = k;
      if (ao) patch(M[k], ao);
    };
  const C = (h) => new THREE.Color(h);
  // metals
  S("steel", { color: C("#c9cdcf"), metalness: 0.9, roughness: 0.6, roughnessMap: T.sr, map: T.sc });
  S("steelLight", { color: C("#cfd3d5"), metalness: 0.86, roughness: 0.62, roughnessMap: T.sr, map: T.sc });
  S("nickel", { color: C("#c6c6c3"), metalness: 1, roughness: 0.3 });
  S("screw", { color: C("#b9bbbb"), metalness: 1, roughness: 0.32 });
  S("fin", { color: C("#b7aea3"), metalness: 1, roughness: 0.4, roughnessMap: T.brush });
  S("finDark", { color: C("#5d5750"), metalness: 0.9, roughness: 0.55 });
  S("alu", { color: C("#dfe2e4"), metalness: 1, roughness: 0.36 });
  S("copper", { color: C("#d98a5f"), metalness: 1, roughness: 0.27 });
  S("gold", { color: C("#d8b45e"), metalness: 1, roughness: 0.32 });
  S("carrier", { color: C("#a4a19a"), metalness: 0.72, roughness: 0.36, bumpMap: T.pl, bumpScale: 0.2 });
  S("coverSteel", { color: C("#c4c9ca"), metalness: 0.84, roughness: 0.66, roughnessMap: T.sr, map: T.sc });
  S("gunmetal", { color: C("#94969a"), metalness: 0.5, roughness: 0.42, bumpMap: T.pl, bumpScale: 0.25 });
  // plastics
  const abs = (k, c, r = 0.56, b = 0.6) =>
    S(k, { color: C(c), metalness: 0, roughness: r, bumpMap: b ? T.pl : null, bumpScale: b });
  abs("black", "#1d1e20", 0.52);
  abs("blackSoft", "#26272a", 0.7);
  abs("blackMat", "#18191b", 0.62, 0.35);
  abs("panel", "#0a0b0c", 0.22, 0);
  abs("ear", "#26272a", 0.56, 0.9);
  abs("hexGrid", "#4a4d52", 0.5, 0.2);
  abs("orangeRing", "#b9552b", 0.5, 0.2);
  abs("orange", "#d23c00", 0.52, 0.35);
  abs("blue", "#3d76c4", 0.52, 0.35);
  abs("lime", "#9fdc12", 0.42, 0.2);
  abs("ivory", "#ecece4", 0.45, 0.2);
  abs("grey", "#84878b", 0.55, 0.3);
  abs("chip", "#131416", 0.5, 0.15);
  abs("dieTop", "#26282b", 0.4, 0);
  abs("maroon", "#5b1626", 0.4, 0);
  abs("teal", "#0f9d9c", 0.5, 0.2);
  abs("vga", "#1c49c8", 0.5, 0.2);
  abs("socket", "#0f1012", 0.42, 0.2);
  abs("sticker", "#eeeeea", 0.62, 0);
  abs("red", "#a51d22", 0.5, 0);
  abs("yellow", "#d9b51c", 0.5, 0);
  abs("green", "#1d7a37", 0.5, 0);
  abs("cableBlue", "#2d4fae", 0.5, 0);
  S("sleeve", { color: C("#ffffff"), map: T.br, roughness: 0.72, bumpMap: T.br, bumpScale: 1.2 });
  S("wire", { color: C("#141517"), roughness: 0.52 });
  S("dark", { color: C("#050506"), roughness: 0.95 });
  S("clear", {
    color: C("#dfe6ea"),
    roughness: 0.12,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  S("blade", { color: C("#1c1d20"), roughness: 0.34, side: THREE.DoubleSide });
  // boards
  S("pcb", { color: C("#ffffff"), map: T.tile, roughness: 0.42 });
  S("pcbDimm", { color: C("#1a6a3c"), roughness: 0.4, map: T.tile2 });
  if (board) S("pcbMain", { color: C("#ffffff"), map: tex(board, null, true), roughness: 0.42 });
  // lights and print
  S("ledGreen", { color: C("#123c12"), emissive: C("#54ff3c"), emissiveIntensity: 1.5, roughness: 0.4 });
  S("ledBlue", { color: C("#0e2348"), emissive: C("#3a7bff"), emissiveIntensity: 2.2, roughness: 0.4 });
  const print = (k, map) =>
    S(k, {
      color: C("#ffffff"),
      map,
      transparent: true,
      roughness: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -0.25,
      polygonOffsetUnits: -4,
    });
  print("decal", T.at);
  if (family) {
    family.texture ??= tex(family.sheet().canvas, null, true, 16);
    print("print", family.texture);
    family.materials?.({ plastic: abs, make: S, textures: T });
  }
  S("lcd", {
    color: C("#000000"),
    roughness: 0.25,
    polygonOffset: true,
    polygonOffsetFactor: -0.25,
    polygonOffsetUnits: -4,
  }); // each server puts its own picture on it
  return M;
}
