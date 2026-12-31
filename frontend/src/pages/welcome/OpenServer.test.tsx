import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** The 3D scene, which here only says what it was asked and moves when it is told to. */
const stages = vi.hoisted(() => ({
  broken: false,
  made: [] as {
    shown: [string, string][];
    moment: (m: { rise: number; shown: number }) => void;
    left: boolean[];
    disposed: boolean;
  }[],
}));

vi.mock("@/modules/rack/welcomeStage", () => ({
  WelcomeStage: class {
    static prepare = () => Promise.resolve([]);
    shown: [string, string][] = [];
    left: boolean[] = [];
    disposed = false;
    constructor(_: HTMLElement, __: unknown, public moment: (m: { rise: number; shown: number }) => void) {
      if (stages.broken) throw new Error("no 3D");
      stages.made.push(this);
    }
    show(spec: { id: string }, _: unknown, entrance: string) {
      this.shown.push([spec.id, entrance]);
      return Promise.resolve();
    }
    leave(on: boolean) { this.left.push(on); }
    dispose() { this.disposed = true; }
    track = () => () => {};
    setPadding() {}
    setFans() {}
    highlightPart() {}
    say() {}
    play() {}
    hurry() {}
  },
}));

import { OpenServer } from "@/pages/welcome/OpenServer";

const start = vi.fn();
const onGreet = vi.fn();
const show = (props = {}) =>
  render(<OpenServer start={start} leaving={false} seen={false} onGreet={onGreet} {...props} />);
const greeting = () => screen.getByRole("heading").closest("[data-on]")!;
const scene = async () => {
  await waitFor(() => expect(screen.getByRole("group")).toBeTruthy());
  return stages.made[0];
};

beforeEach(() => {
  vi.clearAllMocks();
  stages.broken = false;
  stages.made = [];
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  Element.prototype.animate = vi.fn(() => ({ finished: Promise.resolve() })) as never;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (Element.prototype as { animate?: unknown }).animate;
});

describe("the welcome page", () => {
  it("gives the title only once the server is in its place", async () => {
    show();
    const stage = await scene();
    expect(stage.shown).toEqual([["poweredge-r720", "first"]]);
    expect(greeting()).toHaveAttribute("inert");
    act(() => stage.moment({ rise: 0.5, shown: 0 }));
    expect(greeting()).toHaveAttribute("inert");
    act(() => stage.moment({ rise: 0.8, shown: 0 }));
    expect(greeting()).not.toHaveAttribute("inert");
    expect(onGreet).toHaveBeenCalledOnce();
  });

  it("does without the server where there is no 3D", async () => {
    stages.broken = true;
    show();
    await waitFor(() => expect(greeting()).not.toHaveAttribute("inert"));
    await userEvent.click(screen.getByRole("button", { name: /get started/i }));
    expect(start).toHaveBeenCalledOnce();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("does not wait for ever", () => {
    vi.useFakeTimers();
    show();
    expect(greeting()).toHaveAttribute("inert");
    act(() => vi.advanceTimersByTime(9000));
    expect(greeting()).not.toHaveAttribute("inert");
  });

  it("goes on to the next server by itself, until one is chosen", async () => {
    show();
    const stage = await scene();
    act(() => stage.moment({ rise: 1, shown: 1 }));
    const time = () => document.querySelector(".setup-time");
    // jsdom has no AnimationEvent, so React listens for the old name.
    fireEvent(time()!, new Event("webkitAnimationEnd", { bubbles: true }));
    await waitFor(() => expect(stage.shown.at(-1)).toEqual(["proliant-dl380-gen9", "next"]));

    await userEvent.click(screen.getByRole("button", { name: "PowerEdge R770" }));
    await waitFor(() => expect(stage.shown.at(-1)).toEqual(["poweredge-r770", "next"]));
    expect(time()).toBeNull();
    expect(screen.getByRole("button", { name: "PowerEdge R770" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Go through the servers" }));
    expect(time()).not.toBeNull();
  });

  it("is all there at once for who comes back, and nothing moves by itself with reduced motion", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    const { unmount } = show({ seen: true });
    expect(greeting()).not.toHaveAttribute("inert");
    const stage = await scene();
    expect(stage.shown).toEqual([["poweredge-r720", "none"]]);
    expect(document.querySelector(".setup-time")).toBeNull();
    expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
    unmount();
    expect(stage.disposed).toBe(true);
  });

  it("can be left and come back to", async () => {
    const { rerender } = show({ seen: true });
    const stage = await scene();
    rerender(<OpenServer start={start} leaving seen onGreet={onGreet} />);
    expect(greeting()).toHaveAttribute("inert");
    rerender(<OpenServer start={start} leaving={false} seen onGreet={onGreet} />);
    expect(greeting()).not.toHaveAttribute("inert");
    expect(stage.left).toEqual([false, true, false]);
  });
});
