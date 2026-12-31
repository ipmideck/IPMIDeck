import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** The Telegram settings: from the token to the chat, the choices, and what is never shown. */

vi.mock("@/api/client", () => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import i18n from "@/i18n";
import { del, get, post, put } from "@/api/client";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useLanguageStore } from "@/stores/language-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { SettingsContext, type SettingsCtx } from "@/pages/settings/SettingsContext";
import { TelegramSettings } from "@/pages/settings/TelegramSettings";

const URL = "/api/notifications/telegram";
const EMPTY = {
  success: true,
  configured: false,
  error: null,
  enabled: true,
  bot: "",
  chat_id: "",
  chat_name: "",
  kinds: { temperature: true, sensors: true, connection: true, fans: true, events: true, power: true },
  warnings: true,
  servers: null as string[] | null,
};
const WITH_BOT = { ...EMPTY, configured: true, bot: "test_deck_bot" };
const READY = { ...WITH_BOT, chat_id: "42", chat_name: "Sam" };

async function show(state: typeof EMPTY) {
  vi.mocked(get).mockResolvedValue(state);
  render(
    <SettingsContext.Provider value={{ online: true, offlineTip: undefined } as SettingsCtx}>
      <TelegramSettings />
    </SettingsContext.Provider>,
  );
  await waitFor(() => expect(get).toHaveBeenCalledWith(URL));
  return userEvent.setup();
}
const lastPut = () => vi.mocked(put).mock.lastCall?.[1] as Record<string, unknown>;

beforeEach(() => {
  vi.resetAllMocks();
  useServerStore.setState({
    servers: [{ id: "a", name: "Rack 1" }, { id: "b", name: "Rack 2" }] as Server[],
  });
});
afterEach(cleanup);

describe("Telegram settings", () => {
  it("asks for the token first, and forgets it once saved", async () => {
    const user = await show(EMPTY);
    const field = await screen.findByLabelText("Bot token");
    expect(field).toHaveAttribute("type", "password");
    expect(screen.getByRole("link", { name: "@BotFather" })).toHaveAttribute("href", "https://t.me/BotFather");
    expect(screen.queryByRole("switch")).toBeNull();

    vi.mocked(put).mockResolvedValue(WITH_BOT);
    await user.type(field, "123456789:secret");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(lastPut()).toMatchObject({ token: "123456789:secret" });

    expect(await screen.findByRole("link", { name: "@test_deck_bot" })).toHaveAttribute(
      "href",
      "https://t.me/test_deck_bot",
    );
    expect(document.body.innerHTML).not.toContain("secret");
    await user.click(screen.getByRole("button", { name: "Change token" }));
    expect(screen.getByLabelText("Bot token")).toHaveValue("");
  });

  it("shows the reason Telegram gave and keeps what was typed", async () => {
    const user = await show(EMPTY);
    vi.mocked(put).mockResolvedValue({ success: false, error: "Telegram does not know this bot token" });
    await user.type(await screen.findByLabelText("Bot token"), "wrong");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Telegram does not know this bot token"));
    expect(screen.getByLabelText("Bot token")).toHaveValue("wrong");
  });

  it("only offers the chat that wrote to the bot, and says whose it is", async () => {
    const user = await show(WITH_BOT);
    vi.mocked(post).mockResolvedValue({ success: true, chats: [{ id: "42", name: "Sam", username: "sam_x" }] });
    vi.mocked(put).mockResolvedValue(READY);
    await user.click(await screen.findByRole("button", { name: "Find my chat" }));
    const chat = await screen.findByRole("button", { name: "Sam @sam_x" });
    expect(put).not.toHaveBeenCalled();
    await user.click(chat);
    expect(await screen.findByText("@test_deck_bot writes to Sam")).toBeInTheDocument();
    expect(lastPut()).toMatchObject({ chat_id: "42", chat_name: "Sam" });
  });

  it("lets pick among several chats, or type a number", async () => {
    const user = await show(WITH_BOT);
    vi.mocked(post).mockResolvedValue({
      success: true,
      chats: [{ id: "42", name: "Sam" }, { id: "-1007", name: "Homelab" }],
    });
    await user.click(await screen.findByRole("button", { name: "Find my chat" }));
    expect(put).not.toHaveBeenCalled();
    vi.mocked(put).mockResolvedValue({ success: false, error: "no" });
    await user.click(await screen.findByRole("button", { name: "Homelab -1007" }));
    expect(lastPut()).toMatchObject({ chat_id: "-1007", chat_name: "Homelab" });

    vi.mocked(put).mockResolvedValue({ ...READY, chat_name: "" });
    await user.type(screen.getByLabelText(/number of the chat/i), "42");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("@test_deck_bot writes to 42")).toBeInTheDocument();
  });

  it("sends a test message and reports how it went", async () => {
    const user = await show(READY);
    const button = await screen.findByRole("button", { name: "Send a test message" });
    vi.mocked(post).mockResolvedValueOnce({ success: false, error: "The bot may not write in this chat" });
    await user.click(button);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("The bot may not write in this chat"));
    vi.mocked(post).mockResolvedValueOnce({ success: true });
    await user.click(button);
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
  });

  it("changes one choice at a time", async () => {
    const user = await show(READY);
    vi.mocked(put).mockResolvedValue({ ...READY, kinds: { ...READY.kinds, power: false } });
    await user.click(await screen.findByRole("switch", { name: "Unexpected power on or off" }));
    expect(lastPut()).toMatchObject({ kinds: { power: false } });
    await waitFor(() =>
      expect(screen.getByRole("switch", { name: "Unexpected power on or off" })).not.toBeChecked(),
    );

    vi.mocked(put).mockResolvedValue({ ...READY, servers: ["a", "b"] });
    await user.click(screen.getByRole("switch", { name: "All servers" }));
    expect(lastPut()).toMatchObject({ servers: ["a", "b"] });
    await user.click(await screen.findByRole("switch", { name: "Rack 1" }));
    expect(lastPut()).toMatchObject({ servers: ["b"] });
  });

  it("shows why the last message failed, and removes the bot after a confirmation", async () => {
    const user = await show({ ...READY, error: "No answer from api.telegram.org" as never });
    expect(await screen.findByRole("status")).toHaveTextContent("No answer from api.telegram.org");
    vi.mocked(del).mockResolvedValue(EMPTY);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(del).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(await screen.findByLabelText("Bot token")).toBeInTheDocument();
    expect(del).toHaveBeenCalledWith(URL);
  });
});

describe("the language of the messages", () => {
  afterEach(() => i18n.changeLanguage("en"));

  it("follows the interface, but never before the login", async () => {
    vi.mocked(put).mockResolvedValue({ success: true });
    useAuthStore.setState({ loaded: true, authEnabled: true, authenticated: false });
    useLanguageStore.getState().setLanguage("fr");
    await waitFor(() => expect(i18n.resolvedLanguage).toBe("fr"));
    expect(put).not.toHaveBeenCalled();

    useAuthStore.setState({ authenticated: true });
    useLanguageStore.getState().setLanguage("it");
    await waitFor(() => expect(put).toHaveBeenCalledWith(URL, {}));
    expect(i18n.resolvedLanguage).toBe("it");
  });
});
