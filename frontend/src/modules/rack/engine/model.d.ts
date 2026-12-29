import type { Box3, Group, Material, Matrix4, BufferGeometry, Ray, Texture } from "three";

/** What a part is called in the interface, as a key of `rack.part`. */
export type PartKind =
  | "backplane" | "battery" | "chipset" | "controlPanel" | "cpu" | "dimm" | "drive" | "fan"
  | "mainboard" | "management" | "network" | "optical" | "psu" | "raid" | "riser" | "serial"
  | "usb" | "video";

/** One part: which function draws it, where, and what is said about it. Millimetres. */
export interface ModelPart {
  id: string;
  /** Name of a drawing function, in builders.js or in the family of the model. */
  type: string;
  /** Lowest corner: x to the right seen from the front, y up, z from the front to the back. */
  pos: number[];
  size: number[];
  material?: string;
  opt?: Record<string, unknown>;
  /** Only parts with a kind can be pointed at. */
  kind?: PartKind;
  /** What tells it from the others of its kind: "3", "A1". */
  tag?: string;
  /** Technical data that reads the same in every language. */
  specs?: string[];
}

/** A server model: the file somebody writes to add one. */
export interface ModelSpec {
  id: string;
  /** Who makes it, as in lib/vendors.ts: "dell". */
  vendor?: string;
  /** What the maker calls it, without the maker's name. */
  name?: string;
  /** What tells this version from the others of the same server: "24 × 2.5″". */
  version?: string;
  /** Height in rack units. */
  units: number;
  size: number[];
  /** The file of engine/families/ with the parts this server does not share with the others. */
  family?: string;
  /** Regular expression for the product names the model stands for. */
  match?: string;
  parts: ModelPart[];
}

export interface ModelItem {
  part: ModelPart;
  boxes: number[][];
  box: Box3;
  /** The lid and the bezel come off. */
  layer: "body" | "cover" | "bezel";
  draw: { geo: BufferGeometry; start: number; count: number; matrix: Matrix4 | null }[];
}

export interface Model {
  spec: ModelSpec;
  items: ModelItem[];
  /** The shapes on the screen, each of one material. */
  meshes: { mat: string; geo: BufferGeometry }[];
  materials: Record<string, Material>;
  /** The baked light. */
  occlusion: Texture[];
}

export interface Drawing {
  root: Group;
  cover: Group;
  /** Empty for a server without one. */
  bezel: Group;
  spin: (angles: Record<string, number>) => void;
  paint: (other: Record<string, Material>) => void;
}

export function buildModel(
  spec: ModelSpec,
  options?: { closed?: boolean; cell?: number; pause?: () => Promise<void> | null }
): Promise<Model>;
export function drawModel(model: Model): Drawing;
export function disposeModel(model: Model): void;
export function pickPart(
  model: Model,
  ray: Ray,
  options?: { on?: string[] }
): { item: ModelItem; distance: number } | null;
