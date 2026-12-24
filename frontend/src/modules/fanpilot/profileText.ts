import type { TFunction } from "i18next";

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

export function profileDescription(t: TFunction, description: string): string {
  const key = DESCRIPTIONS.get(description);
  return key ? t(key) : description;
}
