import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Fan, Loader2, Power, PowerOff, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { get, post } from "@/api/client";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { accepted } from "@/lib/refusal";
import { cn } from "@/lib/utils";
import { isFanCapable } from "@/lib/vendors";
import { FAN_MODES, type FanMode } from "@/modules/fanpilot/fanModes";
import { profileName } from "@/modules/fanpilot/profileText";
import { profileSensors } from "@/modules/fanpilot/sourceSensors";
import { commandError, requestPower } from "@/modules/power/powerCommand";
import type { ServerSummary } from "@/modules/sensors/serverSummary";
import { useModuleStore } from "@/stores/module-store";

interface Profile {
  id: number;
  name: string;
  source_sensor?: string | null;
  source_sensors?: unknown;
}

const names = (list: ServerSummary[]) => list.map((s) => s.server.name).join(", ");

function ActionButton({ icon: Icon, label, count, disabled, emptyHint, ...props }: {
  icon: LucideIcon;
  label: string;
  /** How many of the selected servers it would act on. */
  count: number;
  disabled: boolean;
  /** Why it cannot be used when it would act on none. */
  emptyHint: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      disabled={disabled || count === 0}
      title={count === 0 ? emptyHint : undefined}
      className="inline-flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted aria-expanded:bg-muted disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
      {...props}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
      <span className="font-mono text-xs tabular-nums text-muted-foreground">{count}</span>
    </button>
  );
}

/** The modes that mean the same on every server: groups are made of one server's own fans. */
const SHARED_MODES = FAN_MODES.filter((m) => m.mode !== "groups");

/** Mode, speed or profile for the fans of several servers. Nothing is sent before Apply. */
function FanSettings({ selected, busy, onApply, onCancel }: {
  selected: ServerSummary[];
  busy: boolean;
  onApply: (targets: ServerSummary[], body: Record<string, unknown>, done: string) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<FanMode>("auto");
  const [speed, setSpeed] = useState(50);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profileId, setProfileId] = useState<number | null>(null);

  useEffect(() => {
    get<{ profiles: Profile[] }>("/api/modules/fanpilot/profiles")
      .then((data) => {
        setProfiles(data.profiles);
        setProfileId((id) => id ?? data.profiles[0]?.id ?? null);
      })
      .catch(() => { /* the other two modes need no profile */ });
  }, []);

  const profile = profiles.find((p) => p.id === profileId);
  const controllable = selected.filter(canSetFans);
  // Without the sensor it follows, a profile would put the server in its fail-safe.
  const suits = (s: ServerSummary) =>
    mode !== "fanpilot" || !profile || profileSensors(profile).every((name) => s.readings?.[name]);
  const targets = controllable.filter(suits);
  const leftOut = selected.filter((s) => !canSetFans(s));
  const withoutSensors = controllable.filter((s) => !suits(s));

  function apply() {
    const label = t(SHARED_MODES.find((m) => m.mode === mode)!.labelKey);
    if (mode === "manual") onApply(targets, { mode, speed }, t("fanpilot.manualSpeedSet", { speed }));
    else if (mode === "auto") onApply(targets, { mode }, t("fanpilot.modeSet", { mode: label }));
    else if (profile) {
      onApply(
        targets,
        { mode, profile_id: profile.id },
        t("fanpilot.modeSet", { mode: `${label} (${profileName(t, profile.name)})` })
      );
    }
  }

  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label={t("fanpilot.fanMode")} className="flex items-center gap-1 rounded-lg bg-muted p-1">
          {SHARED_MODES.map(({ mode: m, labelKey, descKey, icon: Icon }) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              title={t(descKey)}
              onClick={() => setMode(m)}
              className={cn(
                "flex min-h-(--control-min) items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors md:min-h-8",
                mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t(labelKey)}
            </button>
          ))}
        </div>
        {mode === "manual" && (
          <label className="flex min-w-0 max-w-sm flex-1 basis-60 items-center gap-3 text-sm">
            <span className="shrink-0 text-muted-foreground">{t("fanpilot.setSpeed")}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="range min-w-0 flex-1 [--range-thumb:var(--color-cyan)]"
            />
            <span className="w-10 shrink-0 text-right font-mono font-semibold tabular-nums">{speed}%</span>
          </label>
        )}
        {mode === "fanpilot" && (
          <label className="flex min-w-0 items-center gap-2 text-sm">
            <span className="shrink-0 text-muted-foreground">{t("fanpilot.profileLabel")}</span>
            <select
              value={profileId ?? ""}
              onChange={(e) => setProfileId(Number(e.target.value))}
              className="min-h-(--control-min) min-w-0 rounded-md border border-border bg-background px-2 text-sm md:min-h-8"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>{profileName(t, p.name)}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 space-y-0.5 text-sm">
          {targets.length > 0 && <p>{t("servers.appliesTo", { names: names(targets) })}</p>}
          {leftOut.length > 0 && (
            <p className="text-muted-foreground">{t("servers.leftOut", { names: names(leftOut) })}</p>
          )}
          {withoutSensors.length > 0 && (
            <p className="text-muted-foreground">{t("servers.leftOutSensors", { names: names(withoutSensors) })}</p>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-(--control-min) rounded-md border border-border px-3 text-sm font-medium hover:bg-muted md:min-h-8"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            onClick={apply}
            disabled={busy || targets.length === 0 || (mode === "fanpilot" && !profile)}
            className="min-h-(--control-min) rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
          >
            {busy ? t("fanpilot.applying") : t("fanpilot.apply")}
          </button>
        </div>
      </div>
    </div>
  );
}

type ShutDown = "soft" | "off";

/** The two ways to shut down, each with what it does. */
const SHUT_DOWN: { action: ShutDown; labelKey: string; hintKey: string }[] = [
  { action: "soft", labelKey: "power.softOff", hintKey: "power.softOffHint" },
  { action: "off", labelKey: "power.hardOff", hintKey: "power.hardOffHint" },
];

/** Which servers go off, and how: cleanly unless chosen otherwise. */
function ShutDownPanel({ servers, busy, onConfirm, onCancel }: {
  servers: ServerSummary[];
  busy: boolean;
  onConfirm: (action: ShutDown) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [action, setAction] = useState<ShutDown>("soft");
  return (
    <InlineConfirm
      className="mt-2 max-w-2xl"
      confirmLabel={t("servers.shutDown")}
      disabled={busy}
      onCancel={onCancel}
      onConfirm={() => onConfirm(action)}
    >
      <p>{t("servers.shutDownConfirm", { names: names(servers) })}</p>
      <div role="radiogroup" aria-label={t("servers.shutDown")} className="mt-2 grid gap-2 sm:grid-cols-2">
        {SHUT_DOWN.map(({ action: way, labelKey, hintKey }) => (
          <label
            key={way}
            className={cn(
              "flex cursor-pointer items-start gap-2.5 rounded-md border bg-card px-3 py-2 transition-colors",
              action === way ? "border-ring" : "border-border hover:bg-muted"
            )}
          >
            <input
              type="radio"
              name="shut-down"
              checked={action === way}
              onChange={() => setAction(way)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
            />
            <span>
              <span className="block font-medium">{t(labelKey)}</span>
              <span className="block text-xs text-muted-foreground">{t(hintKey)}</span>
            </span>
          </label>
        ))}
      </div>
    </InlineConfirm>
  );
}

const canSetFans = (s: ServerSummary) => s.answers && isFanCapable(s.server.vendor || "dell");

/** Choice of the servers of the page, and what can be done to the chosen ones together. */
export function BulkActions({ summaries, selectedIds, onSelect }: {
  summaries: ServerSummary[];
  selectedIds: ReadonlySet<string>;
  onSelect: (ids: ReadonlySet<string>) => void;
}) {
  const { t } = useTranslation();
  const powerOn = useModuleStore((s) => s.isEnabled("power"));
  const fanpilotOn = useModuleStore((s) => s.isEnabled("fanpilot"));
  const [panel, setPanel] = useState<"shutDown" | "fans" | null>(null);
  const [busy, setBusy] = useState(false);
  const allRef = useRef<HTMLInputElement>(null);

  const selected = summaries.filter((s) => selectedIds.has(s.server.id));
  const off = selected.filter((s) => s.state === "off");
  const on = selected.filter((s) => s.state === "on");
  const all = selected.length === summaries.length;

  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = selected.length > 0 && !all;
  }, [selected.length, all]);

  /** One request per server, together; then one message for the done and one for the failed. */
  async function run(targets: ServerSummary[], send: (serverId: string) => Promise<unknown>, done: string) {
    setBusy(true);
    const results = await Promise.allSettled(targets.map((s) => send(s.server.id)));
    setBusy(false);
    setPanel(null);
    const succeeded = targets.filter((_, i) => results[i].status === "fulfilled");
    const failed = results.flatMap((r, i) =>
      r.status === "rejected" ? [`${targets[i].server.name}: ${commandError(t, r.reason)}`] : []
    );
    if (succeeded.length > 0) toast.success(done, { description: names(succeeded) });
    if (failed.length > 0) {
      toast.error(t("power.commandFailed"), {
        description: <span className="whitespace-pre-line">{failed.join("\n")}</span>,
      });
    }
  }

  return (
    <div
      // In view while scrolling, so the actions stay next to the cards being ticked. The offset is
      // the page's top padding, where the cards would show through above the bar.
      className={cn("-mx-1 mb-2 bg-background px-1 py-2", selected.length > 0 && "sticky -top-5 z-10")}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex min-h-(--control-min) cursor-pointer items-center gap-2.5 text-sm font-medium md:min-h-8">
          <input
            ref={allRef}
            type="checkbox"
            checked={all}
            onChange={() => onSelect(new Set(all ? [] : summaries.map((s) => s.server.id)))}
            className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-primary)]"
          />
          {t("servers.selectAll")}
        </label>
        {selected.length > 0 && (
          <>
            <span role="status" className="text-sm text-muted-foreground">
              {t("servers.selected", { number: selected.length })}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {powerOn && (
                <>
                  <ActionButton
                    icon={Power}
                    label={t("power.on")}
                    count={off.length}
                    disabled={busy}
                    emptyHint={t("servers.noneOff")}
                    onClick={() => {
                      setPanel(null);
                      void run(off, (id) => requestPower(id, "on"), t("power.executed", { action: t("power.on") }));
                    }}
                  />
                  <ActionButton
                    icon={PowerOff}
                    label={t("servers.shutDown")}
                    count={on.length}
                    disabled={busy}
                    emptyHint={t("servers.noneOn")}
                    aria-expanded={panel === "shutDown"}
                    onClick={() => setPanel((p) => (p === "shutDown" ? null : "shutDown"))}
                  />
                </>
              )}
              {fanpilotOn && (
                <ActionButton
                  icon={Fan}
                  label={t("widget.titleFans")}
                  count={selected.filter(canSetFans).length}
                  disabled={busy}
                  emptyHint={t("servers.noFanControl")}
                  aria-expanded={panel === "fans"}
                  onClick={() => setPanel((p) => (p === "fans" ? null : "fans"))}
                />
              )}
              {busy && (
                <Loader2
                  className="h-4 w-4 animate-spin text-muted-foreground motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
            </div>
          </>
        )}
      </div>
      {panel === "shutDown" && on.length > 0 && (
        <ShutDownPanel
          servers={on}
          busy={busy}
          onCancel={() => setPanel(null)}
          onConfirm={(action) =>
            void run(on, (id) => requestPower(id, action), t("power.executed", { action: t("servers.shutDown") }))
          }
        />
      )}
      {panel === "fans" && selected.length > 0 && (
        <div className="mt-2 max-w-4xl">
          <FanSettings
            selected={selected}
            busy={busy}
            onCancel={() => setPanel(null)}
            onApply={(targets, body, done) =>
              void run(targets, (id) => accepted(post(`/api/modules/fanpilot/${id}/mode`, body)), done)
            }
          />
        </div>
      )}
    </div>
  );
}
