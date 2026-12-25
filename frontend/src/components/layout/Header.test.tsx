import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { toast } from "sonner";
import { beforeEach, expect, it, vi } from "vitest";
import "@/i18n";
import { post } from "@/api/client";
import { useAuthStore } from "@/stores/auth-store";
import { Header } from "./Header";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@/api/client", () => ({ get: vi.fn(async () => ({})), put: vi.fn(), post: vi.fn() }));

const logOut = async () => {
  render(<MemoryRouter><Header title="Servers" /></MemoryRouter>);
  await userEvent.click(screen.getByRole("button", { name: "Log out" }));
};

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ loaded: true, authEnabled: true, authenticated: true, hasUser: true });
});

it("says so when the server did not end the session", async () => {
  vi.mocked(post).mockRejectedValue(new TypeError("Failed to fetch"));
  await logOut();
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("Not logged out"));
});

it("says nothing when the session had already ended", async () => {
  vi.mocked(post).mockImplementation(async () => {
    useAuthStore.setState({ authenticated: false });
    throw new Error("API error: 401 Unauthorized");
  });
  await logOut();
  expect(toast.error).not.toHaveBeenCalled();
});
