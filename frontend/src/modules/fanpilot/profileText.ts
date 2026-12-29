import type { TFunction } from "i18next";
import type { FanSetting } from "@/modules/fanpilot/fanGroups";

/** The built-in profiles are stored in English; these map the stored text to its translation. */
const NAMES = new Map([
  ["Silent", "fanpilot.presetName.silent"],
  ["Balanced", "fanpilot.presetName.balanced"],
  ["Performance", "fanpilot.presetName.performance"],
  ["Full Speed", "fanpilot.presetName.fullSpeed"],
]);

const DESCRIPTIONS = new Map([
  ["Prioritize low noise", "fanpilot.presetDesc.silent"],
  ["Good compromise between noise and cooling", "fanpilot.presetDesc.balanced"],
  ["Prioritize cooling", "fanpilot.presetDesc.performance"],
  ["Always 100%", "fanpilot.presetDesc.fullSpeed"],
  ["Custom profile", "fanpilot.presetDesc.custom"],
]);

/** Display name of a fan profile: translated for the built-in ones, as typed for the others. */
export function profileName(t: TFunction, name: string): string {
  const key = NAMES.get(name);
  return key ? t(key) : name;
}

/** What some fans follow, in a word: "Balanced" or "40%". */
export function settingText(t: TFunction, setting: FanSetting, profiles: { id: string; name: string }[]): string {
  if ("speed" in setting) return `${setting.speed}%`;
  return profileName(t, profiles.find((p) => p.id === String(setting.profile_id))?.name ?? "—");
}

export function profileDescription(t: TFunction, description: string): string {
  const key = DESCRIPTIONS.get(description);
  return key ? t(key) : description;
}
