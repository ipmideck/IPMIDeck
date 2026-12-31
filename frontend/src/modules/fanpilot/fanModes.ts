import { Cpu, Fan, Layers, SlidersHorizontal, type LucideIcon } from "lucide-react";

export type FanMode = "auto" | "manual" | "fanpilot" | "groups";

/** Who sets the fan speed. The description is the button's tooltip. */
export const FAN_MODES: { mode: FanMode; labelKey: string; descKey: string; icon: LucideIcon }[] = [
  { mode: "auto", labelKey: "fanpilot.modeAuto", descKey: "fanpilot.modeAutoDesc", icon: Cpu },
  { mode: "manual", labelKey: "fanpilot.modeManual", descKey: "fanpilot.modeManualDesc", icon: SlidersHorizontal },
  { mode: "fanpilot", labelKey: "fanpilot.modeFanpilot", descKey: "fanpilot.modeFanpilotDesc", icon: Fan },
  { mode: "groups", labelKey: "fanpilot.modeGroups", descKey: "fanpilot.modeGroupsDesc", icon: Layers },
];
