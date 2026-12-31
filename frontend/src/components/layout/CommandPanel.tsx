import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useCommandStore, type CommandEntry } from "@/stores/command-store";
import { useServerStore } from "@/stores/server-store";
import { get } from "@/api/client";
import { cn } from "@/lib/utils";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { profileName } from "@/modules/fanpilot/profileText";
import { POWER_LABEL } from "@/modules/power/powerCommand";
import { Terminal, X } from "lucide-react";

// The log stores fixed words. The known ones are shown in the user's language, the rest as stored.
const DETAIL_LABEL: Record<string, Record<string, string>> = {
  power: POWER_LABEL,
  fan_mode: {
    auto: "fanpilot.modeAuto",
    manual: "fanpilot.modeManual",
    fanpilot: "fanpilot.modeFanpilot",
    groups: "fanpilot.modeGroups",
  },
};

function resultTone(result: string): string {
  if (result === "success" || result === "confirmed") return "text-success";
  if (result.endsWith("rejected") || result === "error") return "text-danger";
  return result.startsWith("failsafe") ? "text-warning" : "text-muted-foreground";
}

function CommandIcon({ type }: { type: string }) {
  const { t } = useTranslation();
  // Command-type category accents routed through the foundation tokens (D-01/D-03):
  // power → warning, fan_* → cyan (the reserved cooling motif), sensor_poll → success,
  // sel_clear → danger. No raw blue/yellow/emerald/red palette.
  const colors: Record<string, string> = {
    power: "text-warning",
    fan_mode: "text-cyan-ink",
    fan_speed: "text-cyan-ink",
    sensor_poll: "text-success",
    sel_clear: "text-danger",
    sel_fetch: "text-muted-foreground",
    fru_fetch: "text-muted-foreground",
  };
  // Known command types map to a translated label; unknown types fall back to the
  // raw code with underscores replaced (defaultValue keeps i18next from echoing the key).
  const label = t(`command.type.${type}`, { defaultValue: type.replace("_", " ") });
  return (
    <div className={cn("text-xs font-semibold", colors[type] || "text-muted-foreground")}>
      {label}
    </div>
  );
}

function EntryRow({ entry }: { entry: CommandEntry }) {
  const { t } = useTranslation();
  const { formatTime } = useDateTimeFormat();
  const isError = !!entry.error_message;
  // What FanPilot writes itself: a curve it cannot use, a safety mode with no answer. The other
  // errors are the BMC's own words.
  const [, curveOf] =
    (entry.result === "held_at_100" && /^Fan curve of profile '(.*)' /.exec(entry.error_message ?? "")) || [];
  const error = curveOf
    ? t(`alert.text.${entry.command_detail.includes("(empty)") ? "curve_empty" : "curve_unreadable"}`, {
        profile: profileName(t, curveOf),
      })
    : entry.result === "failsafe_not_applied"
      ? t("command.result.failsafe_not_applied")
      : entry.error_message;
  // "manual | raw ..." in demo mode: only the first part is a known word.
  const [action, ...rest] = (curveOf ? "fanpilot" : entry.command_detail ?? "").split(" | ");
  const actionKey = DETAIL_LABEL[entry.command_type]?.[action];
  const detail = [actionKey ? t(actionKey) : action, ...rest].join(" | ");
  const [, failsafe, speed] = /^(failsafe_fixed)_(\d+)$/.exec(entry.result ?? "") ?? [];
  const result =
    entry.result &&
    t(`command.result.${failsafe ?? entry.result}`, { speed, defaultValue: entry.result });
  return (
    <div className={cn(
      "border-b border-border/60 px-3 py-2.5 text-xs hover:bg-muted/50 transition-colors",
      isError && "bg-danger/5"
    )}>
      <div className="flex items-center justify-between gap-2">
        <CommandIcon type={entry.command_type} />
        <span className="text-2xs text-muted-foreground tabular-nums">{formatTime(entry.timestamp, { seconds: true, clock24: true })}</span>
      </div>
      <div className={cn("mt-1 truncate", !actionKey && "font-mono text-muted-foreground")} title={detail}>
        {detail}
      </div>
      {result && !isError && <div className={cn("mt-0.5", resultTone(entry.result))}>{result}</div>}
      {isError && (
        <div className="mt-1 break-words font-mono text-danger">
          {error}
        </div>
      )}
    </div>
  );
}

export function CommandPanel() {
  const { t } = useTranslation();
  const { entries, isOpen, toggle, setEntries } = useCommandStore();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  // Poll command log
  useEffect(() => {
    if (!isOpen) return;

    async function fetchLogs() {
      try {
        const url = contextServerId
          ? `/api/logs?limit=100&server_id=${contextServerId}`
          : "/api/logs?limit=100";
        const data = await get<{ logs: CommandEntry[] }>(url);
        setEntries(data.logs);
      } catch {
        // ignore
      }
    }

    fetchLogs();
    pollRef.current = setInterval(fetchLogs, 3000);
    return () => clearInterval(pollRef.current);
  }, [isOpen, contextServerId, setEntries]);

  return (
    <>
      <div
        id="command-log"
        role="complementary"
        aria-label={t("command.logTitle")}
        className={cn(
          "fixed right-0 top-0 z-30 flex h-screen w-[380px] max-w-full flex-col border-l border-border bg-card transition-[transform,visibility] duration-200",
          // Hidden, not only moved away: off screen its buttons would still take keyboard focus.
          isOpen ? "translate-x-0 shadow-xl" : "invisible translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-[52px] items-center justify-between border-b border-border px-3 shrink-0">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{t("command.logTitle")}</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-2xs text-muted-foreground tabular-nums">
              {entries.length}
            </span>
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label={t("common.close")}
            className="inline-flex min-h-(--control-min) min-w-(--control-min) items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:min-h-8 md:min-w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Entries */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Terminal className="mb-2 h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
              <p className="text-sm font-medium">{t("command.empty")}</p>
              <p className="mt-1 max-w-64 text-sm text-muted-foreground">
                {t("command.emptyHint")}
              </p>
            </div>
          ) : (
            entries.map((entry, i) => <EntryRow key={entry.id ?? i} entry={entry} />)
          )}
        </div>
      </div>
    </>
  );
}
