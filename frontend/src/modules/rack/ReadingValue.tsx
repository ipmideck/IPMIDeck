import { AlertOctagon, AlertTriangle, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

/** A reading out of range, as a colour, a shape and a word. In range it is just a number. */
const OUT_OF_RANGE: Record<string, { Icon: LucideIcon; tone: string; edge: string; labelKey: string }> = {
  warning: { Icon: AlertTriangle, tone: "text-warning", edge: "border-warning", labelKey: "widget.statusWarning" },
  critical: { Icon: AlertOctagon, tone: "text-danger", edge: "border-danger", labelKey: "widget.statusCritical" },
};

/** The border of a label over the picture, when its reading is out of range. */
export const edgeOf = (status: string | null | undefined) => (status ? OUT_OF_RANGE[status]?.edge : undefined);

/** A reading in the colour of its state, the same as in the dashboard. */
export function ReadingValue({ status, className, children }: {
  status: string | null | undefined;
  className?: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const state = status ? OUT_OF_RANGE[status] : undefined;
  return (
    <span className={cn("inline-flex items-center gap-1", state?.tone, className)}>
      {state && <state.Icon className="h-3.5 w-3.5 shrink-0" role="img" aria-label={t(state.labelKey)} />}
      {children}
    </span>
  );
}
