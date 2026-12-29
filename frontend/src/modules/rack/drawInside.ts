import * as THREE from "three";
import { buildModel, disposeModel, drawModel, type ModelSpec } from "@/modules/rack/engine/model.js";
import type { InsidePlaces, Place } from "@/modules/rack/insidePicture";
import { BACK, FRONT, pause, studio } from "@/modules/rack/stage";

const WIDTH = 1200;
/** From one ear to the other, in millimetres. */
const ACROSS = 484;
/** How high the viewer stands. */
const ABOVE = 1700;
const SHOWN = new Set(["cpu", "fan", "psu"]);

/** A server without its lid, seen from above, and where its parts are. */
export async function drawInside(spec: ModelSpec): Promise<InsidePlaces & { picture: Blob }> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio(), 0.025, 0.1, 100);
  try {
    const model = await buildModel(spec, { pause });
    const [width, height, depth] = spec.size;
    const long = depth + FRONT + BACK;
    const middle = new THREE.Vector3(width / 2, height / 2, (FRONT - BACK - depth) / 2);
    const drawing = drawModel(model);
    drawing.cover.visible = false;

    const scene = new THREE.Scene();
    scene.environment = environment.texture;
    const light = new THREE.DirectionalLight("#fff7ec", 1.8);
    light.position.set(-420, 980, 520).add(middle);
    light.target.position.copy(middle);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.radius = 4;
    light.shadow.normalBias = 0.9;
    light.shadow.bias = -0.0004;
    Object.assign(light.shadow.camera, { left: -540, right: 540, top: 540, bottom: -540, near: 100, far: 2600 });
    const fill = new THREE.DirectionalLight("#eaf1ff", 0.5);
    fill.position.set(500, 700, 1600);
    scene.add(drawing.root, light, light.target, fill);

    const away = ABOVE - height;
    const camera = new THREE.PerspectiveCamera(
      (2 * Math.atan(ACROSS / 2 / away) * 180) / Math.PI, long / ACROSS, 100, ABOVE + 200
    );
    camera.position.set(middle.x, ABOVE, middle.z);
    // The front on the left and the back on the right, the way the air goes.
    camera.up.set(-1, 0, 0);
    camera.lookAt(middle.x, 0, middle.z);
    camera.updateMatrixWorld();

    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setSize(WIDTH * 2, Math.round((WIDTH * 2 * ACROSS) / long), false);
    renderer.render(scene, camera);

    // Drawn larger and then reduced: the small parts stay clean.
    const small = document.createElement("canvas");
    small.width = WIDTH;
    small.height = Math.round((WIDTH * ACROSS) / long);
    const g = small.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(renderer.domElement, 0, 0, small.width, small.height);
    const picture = await new Promise<Blob | null>((resolve) => small.toBlob(resolve, "image/webp", 0.85));
    if (!picture) throw new Error("no picture");

    const places: Record<string, Place> = {};
    for (const { part, box } of model.items) {
      if (!part.kind || !SHOWN.has(part.kind)) continue;
      const corner = (x: number, z: number) => new THREE.Vector3(x, box.max.y, -z).project(camera);
      // The left of the server is the top of the picture.
      const from = corner(box.min.x, box.min.z);
      const to = corner(box.max.x, box.max.z);
      places[part.id] = [(from.x + 1) * 50, (1 - from.y) * 50, (to.x - from.x) * 50, (from.y - to.y) * 50].map(
        (n) => Math.round(n * 100) / 100
      ) as Place;
    }
    disposeModel(model);
    return { picture, ratio: Math.round((long / ACROSS) * 1000) / 1000, places };
  } finally {
    generator.dispose();
    environment.dispose();
    renderer.dispose();
    // Browsers only allow a few live pictures at a time.
    renderer.forceContextLoss();
  }
}
