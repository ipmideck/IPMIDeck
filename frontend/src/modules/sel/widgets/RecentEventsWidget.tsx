import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ExternalLink, Info, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { get, post } from "@/api/client";
import { useBackendOnline } from "@/stores/connection-store";
import { switchServer } from "@/lib/switchServer";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import { SEVERITY, type SELEvent } from "@/modules/sel/severity";

interface EventLog {
  events: SELEvent[];
  /** Events of the whole log by severity, not only of the rows returned. */
  counts: Record<string, number>;
  /** When the server's log was last read; null until the first read. */
  read_at: string | null;
}

/** The background read runs once a minute, so asking more often would show nothing new. */
const REFRESH_MS = 30_000;
const ROWS = 30;

/** Opens the full log, on the server this widget shows. */
export function RecentEventsHeaderActions({ serverId }: { serverId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      aria-label={t("widget.openEventLog")}
      title={t("widget.openEventLog")}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => {
        switchServer(serverId);
        navigate("/sel");
      }}
      className={HEADER_ICON_BUTTON}
    >
      <ExternalLink className="h-4 w-4" />
    </button>
  );
}

export function RecentEventsWidget({ serverId }: { serverId: string }) {
  const { t } = useTranslation();
  const online = useBackendOnline();
  const [log, setLog] = useState<EventLog | null>(null);
  const [failed, setFailed] = useState(false);
  const [reading, setReading] = useState(false);
  // The server on screen now: an answer about another one, arrived late, is dropped.
  const current = useRef(serverId);
  current.current = serverId;

  const load = useCallback(async () => {
    try {
      const data = await get<EventLog>(`/api/modules/sel/${serverId}?limit=${ROWS}`);
      if (current.current !== serverId) return;
      setLog(data);
      setFailed(false);
    } catch {
      if (current.current === serverId) setFailed(true);
    }
  }, [serverId]);

  useEffect(() => {
    setLog(null);
    setFailed(false);
    if (!serverId || !online) return;
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [serverId, online, load]);

  const readNow = async () => {
    setReading(true);
    try {
      const res = await post<{ success: boolean; error?: string }>(
        `/api/modules/sel/${serverId}/refresh`
      );
      if (res.success) await load();
      else toast.error(res.error || t("sel.refreshFailed"));
    } catch {
      toast.error(t("sel.refreshFailed"));
    } finally {
      setReading(false);
    }
  };

  if (!serverId || (!log && !failed)) {
    return online && serverId ? (
      <div className="h-full animate-pulse rounded-md bg-muted" aria-hidden="true" />
    ) : (
      <div className="flex h-full items-center justify-center text-muted-foreground">—</div>
    );
  }

  if (!log || (log.events.length === 0 && !log.read_at)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-sm text-muted-foreground">
        <p>{failed ? t("sel.refreshFailed") : t("widget.eventsNotRead")}</p>
        {!failed && <p className="text-xs">{t("widget.eventsNotReadHint")}</p>}
        <button
          type="button"
          onClick={() => void (failed ? load() : readNow())}
          disabled={reading || !online}
          className="mt-1 inline-flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", reading && "animate-spin")} aria-hidden="true" />
          {failed ? t("common.retry") : t("widget.eventsReadNow")}
        </button>
      </div>
    );
  }

  const problems = (["critical", "warning"] as const).filter((s) => log.counts[s] > 0);

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
        {problems.length === 0 ? (
          <span className="flex items-center gap-1.5 text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t("widget.eventsNoProblems")}
          </span>
        ) : (
          problems.map((s) => {
            const { icon: Icon, tone, labelKey } = SEVERITY[s];
            return (
              <span key={s} className={cn("flex items-center gap-1.5", tone)}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t(labelKey)}
                <span className="font-mono tabular-nums">{log.counts[s]}</span>
              </span>
            );
          })
        )}
      </div>
      {log.events.length === 0 ? (
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          {t("sel.emptyTitle")}
        </p>
      ) : (
        <ol className="min-h-0 flex-1 divide-y divide-border overflow-y-auto pr-1">
          {log.events.map((ev, i) => {
            const severity = SEVERITY[ev.severity];
            const Icon = severity?.icon ?? Info;
            const what = [ev.event_type, ev.description].filter(Boolean).join(" · ");
            return (
              <li key={`${ev.event_id}-${i}`} className="flex items-start gap-2.5 py-1.5">
                <Icon
                  role="img"
                  aria-label={severity ? t(severity.labelKey) : ev.severity}
                  className={cn("mt-0.5 h-4 w-4 shrink-0", severity?.tone ?? "text-muted-foreground")}
                />
                {/* One line when there is room, otherwise the text takes a line of its own. */}
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 @[36rem]:flex-nowrap">
                  <p
                    className="min-w-0 flex-1 truncate text-sm font-medium @[36rem]:w-40 @[36rem]:flex-none"
                    title={ev.sensor_name}
                  >
                    {ev.sensor_name}
                  </p>
                  <time className="shrink-0 font-mono text-2xs tabular-nums text-muted-foreground @[36rem]:order-last">
                    {ev.timestamp}
                  </time>
                  <p
                    className="line-clamp-2 min-w-0 basis-full text-xs text-muted-foreground @[36rem]:line-clamp-1 @[36rem]:flex-1 @[36rem]:basis-0"
                    title={what}
                  >
                    {what}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
