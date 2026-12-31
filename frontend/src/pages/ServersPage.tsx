import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Fan,
  LayoutDashboard,
  LayoutGrid,
  List,
  MoreHorizontal,
  Network,
  Plug,
  Plus,
  Server as ServerIcon,
  Settings,
  SlidersHorizontal,
  Thermometer,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { get } from "@/api/client";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { ServerDot } from "@/components/common/ServerDot";
import { Header } from "@/components/layout/Header";
import { useFullScreen } from "@/hooks/useFullScreen";
import { formatNumber } from "@/lib/number";
import { switchServer } from "@/lib/switchServer";
import { cn } from "@/lib/utils";
import { groupSpeedsText } from "@/modules/fanpilot/fanGroups";
import { profileName } from "@/modules/fanpilot/profileText";
import { detectPSUs } from "@/modules/power/widgets/PsuRedundancyWidget";
import { SEVERITY } from "@/modules/sel/severity";
import { BulkActions } from "@/modules/sensors/BulkActions";
import { SERVER_STATE, useServerSummaries, wholeDegrees, wholeWatts, type ServerSummary } from "@/modules/sensors/serverSummary";
import { unitLabel } from "@/modules/sensors/sensorUtils";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { useFanpilotStore } from "@/stores/fanpilot-store";
import { useModuleStore } from "@/stores/module-store";
import { useServerStore, type Server } from "@/stores/server-store";

// Three.js comes with it: only who opens the rack loads it.
const RackView = lazy(() => import("@/modules/rack/RackView"));

const EVENTS_REFRESH_MS = 30_000;
const VIEW_KEY = "servers:view";

type View = "cards" | "rack";
const VIEWS: { view: View; labelKey: string; Icon: LucideIcon }[] = [
  { view: "cards", labelKey: "servers.viewCards", Icon: LayoutGrid },
  { view: "rack", labelKey: "servers.viewRack", Icon: ServerIcon },
];

function savedView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "rack" ? "rack" : "cards";
  } catch {
    return "cards"; // storage may be blocked in private browsing
  }
}

interface EventCounts {
  counts: Record<string, number>;
  total: number;
  /** When the server's log was last read; null until the first read. */
  read_at: string | null;
}

/** Events of the server's whole log by severity. */
function useEventCounts(serverId: string, enabled: boolean): EventCounts | null {
  const [log, setLog] = useState<EventCounts | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () =>
      get<EventCounts>(`/api/modules/sel/${serverId}?limit=1`)
        .then((data) => {
          if (!cancelled) setLog(data);
        })
        .catch(() => { /* keep the last counts */ });
    void load();
    const id = setInterval(load, EVENTS_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [serverId, enabled]);
  return log;
}

const tone = (status: string | undefined) =>
  status === "critical" ? "bg-danger" : status === "warning" ? "bg-warning" : "bg-success";

/** An icon in a line of text. */
const mark = "h-4 w-4 shrink-0 self-center";

/** The value next to it says the same in words, so the bar is only for the eye. */
function Meter({ percent, status }: { percent: number; status?: string }) {
  return (
    <span aria-hidden="true" className="h-3 min-w-0 flex-1 self-center overflow-hidden rounded-sm bg-muted">
      <span
        className={cn(
          "block h-full rounded-sm transition-[width] duration-500 ease-out motion-reduce:transition-none",
          tone(status)
        )}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </span>
  );
}

function Row({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 py-1.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 self-start text-muted-foreground" aria-hidden="true" />
      <dt className="w-32 shrink-0 truncate text-muted-foreground" title={label}>{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">{children}</dd>
    </div>
  );
}

/** Its lines are lower than the text's, or the other typeface would make some rows taller. */
const mono = "font-mono leading-4 tabular-nums";
const figure = `shrink-0 whitespace-nowrap font-medium ${mono}`;
/** As wide as the longest of them, so the bars start in line. */
const figureBesideBar = `w-20 ${figure}`;

function ServerCard({ summary, totalWatts, showSupplies, selected, onToggle }: {
  summary: ServerSummary;
  totalWatts: number | null;
  showSupplies: boolean;
  selected: boolean;
  /** Undefined when there is nothing to choose from. */
  onToggle?: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatDateTime } = useDateTimeFormat();
  const { server, answers, state, readings, hottest, intake, fans, watts, problem } = summary;
  const fanpilotOn = useModuleStore((s) => s.isEnabled("fanpilot"));
  const eventsOn = useModuleStore((s) => s.isEnabled("sel"));
  const hardwareOn = useModuleStore((s) => s.isEnabled("fru"));
  const cooling = useFanpilotStore((s) => s.statusByServer[server.id]);
  const events = useEventCounts(server.id, eventsOn);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const { Icon: StateIcon, tone: stateTone, labelKey: stateLabel } = SERVER_STATE[state];
  const none = (
    <span className="text-muted-foreground" title={answers ? t("servers.notReported") : undefined}>—</span>
  );

  // Stopped fans would pull the average down on a server that only runs some of them.
  const spinning = fans.filter((f) => f.value > 0);
  const rpm = spinning.length > 0 ? spinning.reduce((sum, f) => sum + f.value, 0) / spinning.length : 0;
  const fanStatus = ["critical", "warning"].find((level) => fans.some((f) => f.status === level));

  const supplies = detectPSUs(readings);
  const suppliesOk = supplies.filter((p) => p.status === "ok").length;
  const eventLevels = (["critical", "warning"] as const).filter((level) => (events?.counts[level] ?? 0) > 0);

  function open(path: string) {
    switchServer(server.id);
    navigate(path);
  }

  const pages: [string, string, LucideIcon][] = [
    ["nav.dashboard", "/", LayoutDashboard],
    ...(fanpilotOn ? [["nav.fanpilot", "/fanpilot", Fan] as [string, string, LucideIcon]] : []),
    ...(eventsOn ? [["nav.sel", "/sel", List] as [string, string, LucideIcon]] : []),
    ...(hardwareOn ? [["nav.fru", "/fru", Cpu] as [string, string, LucideIcon]] : []),
    ["sidebar.manageServers", "/settings/servers", Settings],
  ];

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border bg-card shadow-md",
        selected ? "border-ring ring-1 ring-ring" : "border-border"
      )}
    >
      <header className="flex items-center gap-2 border-b border-border bg-muted/40 pr-2">
        {onToggle && (
          <label className="-mr-3 flex min-h-12 shrink-0 cursor-pointer items-center pl-4 pr-3">
            <input
              type="checkbox"
              checked={selected}
              onChange={onToggle}
              aria-label={t("servers.select", { name: server.name })}
              className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
            />
          </label>
        )}
        <h2 className="min-w-0 flex-1">
          <button
            type="button"
            title={t("servers.openDashboard", { name: server.name })}
            onClick={() => open("/")}
            className={cn(
              "flex min-h-12 w-full items-center gap-2.5 text-left text-sm font-semibold hover:underline",
              onToggle ? "pl-1" : "pl-4"
            )}
          >
            <ServerDot online={answers} className={state === "off" ? "bg-muted-foreground" : undefined} />
            <span className="truncate">{server.name}</span>
          </button>
        </h2>
        <span className={cn("flex shrink-0 items-center gap-1.5 text-xs font-medium", stateTone)}>
          <StateIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t(stateLabel)}
        </span>
        <button
          ref={menuRef}
          type="button"
          aria-label={`${t("nav.moreActions")}: ${server.name}`}
          title={t("nav.moreActions")}
          aria-haspopup="true"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          className="inline-flex min-h-(--control-min) min-w-(--control-min) shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:min-h-8 md:min-w-8"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
        {menuOpen && (
          <AnchoredMenu anchorRef={menuRef} onClose={closeMenu} className="py-1">
            {pages.map(([label, path, Icon]) => (
              <button
                key={path}
                type="button"
                onClick={() => open(path)}
                className="flex min-h-(--control-min) items-center gap-2.5 px-3 text-left text-sm hover:bg-accent md:min-h-9"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {t(label)}
              </button>
            ))}
          </AnchoredMenu>
        )}
      </header>

      <dl className="flex flex-col px-4 py-2.5 text-sm">
        <Row icon={Thermometer} label={t("widget.serversHottest")}>
          {hottest ? (
            <>
                  <span className={figureBesideBar} title={hottest.name}>
                    {formatNumber(hottest.value, 1)} {unitLabel(hottest.unit)}
                  </span>
                  {/* Degrees on a 0-100 scale; the colour is the BMC's own judgement. */}
                  <Meter percent={hottest.value} status={hottest.status} />
            </>
          ) : none}
        </Row>
        <Row icon={Wind} label={t("servers.intake")}>
          {intake ? (
            <>
              <span className={figureBesideBar} title={intake.name}>
                {formatNumber(intake.value, 1)} {unitLabel(intake.unit)}
              </span>
              <Meter percent={intake.value} status={intake.status} />
            </>
          ) : none}
        </Row>
        <Row icon={Fan} label={t("widget.titleFans")}>
          {fans.length > 0 ? (
            <>
              <span className={figureBesideBar} title={fans.map((f) => `${f.name}: ${Math.round(f.value)} ${f.unit}`).join("\n")}>
                {Math.round(rpm)} RPM
              </span>
              {/* Only a speed that was set is a share of something: the BMC gives no maximum. */}
              {cooling?.speedPct != null && <Meter percent={cooling.speedPct} status={fanStatus} />}
            </>
          ) : none}
        </Row>
        {fanpilotOn && (
          <Row icon={SlidersHorizontal} label={t("nav.fanpilot")}>
            {answers ? (
              <span className="truncate">
                {cooling?.mode === "groups"
                  ? groupSpeedsText(cooling.groups) || t("fanpilot.modeGroups")
                  : cooling?.enabled
                  ? cooling.profile?.name
                    ? profileName(t, cooling.profile.name)
                    : t("widget.active")
                  : cooling?.mode === "manual"
                    ? `${t("fanpilot.fixedAt")} ${cooling.speedPct ?? "—"}%`
                    : cooling || !server.fanpilot_enabled ? t("widget.bmcAuto") : "—"}
              </span>
            ) : none}
          </Row>
        )}
        <Row icon={Zap} label={t("power.powerDraw")}>
          {watts !== null ? (
            <>
              <span className={figure}>{Math.round(watts)} W</span>
              {totalWatts !== null && totalWatts > watts && (
                <span className="truncate text-xs text-muted-foreground">
                  {t("servers.share", { percent: Math.round((watts / totalWatts) * 100) })}
                </span>
              )}
            </>
          ) : none}
        </Row>
        {showSupplies && (
          <Row icon={Plug} label={t("servers.powerSupplies")}>
            {supplies.length > 0 ? (
              <span className={cn("flex min-w-0 items-baseline gap-1.5", suppliesOk < supplies.length && "text-danger")}>
                {suppliesOk < supplies.length && <AlertOctagon className={mark} aria-hidden="true" />}
                <span className="truncate">{t("servers.okOf", { ok: suppliesOk, total: supplies.length })}</span>
              </span>
            ) : none}
          </Row>
        )}
        <Row icon={Activity} label={t("servers.sensors")}>
          {!readings ? none : problem ? (
            <span
              className={cn("flex min-w-0 items-baseline gap-1.5", problem.level === "critical" ? "text-danger" : "text-warning")}
              title={problem.names.join(", ")}
            >
              {problem.level === "critical" ? (
                <AlertOctagon className={mark} aria-hidden="true" />
              ) : (
                <AlertTriangle className={mark} aria-hidden="true" />
              )}
              <span className="truncate">
                {t(problem.level === "critical" ? "widget.statusCritical" : "widget.statusWarning")}: {problem.names.join(", ")}
              </span>
            </span>
          ) : (
            <span className="flex min-w-0 items-baseline gap-1.5">
              <CheckCircle2 className={cn(mark, "text-success")} aria-hidden="true" />
              <span className="truncate">{t("servers.sensorsOk")}</span>
            </span>
          )}
        </Row>
        {eventsOn && (
          <Row icon={List} label={t("nav.sel")}>
            {!events ? none : !events.read_at && events.total === 0 ? (
              <span className="truncate text-muted-foreground">{t("servers.notReadYet")}</span>
            ) : eventLevels.length === 0 ? (
              <span className="flex min-w-0 items-baseline gap-1.5">
                <CheckCircle2 className={cn(mark, "text-success")} aria-hidden="true" />
                <span className="truncate">{t("servers.noProblems")}</span>
              </span>
            ) : (
              eventLevels.map((level) => {
                const { icon: Icon, tone: levelTone, labelKey } = SEVERITY[level];
                return (
                  <span key={level} className={cn("flex shrink-0 items-baseline gap-1.5", levelTone)}>
                    <Icon className={mark} aria-hidden="true" />
                    {t(labelKey)}
                    <span className={mono}>{events.counts[level]}</span>
                  </span>
                );
              })
            )}
          </Row>
        )}
        <Row icon={Clock} label={t("servers.lastContact")}>
          {answers ? (
            <span className="truncate">{t("servers.now")}</span>
          ) : (
            <span className={cn("truncate", state === "silent" && "text-danger")}>
              {server.last_seen ? formatDateTime(server.last_seen, { seconds: false }) : t("servers.never")}
            </span>
          )}
        </Row>
        <Row icon={Network} label={t("servers.address")}>
          <span className={cn("truncate", mono)} title={server.host}>{server.host}</span>
        </Row>
      </dl>
    </article>
  );
}

function Total({ icon: Icon, label, value, className }: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <Icon className={cn(mark, className ?? "text-muted-foreground")} aria-hidden="true" />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold", mono)}>{value}</dd>
    </div>
  );
}

export default function ServersPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const all = useServerSummaries();
  const { online, summaries, measured, heat, totalWatts } = all;
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  // In the address, so that Back closes a server and a link opens one.
  const [params, setParams] = useSearchParams();
  const view: View = params.has("view") ? (params.get("view") === "rack" ? "rack" : "cards") : savedView();
  const openInRack = useCallback(
    (serverId: string | null) => setParams(serverId ? { view: "rack", server: serverId } : { view: "rack" }),
    [setParams]
  );
  const full = useFullScreen<HTMLDivElement>();
  const silent = summaries.filter((s) => s.state === "silent").map((s) => s.server.id).join();

  // When a server goes quiet, ask when it last answered: the live updates do not say.
  useEffect(() => {
    if (!silent) return;
    get<{ servers: Server[] }>("/api/servers")
      .then((data) => useServerStore.getState().setServers(data.servers))
      .catch(() => { /* the date already known stays */ });
  }, [silent]);

  function toggle(serverId: string) {
    const next = new Set(selectedIds);
    if (!next.delete(serverId)) next.add(serverId);
    setSelectedIds(next);
  }

  function show(next: View) {
    setParams({ view: next }, { replace: true });
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch { /* the choice lasts for this visit only */ }
  }

  const inState = (state: ServerSummary["state"]) => summaries.filter((s) => s.state === state).length;

  // Many boards do not report their power supplies: no row for them when none of the servers does.
  const showSupplies = summaries.some((s) => detectPSUs(s.readings).length > 0);

  return (
    <>
      <Header title={t("nav.servers")} allServers>
        <button
          type="button"
          onClick={() => navigate("/settings/servers", { state: { addServer: true } })}
          className="inline-flex min-h-(--control-min) items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 md:min-h-8"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {t("settings.addServer")}
        </button>
      </Header>
      <div
        ref={full.ref}
        className={cn(
          full.on
            ? "fixed inset-0 z-40 flex flex-col bg-background p-2 sm:p-3"
            : "flex-1 overflow-auto px-4 pb-6 pt-5 sm:px-6",
          // On a wide screen the rack fills the page and only its panel scrolls.
          view === "rack" && "xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden xl:pb-4 xl:pt-4"
        )}
      >
        <div
          className={cn(
            full.on ? "flex min-h-0 flex-1 flex-col" : "mx-auto w-full",
            !full.on && view !== "rack" && "max-w-[1600px]",
            view === "rack" && "xl:flex xl:min-h-0 xl:flex-1 xl:flex-col",
            !online && "opacity-50 grayscale transition-[filter,opacity]"
          )}
        >
          <div className={cn("flex flex-wrap items-center justify-between gap-x-7 gap-y-3", view === "rack" ? "mb-4" : "mb-2", full.on && "hidden")}>
            <dl className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
              {inState("on") > 0 && (
                <Total icon={SERVER_STATE.on.Icon} label={t("servers.on")} value={inState("on")} className="text-success" />
              )}
              {inState("off") > 0 && (
                <Total icon={SERVER_STATE.off.Icon} label={t("servers.off")} value={inState("off")} />
              )}
              {inState("silent") > 0 && (
                <Total icon={SERVER_STATE.silent.Icon} label={t("servers.silent")} value={inState("silent")} className="text-danger" />
              )}
              {/* Next to the rack, the list has them in its last row. */}
              {view === "cards" && heat && summaries.length > 1 && (
                <>
                  <Total icon={Cpu} label={t("widget.serversCpuMax")} value={wholeDegrees(heat.hottest.value, heat.unit)} />
                  <Total icon={Cpu} label={t("widget.serversCpuAverage")} value={wholeDegrees(heat.average, heat.unit)} />
                </>
              )}
              {(view === "cards" || summaries.length === 1) && totalWatts !== null && (
                <Total
                  icon={Zap}
                  label={
                    measured < summaries.length
                      ? `${t("servers.totalPower")} (${t("servers.someOf", { measured, total: summaries.length })})`
                      : t("servers.totalPower")
                  }
                  value={wholeWatts(totalWatts)}
                />
              )}
            </dl>
            <div role="group" aria-label={t("servers.viewLabel")} className="flex rounded-md border border-border p-0.5">
              {VIEWS.map(({ view: option, labelKey, Icon }) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={view === option}
                  onClick={() => show(option)}
                  className={cn(
                    "inline-flex min-h-(--control-min) items-center gap-1.5 rounded px-3 text-sm font-medium transition-colors md:min-h-8",
                    view === option ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </div>
          {view === "rack" ? (
            <Suspense fallback={<p role="status" className="py-10 text-center text-sm text-muted-foreground">{t("rack.preparing")}</p>}>
              <RackView all={all} full={full} openId={params.get("server")} onOpen={openInRack} />
            </Suspense>
          ) : (
            <>
          {summaries.length > 1 && (
            <BulkActions summaries={summaries} selectedIds={selectedIds} onSelect={setSelectedIds} />
          )}
          <div className="grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]">
            {summaries.map((summary) => (
              <ServerCard
                key={summary.server.id}
                summary={summary}
                totalWatts={totalWatts}
                showSupplies={showSupplies}
                selected={selectedIds.has(summary.server.id)}
                onToggle={summaries.length > 1 ? () => toggle(summary.server.id) : undefined}
              />
            ))}
          </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
