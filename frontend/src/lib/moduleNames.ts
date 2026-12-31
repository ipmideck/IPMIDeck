import type { TFunction } from "i18next";

/** The backend names its modules in English only; these point to the translations. */
const MODULE_NAME_KEY: Record<string, string> = {
  sensors: "modules.sensorsName",
  power: "widget.titlePowerControl",
  sel: "nav.sel",
  fru: "nav.fru",
};

/** Module name in the interface language, or the backend's own name for one not listed here. */
export function moduleName(t: TFunction, id: string, fallback: string): string {
  const key = MODULE_NAME_KEY[id];
  return key ? t(key) : fallback;
}
