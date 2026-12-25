import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AlertOctagon, AlertTriangle, ExternalLink } from "lucide-react";
import { ServerDot } from "@/components/common/ServerDot";
import { useServerStore } from "@/stores/server-store";
import { formatNumber } from "@/lib/number";
import { switchServer } from "@/lib/switchServer";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";
import { SERVER_STATE, useServerSummaries } from "@/modules/sensors/serverSummary";
import { unitLabel } from "@/modules/sensors/sensorUtils";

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

/** Every server in one glance. Choosing one makes it the current server, as in the side menu. */
export function ServersWidget() {
  const { t } = useTranslation();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const { online, summaries, measured, totalWatts } = useServerSummaries();

  const heading = "sticky top-0 z-10 bg-card pb-1.5 text-xs font-medium text-muted-foreground";

  return (
    <div className={cn("flex h-full flex-col", !online && "opacity-50 grayscale transition-[filter,opacity]")}>
      {/* The table and the total both keep room for a scrollbar, so the figures stay in line. */}
      <div className="min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-gutter:stable]">
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr>
              <th scope="col" className={cn(heading, "text-left")}>{t("widget.serversName")}</th>
              <th scope="col" className={cn(heading, "w-8 text-left @[30rem]:w-32")}>
                <span className="sr-only @[30rem]:not-sr-only">{t("widget.serversState")}</span>
              </th>
              <th scope="col" className={cn(heading, "w-16 truncate text-right @[30rem]:w-24")}>
                <span title={t("widget.serversHottest")}>{t("widget.serversHottest")}</span>
              </th>
              <th scope="col" className={cn(heading, "w-16 truncate text-right @[30rem]:w-24")}>
                <span title={t("power.powerDraw")}>{t("power.powerDraw")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {summaries.map(({ server, answers, state, hottest, watts, problem }) => {
              const { Icon: StateIcon, tone, labelKey } = SERVER_STATE[state];
              const ProblemIcon = problem?.level === "critical" ? AlertOctagon : AlertTriangle;
              const problemText =
                problem &&
                `${t(problem.level === "critical" ? "widget.statusCritical" : "widget.statusWarning")}: ${problem.names.join(", ")}`;
              const isCurrent = server.id === contextServerId;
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
                      <span className="sr-only truncate @[30rem]:not-sr-only">{t(labelKey)}</span>
                    </span>
                  </td>
                  <td className="py-0 text-right font-mono tabular-nums" title={hottest?.name}>
                    {hottest ? `${formatNumber(hottest.value, 1)} ${unitLabel(hottest.unit)}` : "—"}
                  </td>
                  <td className="py-0 text-right font-mono tabular-nums">
                    {watts != null ? `${Math.round(watts)} W` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {summaries.length > 1 && totalWatts !== null && (
        <div className="shrink-0 overflow-hidden border-t border-border pr-1 pt-2 text-sm [scrollbar-gutter:stable]">
          <dl className="flex items-baseline justify-between gap-3">
            <dt className="min-w-0 truncate font-medium">
              {t("servers.totalPower")}
              {measured < summaries.length && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {t("servers.someOf", { measured, total: summaries.length })}
                </span>
              )}
            </dt>
            <dd className="shrink-0 font-mono font-semibold tabular-nums">{Math.round(totalWatts)} W</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
