import { useEffect, useRef, useState } from "react";
import type { FullScreen } from "@/hooks/useFullScreen";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { layoutRack } from "@/modules/rack/layout";
import { Stage, type StageUnit } from "@/modules/rack/stage";
import { useBezelStore } from "@/stores/bezel-store";

/** The 3D scene of a page, and what the pointer is on. */
export interface StageView {
  /** Null until the scene exists; it can show something once `ready`. */
  stage: Stage | null;
  ready: boolean;
  /** This browser cannot draw in 3D. */
  failed: boolean;
  /** The inside of the server just asked for is still being built. */
  opening: boolean;
  /** What is shown, the open server or any in the rack, has a front bezel to take off. */
  bezels: boolean;
  /** Room for the notes, and for the names beside the rack. */
  wide: boolean;
  /** More than one cabinet: too small and too close for the names, which come with the pointer. */
  several: boolean;
  hoveredUnit: string | null;
  /** Points at a server from outside the picture. */
  pointUnit: (id: string | null) => void;
  /** The part under the pointer, otherwise the last one clicked. */
  shownPart: string | null;
  holder: React.RefObject<HTMLDivElement>;
  /** Where the keyboard goes when a server opens. */
  heading: React.RefObject<HTMLHeadingElement>;
  /** The list of servers, each in an element with its id in `data-unit`: the keyboard goes back there. */
  rows: React.RefObject<HTMLUListElement>;
}

interface Room {
  /** For the names on the right of the rack. */
  names: number;
  /** For the notes on the left of an open server. Without notes there is only the way back. */
  notes?: number;
}

/** Whether a panel fits next to the picture. On the page the menus take their part of the width. */
export function useBeside(full: FullScreen | undefined): boolean {
  const roomy = useMediaQuery("(min-width: 1280px)");
  const fits = useMediaQuery("(min-width: 1024px)");
  return full?.on ? fits : roomy;
}

/** Keeps a scene showing the given servers, with the given one open. Null while they are not known yet. */
export function useStage({ units, openId, onOpen, onPickPart, onEscape, room }: {
  units: StageUnit[] | null;
  openId: string | null;
  onOpen: (id: string | null) => void;
  onPickPart?: (id: string | null) => void;
  /** Escape goes back to the rack, unless this says that it had something to close first. */
  onEscape?: () => boolean;
  room: Room;
}): StageView {
  const wide = useMediaQuery("(min-width: 640px)");
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");
  const holder = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const rows = useRef<HTMLUListElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [pickedPart, setPickedPart] = useState<string | null>(null);

  // The scene lives as long as the page; what it calls is always the latest.
  const handlers = useRef({ onOpen, onPickPart, onEscape });
  handlers.current = { onOpen, onPickPart, onEscape };
  useEffect(() => {
    let scene: Stage;
    try {
      scene = new Stage(holder.current!, {
        onReady: () => setReady(true),
        onOpen: (id) => handlers.current.onOpen(id),
        onHoverUnit: setHoveredUnit,
        onHoverPart: setHoveredPart,
        onPickPart: (id) => {
          setPickedPart(id);
          handlers.current.onPickPart?.(id);
        },
      });
    } catch {
      setFailed(true);
      return;
    }
    setStage(scene);
    return () => scene.dispose();
  }, []);

  const unitsKey = JSON.stringify(units?.map(({ spec, ...rest }) => [spec.id, rest]));
  useEffect(() => {
    if (stage && units) stage.setUnits(units).catch(() => setFailed(true));
  }, [stage, unitsKey]);

  // Coming straight to a server, there is no way out of the rack to show.
  const first = useRef(true);
  useEffect(() => {
    if (!stage || !ready) return;
    // Said only when it takes a while.
    const slow = setTimeout(() => setOpening(openId !== null), 150);
    const done = () => {
      clearTimeout(slow);
      setOpening(false);
    };
    let current = true;
    void stage
      .open(openId, first.current && openId !== null)
      .catch(() => {})
      .then(() => current && done());
    first.current = false;
    return () => {
      current = false;
      done();
    };
  }, [stage, ready, openId]);

  const bezeled = units?.filter(({ spec }) => spec.parts.some((p) => p.id === "bezel")) ?? [];
  const bezels = bezeled.length > 0;
  const bezelsOn = useBezelStore((s) => s.shown);
  const dressed = useRef(false);
  useEffect(() => {
    // Only a change made here is worth seeing.
    stage?.showBezels(bezelsOn, !dressed.current);
    dressed.current = stage !== null;
  }, [stage, bezelsOn]);

  const several = layoutRack(units?.map(({ spec }) => spec.units) ?? []).racks > 1;
  const { names, notes } = room;
  useEffect(() => {
    const edge = wide ? 20 : 8;
    // The switch of the bezels is under the notes, or has the lower edge for itself. On a phone
    // the button for the full screen is always there.
    const below = bezels || !wide ? 68 : 20;
    stage?.setPadding(
      // On a phone the buttons are in a row at the top.
      { top: wide ? edge : 56, bottom: wide ? edge : below, left: edge, right: wide ? (several ? 60 : names) : edge },
      wide
        ? { top: edge, bottom: edge, left: notes ?? 176, right: notes === undefined ? 60 : 32 }
        : { top: 64, bottom: below, left: edge, right: edge },
      { top: wide && notes !== undefined ? 176 : 64, bottom: below, left: edge, right: wide ? 60 : edge }
    );
  }, [stage, wide, several, names, notes, bezels]);

  const shownPart = hoveredPart ?? pickedPart;
  useEffect(() => stage?.highlightPart(shownPart), [stage, shownPart]);

  // The keyboard follows: to the server's name when it opens, back to its row when it closes.
  const lastOpen = useRef<string | null>(openId);
  useEffect(() => {
    const before = lastOpen.current;
    lastOpen.current = openId;
    setPickedPart(null);
    setHoveredPart(null);
    if (openId === before) return;
    if (openId) {
      heading.current?.focus({ preventScroll: true });
      // Chosen from the list under the picture: the picture may be out of sight.
      holder.current?.scrollIntoView?.({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    }
    else rows.current?.querySelector<HTMLElement>(`[data-unit="${before}"]`)?.focus({ preventScroll: true });
  }, [openId]);
  useEffect(() => {
    if (!openId) return;
    const back = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "Escape" && !e.defaultPrevented && !target.closest("[role=dialog], input, select")) {
        if (!handlers.current.onEscape?.()) handlers.current.onOpen(null);
      }
    };
    document.addEventListener("keydown", back);
    return () => document.removeEventListener("keydown", back);
  }, [openId]);

  const pointUnit = (id: string | null) => {
    setHoveredUnit(id);
    stage?.highlightUnit(id);
  };
  return {
    stage, ready, failed, opening, wide, several, hoveredUnit, pointUnit, shownPart, holder, heading, rows,
    bezels: openId ? bezeled.some(({ id }) => id === openId) : bezels,
  };
}
