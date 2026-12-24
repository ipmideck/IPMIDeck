import type { TFunction } from "i18next";

/** The backend names its modules and widgets in English only; these point to the translations. */
const MODULE_NAME_KEY: Record<string, string> = {
  sensors: "modules.sensorsName",
  power: "widget.titlePowerControl",
  sel: "nav.sel",
  fru: "nav.fru",
};

/** A widget is called in the catalog what its own title bar calls it once added. */
const WIDGET_NAME_KEY: Record<string, string> = {
  "sensors-metric": "widget.titleSensor",
  "sensors-chart": "widget.titleChart",
  "sensors-voltages": "widget.titleVoltages",
  "sensors-servers": "widget.titleAllServers",
  "sel-recent": "widget.titleRecentEvents",
  "power-status": "widget.titlePower",
  "power-controls": "widget.titlePowerControl",
  "power-stats": "widget.titlePowerStats",
  "power-energy-cost": "widget.titleEnergyCost",
  "power-psu-redundancy": "widget.titlePsuRedundancy",
  "fanpilot-status": "widget.titleFanpilot",
};

/** Module name in the interface language, or the backend's own name for one not listed here. */
export function moduleName(t: TFunction, id: string, fallback: string): string {
  const key = MODULE_NAME_KEY[id];
  return key ? t(key) : fallback;
}

export function widgetName(t: TFunction, id: string, fallback: string): string {
  const key = WIDGET_NAME_KEY[id];
  return key ? t(key) : fallback;
}
