import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export interface FullScreen<T extends HTMLElement = HTMLElement> {
  /** The part that covers the page. While `on` it has to place itself over everything (`fixed inset-0`). */
  ref: RefObject<T>;
  on: boolean;
  toggle: () => void;
}

/**
 * Lets a part of the page cover all of it, in the browser's full screen where there is one: an
 * iPhone only has the page. It is the whole document that goes full screen, so that messages and
 * dialogs still show over the part.
 */
export function useFullScreen<T extends HTMLElement>(): FullScreen<T> {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  const toggle = useCallback(() => setOn((v) => !v), []);

  useEffect(() => {
    if (!on) return;
    let over = false;
    const leave = () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
    void document.documentElement.requestFullscreen?.().then(() => over && leave(), () => {});

    // What is covered is not for the keyboard either.
    const covered: Element[] = [];
    const end = ref.current?.closest("main")?.parentElement;
    for (let at: Element | null = ref.current; end && at && at !== end.parentElement; at = at.parentElement) {
      for (const other of at.parentElement?.children ?? []) {
        if (other === at || other.hasAttribute("inert")) continue;
        other.setAttribute("inert", "");
        covered.push(other);
      }
    }

    const changed = () => {
      if (!document.fullscreenElement) setOn(false);
    };
    // Before anything else that Escape closes on the page.
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if ((e.target as HTMLElement).closest("[role=dialog], input, select")) return;
      e.preventDefault();
      setOn(false);
    };
    document.addEventListener("fullscreenchange", changed);
    document.addEventListener("keydown", key, true);
    return () => {
      over = true;
      document.removeEventListener("fullscreenchange", changed);
      document.removeEventListener("keydown", key, true);
      covered.forEach((element) => element.removeAttribute("inert"));
      leave();
    };
  }, [on]);

  return { ref, on, toggle };
}
