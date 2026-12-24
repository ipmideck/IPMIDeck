import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from "lucide-react";

export interface SELEvent {
  event_id: string;
  timestamp: string;
  sensor_name: string;
  event_type: string;
  description: string;
  severity: string;
}

/** Severity is never conveyed by colour alone: each one has its own shape and its own word. */
export const SEVERITY: Record<
  string,
  { icon: LucideIcon; badge: string; tone: string; labelKey: string }
> = {
  critical: {
    icon: AlertOctagon,
    badge: "bg-danger/10 text-danger",
    tone: "text-danger",
    labelKey: "sel.severityCritical",
  },
  warning: {
    icon: AlertTriangle,
    badge: "bg-warning/10 text-warning",
    tone: "text-warning",
    labelKey: "sel.severityWarning",
  },
  info: {
    icon: Info,
    badge: "bg-info/10 text-info",
    tone: "text-info",
    labelKey: "sel.severityInfo",
  },
};
