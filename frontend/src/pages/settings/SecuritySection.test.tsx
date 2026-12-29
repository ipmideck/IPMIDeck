import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * Turning the login on. With an account its current password is enough, and another name or
 * password can be chosen on the way. Without one there is no password to ask for: demanding it
 * would lock the operator out of a form they must be able to submit.
 */

vi.mock("@/api/client", () => ({
  get: vi.fn(() => Promise.resolve({})),
  post: vi.fn(() => Promise.resolve({ success: true })),
  put: vi.fn(() => Promise.resolve({ success: true })),
  del: vi.fn(() => Promise.resolve({ success: true })),
  setUnauthorizedHandler: vi.fn(),
  api: vi.fn(() => Promise.resolve({})),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  },
}));

import { post } from "@/api/client";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { SecuritySection } from "@/pages/settings/SecuritySection";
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

/** Renders the page with the login off, for the given account state, and opens the form. */
async function renderSection(hasUser: boolean) {
  useAuthStore.setState({
    authEnabled: false,
    authenticated: false,
    hasUser,
    username: hasUser ? "olduser" : null,
  });
  render(
    <SettingsContext.Provider value={ctx}>
      <SecuritySection headingRef={null} />
    </SettingsContext.Provider>
  );
  // No empty boxes until the operator asks to turn the login on.
  expect(document.querySelector("input")).toBeNull();
  await userEvent.click(enableButton());
}

/** The current-password input, identified by its label i18n key. */
function currentPasswordInput(): HTMLElement | null {
  return screen.queryByLabelText(/settings\.currentPasswordPlaceholder|current password/i);
}

/** The username input, identified by its label i18n key. */
function usernameInput(): HTMLElement {
  return screen.getByLabelText(/settings\.secUsernamePlaceholder|username/i);
}

/** The NEW-password input, identified by its label i18n key. */
function newPasswordInput(): HTMLElement {
  return screen.getByLabelText(/^(settings\.secPasswordPlaceholder|new password)$/i);
}

/** The confirm-new-password input, identified by its label i18n key. */
function confirmPasswordInput(): HTMLElement {
  return screen.getByLabelText(/settings\.secConfirmNewPasswordPlaceholder|confirm new password/i);
}

/** Opens the fields for another name or password. */
async function openNewLogin() {
  await userEvent.click(screen.getByRole("button", { name: /settings\.changeLogin|change username/i }));
}

function enableButton(): HTMLElement {
  return screen.getByRole("button", { name: /settings\.enableAuth|enable/i });
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("SecuritySection: the Current password field", () => {
  it("renders the Current password input when an account already exists", async () => {
    await renderSection(true);
    expect(currentPasswordInput()).not.toBeNull();
  });

  it("asks for the current password alone, and sends nothing else", async () => {
    const user = userEvent.setup();
    vi.mocked(post).mockResolvedValueOnce({ success: true, username: "olduser" });
    await renderSection(true);
    expect(document.querySelectorAll("input").length).toBe(1);

    await user.type(currentPasswordInput()!, "the-current-password{Enter}");

    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(vi.mocked(post).mock.calls[0]).toEqual([
      "/api/auth/configure",
      { current_password: "the-current-password" },
    ]);
    await waitFor(() => expect(useAuthStore.getState().authEnabled).toBe(true));
    expect(useAuthStore.getState().username).toBe("olduser");
  });

  it("changes only what is typed, and forgets it when the fields are closed", async () => {
    const user = userEvent.setup();
    await renderSection(true);
    await user.type(currentPasswordInput()!, "the-current-password");
    await openNewLogin();
    await user.type(usernameInput(), "newadmin");
    await user.click(enableButton());
    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(vi.mocked(post).mock.calls[0][1]).toEqual({
      username: "newadmin",
      current_password: "the-current-password",
    });

    cleanup();
    vi.clearAllMocks();
    await renderSection(true);
    await user.type(currentPasswordInput()!, "the-current-password");
    await openNewLogin();
    await user.type(newPasswordInput(), "typed-then-hidden");
    await openNewLogin();
    await user.click(enableButton());
    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(vi.mocked(post).mock.calls[0][1]).toEqual({ current_password: "the-current-password" });
  });

  it("does not send a new password that was not repeated", async () => {
    const user = userEvent.setup();
    await renderSection(true);
    await user.type(currentPasswordInput()!, "the-current-password");
    await openNewLogin();
    await user.type(newPasswordInput(), "new-password-value");
    await user.click(enableButton());
    expect(toast.error).toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
  });

  it("blocks submission and toasts when an account exists and the field is empty", async () => {
    const user = userEvent.setup();
    await renderSection(true);
    await openNewLogin();

    // Fields are addressed by label, never by position: the form's field
    // ORDER is a UX decision that has already changed once, and a positional
    // lookup silently types into the wrong box when it does.
    await user.type(usernameInput(), "newadmin");
    await user.type(newPasswordInput(), "new-password-value");
    await user.type(confirmPasswordInput(), "new-password-value");
    // The Current password field is deliberately left empty.

    await user.click(enableButton());

    expect(toast.error).toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
  });

  it("sends current_password when an account exists and the field is filled", async () => {
    const user = userEvent.setup();
    await renderSection(true);
    await openNewLogin();

    await user.type(usernameInput(), "newadmin");
    await user.type(newPasswordInput(), "new-password-value");
    await user.type(confirmPasswordInput(), "new-password-value");
    await user.type(currentPasswordInput()!, "the-current-password");

    await user.click(enableButton());

    await waitFor(() => expect(post).toHaveBeenCalled());
    const [url, body] = vi.mocked(post).mock.calls[0] as [string, Record<string, unknown>];
    expect(url).toBe("/api/auth/configure");
    expect(body.current_password).toBe("the-current-password");
    expect(body.username).toBe("newadmin");
  });

  it("does NOT render the field, and does NOT block, when there is no account", async () => {
    const user = userEvent.setup();
    await renderSection(false);

    // The single approved field must be absent — an account-less instance has no
    // current password, and demanding one would make enabling auth impossible.
    expect(currentPasswordInput()).toBeNull();

    // Only the two new-password fields exist here — no current password to ask for.
    expect(document.querySelectorAll('input[type="password"]').length).toBe(2);
    await user.type(usernameInput(), "firstadmin");
    await user.type(newPasswordInput(), "first-password-value");
    await user.type(confirmPasswordInput(), "first-password-value");

    await user.click(enableButton());

    await waitFor(() => expect(post).toHaveBeenCalled());
    const [url, body] = vi.mocked(post).mock.calls[0] as [string, Record<string, unknown>];
    expect(url).toBe("/api/auth/configure");
    expect(body).not.toHaveProperty("current_password");
  });
});
