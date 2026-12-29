import { bottom, getCompactor, getFirstCollision, moveElement, type Layout } from "react-grid-layout/core";
import type { WidgetLayout } from "@/stores/layout-store";

/** The cells of the dashboard. On a narrow page the widgets are one under the other instead. */
export const COLUMNS = 6;
export const ROW = 120;
export const GAP = 16;
/** The narrowest dashboard with cells. */
export const CELLS_FROM = 768;

/** Pixels taken by some cells in a row or in a column. */
export const span = (cells: number, size: number) => cells * size + (cells - 1) * GAP;
export const columnOf = (width: number) => (width - (COLUMNS - 1) * GAP) / COLUMNS;

const cells = ({ i, x, y, w, h }: WidgetLayout) => ({ i, x, y: Number.isFinite(y) ? y : 0, w, h });

/** Every widget goes up until it touches another one, as the grid shows them. */
export function withoutGaps(layout: WidgetLayout[], at: Layout = layout.map(cells)): WidgetLayout[] {
  const places = getCompactor("vertical").compact(at, COLUMNS);
  return layout.map((item) => {
    const { x, y } = places.find(({ i }) => i === item.i)!;
    return { ...item, x, y };
  });
}

/** The dashboard with one more widget in that place: those in the way make room, as in a move. */
export function placeAt(layout: WidgetLayout[], widget: WidgetLayout): WidgetLayout[] {
  const others = layout.map(cells);
  const added = { ...cells(widget), y: bottom(others) };
  const moved = moveElement([...others, added], added, widget.x, widget.y, true, false, "vertical", COLUMNS);
  return withoutGaps([...layout, widget], moved);
}

/** The dashboard with a widget of another size, as near as it can be to where it was. */
export function resizeAt(layout: WidgetLayout[], id: string, size: Pick<WidgetLayout, "w" | "h">): WidgetLayout[] {
  const widget = layout.find(({ i }) => i === id);
  if (!widget) return layout;
  const others = layout.filter((item) => item !== widget);
  const next = placeAt(others, { ...widget, ...size, x: Math.min(widget.x, COLUMNS - size.w) });
  return layout.map(({ i }) => next.find((item) => item.i === i)!);
}

/** The first place from the top where it fits without moving anything. */
export function freePlace(layout: WidgetLayout[], { w, h }: Pick<WidgetLayout, "w" | "h">) {
  const others = layout.map(cells);
  const end = bottom(others);
  for (let y = 0; y < end; y++)
    for (let x = 0; x + w <= COLUMNS; x++)
      if (!getFirstCollision(others, { i: "", x, y, w, h })) return { x, y };
  return { x: 0, y: end };
}

/** Brings a widget that was just added into sight, lit for a moment to find it among the others. */
export function showWidget(id: string) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The grid needs a moment to give it its place.
  setTimeout(() => {
    const card = document.getElementById(`widget-${id}`);
    card?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    card?.firstElementChild?.animate?.(
      [{ boxShadow: "0 0 0 3px var(--color-primary)" }, { boxShadow: "0 0 0 3px transparent" }],
      { duration: 2000, easing: "ease-in" }
    );
  }, 150);
}
