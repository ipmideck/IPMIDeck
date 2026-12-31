// The rack cabinet: posts with the square holes, side panels, top and base, blanking panels.
import * as THREE from "three";
import { Kit, rect, rrect } from "./kit.js";
import { printed } from "./decals.js";
import { makeMaterials } from "./materials.js";

/** Height of one rack unit in millimetres. */
export const U = 44.45;

/** Shapes of a cabinet with this many units, plus the panel that closes an empty one. */
export function buildFrame(units) {
  const materials = makeMaterials(printed(), null, null);
  const H = units * U;
  const k = new Kit();
  const holes = (x) =>
    Array.from({ length: units }, (_, u) =>
      [6.35, 22.225, 38.1].map((y) => rect(x - 4.75, u * U + y - 4.75, 9.5, 9.5))
    ).flat();
  for (const [x, hole] of [[-22, -10.55], [446, 454.55]]) {
    k.sheet("steelLight", "xy", rect(x, 0, 20, H), holes(hole), 4.5, 2);
    k.box("dark", x, 0, 24, 20, H, 1);
  }
  for (const x of [-80, 466]) {
    k.box("ear", x, -8, -2, 58, H + 16, 46, 3);
    k.box("blackSoft", x < 0 ? x + 2 : x + 53, -8, 44, 3, H + 16, 740, 0.6);
  }
  k.box("ear", -80, H + 8, -2, 604, 44, 788, 4);
  k.box("ear", -80, -78, -2, 604, 70, 788, 4);
  for (const x of [-52, 460]) for (const z of [40, 710]) k.box("blackMat", x, -96, z, 36, 18, 36, 6);
  k.box("dark", -76, -8, 776, 596, H + 16, 6);

  const blank = new Kit();
  blank.prism("ear", "xy", rrect(-19, 0.5, 482, U - 1, 1.4), 1, 3, 0.7);
  for (const x of [-10.55, 454.55]) blank.cyl("nickel", x, U / 2, -0.6, 3.6, 1.8, "z", 18, 4.2);
  for (let i = 0; i < 4; i++) blank.box("dark", 60 + i * 84, U / 2 - 4, 0.96, 72, 8, 0.1, 0, 0);

  return { materials, meshes: k.flush(), blank: blank.flush() };
}

/** Adds the cabinet to a group, with a blanking panel on each of the given units. */
export function drawFrame(frame, empty) {
  const root = new THREE.Group();
  for (const { mat, geo } of frame.meshes) {
    const mesh = new THREE.Mesh(geo, frame.materials[mat]);
    mesh.castShadow = mat !== "dark";
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  if (empty.length === 0) return root;
  for (const { mat, geo } of frame.blank) {
    const mesh = new THREE.InstancedMesh(geo, frame.materials[mat], empty.length);
    empty.forEach((unit, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, unit * U, 0)));
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  return root;
}
