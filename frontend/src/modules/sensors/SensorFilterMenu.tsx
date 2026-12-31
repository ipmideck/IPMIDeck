import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { unitLabel } from "@/modules/sensors/sensorUtils";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";

/**
 * Multi-select "which sensors to show" menu. Toggling a row persists immediately and the menu
 * stays open so several can be flipped at once.
 *
 * Shared by SensorChart (series visibility) and VoltagesWidget (voltage visibility).
 */
export function SensorFilterMenu({
  anchorRef,
  allSensors,
  hiddenSet,
  readings,
  onToggle,
  onAll,
  onClose,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  allSensors: string[];
  hiddenSet: Set<string>;
  readings: Record<string, { value: number | null; unit: string } | undefined> | undefined;
  onToggle: (name: string) => void;
  onAll: (show: boolean) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const allHidden = allSensors.every((s) => hiddenSet.has(s));

  return (
    <AnchoredMenu
      anchorRef={anchorRef}
      onClose={onClose}
      minWidth={240}
      role="group"
      aria-label={t("widget.chooseSensorsToShow")}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">{t("widget.showSensors")}</span>
        <button
          type="button"
          onClick={() => onAll(allHidden)}
          className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {allHidden ? t("widget.showAll") : t("widget.hideAll")}
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto py-1">
        {allSensors.map((name) => {
          const visible = !hiddenSet.has(name);
          const r = readings?.[name];
          return (
            <button
              key={name}
              type="button"
              role="checkbox"
              aria-checked={visible}
              onClick={() => onToggle(name)}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-muted"
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                  visible ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/60"
                )}
              >
                {visible && <Check className="h-3 w-3" />}
              </span>
              <span className="flex-1 truncate">{name}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {r?.value != null ? `${formatNumber(r.value)} ${unitLabel(r.unit)}` : "—"}
              </span>
            </button>
          );
        })}
      </div>
    </AnchoredMenu>
  );
}
