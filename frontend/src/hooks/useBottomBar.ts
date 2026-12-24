import { useEffect, type RefObject } from "react";

/**
 * Tells the notifications how tall the bar at the bottom of the page is, so they appear above it
 * instead of over its buttons. `shown` is whatever makes the bar come and go.
 */
export function useBottomBar(ref: RefObject<HTMLElement | null>, shown: unknown) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--bottom-bar", `${bar.offsetHeight}px`)
    );
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--bottom-bar");
    };
  }, [ref, shown]);
}
