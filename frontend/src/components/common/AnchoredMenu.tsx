import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface AnchoredMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  minWidth?: number;
}

const GAP = 4;
const EDGE = 8;

/**
 * Floating menu anchored to its trigger and rendered in <body>, so neither a card's
 * overflow-hidden nor the grid's stacking context can clip it. It opens below the trigger, or
 * above when there is more room there, and closes on an outside press or Escape. Mouse-down does
 * not reach the grid, so a click in the menu never starts a drag.
 */
export function AnchoredMenu({
  anchorRef,
  onClose,
  minWidth = 200,
  className,
  children,
  ...props
}: AnchoredMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties | null>(null);

  const reposition = useCallback(() => {
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(Math.max(rect.width, minWidth), window.innerWidth - EDGE * 2);
    const left = Math.min(Math.max(rect.right - width, EDGE), window.innerWidth - EDGE - width);
    const below = window.innerHeight - rect.bottom - GAP - EDGE;
    const above = rect.top - GAP - EDGE;
    const up = below < 240 && above > below;
    setStyle({
      left,
      width,
      maxHeight: Math.min(320, up ? above : below),
      ...(up ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP }),
    });
  }, [anchorRef, minWidth]);

  useLayoutEffect(() => {
    reposition();
    // capture: also follow scrolling inside inner containers, such as the dashboard.
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [reposition]);

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    // On the window, which hears it before a dialog does: Escape closes only the menu.
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [anchorRef, onClose]);

  if (!style) return null;

  return createPortal(
    <div
      ref={menuRef}
      style={style}
      className={cn(
        // An open dialog turns the pointer off for the rest of the page.
        "pointer-events-auto fixed z-[9999] flex flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg",
        className,
      )}
      onMouseDown={(e) => e.stopPropagation()}
      {...props}
    >
      {children}
    </div>,
    document.body,
  );
}
