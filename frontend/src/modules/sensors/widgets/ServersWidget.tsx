import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AlertOctagon, AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from "lucide-react";
import { ServerDot } from "@/components/common/ServerDot";
import { useServerStore } from "@/stores/server-store";
import { switchServer } from "@/lib/switchServer";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import {
  heatOf,
  SERVER_STATE,
  useServerSummaries,
  wholeDegrees,
  wholeWatts,
  type ServerSummary,
} from "@/modules/sensors/serverSummary";
import { naturalCompare } from "@/modules/sensors/sensorUtils";

/** Opens the page with one card per server. */
export function ServersHeaderActions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      aria-label={t("widget.openServers")}
      title={t("widget.openServers")}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => navigate("/servers")}
      className={HEADER_ICON_BUTTON}
    >
      <ExternalLink className="h-4 w-4" />
    </button>
  );
}

type Column = "name" | "state" | "cpuMax" | "cpuAverage" | "watts";
interface Order {
  column: Column;
  descending: boolean;
}

const SORT_KEY = "servers:sort";
const STATES: ServerSummary["state"][] = ["on", "off", "silent", "unknown"];

/** What a column is sorted by. Null is a value the server does not give. */
const VALUE: Record<Column, (s: ServerSummary) => number | string | null> = {
  name: (s) => s.server.name,
  state: (s) => STATES.indexOf(s.state),
  cpuMax: (s) => heatOf(s.processors)?.hottest.value ?? null,
  cpuAverage: (s) => heatOf(s.processors)?.average ?? null,
  watts: (s) => s.watts,
};
/** The first click puts the highest numbers on top, and the names from A. */
const DOWN_FIRST: Record<Column, boolean> = {
  name: false, state: false, cpuMax: true, cpuAverage: true, watts: true,
};

function savedOrder(): Order | null {
  try {
    const saved = JSON.parse(localStorage.getItem(SORT_KEY) ?? "null") as Order | null;
    return saved && saved.column in VALUE ? saved : null;
  } catch {
    return null; // storage may be blocked in private browsing
  }
}

function inOrder(summaries: ServerSummary[], order: Order | null): ServerSummary[] {
  if (!order) return summaries;
  const value = VALUE[order.column];
  return [...summaries].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    // What is not known goes last either way.
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    const compared = typeof x === "string" ? naturalCompare(x, y as string) : x - (y as number);
    return order.descending ? -compared : compared;
  });
}

const NUMBER = "py-0 pl-1 text-right font-mono tabular-nums";
/** The smallest widget has no room for the average next to a readable name. */
const AVERAGE = "@max-[17rem]:hidden";
/**
 * Stays in sight below the rows, one pixel past the edge so that no row shows under it.
 * Its line is a shadow, because a border would scroll away with the rows.
 */
const TOTAL = "sticky -bottom-px bg-card py-2 font-semibold shadow-[inset_0_1px_0_var(--color-border)]";

/** Every server in one glance. Choosing one makes it the current server, as in the side menu. */
export function ServersWidget() {
  const { t } = useTranslation();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const { online, summaries, measured, heat, totalWatts } = useServerSummaries();
  const [order, setOrder] = useState(savedOrder);

  /** One way, the other way, and back to the order of the servers. */
  function sortBy(column: Column) {
    const first = DOWN_FIRST[column];
    const next =
      order?.column !== column ? { column, descending: first }
      : order.descending === first ? { column, descending: !first }
      : null;
    setOrder(next);
    try {
      if (next) localStorage.setItem(SORT_KEY, JSON.stringify(next));
      else localStorage.removeItem(SORT_KEY);
    } catch { /* the choice lasts for this visit only */ }
  }

  /** `narrow`: what is left of the heading when the column shows only a symbol. */
  function heading(column: Column, label: string, className: string, narrow = "") {
    const sorted = order?.column === column ? order : null;
    const Arrow = !sorted ? ArrowUpDown : sorted.descending ? ArrowDown : ArrowUp;
    return (
      <th
        scope="col"
        aria-sort={!sorted ? undefined : sorted.descending ? "descending" : "ascending"}
        className={cn("sticky top-0 z-10 bg-card p-0 text-xs font-medium text-muted-foreground", className)}
      >
        <button
          type="button"
          onClick={() => sortBy(column)}
          className={cn(
            "group min-h-(--control-min) max-w-full items-center gap-1 rounded-sm [text-align:inherit] text-[length:inherit] leading-tight hover:text-foreground md:min-h-8",
            narrow || "inline-flex",
            sorted && "text-foreground"
          )}
        >
          <span>{label}</span>
          <Arrow
            aria-hidden="true"
            className={cn("h-3 w-3 shrink-0", !sorted && "hidden opacity-40 group-hover:opacity-100 @[30rem]:block")}
          />
        </button>
        {narrow && <span className="sr-only @[38rem]:hidden">{label}</span>}
      </th>
    );
  }

  return (
    <div className={cn("h-full overflow-y-auto pr-1", !online && "opacity-50 grayscale transition-[filter,opacity]")}>
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr>
            {heading("name", t("widget.serversName"), "text-left")}
            {heading("state", t("widget.serversState"), "w-6 text-left @[38rem]:w-32", "hidden @[38rem]:inline-flex")}
            {heading("cpuMax", t("widget.serversCpuMax"), "w-14 text-right @[30rem]:w-24")}
            {heading("cpuAverage", t("widget.serversCpuAverage"), cn("w-14 text-right @[30rem]:w-24", AVERAGE))}
            {heading("watts", t("widget.serversPower"), "w-16 text-right @[30rem]:w-28")}
          </tr>
        </thead>
        <tbody>
          {inOrder(summaries, order).map(({ server, answers, state, processors, watts, problem }) => {
            const { Icon: StateIcon, tone, labelKey } = SERVER_STATE[state];
            const ProblemIcon = problem?.level === "critical" ? AlertOctagon : AlertTriangle;
            const problemText =
              problem &&
              `${t(problem.level === "critical" ? "widget.statusCritical" : "widget.statusWarning")}: ${problem.names.join(", ")}`;
            const isCurrent = server.id === contextServerId;
            const own = heatOf(processors);
            return (
              <tr
                key={server.id}
                aria-current={isCurrent || undefined}
                // The name is the real button; a click anywhere else on the row does the same.
                onClick={() => switchServer(server.id)}
                className={cn("cursor-pointer border-t border-border hover:bg-muted/50", isCurrent && "bg-muted/40")}
              >
                <td className="py-0 pr-2">
                  <button
                    type="button"
                    className="flex min-h-(--control-min) w-full items-center gap-2 rounded-sm text-left font-medium md:min-h-9"
                  >
                    <ServerDot online={answers} className={state === "off" ? "bg-muted-foreground" : undefined} />
                    <span className="truncate" title={server.name}>{server.name}</span>
                    {problem && (
                      <ProblemIcon
                        role="img"
                        aria-label={problemText ?? undefined}
                        className={cn("h-4 w-4 shrink-0", problem.level === "critical" ? "text-danger" : "text-warning")}
                      />
                    )}
                  </button>
                </td>
                <td className="py-0" title={t(labelKey)}>
                  <span className={cn("flex items-center gap-1.5 text-xs font-medium", tone)}>
                    <StateIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only truncate @[38rem]:not-sr-only">{t(labelKey)}</span>
                  </span>
                </td>
                <td className={NUMBER} title={own?.hottest.name}>{wholeDegrees(own?.hottest.value, own?.unit)}</td>
                <td className={cn(NUMBER, AVERAGE)}>{wholeDegrees(own?.average, own?.unit)}</td>
                <td className={NUMBER}>{wholeWatts(watts)}</td>
              </tr>
            );
          })}
        </tbody>
        {summaries.length > 1 && (heat || totalWatts !== null) && (
          <tfoot>
            <tr>
              <th scope="row" colSpan={2} className={cn(TOTAL, "pr-2 text-left")}>
                {t("widget.titleAllServers")}
                {totalWatts !== null && measured < summaries.length && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {t("power.powerDraw")}: {t("servers.someOf", { measured, total: summaries.length })}
                  </span>
                )}
              </th>
              <td className={cn(NUMBER, TOTAL)} title={heat?.hottest.name}>{wholeDegrees(heat?.hottest.value, heat?.unit)}</td>
              <td className={cn(NUMBER, TOTAL, AVERAGE)}>{wholeDegrees(heat?.average, heat?.unit)}</td>
              <td className={cn(NUMBER, TOTAL)}>{wholeWatts(totalWatts)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
