import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("@/api/client", () => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(() => Promise.resolve({})),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

import { get, post } from "@/api/client";
import { toast } from "sonner";
import {
  RecentEventsHeaderActions,
  RecentEventsWidget,
} from "@/modules/sel/widgets/RecentEventsWidget";
import { useConnectionStore } from "@/stores/connection-store";
import { useServerStore } from "@/stores/server-store";

const event = (id: string, severity: string) => ({
  event_id: id,
  timestamp: "01/15/2026 08:30:00",
  sensor_name: `Sensor ${id}`,
  event_type: "Fan",
  description: "Lower critical",
  severity,
});
const log = (events: unknown[], counts = {}, read_at: string | null = "2026-01-15T08:31:00Z") => ({
  events,
  counts,
  read_at,
});

beforeEach(() => {
  vi.clearAllMocks();
  useConnectionStore.setState({ wsStatus: "connected" });
});
afterEach(() => {
  cleanup();
  useServerStore.setState({ contextServerId: null });
});

describe("Recent events", () => {
  it("lists the events and counts the problems of the whole log", async () => {
    vi.mocked(get).mockResolvedValue(log([event("2", "info"), event("1", "critical")], { critical: 7, info: 40 }));
    const { container } = render(<RecentEventsWidget serverId="s1" />);
    await screen.findByText("Sensor 2");
    expect(container.querySelectorAll("li")).toHaveLength(2);
    expect(container.textContent).toMatch(/(Critical|severityCritical)7/);
  });

  it("says the log was read and is empty, not that it is unknown", async () => {
    vi.mocked(get).mockResolvedValue(log([]));
    render(<RecentEventsWidget serverId="s1" />);
    expect(await screen.findByText(/No problems in the log|eventsNoProblems/)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers to read a log never read, and says why when the server refuses", async () => {
    vi.mocked(get).mockResolvedValue(log([], {}, null));
    vi.mocked(post).mockResolvedValue({ success: false, error: "BMC unreachable" });
    render(<RecentEventsWidget serverId="s1" />);
    await userEvent.setup().click(await screen.findByRole("button", { name: /Read now|eventsReadNow/ }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("BMC unreachable"));
  });

  it("opens the full log on the server it shows", async () => {
    useServerStore.setState({ contextServerId: "s1" });
    render(
      <MemoryRouter initialEntries={["/"]}>
        <RecentEventsHeaderActions serverId="s2" />
        <Routes>
          <Route path="/sel" element={<p>log page</p>} />
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.setup().click(screen.getByRole("button"));
    expect(screen.getByText("log page")).toBeTruthy();
    expect(useServerStore.getState().contextServerId).toBe("s2");
  });
});
