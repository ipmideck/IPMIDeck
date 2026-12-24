import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import { Power, PowerOff, RotateCcw, RefreshCw, Zap, Settings, LayoutGrid, LineChart as LineChartIcon, HelpCircle } from "lucide-react";
import { useBackendOnline } from "@/stores/connection-store";
import { useServerStore } from "@/stores/server-store";
import { usePowerStore } from "@/stores/power-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { formatCurrency } from "@/lib/currency";
import { usePowerStats, PowerLiveChart, formatKwh } from "@/modules/power/powerShared";
import { POWER_LABEL, sendPowerCommand, type PowerAction } from "@/modules/power/powerCommand";

interface PowerControlsWidgetProps {
  serverId: string;
  /** "compact" = big number + stats + buttons. "chart" = inline stats + live chart + compact buttons. */
  view?: "compact" | "chart";
  /** Persist a view change via WidgetGrid → widget config. */
  onViewChange?: (view: "compact" | "chart") => void;
}

// Destructive actions, only meaningful while the host is running. Labels and the explanation
// shown on hover are resolved via t() in render.
const DESTRUCTIVE = [
  { id: "soft", hintKey: "power.softOffHint", icon: PowerOff },
  { id: "off", hintKey: "power.hardOffHint", icon: PowerOff },
  { id: "reset", hintKey: "power.resetHint", icon: RotateCcw },
  { id: "cycle", hintKey: "power.cycleHint", icon: RefreshCw },
] as const;

const ACTION_BUTTON =
  "flex min-h-(--control-min) flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-7";

export function PowerControlsWidget({ serverId, view = "compact", onViewChange }: PowerControlsWidgetProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const online = useBackendOnline();
  const { live, unit, min, max, totalWh, sensorName } = usePowerStats(serverId);
  // 04-W4-01: power state now comes from the `power_status` WS broadcast (+ snapshot
  // replay on connect) via usePowerStore — no more per-widget REST polling. Default
  // to "unknown" until the snapshot/broadcast arrives (within ~500ms of mount).
  const status = usePowerStore((s) => s.statusByServer[serverId]?.status) ?? "unknown";
  // 04-W2-05 / 04-W2-04: cost row OR "Configure tariff" CTA in the compact view.
  // serverId is a STRING (Decision C) — match Server.id by string equality, no cast.
  const currency = useCurrencyStore((s) => s.currency);
  const locale = i18n.resolvedLanguage || "en";
  const server = useServerStore((s) => s.servers.find((srv) => srv.id === serverId));

  const handleAction = async (action: PowerAction) => {
    if (action !== "on" && confirm !== action) {
      setConfirm(action);
      // Only clears its own question: another action may have been picked in the meantime.
      setTimeout(() => setConfirm((c) => (c === action ? null : c)), 4000);
      return;
    }
    setConfirm(null);
    setLoading(action);
    await sendPowerCommand(t, serverId, action);
    setLoading(null);
  };

  if (!serverId) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">—</div>;
  }

  const isOn = online && status === "on";
  const isOff = online && status === "off";
  const busy = loading !== null || !online;
  const isChart = view === "chart" && sensorName != null;
  // D-04 (consistency with PowerStatusWidget:43): distinct icon SHAPE per state so state
  // never rides on colour alone. Power = on, PowerOff = off, HelpCircle = unknown/offline.
  const StateIcon = isOn ? Power : isOff ? PowerOff : HelpCircle;

  return (
    <div
      className={cn(
        "flex h-full flex-col gap-1.5 overflow-hidden transition-[filter,opacity]",
        !online && "opacity-50 grayscale"
      )}
    >
      {/* Row 1: status only — chrome icons (reset, view toggle) now live in the
          widget card HEADER via PowerControlsHeaderActions (see registry). */}
      <div className="flex shrink-0 items-center gap-2">
        <StateIcon
          className={cn(
            "h-4 w-4 shrink-0",
            isOn ? "text-success" : isOff ? "text-danger" : "text-muted-foreground"
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            "font-mono text-sm font-semibold",
            isOn ? "text-success" : isOff ? "text-danger" : "text-muted-foreground"
          )}
        >
          {!online ? t("power.unknown") : isOn ? t("power.online") : isOff ? t("power.offline") : t("power.unknown")}
        </span>
      </div>

      {/* Body — three branches: chart view (chart fills flex-1), compact view (big number),
          or fallback messaging. */}
      {!online ? (
        <div className="flex min-h-0 flex-1 items-center justify-center text-sm text-muted-foreground">
          {t("power.disconnected")}
        </div>
      ) : isChart && online ? (
        <>
          {/* Inline live + stats row, single line so the chart keeps maximum vertical space */}
          <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div className="flex items-baseline gap-1">
              <Zap className="h-3.5 w-3.5 self-center text-violet-400" />
              <span className="font-mono text-lg font-bold tabular-nums">
                {live != null ? Math.round(live) : "—"}
              </span>
              <span className="text-xs text-muted-foreground">{unit}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
              <span>{t("power.min")} <span className="font-mono text-sm text-foreground">{min != null ? `${Math.round(min)} ${unit}` : "—"}</span></span>
              <span>{t("power.max")} <span className="font-mono text-sm text-foreground">{max != null ? `${Math.round(max)} ${unit}` : "—"}</span></span>
              <span>{t("power.total")} <span className="font-mono text-sm text-foreground">{formatKwh(totalWh)}</span></span>
            </div>
          </div>
          {/* Recharts live chart — fills remaining vertical space */}
          <div className="min-h-0 flex-1">
            <PowerLiveChart serverId={serverId} sensorName={sensorName} />
          </div>
        </>
      ) : live != null ? (
        // Compact view: wattage on the left, session figures and cost on the right. Both wrap
        // instead of overlapping the buttons on a narrow card.
        <div className="flex min-h-0 flex-1 flex-wrap content-center items-center justify-between gap-x-4 gap-y-1">
          <div>
            <div className="flex items-baseline gap-1.5">
              <Zap className="h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
              <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {`${Math.round(live)} ${unit}`}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{t("power.powerDraw")}</span>
          </div>

          <dl className="grid grid-cols-[auto_auto] items-baseline gap-x-2 text-xs text-muted-foreground [&_dd]:font-mono [&_dd]:tabular-nums [&_dd]:text-foreground">
            {sensorName != null && (
              <>
                <dt>{t("power.min")}</dt>
                <dd>{min != null ? `${Math.round(min)} ${unit}` : "—"}</dd>
                <dt>{t("power.max")}</dt>
                <dd>{max != null ? `${Math.round(max)} ${unit}` : "—"}</dd>
                <dt>{t("power.total")}</dt>
                <dd>{formatKwh(totalWh)}</dd>
              </>
            )}
            {server != null &&
              (server.cost_per_kwh != null ? (
                <>
                  <dt>{t("power.cost")}</dt>
                  <dd>{formatCurrency((totalWh / 1000) * server.cost_per_kwh, currency, locale)}</dd>
                </>
              ) : (
                <dt className="col-span-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/settings#server-${server.id}-cost`)}
                    className="inline-flex items-center gap-1 font-medium text-link hover:underline"
                  >
                    <Settings className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {t("power.configureTariff")}
                  </button>
                </dt>
              ))}
          </dl>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center text-sm text-muted-foreground">
          {isOff ? t("power.poweredOff") : t("power.noReading")}
        </div>
      )}

      {/* Actions: one wrapping row in chart mode, so the chart keeps its height; "Power on" on its
          own line above the others in compact mode. */}
      <div className="flex shrink-0 flex-wrap gap-1">
        <button
          type="button"
          onClick={() => handleAction("on")}
          disabled={busy || isOn}
          className={cn(
            ACTION_BUTTON,
            !isChart && "basis-full",
            isOn
              ? "border-border text-muted-foreground"
              : "border-success/40 bg-success/10 text-success hover:bg-success/20"
          )}
        >
          <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t("power.on")}
        </button>
        {DESTRUCTIVE.map((a) => {
          const Icon = a.icon;
          const confirming = confirm === a.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => handleAction(a.id)}
              disabled={busy || isOff}
              title={t(a.hintKey)}
              className={cn(
                ACTION_BUTTON,
                !isChart && "basis-[40%]",
                confirming
                  ? "border-danger bg-danger/20 text-danger"
                  : "border-border text-foreground enabled:hover:border-danger/50 enabled:hover:text-danger"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {confirming ? t("power.confirm") : t(POWER_LABEL[a.id])}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Header-action chrome for the PowerControls widget — rendered by WidgetGrid in
 * the widget card title bar (not inside the body). Subscribes to the same
 * usePowerStats() hook so the view-toggle stays in sync with the body. Buttons
 * stopPropagation on mousedown so clicking them while the grid is in edit mode
 * doesn't initiate a drag. (Energy-counter reset moved to Settings → Energy
 * Counters in 04-W2-07; no inline reset button here anymore.)
 */
export function PowerControlsHeaderActions({
  serverId,
  view,
  onViewChange,
}: {
  serverId: string;
  view: "compact" | "chart";
  onViewChange?: (v: "compact" | "chart") => void;
}) {
  const { t } = useTranslation();
  const { sensorName } = usePowerStats(serverId);
  if (sensorName == null) return null;
  const isChart = view === "chart";
  return (
    <>
      {onViewChange && (
        <button
          type="button"
          aria-label={isChart ? t("power.switchToCompact") : t("power.switchToChart")}
          title={isChart ? t("power.hideChart") : t("power.showChart")}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => onViewChange(isChart ? "compact" : "chart")}
          className={HEADER_ICON_BUTTON}
        >
          {isChart ? <LayoutGrid className="h-4 w-4" /> : <LineChartIcon className="h-4 w-4" />}
        </button>
      )}
    </>
  );
}
