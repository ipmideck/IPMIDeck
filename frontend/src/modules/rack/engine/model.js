// Turns a model file into shapes ready to draw. Parts of the same shape (fans, memory, drives)
// become instances; the others are merged by material, one draw call each.
import * as THREE from "three";
import { Kit } from "./kit.js";
import { makeMaterials, makeOcclusion } from "./materials.js";
import { boardArt, printed } from "./decals.js";
import { BUILD, SPIN } from "./builders.js";
import { familyOf } from "./families.js";
import { bakeOcclusion } from "./occlusion.js";

const NO_SHADOW = new Set(["decal", "print", "lcd", "clear", "dark"]);

/** The sheet metal around a server, by part id. "cover" is the lid, the part that comes off. */
const SHELL = new Set(["chassis", "front-cover", "cover"]);

/** What can be seen of a server in the rack: what stands out of the front, and the shell. */
const outside = (part) => part.pos[2] < 0 || SHELL.has(part.id);

/** What a part comes off with: the lid, once the server is open, and the bezel. The rest stays. */
const layerOf = (part, closed) =>
  part.id === "bezel" ? "bezel" : part.id === "cover" && !closed ? "cover" : "body";

/** Parts drawn by the same function with the same measures have the same shape. */
const shapeOf = (part) => {
  const { n: _number, ...opt } = part.opt || {};
  return part.type + JSON.stringify([part.size, opt, part.material]);
};

function merge(chunks) {
  const vertices = chunks.reduce((sum, c) => sum + c.geo.attributes.position.count, 0);
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const uv = new Float32Array(vertices * 2);
  const indices = chunks.reduce((sum, c) => sum + c.geo.index.count, 0);
  const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  const merged = new THREE.BufferGeometry();
  let v = 0;
  let i = 0;
  for (const { geo, item } of chunks) {
    position.set(geo.attributes.position.array, v * 3);
    normal.set(geo.attributes.normal.array, v * 3);
    uv.set(geo.attributes.uv.array, v * 2);
    const from = geo.index.array;
    for (let j = 0; j < from.length; j++) index[i + j] = from[j] + v;
    item.draw.push({ geo: merged, start: i, count: from.length, matrix: null });
    v += geo.attributes.position.count;
    i += from.length;
  }
  merged.setAttribute("position", new THREE.BufferAttribute(position, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  merged.setIndex(new THREE.BufferAttribute(index, 1));
  return merged;
}

/**
 * Builds the shapes of a model. With `closed` only what shows in the rack. `pause` is awaited
 * between steps, so that the page stays responsive.
 */
export async function buildModel(spec, { closed = false, cell = 3.2, pause = () => null } = {}) {
  const [W, H, L] = spec.size;
  const parts = closed ? spec.parts.filter(outside) : spec.parts;
  const family = await familyOf(spec.family);
  const build = { ...BUILD, ...family?.parts };
  const spinning = { ...SPIN, ...family?.spin };
  const art = printed();
  await pause();
  const uv = family ? { ...art.uv, own: family.sheet().uv } : art.uv;
  await pause();
  const board = closed ? null : (family?.board?.(spec) ?? boardArt(spec));
  await pause();
  const occlusion = makeOcclusion();
  const materials = makeMaterials(art, board, occlusion, family);
  await pause();

  const shapes = new Map();
  for (const part of parts) {
    const key = shapeOf(part);
    if (!shapes.has(key)) shapes.set(key, []);
    shapes.get(key).push(part);
  }

  const items = [];
  const meshes = [];
  const blades = [];
  const solids = [];
  const single = { body: new Map(), cover: new Map(), bezel: new Map() };

  for (const list of shapes.values()) {
    const [first] = list;
    const kit = new Kit(first.pos);
    build[first.type](kit, first, uv);
    const chunks = kit.flush();
    const layer = layerOf(first, closed);
    const group = list.map((part) => {
      const [x, y, z] = part.pos;
      const boxes = kit.solids.map((s) => [s[0] + x, s[1] + y, s[2] + z, s[3] + x, s[4] + y, s[5] + z, s[6]]);
      // What comes off does not darken what is under it.
      if (layer === "body") solids.push(...boxes);
      const box = new THREE.Box3();
      for (const b of boxes) {
        box.expandByPoint(new THREE.Vector3(b[0], b[1], b[2]));
        box.expandByPoint(new THREE.Vector3(b[3], b[4], b[5]));
      }
      return { part, boxes, box, layer, draw: [] };
    });
    items.push(...group);

    if (list.length === 1) {
      const into = single[layer];
      for (const { mat, geo } of chunks) {
        geo.translate(first.pos[0], first.pos[1], -first.pos[2]);
        if (!into.has(mat)) into.set(mat, []);
        into.get(mat).push({ geo, item: group[0] });
      }
    } else {
      const at = list.map(({ pos }) => new THREE.Matrix4().makeTranslation(pos[0], pos[1], -pos[2]));
      for (const { mat, geo } of chunks) {
        meshes.push({ geo, mat, at, layer });
        group.forEach((item, i) => item.draw.push({ geo, start: 0, count: geo.index.count, matrix: at[i] }));
      }
    }

    const spin = !closed && spinning[first.type];
    if (spin) {
      const s = first.opt?.scale || 1;
      const turning = new Kit(first.pos);
      turning.push({ s });
      spin.build(turning);
      const [cx, cy, cz] = spin.center;
      const at = list.map(({ pos }) => new THREE.Vector3(pos[0] + cx * s, pos[1] + cy * s, -pos[2] - cz * s));
      for (const { mat, geo } of turning.flush()) blades.push({ geo, mat, at, ids: list.map((p) => p.id) });
    }
    await pause();
  }

  for (const [layer, byMaterial] of Object.entries(single)) {
    for (const [mat, chunks] of byMaterial) meshes.push({ geo: merge(chunks), mat, at: null, layer });
  }
  await pause();
  // In the rack only the first centimetres are ever seen.
  await bakeOcclusion(occlusion, solids, [-24, -4, -24], [W + 24, Math.round(H + 9), closed ? 130 : L + 46], cell, pause);
  return { spec, items, meshes, blades, materials, occlusion: [occlusion.tAo0.value, occlusion.tAo1.value] };
}

/** Frees what a model keeps on the graphics card. The pictures all models share stay. */
export function disposeModel(model) {
  for (const { geo } of [...model.meshes, ...model.blades]) geo.dispose();
  for (const material of Object.values(model.materials)) material.dispose();
  for (const texture of [model.materials.pcbMain?.map, ...model.occlusion]) texture?.dispose();
}

/** Puts a model in the scene. Several can share the same shapes: each has its own paint. */
export function drawModel(model) {
  const root = new THREE.Group();
  const cover = new THREE.Group();
  const bezel = new THREE.Group();
  root.add(cover, bezel);
  const layers = { body: root, cover, bezel };
  const painted = [];
  const add = (mesh, mat, into) => {
    mesh.castShadow = !NO_SHADOW.has(mat);
    mesh.receiveShadow = true;
    if (mat === "decal" || mat === "print" || mat === "lcd") mesh.renderOrder = 2;
    if (mat === "clear") mesh.renderOrder = 3;
    painted.push({ mesh, mat });
    into.add(mesh);
  };
  for (const { geo, mat, at, layer } of model.meshes) {
    const mesh = at
      ? new THREE.InstancedMesh(geo, model.materials[mat], at.length)
      : new THREE.Mesh(geo, model.materials[mat]);
    if (at) {
      at.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
      mesh.computeBoundingSphere();
    }
    add(mesh, mat, layers[layer]);
  }
  const turning = model.blades.map(({ geo, mat, at, ids }) => {
    const mesh = new THREE.InstancedMesh(geo, model.materials[mat], at.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    add(mesh, mat, root);
    return { mesh, at, ids };
  });
  const matrix = new THREE.Matrix4();
  /** Turns every fan to its own angle, in radians, by part id. */
  const spin = (angles) => {
    for (const { mesh, at, ids } of turning) {
      ids.forEach((id, i) => {
        matrix.makeRotationZ(-(angles[id] ?? 0) + i * 1.7);
        matrix.setPosition(at[i]);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  spin({});
  /** Other materials for some of the parts, by material name: the rest keep their own. */
  const paint = (other) => {
    for (const { mesh, mat } of painted) mesh.material = other[mat] ?? model.materials[mat];
  };
  return { root, cover, bezel, spin, paint };
}

/** The first part a ray meets, in the model's own space. `on` names what is not taken off. */
export function pickPart(model, ray, { on = [] } = {}) {
  const { origin: o, direction: d } = ray;
  const from = [o.x, o.y, -o.z];
  const inverse = [1 / (d.x || 1e-9), 1 / (d.y || 1e-9), -1 / (d.z || 1e-9)];
  let best = null;
  let nearest = Infinity;
  for (const item of model.items) {
    if (item.layer !== "body" && !on.includes(item.layer)) continue;
    for (const box of item.boxes) {
      let near = -Infinity;
      let far = Infinity;
      for (let k = 0; k < 3; k++) {
        const a = (box[k] - from[k]) * inverse[k];
        const b = (box[k + 3] - from[k]) * inverse[k];
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
      if (far >= Math.max(near, 0) && near < nearest) {
        nearest = near;
        best = item;
      }
    }
  }
  return best && { item: best, distance: Math.max(nearest, 0) };
}
