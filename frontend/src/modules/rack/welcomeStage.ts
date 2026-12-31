import * as THREE from "three";
import type { Model, ModelSpec } from "@/modules/rack/engine/model.js";
import { modelOf, Stage, type Pose, type StageEvents, type StageUnit, type Unit } from "@/modules/rack/stage";

const RAD = Math.PI / 180;
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2);

/** Where the picture starts: on the display of the server. */
const NEAR = { azimuth: -24, elevation: 9, distance: 335 };
const DISPLAY = [119, 64, 5];
/** The camera is never quite still: it draws nearer while the server starts. */
const DRIFT = { distance: 0.88, azimuth: 2.5 };
/** Where it ends: the whole server from a corner, open. */
const OPEN = { azimuth: -33, elevation: 43 };

/** In seconds. The first server is met from close by, the others are already in the picture. */
const FIRST = { boot: [0.55, 2.15], rise: [3.15, 6.35], end: 6.4 };
const NEXT = { boot: [0.1, 0.95], shown: [0.5, 0.95], end: 1 };
const LEAVING = 0.75;

export interface Moment {
  /** How far the camera is from the display to the whole server. */
  rise: number;
  /** How open the server is: with 1 its readings can be shown. */
  shown: number;
}

/** The lights of the disks flicker while they start, one by one, then follow their work. Every other light just comes on. */
const LAMPS = `
attribute vec2 lamp; uniform float power; uniform float clock; uniform float busy; varying float vLamp;
float chance(float n){ return fract(sin(n*91.7+2.3)*4758.54); }`;
const LAMP = `
{ float id=lamp.x+float(gl_InstanceID)*7.31; float r=chance(id); float from=.12+.56*r;
  float young=1.-smoothstep(from,from+.34,power);
  float stutter=mix(1.,step(.42,chance(id+floor(clock*19.))),young);
  float burst=step(.38,chance(id+floor(clock*.8+r*7.)*3.1));
  float work=max(lamp.y,0.)*busy*burst*(1.-young)*step(.5,chance(id+floor(clock*(8.+7.*r))*1.7));
  vLamp=lamp.y<-.5?smoothstep(.04,.2,power):step(from,power)*stutter*(1.-.94*work); }`;

/** Tells the lights of a model apart: which one each point belongs to, and whether it is a disk's activity, a disk's or another one. */
function wire(model: Model) {
  const lights = new Set(model.meshes.filter(({ mat }) => /^led/.test(mat)).map(({ geo }) => geo));
  const done = new Set<unknown>();
  let last = 0;
  for (const { part, draw } of model.items) {
    for (const { geo, start, count, matrix } of draw) {
      if (!lights.has(geo) || (matrix && done.has(geo))) continue;
      done.add(geo);
      if (!geo.attributes.lamp) geo.setAttribute("lamp", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      const { position, lamp } = geo.attributes;
      const index = geo.index!;
      // Triangles that share a corner are the same light.
      const parent = new Map<string, string>();
      const root = (k: string): string => { let a = k; while (parent.get(a) !== a) a = parent.get(a)!; return a; };
      const key = (v: number) => [position.getX(v), position.getY(v), position.getZ(v)].map((n) => n.toFixed(2)).join();
      for (let i = start; i < start + count; i += 3) {
        const [a, b, c] = [0, 1, 2].map((j) => key(index.getX(i + j)));
        for (const k of [a, b, c]) if (!parent.has(k)) parent.set(k, k);
        parent.set(root(a), root(b));
        parent.set(root(b), root(c));
      }
      const tops = new Map<string, number>();
      for (const k of parent.keys()) tops.set(root(k), Math.max(tops.get(root(k)) ?? -1e9, Number(k.split(",")[1])));
      const order = [...tops].sort((a, b) => b[1] - a[1]).map(([k]) => k);
      for (let i = start; i < start + count; i++) {
        const v = index.getX(i);
        const n = order.indexOf(root(key(v)));
        lamp.setXY(v, last + n * 1.37, part.kind !== "drive" ? -1 : n === 0 ? 1 : 0);
      }
      lamp.needsUpdate = true;
      last += order.length * 1.37 + 0.71;
    }
  }
}

/** The display while it starts: its light comes up, then the words. In steps, as each one is a new picture. */
const displayAt = (boot: number) => {
  const step = (from: number, time: number) => Math.round(clamp((boot - from) / time) * 8) / 8;
  return step(0.05, 0.16) + step(0.42, 0.16);
};

function paint(canvas: HTMLCanvasElement, state: number, lines: string[]) {
  const g = canvas.getContext("2d")!;
  const { width, height } = canvas;
  const light = Math.min(1, state);
  g.globalAlpha = 1;
  g.fillStyle = `rgb(${mix(11, 37, light)} ${mix(13, 99, light)} ${mix(16, 201, light)})`;
  g.fillRect(0, 0, width, height);
  if (state <= 1) return;
  g.globalAlpha = state - 1;
  g.fillStyle = "#f2f7ff";
  g.textBaseline = "middle";
  lines.forEach((line, i) => {
    let size = 28;
    do g.font = `600 ${size--}px ui-monospace, Consolas, monospace`;
    while (size > 14 && g.measureText(line).width > width - 20);
    g.fillText(line, 10, height * (i ? 0.73 : 0.29));
  });
}

/** One server that is off, starts, and opens. Then another one takes its place, open already. */
export class WelcomeStage extends Stage {
  private first = true;
  private clock = 0;
  private rate = 1;
  private left = -1;
  private playing = false;
  /** Until then there is nothing to see: without its server this would be the picture of a rack. */
  private ready = false;
  /** Which server was asked for last. */
  private asked = 0;
  private showing: Promise<void> = Promise.resolve();
  private lines: [string, string] = ["", ""];
  private display = -1;
  private end: Pose | null = null;
  private power = { value: 0 };
  private time = { value: 0 };
  private busy = { value: 1 };
  private lamps: Record<string, THREE.Material> = {};
  private moment: Moment = { rise: 0, shown: 0 };
  private exposure = 1;

  constructor(holder: HTMLElement, events: StageEvents, private onMoment: (m: Moment) => void) {
    super(holder, events);
    this.showBezels(false, true);
    this.air.exhaust.material.uniforms.c.value.set("#f08a30");
    this.air.exhaust.material.uniforms.bright.value.set("#ffd08a");
    this.applyTheme();
  }

  /** Builds a server ahead of time. */
  static prepare(spec: ModelSpec) {
    return Promise.all([modelOf(spec, true), modelOf(spec, false)]);
  }

  /** `entrance` is how it comes in: from close by, already in its place, or at once. */
  show(spec: ModelSpec, lines: [string, string], entrance: "first" | "next" | "none"): Promise<void> {
    const turn = ++this.asked;
    const over = () => this.disposed || turn !== this.asked;
    // One at a time: the lights of a server cannot go while they are being prepared.
    const before = this.showing.catch(() => {});
    return (this.showing = before.then(() => (over() ? undefined : this.set(spec, lines, entrance, over))));
  }

  private async set(spec: ModelSpec, lines: [string, string], entrance: string, over: () => boolean) {
    this.first = entrance === "first";
    this.lines = lines;
    this.playing = this.ready = false;
    this.clock = 0;
    this.rate = 1;
    this.display = -1;
    this.end = null;
    this.setFans({});
    if (entrance === "none" || this.calm.matches) this.clock = 99;
    this.apply();
    await this.setUnits([{ id: "a", spec, lit: true, alarm: false, lines }]);
    while (!over() && !this.opened) await this.open("a", true);
    if (over()) return;
    this.apply();
    this.arrange();
    await this.renderer.compileAsync(this.scene, this.camera);
    if (!over()) this.ready = true;
  }

  play() {
    this.playing = true;
    this.lastTick = 0;
    this.wake();
  }

  say(lines: [string, string]) {
    this.lines = lines;
    this.display = -1;
    this.apply();
    this.wake();
  }

  /** Somebody is in a hurry. */
  hurry() {
    this.rate = 5;
  }

  /** On to the next page: the picture goes closer while it fades. Or back on this one. */
  leave(on: boolean) {
    this.left = on && !this.calm.matches ? 0 : -1;
    this.wake();
  }

  private get steps() {
    const { clock } = this;
    const part = ([from, to]: number[]) => clamp((clock - from) / (to - from));
    if (this.first) {
      const rise = part(FIRST.rise);
      return { boot: part(FIRST.boot), rise, lid: clamp((rise - 0.34) / 0.6) ** 2.1, shown: clamp((rise - 0.86) * 8), light: 0.5 + 0.18 * part(FIRST.boot) + 0.32 * smooth(rise), drift: smooth(clamp(clock / (FIRST.rise[0] + 0.6))) };
    }
    return { boot: part(NEXT.boot), rise: 1, lid: 1, shown: part(NEXT.shown), light: 0.7 + 0.3 * part(NEXT.boot), drift: 1 };
  }

  /** Lights, display and air of this moment. */
  private apply() {
    const { boot, rise, lid, shown, light } = this.steps;
    this.power.value = boot * 1.1;
    this.busy.value = this.calm.matches ? 0 : 1;
    this.renderer.toneMappingExposure = this.exposure * light;
    const unit = this.units.get("a");
    const state = displayAt(boot);
    if (unit && state !== this.display) {
      this.display = state;
      paint(unit.picture.image, state, this.lines);
      unit.picture.needsUpdate = true;
    }
    // Not setAir: this runs while a frame is drawn, and asking for another one there would double them.
    this.flowing = lid > 0.75 ? ["intake", "exhaust"] : [];
    this.moment = { rise, shown };
    this.onMoment(this.moment);
  }

  /* --- The parts of the rack's picture that are different here --- */

  protected applyTheme() {
    super.applyTheme();
    this.exposure = this.renderer.toneMappingExposure;
    if (this.power) this.apply();
  }

  protected dress(unit: Unit, data: StageUnit, always = false) {
    super.dress(unit, data, always);
    const { opened } = this;
    if (opened?.unit !== unit) return;
    const { model, drawing } = opened;
    wire(model);
    for (const old of Object.values(this.lamps)) old.dispose();
    this.lamps = {};
    for (const name of ["ledGreen", "ledBlue"]) {
      const own = model.materials[name];
      const lamp = (this.lamps[name] = own.clone());
      lamp.onBeforeCompile = (shader: THREE.WebGLProgramParametersWithUniforms, renderer: THREE.WebGLRenderer) => {
        own.onBeforeCompile(shader, renderer);
        Object.assign(shader.uniforms, { power: this.power, clock: this.time, busy: this.busy });
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>${LAMPS}`)
          .replace("#include <begin_vertex>", `#include <begin_vertex>${LAMP}`);
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vLamp;")
          .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vLamp;");
      };
      lamp.customProgramCacheKey = () => "lamp";
    }
    drawing.paint({ lcd: unit.display, ...this.lamps });
    this.display = -1;
    this.apply();
  }

  protected arrange() {
    super.arrange();
    if (!this.opened || !this.power) return;
    const { lid } = this.steps;
    const { cover } = this.opened.drawing;
    cover.visible = lid < 0.995;
    cover.position.set(0, Math.min(1, lid * 7) * 45 + lid * 1150, -lid * 1500);
  }

  protected draw(now: number) {
    if (this.ready) super.draw(now);
    else this.needed = false;
  }

  protected offset() {
    const k = this.power ? smooth(this.moment.rise) : 1;
    const { left, right, top, bottom } = this.padding.beside;
    this.camera.setViewOffset(this.width, this.height, (k * (right - left)) / 2, (k * (bottom - top)) / 2, this.width, this.height);
  }

  protected refit(jump: boolean) {
    this.end = null;
    super.refit(jump);
  }

  /** The side it is seen from when it is open. */
  protected corner() {
    return OPEN;
  }

  /** Seen from a corner, and not from above as in the rack page. */
  protected fit(view: "rack" | "server") {
    if (view === "rack") return super.fit(view);
    const { center, size } = this.boxOf("server");
    const pose = { target: new THREE.Vector3(...center), distance: 2400, ...this.corner() };
    const pad = this.padding.beside;
    const free = [(this.width - pad.left - pad.right) / this.width, (this.height - pad.top - pad.bottom) / this.height];
    const p = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
    this.camera.clearViewOffset();
    for (let i = 0; i < 14; i++) {
      this.place(pose);
      let [x0, y0, x1, y1] = [9, 9, -9, -9];
      for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) {
        p.set(center[0] + a * size[0], center[1] + b * size[1], center[2] + c * size[2]).project(this.camera);
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
      }
      const f = Math.tan((this.camera.fov / 2) * RAD) * pose.distance;
      right.setFromMatrixColumn(this.camera.matrixWorld, 0);
      up.setFromMatrixColumn(this.camera.matrixWorld, 1);
      pose.target.addScaledVector(right, ((x0 + x1) / 2) * f * this.camera.aspect).addScaledVector(up, ((y0 + y1) / 2) * f);
      pose.distance *= 0.25 + 0.75 * Math.max((x1 - x0) / 2 / free[0], (y1 - y0) / 2 / free[1]);
    }
    this.offset();
    return pose;
  }

  protected moveCamera(dt: number) {
    if (!this.opened || !this.power) return super.moveCamera(dt);
    const running = this.playing && this.clock < (this.first ? FIRST : NEXT).end;
    this.time.value += dt;
    if (running) {
      this.clock += dt * this.rate;
      this.apply();
      this.arrange();
    }
    if (this.left >= 0 && this.left < 1) this.left = Math.min(1, this.left + dt / LEAVING);
    if (this.byHand && this.left < 0) return super.moveCamera(dt) || running;
    this.end ??= this.fit("server");
    const { current, goal, end } = this;
    const k = smooth(this.moment.rise);
    if (!this.byHand) {
      const at = new THREE.Vector3(...DISPLAY).add(this.opened.unit.root.position);
      goal.target.lerpVectors(at, end.target, k);
      const { drift } = this.steps;
      goal.azimuth = mix(NEAR.azimuth + DRIFT.azimuth * drift, end.azimuth, k);
      goal.elevation = mix(NEAR.elevation, end.elevation, k);
      goal.distance = Math.exp(mix(Math.log(NEAR.distance * mix(1, DRIFT.distance, drift)), Math.log(end.distance), k));
    }
    current.target.copy(goal.target);
    current.azimuth = goal.azimuth;
    current.elevation = goal.elevation;
    current.distance = goal.distance;
    if (this.left >= 0) {
      const away = this.left ** 2;
      current.azimuth -= 14 * away;
      current.elevation += 16 * away;
      current.distance *= 1 - 0.24 * away;
    }
    this.offset();
    return running || (this.left >= 0 && this.left < 1);
  }

  dispose() {
    for (const lamp of Object.values(this.lamps)) lamp.dispose();
    super.dispose();
  }
}
