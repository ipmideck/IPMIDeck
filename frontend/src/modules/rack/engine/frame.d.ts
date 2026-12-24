import type { BufferGeometry, Group, Material } from "three";

/** Height of one rack unit in millimetres. */
export const U: number;

interface Shape {
  mat: string;
  geo: BufferGeometry;
}

export interface Frame {
  materials: Record<string, Material>;
  meshes: Shape[];
  blank: Shape[];
}

export function buildFrame(units: number): Frame;
export function drawFrame(frame: Frame, empty: number[]): Group;
