import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** The HTTPS switch shows what is stored, so an HTTPS that is on can be turned off. */

vi.mock("@/api/client", () => ({
  get: vi.fn(),
  post: vi.fn(() => Promise.resolve({ success: true })),
  put: vi.fn(() => Promise.resolve({ success: true })),
}));

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { get, put } from "@/api/client";
import { toast } from "sonner";
import { SystemSection } from "@/pages/settings/SystemSection";
import { SettingsContext, type SettingsCtx } from "@/pages/settings/SettingsContext";

const ctx: SettingsCtx = {
  online: true,
  offlineTip: undefined,
  certPath: "",
  setCertPath: () => {},
  keyPath: "",
  setKeyPath: () => {},
  appVersion: null,
};

async function renderWithHttpsOn() {
  render(
    <SettingsContext.Provider value={ctx}>
      <SystemSection headingRef={null} />
    </SettingsContext.Provider>,
  );
  const https = screen.getByRole("switch");
  await waitFor(() => expect(https.getAttribute("aria-checked")).toBe("true"));
  return https;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(get).mockImplementation((path: string) =>
    Promise.resolve(
      path === "/api/system/https"
        ? { success: true, https: true, cert_path: "server.crt", key_path: "server.key" }
        : { success: false },
    ),
  );
});

afterEach(() => {
  cleanup();
});

describe("SystemSection HTTPS", () => {
  it("starts from the stored value and can be turned off", async () => {
    const user = userEvent.setup();
    const https = await renderWithHttpsOn();
    await user.click(https);
    await waitFor(() => expect(put).toHaveBeenCalledWith("/api/system/https", { https: false }));
    await waitFor(() => expect(https.getAttribute("aria-checked")).toBe("false"));
  });

  it("stays as it was when the server could not save it", async () => {
    vi.mocked(put).mockResolvedValueOnce({ success: false, error: "read-only file" });
    const user = userEvent.setup();
    const https = await renderWithHttpsOn();
    await user.click(https);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("read-only file"));
    expect(https.getAttribute("aria-checked")).toBe("true");
  });
});
