import type { TFunction } from "i18next";
import { toast } from "sonner";
import { post } from "@/api/client";
import { accepted, Refusal, refusalText } from "@/lib/refusal";
import { usePowerStore } from "@/stores/power-store";

export type PowerAction = "on" | "soft" | "off" | "reset" | "cycle";

export const POWER_LABEL: Record<PowerAction, string> = {
  on: "power.on",
  soft: "power.softOff",
  off: "power.hardOff",
  reset: "power.reset",
  cycle: "power.cycle",
};

/** Sends a power command; throws when it is refused or does not get through. */
export async function requestPower(serverId: string, action: PowerAction) {
  await accepted(post(`/api/modules/power/${serverId}/command`, { action }));
  // After a clean shutdown the server stays on for a while, or for good: its next reading says so.
  if (action === "soft") return;
  // Shown at once; the server broadcasts the confirmed state shortly after.
  usePowerStore.getState().setStatus(serverId, { status: action === "off" ? "off" : "on" });
}

/** Why a command failed, in the server's words when it gave any. */
export const commandError = (t: TFunction, e: unknown) =>
  refusalText(e, t(e instanceof Refusal ? "power.commandFailed" : "power.connectionError"));

/** Sends a power command and tells the user how it went. */
export async function sendPowerCommand(t: TFunction, serverId: string, action: PowerAction) {
  try {
    await requestPower(serverId, action);
    toast.success(t("power.executed", { action: t(POWER_LABEL[action]) }));
  } catch (e) {
    toast.error(commandError(t, e));
  }
}
