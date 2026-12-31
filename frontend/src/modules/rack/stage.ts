import * as THREE from "three";
import { buildFrame, drawFrame, U, type Frame } from "@/modules/rack/engine/frame.js";
import {
  buildModel,
  disposeModel,
  drawModel,
  pickPart,
  type Drawing,
  type Model,
  type ModelItem,
  type ModelSpec,
} from "@/modules/rack/engine/model.js";
import { layoutRack, type RackLayout } from "@/modules/rack/layout";

export interface StageUnit {
  id: string;
  spec: ModelSpec;
  /** False for a server that is off or does not answer: its lights and its display are out. */
  lit: boolean;
  /** Something is out of range: the display turns amber. */
  alarm: boolean;
  /** The two lines on the display of models that have one. */
  lines: [string, string];
}

/** What a label follows on the screen. */
export type Anchor =
  | { unit: string; at: "side" | "front" }
  | { part: string }
  | { edge: Edge };

export interface StageEvents {
  onReady: () => void;
  onOpen: (id: string) => void;
  /** The server under the pointer, in the rack. */
  onHoverUnit: (id: string | null) => void;
  /** The part under the pointer, with the server open. */
  onHoverPart: (id: string | null) => void;
  onPickPart: (id: string | null) => void;
}

interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Pose {
  target: THREE.Vector3;
  azimuth: number;
  elevation: number;
  distance: number;
}

export interface Unit {
  data: StageUnit;
  root: THREE.Group;
  drawing: Drawing;
  picture: THREE.CanvasTexture;
  display: THREE.Material;
  /** How far the pointer pulls it out of the rack, in millimetres. */
  nudge: number;
}

interface Box {
  center: [number, number, number];
  size: [number, number, number];
}

const RAD = Math.PI / 180;
const HALF = 222;
/** What sticks out of the body of a server: ears and handles at the front, levers at the back. */
export const FRONT = 26;
export const BACK = 34;
/** From one cabinet to the next. */
const COLUMN = 720;
/** Out of the rack, and far enough for the cabinet to be out of the picture. */
const SLIDE = 684 + 700;
/** Above these heights in pixels a server has room beside it for two lines of text, or for one. */
const TWO_LINES = 44;
const ONE_LINE = 19;
const OPENING_MS = 1500;
const RACK_VIEW = { azimuth: -22, elevation: 8 };
const HOVER_NUDGE = 18;
const BEZEL_MS = 420;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2);

const newPose = (): Pose => ({ target: new THREE.Vector3(), azimuth: 0, elevation: 10, distance: 2400 });
const copyPose = (to: Pose, from: Pose) => {
  to.target.copy(from.target);
  to.azimuth = from.azimuth;
  to.elevation = from.elevation;
  to.distance = from.distance;
};
function mixPose(to: Pose, a: Pose, b: Pose, k: number) {
  to.target.lerpVectors(a.target, b.target, k);
  // The short way round.
  const turn = ((((b.azimuth - a.azimuth) % 360) + 540) % 360) - 180;
  to.azimuth = a.azimuth + turn * k;
  to.elevation = mix(a.elevation, b.elevation, k);
  to.distance = Math.exp(mix(Math.log(a.distance), Math.log(b.distance), k));
}

// Shapes stay in memory between visits: building them is the slow part. An open server takes tens of
// megabytes, so only the last ones opened are kept.
const models = new Map<string, Promise<Model>>();
const KEPT = 6;
const frames = new Map<number, Frame>();

let lastPause = 0;
/** Gives the page a turn whenever building has kept it busy for a while. */
export function pause(): Promise<void> | null {
  if (performance.now() - lastPause < 20) return null;
  return new Promise((resolve) =>
    setTimeout(() => {
      lastPause = performance.now();
      resolve();
    })
  );
}

export function modelOf(spec: ModelSpec, closed: boolean): Promise<Model> {
  const key = `${spec.id}${closed ? " closed" : ""}`;
  let model = models.get(key);
  if (!model) {
    model = buildModel(spec, { closed, cell: closed ? 5 : 3.2, pause });
    // A failed one is built again at the next visit.
    model.catch(() => models.delete(key));
  }
  // The last one asked for goes to the end of the line.
  models.delete(key);
  models.set(key, model);
  return model;
}

/** Lets go of the insides nobody has looked at for the longest time. None of them is open. */
function forget() {
  const insides = [...models].filter(([key]) => !key.endsWith(" closed"));
  for (const [key, model] of insides.slice(0, -KEPT)) {
    models.delete(key);
    void model.then(disposeModel).catch(() => {});
  }
}

/** Soft boxes of light around the scene, for the reflections on metal. */
export function studio(): THREE.Scene {
  const scene = new THREE.Scene();
  const panel = (
    size: [number, number],
    color: string,
    intensity: number,
    position: [number, number, number],
    rotation: [number, number, number] = [0, 0, 0]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    scene.add(mesh);
  };
  const dome = new THREE.SphereGeometry(30, 32, 24);
  const at = dome.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i) / 30;
    const v = y > 0 ? 0.7 - 0.2 * y * y : 0.7 + 0.5 * y;
    colors.push(v, v, v * 1.01);
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  panel([12, 9], "#fffaf3", 2.9, [-10, 15, 7], [Math.PI / 2.6, -0.5, 0]);
  panel([5, 15], "#f0f5ff", 2.9, [17, 9, -4], [0, -Math.PI / 2, 0]);
  panel([3, 17], "#ffffff", 4.2, [-18, 9, -6], [0, Math.PI / 2, 0]);
  panel([17, 2.6], "#ffffff", 3.4, [2, 12, -19]);
  panel([20, 4], "#fff8ee", 2.2, [0, 9, 20], [0, Math.PI, 0]);
  panel([30, 7], "#3a3b3d", 1, [0, 3, 24], [0, Math.PI, 0]);
  panel([7, 30], "#2c2d2f", 1, [10, 21, 0], [Math.PI / 2, 0, 0]);
  return scene;
}

/** The shadow a box of the given size leaves on the floor right under it. */
function floorShadow(width: number, depth: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const size = Math.max(width, depth) * 1.8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d")!;
  const w = (width / size) * 256;
  const d = (depth / size) * 256;
  g.fillStyle = "#000";
  for (const [blur, alpha, grow] of [[21, 0.5, 5], [8, 0.55, 1], [2.5, 0.65, -1]]) {
    g.filter = `blur(${blur}px)`;
    g.globalAlpha = alpha;
    g.fillRect(128 - w / 2 - grow, 128 - d / 2 - grow, w + grow * 2, d + grow * 2);
  }
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -2;
  return mesh;
}

export function paintDisplay(
  canvas: HTMLCanvasElement,
  { lit, alarm, lines }: Pick<StageUnit, "lit" | "alarm" | "lines">
) {
  const g = canvas.getContext("2d")!;
  const { width, height } = canvas;
  g.fillStyle = lit ? (alarm ? "#f0920e" : "#2563c9") : "#0b0d10";
  g.fillRect(0, 0, width, height);
  if (!lit) return;
  g.fillStyle = alarm ? "#241300" : "#f2f7ff";
  g.textBaseline = "middle";
  lines.forEach((line, i) => {
    let size = 28;
    do g.font = `600 ${size--}px ui-monospace, Consolas, monospace`;
    while (size > 14 && g.measureText(line).width > width - 20);
    g.fillText(line, 10, height * (i ? 0.73 : 0.29));
  });
}

/** The same triangles again with a rim of light, to mark a part. */
const glow = (color: string, strength: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -0.5,
    polygonOffsetUnits: -1,
    uniforms: { c: { value: new THREE.Color(color) }, k: { value: strength } },
    vertexShader:
      "varying vec3 n; varying vec3 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; v=-p.xyz; gl_Position=projectionMatrix*p; }",
    fragmentShader:
      "uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(c,k*(.3+.5*f*f));\n#include <colorspace_fragment>\n}",
  });

/** Parts lit up in one colour. */
export interface Mark {
  color: string;
  parts: string[];
}

const SELECTED = "#2f7bff";
const POINTED = "#a9d3ff";

export type Edge = "intake" | "exhaust";

/** How far the air is drawn outside a server and over it, in millimetres. */
const AIR_OUT = 74;
const AIR_IN = 176;

/**
 * Arrows of air running from the front to the back, over one end of a server. Millimetres too: `t`
 * moves them, `level` fades them in and `wide` is the width of the server.
 */
const airflow = () =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(1, AIR_OUT + AIR_IN).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        c: { value: new THREE.Color(SELECTED) },
        bright: { value: new THREE.Color("#8cc2ff") },
        t: { value: 0 },
        level: { value: 0 },
        wide: { value: 1 },
      },
      vertexShader: "varying vec2 at; void main(){ at=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `
        uniform vec3 c; uniform vec3 bright; uniform float t; uniform float level; uniform float wide; varying vec2 at;
        float chance(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
        void main(){
          float lanes=floor(wide/42.);
          float lane=floor(at.x*lanes); float r=chance(lane);
          float along=at.y*${AIR_OUT + AIR_IN}.;
          float across=abs((fract(at.x*lanes)-.5)*wide/lanes+3.*sin(along/38.+r*6.28+t*1.6));
          float behind=mod(r*150.+t*(95.+45.*chance(lane+9.))-along,150.);
          float tail=1.-behind/120.;
          float line=step(0.,tail)*tail*smoothstep(1.4,0.,across-(.6+1.7*max(tail,0.)));
          float tip=smoothstep(1.4,0.,across-behind*.55)*step(behind,15.);
          float ends=smoothstep(0.,.16,at.y)*smoothstep(1.,.74,at.y);
          gl_FragColor=vec4(mix(c,bright,.75*tip),level*ends*(.13+.87*max(line,tip)));
          #include <colorspace_fragment>
        }`,
    })
  );

type Outlines = WeakMap<ModelItem, THREE.BufferGeometry[]>;

/** The outlines are kept: they share their data with the model, and disposing one would free it. */
function overlay(items: ModelItem[], material: THREE.Material, outlines: Outlines): THREE.Group {
  const group = new THREE.Group();
  for (const item of items) {
    if (!outlines.has(item)) {
      outlines.set(
        item,
        item.draw.map(({ geo, start, count }) => {
          const part = new THREE.BufferGeometry();
          part.setAttribute("position", geo.attributes.position);
          part.setAttribute("normal", geo.attributes.normal);
          part.setIndex(geo.index);
          part.setDrawRange(start, count);
          return part;
        })
      );
    }
    for (const [i, { matrix }] of item.draw.entries()) {
      const mesh = new THREE.Mesh(outlines.get(item)![i], material);
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      if (matrix) {
        mesh.matrix.copy(matrix);
        mesh.matrixAutoUpdate = false;
      }
      group.add(mesh);
    }
  }
  return group;
}

/** True where the page around an element has more to show further down or up. */
function scrolls(element: HTMLElement): boolean {
  for (let at = element.parentElement; at; at = at.parentElement) {
    // Over the page: what is under it does not count.
    if (getComputedStyle(at).position === "fixed") return false;
    if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return true;
  }
  return false;
}

function release(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat() as THREE.Material[]) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
    if (object instanceof THREE.InstancedMesh) object.dispose();
  });
}

/**
 * The rack with every server in it, and the server taken out of it. Millimetres; the front of the
 * rack is the plane z = 0 and the viewer stands on the positive side.
 */
export class Stage {
  protected renderer: THREE.WebGLRenderer;
  protected scene = new THREE.Scene();
  protected camera = new THREE.PerspectiveCamera(26, 1, 40, 9000);
  private light = new THREE.DirectionalLight("#fff7ec", 1.8);
  /** From the viewer's side: without it the fronts in the rack would be all in the shade. */
  private fill = new THREE.DirectionalLight("#eaf1ff", 0);
  private environment: THREE.WebGLRenderTarget;
  private rack = new THREE.Group();
  private rackShadow: ReturnType<typeof floorShadow> | null = null;
  private serverShadow = floorShadow(482, 700);
  protected air: Record<Edge, ReturnType<typeof airflow>> = { intake: airflow(), exhaust: airflow() };
  protected flowing: Edge[] = [];
  protected units = new Map<string, Unit>();
  private layout: RackLayout = layoutRack([]);
  protected calm = matchMedia("(prefers-reduced-motion: reduce)");
  private stopWatching: () => void;

  protected width = 1;
  protected height = 1;
  private ratio = Math.min(devicePixelRatio || 1, 2);
  private slowFrames = 0;
  protected padding: { rack: Padding; beside: Padding; between: Padding } = {
    rack: { top: 0, right: 0, bottom: 0, left: 0 },
    beside: { top: 0, right: 0, bottom: 0, left: 0 },
    between: { top: 0, right: 0, bottom: 0, left: 0 },
  };

  protected current = newPose();
  protected goal = newPose();
  private rackPose = newPose();
  private serverPose = newPose();
  /** The view was turned or zoomed by hand: a slightly different size does not undo it. */
  protected byHand = false;
  /** The size the view was last made for. */
  private framed: [number, number] = [1, 1];

  /** 0 in the rack, 1 out of it with the lid off. */
  private progress = 0;
  private direction: -1 | 0 | 1 = 0;
  private wanted: string | null = null;
  protected opened: { unit: Unit; model: Model; drawing: Drawing } | null = null;

  private bezels = true;
  /** 0 with the bezels on, 1 once they are off. */
  private unbezelled = 0;

  private hoveredUnit: string | null = null;
  private hoveredPart: string | null = null;
  private selected: string[] = [];
  private groups: Mark[] = [];
  private glows = new Map<string, THREE.ShaderMaterial>();
  private outlines: Outlines = new WeakMap();
  private marks: Partial<Record<"hover" | "select" | "groups", THREE.Object3D>> = {};

  /** A light that is out. */
  private dark = new THREE.MeshStandardMaterial({ color: "#1b1d1f", roughness: 0.4 });

  private speeds: Record<string, number> = {};
  private turning: Record<string, number> = {};
  private angles: Record<string, number> = {};

  private labels = new Map<HTMLElement, Anchor>();
  private pointers = new Map<number, { x: number; y: number }>();
  private moved = 0;
  private panning = false;
  private pointerAt: [number, number] | null = null;
  private caster = new THREE.Raycaster();

  protected needed = true;
  private frame = 0;
  protected lastTick = 0;
  private lastDrawn = 0;
  private visible = true;
  protected disposed = false;
  private building = 0;

  private canvas = document.createElement("canvas");

  /** Fills the given element. Throws where the browser cannot draw in 3D. */
  constructor(private holder: HTMLElement, private events: StageEvents) {
    const { canvas } = this;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;user-select:none";
    canvas.setAttribute("aria-hidden", "true");
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    holder.prepend(canvas);
    const { renderer, scene, light } = this;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;

    const generator = new THREE.PMREMGenerator(renderer);
    const room = studio();
    this.environment = generator.fromScene(room, 0.025, 0.1, 100);
    scene.environment = this.environment.texture;
    generator.dispose();
    release(room);

    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.radius = 4;
    light.shadow.normalBias = 0.9;
    light.shadow.bias = -0.0004;
    this.fill.position.set(500, 700, 1600);
    scene.add(light, light.target, this.fill, this.rack);
    this.serverShadow.visible = false;

    const size = new ResizeObserver(() => this.resize());
    size.observe(holder);
    const sight = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.wake();
    });
    sight.observe(canvas);
    const theme = new MutationObserver(() => this.applyTheme());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const wake = () => this.wake();
    document.addEventListener("visibilitychange", wake);
    const stopListening = this.listen();
    this.stopWatching = () => {
      size.disconnect();
      sight.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", wake);
      stopListening();
    };
    this.applyTheme();
    this.resize();
  }

  /* --- What the page asks for --- */

  /** The servers from the top of the rack down. */
  async setUnits(list: StageUnit[]) {
    const same =
      list.length === this.units.size &&
      [...this.units.values()].every(({ data }, i) => data.id === list[i].id && data.spec.id === list[i].spec.id);
    if (same) {
      for (const data of list) this.dress(this.units.get(data.id)!, data);
      return;
    }
    const build = ++this.building;
    const closed = await Promise.all(list.map(({ spec }) => modelOf(spec, true)));
    if (this.disposed || build !== this.building) return;

    // An open server goes back in first: its place may change.
    const reopen = this.wanted;
    this.finish(null);
    for (const unit of this.units.values()) {
      this.scene.remove(unit.root);
      unit.picture.dispose();
      unit.display.dispose();
    }
    this.units.clear();
    this.layout = layoutRack(list.map(({ spec }) => spec.units));
    list.forEach((data, i) => {
      const drawing = drawModel(closed[i]);
      const root = new THREE.Group();
      root.add(drawing.root);
      root.position.copy(this.placeOf(i, data.spec));
      this.scene.add(root);
      const picture = document.createElement("canvas");
      picture.width = 264;
      picture.height = 62;
      const texture = new THREE.CanvasTexture(picture);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const display = new THREE.MeshBasicMaterial({
        map: texture,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -0.25,
        polygonOffsetUnits: -4,
      });
      const unit: Unit = { data, root, drawing, picture: texture, display, nudge: 0 };
      this.units.set(data.id, unit);
      this.dress(unit, data, true);
    });
    this.drawRack();
    this.byHand = false;
    this.refit(true);
    if (reopen && this.units.has(reopen)) await this.open(reopen, true);
    this.renderer.shadowMap.needsUpdate = true;
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed || build !== this.building) return;
    this.wake();
    this.events.onReady();
    // The inside of each model, so that the first opening does not wait. Not when they are many.
    const specs = new Set(list.map((u) => u.spec));
    for (const spec of specs.size > KEPT ? [] : specs) {
      if (this.disposed) return;
      await modelOf(spec, false).catch(() => {});
    }
  }

  /** Takes a server out of the rack, or puts it back with null. */
  async open(id: string | null, instant = false) {
    this.wanted = id;
    if (this.opened && this.opened.unit.data.id !== id) {
      this.start(-1, instant);
      return;
    }
    if (id === null) return;
    const unit = this.units.get(id);
    if (!unit) return;
    if (!this.opened) {
      const model = await modelOf(unit.data.spec, false);
      if (this.disposed || this.wanted !== id || this.opened || this.units.get(id) !== unit) return;
      forget();
      const drawing = drawModel(model);
      unit.root.add(drawing.root, this.serverShadow, this.air.intake, this.air.exhaust);
      const [width, height, depth] = unit.data.spec.size;
      for (const edge of ["intake", "exhaust"] as const) {
        const air = this.air[edge];
        air.renderOrder = 6;
        air.scale.x = width - 16;
        air.material.uniforms.wide.value = width - 16;
        air.position.set(width / 2, height + 3, edge === "intake" ? (AIR_OUT - AIR_IN) / 2 : (AIR_IN - AIR_OUT) / 2 - depth);
      }
      this.serverShadow.scale.y = (depth + 16) / 700;
      this.serverShadow.position.set(width / 2, -1.6, -depth / 2);
      unit.drawing.root.visible = false;
      this.opened = { unit, model, drawing };
      this.dress(unit, unit.data, true);
      this.setHover(null, null);
    }
    this.start(1, instant);
  }

  /** Puts the front bezels on every server, or takes them off. */
  showBezels(on: boolean, instant = false) {
    this.bezels = on;
    if (instant || this.calm.matches) this.unbezelled = on ? 0 : 1;
    this.arrange();
    this.wake();
  }

  /** Fan speeds in turns per minute, by part. */
  setFans(speeds: Record<string, number>) {
    this.speeds = speeds;
    this.wake();
  }

  select(parts: string[]) {
    this.selected = parts;
    this.mark("select", [{ color: SELECTED, parts }]);
  }

  /** Parts that belong together, each lot in a colour of its own. */
  setGroups(groups: Mark[]) {
    this.groups = groups;
    this.mark("groups", groups);
  }

  /** Shows the air coming in, or going out, of the open server. */
  setAir(edges: Edge[]) {
    this.flowing = edges;
    this.wake();
  }

  highlightPart(id: string | null) {
    this.mark("hover", id ? [{ color: POINTED, parts: [id] }] : []);
  }

  highlightUnit(id: string | null) {
    this.hoveredUnit = id;
    this.wake();
  }

  /**
   * Free room around the picture, in pixels, for what the page puts on top of it: with the rack,
   * then for an open server beside those things, or between the ones above and the ones below.
   */
  setPadding(rack: Padding, beside: Padding, between: Padding) {
    this.padding = { rack, beside, between };
    this.refit(true);
  }

  /** The one of the two that makes the open server larger. */
  private get serverPadding(): Padding {
    const { beside, between } = this.padding;
    if (!this.opened) return beside;
    const [width, , depth] = this.boxOf("server").size;
    const scale = (p: Padding) =>
      Math.min((this.width - p.left - p.right) / width, (this.height - p.top - p.bottom) / depth);
    return scale(between) > scale(beside) ? between : beside;
  }

  /** Keeps an element over something in the scene. Returns how to stop. */
  track(element: HTMLElement, anchor: Anchor): () => void {
    this.labels.set(element, anchor);
    this.wake();
    return () => this.labels.delete(element);
  }

  zoom(factor: number) {
    this.byHand = true;
    this.goal.distance *= factor;
    this.keepInside();
    this.wake();
  }

  resetView() {
    this.byHand = false;
    this.refit(false);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.stopWatching();
    this.unmark();
    release(this.scene);
    release(this.serverShadow);
    for (const air of Object.values(this.air)) release(air);
    for (const { picture, display } of this.units.values()) {
      picture.dispose();
      display.dispose();
    }
    for (const material of this.glows.values()) material.dispose();
    this.environment.dispose();
    for (const model of models.values()) {
      void model.then(({ occlusion }) => occlusion.forEach((texture) => texture.dispose())).catch(() => {});
    }
    this.renderer.dispose();
    // Browsers only allow a few live pictures at a time.
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }

  /* --- The scene --- */

  private columnX = (rack: number) => (rack - (this.layout.racks - 1) / 2) * COLUMN - HALF;

  private placeOf(index: number, spec: ModelSpec): THREE.Vector3 {
    const { rack, unit } = this.layout.places[index];
    return new THREE.Vector3(this.columnX(rack) + HALF - spec.size[0] / 2, unit * U + 1, 0);
  }

  private drawRack() {
    this.rack.clear();
    if (this.rackShadow) release(this.rackShadow);
    const { units, racks, empty } = this.layout;
    if (!frames.has(units)) frames.set(units, buildFrame(units));
    for (let r = 0; r < racks; r++) {
      const cabinet = drawFrame(frames.get(units)!, empty[r]);
      cabinet.position.x = this.columnX(r);
      this.rack.add(cabinet);
    }
    this.rackShadow = floorShadow(604 + (racks - 1) * COLUMN, 788);
    this.rackShadow.position.set(0, -97, -392);
    this.rack.add(this.rackShadow);
    this.applyTheme();
  }

  protected dress(unit: Unit, data: StageUnit, always = false) {
    const before = unit.data;
    unit.data = data;
    const key = ({ lit, alarm, lines }: StageUnit) => JSON.stringify([lit, alarm, lines]);
    if (!always && key(before) === key(data)) return;
    paintDisplay(unit.picture.image as HTMLCanvasElement, data);
    unit.picture.needsUpdate = true;
    const drawings = [unit.drawing, ...(this.opened?.unit === unit ? [this.opened.drawing] : [])];
    for (const drawing of drawings) {
      drawing.paint({ lcd: unit.display, ...(data.lit ? {} : { ledGreen: this.dark, ledBlue: this.dark }) });
    }
    this.wake();
  }

  private mark(kind: "hover" | "select" | "groups", marks: Mark[]) {
    this.marks[kind]?.removeFromParent();
    delete this.marks[kind];
    if (this.opened) {
      const { model, drawing } = this.opened;
      const root = new THREE.Group();
      for (const { color, parts } of marks) {
        const items = model.items.filter((item) => parts.includes(item.part.id));
        let material = this.glows.get(color);
        if (!material) this.glows.set(color, (material = glow(color, kind === "hover" ? 0.9 : 1.3)));
        if (items.length > 0) root.add(overlay(items, material, this.outlines));
      }
      drawing.root.add(root);
      this.marks[kind] = root;
    }
    this.wake();
  }

  private unmark() {
    this.mark("hover", []);
    this.mark("select", []);
    this.mark("groups", []);
  }

  protected applyTheme() {
    const dark = document.documentElement.classList.contains("dark");
    this.renderer.toneMappingExposure = dark ? 0.92 : 1.06;
    this.scene.environmentIntensity = dark ? 0.86 : 1;
    this.light.intensity = dark ? 1.7 : 1.8;
    for (const shadow of [this.rackShadow, this.serverShadow]) {
      if (shadow) shadow.material.opacity = dark ? 0.95 : 0.62;
    }
    this.wake();
  }

  /* --- Opening and closing --- */

  private start(direction: -1 | 1, instant: boolean) {
    // The way starts or ends where the view was left by hand.
    if (direction === 1) {
      if (this.progress === 0) copyPose(this.rackPose, this.current);
      copyPose(this.serverPose, this.fit("server"));
    } else {
      if (this.progress === 1) copyPose(this.serverPose, this.current);
      copyPose(this.rackPose, this.fit("rack"));
    }
    this.byHand = false;
    this.direction = direction;
    this.rack.visible = true;
    this.mark("hover", []);
    if (instant || this.calm.matches) this.finish(direction === 1 ? this.wanted : null);
    this.wake();
  }

  /** The end of the way: out with the server's id, back in the rack with null. */
  private finish(id: string | null) {
    this.direction = 0;
    this.progress = id === null ? 0 : 1;
    if (id === null && this.opened) {
      this.unmark();
      const { unit, drawing } = this.opened;
      drawing.root.removeFromParent();
      this.serverShadow.removeFromParent();
      for (const air of Object.values(this.air)) air.removeFromParent();
      unit.drawing.root.visible = true;
      this.opened = null;
    }
    this.arrange();
    this.offset();
    copyPose(this.goal, id === null ? this.rackPose : this.serverPose);
    copyPose(this.current, this.goal);
    this.needed = true;
    if (id !== null) {
      this.select(this.selected);
      this.setGroups(this.groups);
    } else if (this.wanted) void this.open(this.wanted);
  }

  /** Puts everything where the progress says. */
  protected arrange() {
    const p = this.progress;
    for (const [id, unit] of this.units) {
      unit.root.position.z = unit.nudge;
      unit.root.visible = p < 1 || this.opened?.unit.data.id === id;
    }
    for (const { bezel } of [...[...this.units.values()].map((u) => u.drawing), ...(this.opened ? [this.opened.drawing] : [])]) {
      // It tips forward, comes off and is gone.
      const off = this.unbezelled ** 2;
      bezel.visible = off < 1;
      bezel.position.z = off * 220;
      bezel.rotation.x = off * 1.3;
      bezel.scale.setScalar(Math.max(0.01, 1 - this.unbezelled ** 5));
    }
    this.rack.visible = p < 1;
    if (this.opened) {
      const { unit, drawing } = this.opened;
      unit.root.position.z = mix(unit.nudge, SLIDE, ease(clamp(p / 0.7, 0, 1)));
      const lid = clamp((p - 0.38) / 0.5, 0, 1) ** 2.4;
      drawing.cover.visible = lid < 1;
      drawing.cover.position.set(0, Math.min(1, lid * 9) * 40 + lid * 1300, -lid * 2200);
      this.serverShadow.visible = p > 0.3;
    }
    // The light follows what is being looked at.
    const e = ease(p);
    const tall = this.layout.units * U;
    const reach = mix(Math.max(tall, this.layout.racks * COLUMN) * 0.62 + 120, 540, e);
    const camera = this.light.shadow.camera;
    Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 2600 + tall });
    camera.updateProjectionMatrix();
    this.fill.intensity = mix(2.2, 0.5, e);
    const [x, y, z] = this.opened ? this.boxOf("server").center : [0, 0, 0];
    this.light.target.position.set(mix(0, x, e), mix(tall / 2, y, e), mix(-120, z, e));
    this.light.position
      .set(mix(-620, -420, e), mix(900, 980, e), mix(1250, 520, e))
      .add(this.light.target.position);
    this.renderer.shadowMap.needsUpdate = true;
  }

  /* --- Camera --- */

  protected place(pose: Pose) {
    const { camera } = this;
    const e = pose.elevation * RAD;
    const a = pose.azimuth * RAD;
    camera.position
      .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
      .multiplyScalar(pose.distance)
      .add(pose.target);
    // Looking straight down still has a way up: towards the back of the server.
    camera.up.set(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e));
    camera.lookAt(pose.target);
    camera.near = Math.max(8, pose.distance * 0.08);
    camera.far = pose.distance + 4200;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  protected boxOf(view: "rack" | "server"): Box {
    if (view === "server") {
      const { root, data } = this.opened!.unit;
      const [width, height, depth] = data.spec.size;
      const { x, y } = root.position;
      return {
        center: [x + width / 2, y + height * 0.46, SLIDE - (depth + BACK - FRONT) / 2],
        size: [484, height * 0.92, depth + FRONT + BACK],
      };
    }
    const tall = this.layout.units * U;
    return {
      center: [0, tall / 2 - 22, -388],
      size: [604 + (this.layout.racks - 1) * COLUMN, tall + 148, 792],
    };
  }

  /** The pose that makes the rack or the server fill the free part of the picture. */
  protected fit(view: "rack" | "server"): Pose {
    const { camera, width, height } = this;
    const { center, size } = this.boxOf(view);
    const pad = view === "server" ? this.serverPadding : this.padding.rack;
    const pose = newPose();
    pose.target.set(...center);
    // Where there is little room the side of the cabinet would take too much of it.
    pose.azimuth = view === "server" ? 0 : width < 640 ? RACK_VIEW.azimuth / 2 : RACK_VIEW.azimuth;
    pose.elevation = view === "rack" ? RACK_VIEW.elevation : 89.5;
    const corners = [-0.5, 0.5].flatMap((a) =>
      [-0.5, 0.5].flatMap((b) =>
        [-0.5, 0.5].map(
          (c) => new THREE.Vector3(center[0] + a * size[0], center[1] + b * size[1], center[2] + c * size[2])
        )
      )
    );
    const freeX = Math.max(0.2, (width - pad.left - pad.right) / width);
    const freeY = Math.max(0.2, (height - pad.top - pad.bottom) / height);
    const p = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    camera.clearViewOffset();
    for (let i = 0; i < 14; i++) {
      this.place(pose);
      let [x0, y0, x1, y1] = [9, 9, -9, -9];
      for (const corner of corners) {
        p.copy(corner).project(camera);
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
      const k = Math.max((x1 - x0) / 2 / freeX, (y1 - y0) / 2 / freeY);
      const f = Math.tan((camera.fov / 2) * RAD) * pose.distance;
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      pose.target
        .addScaledVector(right, ((x0 + x1) / 2) * f * camera.aspect)
        .addScaledVector(up, ((y0 + y1) / 2) * f);
      pose.distance *= 0.25 + 0.75 * k;
    }
    this.offset();
    return pose;
  }

  /** Moves the middle of the picture to the middle of its free part. */
  protected offset() {
    const { rack } = this.padding;
    const server = this.serverPadding;
    const k = ease(this.progress);
    const x = mix(rack.right - rack.left, server.right - server.left, k) / 2;
    const y = mix(rack.bottom - rack.top, server.bottom - server.top, k) / 2;
    this.camera.setViewOffset(this.width, this.height, x, y, this.width, this.height);
  }

  protected refit(jump: boolean) {
    if (this.direction !== 0) {
      copyPose(this.rackPose, this.fit("rack"));
      copyPose(this.serverPose, this.fit("server"));
    } else if (!this.byHand) {
      this.framed = [this.width, this.height];
      copyPose(this.goal, this.fit(this.progress === 1 ? "server" : "rack"));
      if (jump) copyPose(this.current, this.goal);
    }
    this.arrange();
    this.wake();
  }

  private keepInside() {
    const { goal } = this;
    const open = this.progress === 1;
    goal.elevation = clamp(goal.elevation, open ? 4 : -4, open ? 89.5 : 60);
    if (!open) goal.azimuth = clamp(goal.azimuth, -75, 75);
    goal.distance = clamp(goal.distance, open ? 220 : 500, 7000);
    const { center, size } = this.boxOf(open ? "server" : "rack");
    goal.target.x = clamp(goal.target.x, center[0] - size[0] / 2, center[0] + size[0] / 2);
    goal.target.y = clamp(goal.target.y, center[1] - size[1] / 2, center[1] + size[1] / 2);
    goal.target.z = clamp(goal.target.z, center[2] - size[2] / 2, center[2] + size[2] / 2);
  }

  private resize() {
    const box = this.holder.getBoundingClientRect();
    this.width = Math.max(1, box.width);
    this.height = Math.max(1, box.height);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.fov = this.width < this.height ? 34 : 26;
    const [w, h] = this.framed;
    if (Math.abs(this.width / w - 1) > 0.12 || Math.abs(this.height / h - 1) > 0.12) this.byHand = false;
    this.refit(true);
    // Setting the size clears the canvas: without a picture right away it would blink.
    if (this.units.size > 0) this.draw(performance.now());
  }

  /* --- Pointer: one finger or the left button turns, two fingers or the right button move --- */

  private listen(): () => void {
    const { canvas, pointers } = this;
    const middle = () => {
      const [a, b] = [...pointers.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    };
    let pinch: ReturnType<typeof middle> | null = null;

    const down = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        this.moved = 0;
        this.panning = e.button !== 0 || e.shiftKey;
      } else {
        pinch = middle();
        this.moved = 99;
      }
    };
    const move = (e: PointerEvent) => {
      const at = pointers.get(e.pointerId);
      if (!at) {
        if (e.pointerType === "mouse") {
          this.pointerAt = [e.clientX, e.clientY];
          this.wake();
        }
        return;
      }
      const dx = e.clientX - at.x;
      const dy = e.clientY - at.y;
      at.x = e.clientX;
      at.y = e.clientY;
      this.moved += Math.hypot(dx, dy);
      if (this.moved < 5 || this.direction !== 0) return;
      this.byHand = true;
      if (pointers.size === 1) {
        if (this.panning) this.pan(dx, dy);
        else {
          this.goal.azimuth -= dx * 0.28;
          this.goal.elevation += dy * 0.24;
        }
        this.setHover(null, null);
        canvas.style.cursor = "grabbing";
      } else if (pinch) {
        const now = middle();
        this.pan(now.x - pinch.x, now.y - pinch.y);
        this.zoomAt(pinch.spread / now.spread, now.x, now.y);
        pinch = now;
      }
      this.keepInside();
      this.wake();
    };
    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      canvas.style.cursor = "";
      pinch = null;
      const click = e.type === "pointerup" && this.moved < 5 && pointers.size === 0 && e.button === 0;
      if (pointers.size > 0) this.moved = 99;
      if (click && this.direction === 0) {
        const { unit, part } = this.hit(e.clientX, e.clientY);
        if (this.progress === 1) this.events.onPickPart(part);
        else if (unit) this.events.onOpen(unit);
      }
      this.wake();
    };
    const leave = () => {
      this.pointerAt = null;
      this.setHover(null, null);
    };
    const wheel = (e: WheelEvent) => {
      // Where the page scrolls past the picture, the wheel is for the page.
      if (this.direction !== 0 || !(e.ctrlKey || !scrolls(this.holder))) return;
      e.preventDefault();
      const amount = clamp(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -90, 90);
      this.byHand = true;
      this.zoomAt(Math.exp(amount * (e.ctrlKey ? 0.009 : 0.0022)), e.clientX, e.clientY);
      this.wake();
    };
    const menu = (e: Event) => e.preventDefault();
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("contextmenu", menu);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("contextmenu", menu);
    };
  }

  private pan(dx: number, dy: number) {
    const { camera, goal } = this;
    const f = (2 * Math.tan((camera.fov / 2) * RAD) * goal.distance) / this.height;
    const axis = new THREE.Vector3();
    goal.target.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld, 0), -dx * f);
    goal.target.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld, 1), dy * f);
  }

  /** Zooms towards what is under the pointer. */
  private zoomAt(factor: number, x: number, y: number) {
    const { goal } = this;
    const before = goal.distance;
    goal.distance *= factor;
    this.keepInside();
    const k = 1 - goal.distance / before;
    const { distance } = this.hit(x, y);
    const point = this.caster.ray.at(distance ?? this.current.distance, new THREE.Vector3());
    goal.target.lerp(point, k * (k > 0 ? 1 : 0.4));
    this.keepInside();
  }

  private hit(x: number, y: number): { unit: string | null; part: string | null; distance: number | null } {
    const box = this.canvas.getBoundingClientRect();
    this.caster.setFromCamera(
      new THREE.Vector2(((x - box.left) / this.width) * 2 - 1, 1 - ((y - box.top) / this.height) * 2),
      this.camera
    );
    const { ray } = this.caster;
    if (this.progress === 1 && this.opened) {
      const { unit, model } = this.opened;
      const local = new THREE.Ray(ray.origin.clone().sub(unit.root.position), ray.direction);
      const found = pickPart(model, local, { on: this.bezels ? ["bezel"] : [] });
      return {
        unit: unit.data.id,
        part: found?.item.part.kind ? found.item.part.id : null,
        distance: found?.distance ?? null,
      };
    }
    const point = new THREE.Vector3();
    let best: string | null = null;
    let nearest: number | null = null;
    for (const [id, { root, data }] of this.units) {
      const { x: left, y: low, z } = root.position;
      const around = new THREE.Box3(
        new THREE.Vector3(left - 20, low - 1, z - 600),
        new THREE.Vector3(left + data.spec.size[0] + 20, low + data.spec.units * U - 1, z + 20)
      );
      if (!ray.intersectBox(around, point)) continue;
      const distance = point.distanceTo(ray.origin);
      if (nearest === null || distance < nearest) {
        nearest = distance;
        best = id;
      }
    }
    return { unit: best, part: null, distance: nearest };
  }

  private setHover(unit: string | null, part: string | null) {
    if (unit !== this.hoveredUnit && this.progress === 0) {
      this.hoveredUnit = unit;
      this.events.onHoverUnit(unit);
    }
    if (part !== this.hoveredPart) {
      this.hoveredPart = part;
      this.events.onHoverPart(part);
    }
  }

  /* --- Drawing: only while something moves --- */

  protected wake() {
    this.needed = true;
    if (!this.frame && !this.disposed && this.visible && !document.hidden) {
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.disposed) return;
    const dt = Math.min(0.1, this.lastTick ? (now - this.lastTick) / 1000 : 0.016);
    this.lastTick = now;
    const undressing = this.moveBezels(dt);
    const moving = this.moveCamera(dt) || this.moveUnits(dt) || undressing;
    const blowing = this.blow(dt);
    const spinning = this.spinUp(dt) || blowing;
    // With the fans and the air alone, half the frames are enough.
    if (moving || this.needed || (spinning && now - this.lastDrawn >= 30)) {
      if (this.pointerAt && this.pointers.size === 0 && this.direction === 0) {
        const { unit, part } = this.hit(...this.pointerAt);
        this.setHover(this.progress === 1 ? null : unit, part);
        this.canvas.style.cursor = (this.progress === 1 ? part : unit) ? "pointer" : "";
        if (!moving) this.pointerAt = null;
      }
      const gap = now - this.lastDrawn;
      this.draw(now);
      if (moving && gap < 400) this.keepUp(gap);
    }
    if ((moving || this.needed || spinning) && this.visible && !document.hidden) {
      this.frame = requestAnimationFrame(this.tick);
    } else {
      this.lastTick = 0;
    }
  };

  protected moveCamera(dt: number): boolean {
    const { current, goal } = this;
    if (this.direction !== 0) {
      this.progress = clamp(this.progress + (this.direction * dt * 1000) / OPENING_MS, 0, 1);
      if (this.progress === 0 || this.progress === 1) this.finish(this.progress === 1 ? this.wanted : null);
      else {
        const k = ease(this.progress);
        mixPose(current, this.rackPose, this.serverPose, k);
        // A step back halfway keeps the whole server in the picture.
        current.distance *= 1 + 0.45 * Math.sin(Math.PI * k);
        copyPose(goal, current);
        this.arrange();
      }
      this.offset();
      return true;
    }
    const off =
      Math.abs(goal.azimuth - current.azimuth) +
      Math.abs(goal.elevation - current.elevation) +
      ((Math.abs(goal.distance - current.distance) + goal.target.distanceTo(current.target)) / current.distance) * 60;
    if (off < 0.01) {
      copyPose(current, goal);
      return false;
    }
    const k = this.calm.matches ? 1 : 1 - Math.exp(-dt * 15);
    current.target.lerp(goal.target, k);
    current.azimuth = mix(current.azimuth, goal.azimuth, k);
    current.elevation = mix(current.elevation, goal.elevation, k);
    current.distance = mix(current.distance, goal.distance, k);
    return true;
  }

  /** The server under the pointer comes forward a little. */
  private moveUnits(dt: number): boolean {
    if (this.progress === 1) return false;
    let moving = false;
    for (const [id, unit] of this.units) {
      const goal = id === this.hoveredUnit && this.direction === 0 ? HOVER_NUDGE : 0;
      if (Math.abs(goal - unit.nudge) < 0.1) unit.nudge = goal;
      else {
        unit.nudge = this.calm.matches ? goal : mix(unit.nudge, goal, 1 - Math.exp(-dt * 14));
        moving = true;
      }
    }
    if (moving) this.arrange();
    return moving;
  }

  private moveBezels(dt: number): boolean {
    const goal = this.bezels ? 0 : 1;
    if (this.unbezelled === goal) return false;
    const step = (dt * 1000) / BEZEL_MS;
    this.unbezelled = clamp(this.unbezelled + (this.bezels ? -step : step), 0, 1);
    this.arrange();
    return true;
  }

  private spinUp(dt: number): boolean {
    if (!this.opened || this.calm.matches) return false;
    let spinning = false;
    for (const { id, kind } of this.opened.model.spec.parts) {
      if (kind !== "fan") continue;
      const rpm = this.speeds[id] ?? 0;
      // Slower than the real thing, or on the screen the blades would seem to stand still.
      const goal = rpm > 0 ? 0.5 + Math.min(rpm, 15000) / 6000 : 0;
      const speed = mix(this.turning[id] ?? 0, goal, Math.min(1, dt * 1.6));
      this.turning[id] = goal === 0 && speed < 0.01 ? 0 : speed;
      this.angles[id] = ((this.angles[id] ?? 0) + speed * dt * Math.PI * 2) % (Math.PI * 2);
      spinning ||= this.turning[id] > 0;
    }
    // From above the blades are out of sight, under the top of each fan.
    return spinning && this.current.elevation < 80;
  }

  private blow(dt: number): boolean {
    if (!this.opened) return false;
    let blowing = false;
    const still = this.calm.matches;
    for (const edge of ["intake", "exhaust"] as const) {
      const { material, visible } = this.air[edge];
      const { level, t } = material.uniforms;
      const goal = this.flowing.includes(edge) && this.progress === 1 ? 1 : 0;
      level.value = still || Math.abs(goal - level.value) < 0.01 ? goal : mix(level.value, goal, 1 - Math.exp(-dt * 8));
      if (!still) t.value += dt;
      this.air[edge].visible = level.value > 0;
      blowing ||= level.value > 0 && !still;
      // The last picture without it.
      if (visible && !this.air[edge].visible) this.needed = true;
    }
    return blowing;
  }

  protected draw(now: number) {
    this.opened?.drawing.spin(this.angles);
    this.place(this.current);
    this.renderer.render(this.scene, this.camera);
    this.layLabels();
    this.needed = false;
    this.lastDrawn = now;
  }

  /** Fewer pixels where the machine cannot keep up. */
  private keepUp(gap: number) {
    this.slowFrames = gap > 30 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 0.5);
    if (this.slowFrames <= 14 || this.ratio <= 0.9) return;
    this.ratio = Math.max(0.85, this.ratio * 0.8);
    this.slowFrames = 0;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.needed = true;
  }

  private layLabels() {
    const p = new THREE.Vector3();
    /** Pixels a length in millimetres takes at the point p. */
    const pixels = (length: number) =>
      (length * this.height) /
      (2 * Math.tan((this.camera.fov / 2) * RAD) * Math.max(1, p.distanceTo(this.camera.position)));
    const inRack = clamp(1 - this.progress * 8, 0, 1);
    // From the side they would pile up on each other.
    const onParts = clamp((this.progress - 0.85) / 0.15, 0, 1) * clamp((this.current.elevation - 22) / 14, 0, 1);
    for (const [element, anchor] of this.labels) {
      let opacity = 0;
      let width = 0;
      if ("unit" in anchor) {
        const unit = this.units.get(anchor.unit);
        if (unit) {
          opacity = inRack;
          const { units, size } = unit.data.spec;
          const tall = units * U;
          p.copy(unit.root.position);
          p.add(new THREE.Vector3(size[0] / 2 + (anchor.at === "side" ? 314 : 0), tall / 2, 6));
          const room = pixels(tall);
          element.dataset.lines = room >= TWO_LINES ? "2" : room >= ONE_LINE ? "1" : "0";
        }
      } else if (this.opened) {
        const { model, unit } = this.opened;
        if ("part" in anchor) {
          const box = model.items.find((item) => item.part.id === anchor.part)?.box;
          if (box) {
            opacity = onParts;
            box.getCenter(p);
            p.y = box.max.y;
            width = box.max.x - box.min.x;
          }
        } else {
          opacity = onParts;
          const [across, tall, depth] = unit.data.spec.size;
          p.set(across / 2, tall, anchor.edge === "intake" ? -40 : depth + 16);
        }
        p.z = -p.z;
        p.add(unit.root.position);
      }
      element.style.visibility = opacity > 0.02 ? "visible" : "hidden";
      if (opacity <= 0.02) continue;
      if (width > 0) element.style.setProperty("--part-width", `${pixels(width).toFixed(1)}px`);
      p.project(this.camera);
      const x = ((p.x + 1) / 2) * this.width;
      const y = ((1 - p.y) / 2) * this.height;
      element.style.opacity = String(opacity);
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }
}
