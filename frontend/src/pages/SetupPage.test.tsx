import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

/**
 * The one question the setup wizard asks about the network.
 *
 * It has to be pre-ticked (the operator is offered the choice, not made to hunt for it), it has
 * to record the answer, and — critically — a failure to record it must not strand someone on
 * this step. That last property is what this file is really guarding.
 */

vi.mock("@/api/client", () => ({
  get: vi.fn(() => Promise.resolve({ servers: [] })),
  post: vi.fn(() => Promise.resolve({ success: true })),
  put: vi.fn(() => Promise.resolve({ success: true })),
  del: vi.fn(() => Promise.resolve({ success: true })),
  setUnauthorizedHandler: vi.fn(),
  api: vi.fn(() => Promise.resolve({})),
}));

vi.mock("sonner", () => ({
  toast: { warning: vi.fn(), error: vi.fn(), success: vi.fn(), info: vi.fn() },
}));

// There is no 3D here: the welcome page has to do without.
vi.mock("@/modules/rack/welcomeStage", () => ({
  WelcomeStage: class {
    constructor() {
      throw new Error("no 3D");
    }
  },
}));

import { get, post, put } from "@/api/client";
import { toast } from "sonner";
import SetupPage from "@/pages/SetupPage";
import { useAuthStore } from "@/stores/auth-store";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useServerStore } from "@/stores/server-store";

function renderWizardAtAuthStep() {
  const view = render(
    <MemoryRouter>
      <SetupPage />
    </MemoryRouter>,
  );
  // Step 0 is the welcome screen; the question lives on the step after it.
  return view;
}

async function goToAuthStep(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /setup\.getStarted|get started/i }));
}

function checkbox(): HTMLInputElement {
  return document.getElementById("setup-update-checks") as HTMLInputElement;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion"),
    addEventListener() {},
    removeEventListener() {},
  }));
  useAuthStore.setState({ hasUser: false });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the setup wizard's update question", () => {
  it("is asked on the existing step, not on a step of its own", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    // The same screen still carries the account decision — no extra step was inserted.
    expect(screen.getByRole("button", { name: /require login/i })).toBeTruthy();
    expect(checkbox()).toBeTruthy();
  });

  it("is pre-ticked", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    expect(checkbox().checked).toBe(true);
  });

  it("has a label that toggles it, so it is operable without a pointer", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    const box = checkbox();
    await user.click(screen.getByLabelText(/setup\.auth\.updateChecksLabel|check for new/i));
    expect(box.checked).toBe(false);
  });

  it("records the answer once the account decision goes through", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await user.click(screen.getByText(/setup\.auth\.noTitle|open access/i));
    await user.click(screen.getByRole("button", { name: /common\.continue|continue/i }));
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith("/api/updates/consent", { enabled: true }),
    );
  });

  it("records a declined answer as declined", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await user.click(screen.getByLabelText(/setup\.auth\.updateChecksLabel|check for new/i));
    await user.click(screen.getByText(/setup\.auth\.noTitle|open access/i));
    await user.click(screen.getByRole("button", { name: /common\.continue|continue/i }));
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith("/api/updates/consent", { enabled: false }),
    );
  });

  it("does not strand the operator when the preference cannot be saved", async () => {
    (put as unknown as { mockRejectedValueOnce: (e: Error) => void }).mockRejectedValueOnce(
      new Error("write failed"),
    );
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await user.click(screen.getByText(/setup\.auth\.noTitle|open access/i));
    await user.click(screen.getByRole("button", { name: /common\.continue|continue/i }));
    // The wizard moved on to the add-server step regardless: the vendor selector only exists
    // on that step.
    await waitFor(() => expect(screen.getByLabelText("Vendor")).toBeTruthy());
  });

  async function answerAndContinue(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByText(/setup\.auth\.noTitle|open access/i));
    await user.click(screen.getByRole("button", { name: /common\.continue|continue/i }));
  }

  it("tells the operator when the answer could not be saved", async () => {
    // Nothing is stored in that case, so no unattended check will run whatever the box showed.
    (put as unknown as { mockRejectedValueOnce: (e: Error) => void }).mockRejectedValueOnce(
      new Error("API error: 500 Internal Server Error"),
    );
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await answerAndContinue(user);
    await waitFor(() => expect(toast.warning).toHaveBeenCalledTimes(1));
  });

  // The route does not exist then, and there is nothing to record. What the server actually
  // answers is 405: the page fallback still matches the path, for GET only. A 404 means the
  // same thing and is covered too.
  it.each([["405 Method Not Allowed"], ["404 Not Found"]])(
    "says nothing when update checks are switched off in the configuration (%s)",
    async (status) => {
      (put as unknown as { mockRejectedValueOnce: (e: Error) => void }).mockRejectedValueOnce(
        new Error(`API error: ${status}`),
      );
      const user = userEvent.setup();
      renderWizardAtAuthStep();
      await goToAuthStep(user);
      await answerAndContinue(user);
      await waitFor(() => expect(screen.getByLabelText("Vendor")).toBeTruthy());
      expect(toast.warning).not.toHaveBeenCalled();
    },
  );

  // The server refuses in the body, with a 200: the wizard must not take that for a yes.
  it("stays on the server step when the server is refused", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await answerAndContinue(user);
    await waitFor(() => expect(screen.getByLabelText("Vendor")).toBeTruthy());

    vi.mocked(post).mockResolvedValueOnce({ success: false, error: "Invalid host" });
    await user.type(screen.getByLabelText(/setup\.server\.name|server name/i), "Lab");
    await user.type(screen.getByLabelText(/setup\.server\.host|host/i), "not a host");
    await user.click(screen.getByRole("button", { name: /setup\.server\.addServer|add server/i }));

    expect((await screen.findByRole("alert")).textContent).toContain("Invalid host");
    expect(screen.queryByText(/setup\.done\.title/)).toBeNull();
    expect(screen.getByLabelText("Vendor")).toBeTruthy();
  });

  it("stays on the account step when the account is refused", async () => {
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    vi.mocked(post).mockResolvedValueOnce({ success: false, error: "User already exists" });
    await user.type(screen.getByLabelText(/setup\.auth\.usernamePlaceholder|username/i), "admin");
    const [first, second] = Array.from(
      document.querySelectorAll<HTMLInputElement>('input[type="password"]'),
    );
    await user.type(first, "a-password-value");
    await user.type(second, "a-password-value");
    await user.click(screen.getByRole("button", { name: /common\.continue|continue/i }));

    expect((await screen.findByRole("alert")).textContent).toContain("User already exists");
    expect(checkbox()).not.toBeNull();
  });

  // A known server sends /setup to the dashboard: publishing it too early hid this step.
  it("shows the last step before the new server reaches the app", async () => {
    useServerStore.setState({ servers: [] });
    useAuthStore.setState({ hasUser: true });
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    await user.type(screen.getByLabelText(/setup\.server\.name|server name/i), "Lab");
    await user.type(screen.getByLabelText(/setup\.server\.host|host/i), "192.0.2.10");
    await user.click(screen.getByRole("button", { name: /setup\.server\.addServer|add server/i }));

    const go = await screen.findByRole("button", { name: /setup\.done\.goToDashboard|dashboard/i });
    expect(useServerStore.getState().servers).toEqual([]);
    vi.mocked(get).mockResolvedValueOnce({ servers: [{ id: "a", name: "Lab" }] });
    await user.click(go);
    await waitFor(() => expect(useServerStore.getState().servers).toHaveLength(1));
  });

  it("lets the operator say which server it is, and keeps the answer with it", async () => {
    useAuthStore.setState({ hasUser: true });
    useRackModelsStore.setState({ chosen: { old: "poweredge-r720" }, hydrated: true });
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    const vendor = screen.getByLabelText("Vendor") as HTMLSelectElement;
    const pick = async (name: RegExp) => {
      await user.click(screen.getByRole("button", { name: /Choose the model|Change/ }));
      await user.click(within(screen.getByRole("dialog")).getByRole("button", { name }));
      expect(screen.queryByRole("dialog")).toBeNull();
    };
    // A drawn server says its own vendor, so nobody is asked for it.
    await pick(/^ProLiant DL380 Gen9/);
    expect(vendor.isConnected).toBe(false);
    expect(screen.getByRole("button", { name: /ProLiant DL380 Gen9/ })).toBeTruthy();

    await pick(/^1U$/);
    expect((screen.getByLabelText("Vendor") as HTMLSelectElement).value).toBe("hpe");
    await user.selectOptions(screen.getByLabelText("Vendor"), "lenovo");
    await user.type(screen.getByLabelText("Model name"), "ThinkSystem SR630");
    await user.type(screen.getByLabelText(/setup\.server\.name|server name/i), "Lab");
    await user.type(screen.getByLabelText(/setup\.server\.host|host/i), "192.0.2.10");
    vi.mocked(post).mockResolvedValueOnce({ success: true, server_id: "new" });
    await user.click(screen.getByRole("button", { name: /setup\.server\.addServer|add server/i }));

    await screen.findByRole("button", { name: /setup\.done\.goToDashboard|dashboard/i });
    expect(vi.mocked(post).mock.calls[0][1]).toMatchObject({ vendor: "lenovo" });
    expect(put).toHaveBeenCalledWith("/api/system/app-config/rack.models", {
      value: JSON.stringify({ old: "poweredge-r720", new: { name: "ThinkSystem SR630", units: 1 } }),
    });
  });

  // The server refuses a second account, so asking for one again would be a dead end.
  it("skips the account step once the account exists, in both directions", async () => {
    useAuthStore.setState({ hasUser: true });
    const user = userEvent.setup();
    renderWizardAtAuthStep();
    await goToAuthStep(user);
    expect(screen.getByLabelText("Vendor")).toBeTruthy();
    expect(checkbox()).toBeNull();
    await user.click(screen.getByRole("button", { name: /common\.back|back/i }));
    expect(screen.getByRole("button", { name: /setup\.getStarted|get started/i })).toBeTruthy();
  });
});
