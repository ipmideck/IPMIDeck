/**
 * The script of fronts.html: makes the pictures that stand for a server where there is no 3D, its
 * front and its inside, and the list of the drawn servers.
 */
import * as THREE from "three";
import { buildModel, drawModel, type ModelSpec } from "@/modules/rack/engine/model.js";
import { drawInside } from "@/modules/rack/drawInside";
import type { InsidePlaces } from "@/modules/rack/insidePicture";
import { MODELS, plainModel } from "@/modules/rack/models";
import { paintDisplay, studio } from "@/modules/rack/stage";

/** From the end of one ear to the end of the other, in millimetres. */
const ACROSS = 484;
const WIDTH = 1200;
/** Drawn larger and then reduced: the lettering stays clean. */
const SCALE = 3;
const AWAY = 5200;

const canvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const environment = new THREE.PMREMGenerator(renderer).fromScene(studio(), 0.025, 0.1, 100).texture;

async function draw(spec: ModelSpec): Promise<Blob> {
  const [width, height] = spec.size;
  const drawing = drawModel(await buildModel(spec, { closed: true, cell: 3.2 }));
  drawing.bezel.visible = false;
  const display = document.createElement("canvas");
  display.width = 264;
  display.height = 62;
  paintDisplay(display, { lit: true, alarm: false, lines: [spec.name ?? "", spec.version ?? ""] });
  const picture = new THREE.CanvasTexture(display);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = 8;
  drawing.paint({
    lcd: new THREE.MeshBasicMaterial({ map: picture, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -0.25, polygonOffsetUnits: -4 }),
  });

  const scene = new THREE.Scene();
  scene.environment = environment;
  const key = new THREE.DirectionalLight("#fff7ec", 1.9);
  key.position.set(width / 2 - 420, height / 2 + 620, 900);
  key.target.position.set(width / 2, height / 2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.radius = 3;
  key.shadow.normalBias = 0.6;
  key.shadow.bias = -0.0003;
  Object.assign(key.shadow.camera, { left: -300, right: 300, top: 200, bottom: -200, near: 200, far: 2600 });
  const fill = new THREE.DirectionalLight("#eaf1ff", 2);
  fill.position.set(width / 2 + 260, height / 2 + 160, 1600);
  fill.target.position.copy(key.target.position);
  scene.add(drawing.root, key, key.target, fill, fill.target);

  // From afar, so that the front stays a rectangle and the bays still have some depth.
  const camera = new THREE.PerspectiveCamera(1, ACROSS / height, 100, AWAY + 900);
  camera.fov = (2 * Math.atan(height / 2 / AWAY) * 180) / Math.PI;
  camera.position.set(width / 2, height / 2, AWAY);
  camera.updateProjectionMatrix();
  const tall = Math.round((WIDTH * height) / ACROSS);
  renderer.setSize(WIDTH * SCALE, tall * SCALE, false);
  renderer.render(scene, camera);

  const small = document.createElement("canvas");
  small.width = WIDTH;
  small.height = tall;
  const g = small.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(canvas, 0, 0, WIDTH, tall);
  return new Promise((resolve) => small.toBlob((blob) => resolve(blob!), "image/webp", 0.82));
}

const PLAIN = [1, 2, 3, 4, 5].map((units) => ({
  ...plainModel({ fans: 4, cpus: 2, psus: 2 }, units),
  id: `plain-${units}u`,
}));

async function keep(file: string, picture: Blob) {
  const saved = await fetch(`/save-picture/${file}`, { method: "PUT", body: picture });
  const image = new Image();
  image.src = URL.createObjectURL(picture);
  image.dataset.saved = String(saved.ok);
  document.body.append(`${file}: ${Math.round(picture.size / 1024)} KB`, image);
}
const list = (file: string, content: unknown) =>
  fetch(`/save-picture/${file}`, { method: "PUT", body: JSON.stringify(content, null, 2) + "\n" });

for (const spec of [...MODELS, ...PLAIN]) await keep(`fronts/${spec.id}.webp`, await draw(spec));
const index = MODELS.map(({ id, name, version, vendor, units, match }) => ({ id, name, version, vendor, units, match }));
await list("fronts/index.json", index);

const insides: Record<string, InsidePlaces> = {};
for (const spec of MODELS) {
  const { picture, ...places } = await drawInside(spec);
  await keep(`insides/${spec.id}.webp`, picture);
  insides[spec.id] = places;
}
await list("insides/index.json", insides);
document.title = "Done";
