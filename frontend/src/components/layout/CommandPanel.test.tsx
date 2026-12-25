import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { get } from "@/api/client";
import i18n from "@/i18n";
import { useCommandStore } from "@/stores/command-store";
import { CommandPanel } from "./CommandPanel";

vi.mock("@/api/client", () => ({ get: vi.fn() }));

const show = async (result: string, error_message: string) => {
  vi.mocked(get).mockResolvedValue({
    logs: [{
      id: 1, server_id: "a", command_type: "fan_mode", command_detail: "auto", result, error_message,
      timestamp: "2026-01-01 10:00:00",
    }],
  });
  await i18n.changeLanguage("it");
  useCommandStore.setState({ isOpen: true, entries: [] });
  render(<CommandPanel />);
};

afterEach(async () => {
  useCommandStore.setState({ isOpen: false, entries: [] });
  await i18n.changeLanguage("en");
});

it("says in the reader's language that the safety mode has not been applied", async () => {
  await show("failsafe_not_applied", "No answer from the BMC: safety mode not applied yet");
  expect(await screen.findByText(/^Modalità di sicurezza non ancora applicata/)).toBeInTheDocument();
  expect(screen.queryByText(/No answer from the BMC/)).not.toBeInTheDocument();
});

it("shows the BMC's own words as they are", async () => {
  await show("rejected", "rsp=0xd4: Insufficient privilege level");
  expect(await screen.findByText("rsp=0xd4: Insufficient privilege level")).toBeInTheDocument();
});
