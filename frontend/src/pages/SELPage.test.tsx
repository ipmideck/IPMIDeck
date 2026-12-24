import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

/** The event log never claims something the server did not say. */

vi.mock("@/api/client", () => ({
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock("@/components/layout/Header", () => ({
  Header: ({ children }: { children?: React.ReactNode }) => <header>{children}</header>,
}));

import { get, post } from "@/api/client";
import { toast } from "sonner";
import SELPage from "@/pages/SELPage";
import { useConnectionStore } from "@/stores/connection-store";
import { useServerStore } from "@/stores/server-store";

const event = {
  event_id: "1",
  timestamp: "05/01/2026 10:00:00",
  sensor_name: "Fan 3 RPM",
  event_type: "Fan",
  description: "Lower critical",
  severity: "info",
};

function renderPage() {
  return render(
    <MemoryRouter>
      <SELPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(get).mockResolvedValue({ events: [event] });
  useConnectionStore.setState({ wsStatus: "connected" });
  useServerStore.setState({ contextServerId: "s1" });
});

afterEach(() => {
  cleanup();
  useServerStore.setState({ contextServerId: null });
});

describe("SELPage", () => {
  it("does not announce a refresh the server refused", async () => {
    vi.mocked(post).mockResolvedValue({ success: false, error: "BMC unreachable" });
    const user = userEvent.setup();
    renderPage();
    await screen.findAllByText("Fan 3 RPM");
    await user.click(screen.getByRole("button", { name: /sel\.refresh|refresh/i }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("BMC unreachable"));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("says nothing matches the filter, not that the log is empty", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findAllByText("Fan 3 RPM");
    await user.selectOptions(screen.getByRole("combobox"), "critical");
    expect(screen.queryByText(/sel\.emptyTitle|no events logged/i)).toBeNull();
    await user.click(screen.getByRole("button", { name: /sel\.showAll|show all/i }));
    expect(screen.getAllByText("Fan 3 RPM").length).toBeGreaterThan(0);
  });

  it("clears the previous server's events as soon as another one is chosen", async () => {
    renderPage();
    await screen.findAllByText("Fan 3 RPM");
    vi.mocked(get).mockReturnValue(new Promise(() => {}));
    act(() => useServerStore.setState({ contextServerId: "s2" }));
    expect(screen.queryByText("Fan 3 RPM")).toBeNull();
    expect(screen.queryByText(/sel\.emptyTitle|no events logged/i)).toBeNull();
  });
});
