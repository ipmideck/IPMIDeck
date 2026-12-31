import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** The fan curve can be edited without a mouse, and never into a curve that cannot be saved. */

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

import { toast } from "sonner";
import { CurveEditor, type CurvePoint } from "@/modules/fanpilot/CurveEditor";

let latest: CurvePoint[] = [];

function Harness({ start }: { start: CurvePoint[] }) {
  const [points, setPoints] = useState(start);
  latest = points;
  return <CurveEditor points={points} onChange={setPoints} currentTemp={null} />;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CurveEditor", () => {
  it("moves the focused point with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Harness start={[{ temp: 30, speed: 20 }, { temp: 60, speed: 50 }]} />);
    screen.getAllByRole("slider")[1].focus();
    await user.keyboard("{ArrowRight}{ArrowUp}{Shift>}{ArrowUp}{/Shift}");
    expect(latest).toEqual([{ temp: 30, speed: 20 }, { temp: 61, speed: 56 }]);
  });

  it("keeps a point between its neighbours", async () => {
    const user = userEvent.setup();
    render(<Harness start={[{ temp: 58, speed: 20 }, { temp: 60, speed: 50 }]} />);
    screen.getAllByRole("slider")[1].focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(latest.map((p) => p.temp)).toEqual([58, 59]);
  });

  it("removes a point from the list, but never leaves fewer than two", async () => {
    const user = userEvent.setup();
    render(
      <Harness
        start={[{ temp: 30, speed: 20 }, { temp: 50, speed: 40 }, { temp: 70, speed: 80 }]}
      />,
    );
    await user.click(screen.getAllByRole("button")[1]);
    expect(latest.map((p) => p.temp)).toEqual([30, 70]);

    await user.click(screen.getAllByRole("button")[0]);
    expect(latest).toHaveLength(2);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
