import { useEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2, Pencil, PlugZap, Plus, Trash2, Wifi, WifiOff } from "lucide-react";
import { useServerStore, type Server } from "@/stores/server-store";
import { get, post, put, del } from "@/api/client";
import { toast } from "sonner";
import { accepted, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { Switch } from "@/components/common/Switch";
import { Server as ServerIcon } from "lucide-react";
import { VENDORS, TIER_LABEL_KEY, isFanCapable, VENDOR_VALUES } from "@/lib/vendors";
import { ModelFields } from "@/modules/rack/ModelFields";
import { ServerFront } from "@/modules/rack/ServerFront";
import { useFronts } from "@/modules/rack/useIdentities";
import type { ModelPick } from "@/modules/rack/drawn";
import { useRackModelsStore } from "@/stores/rack-models-store";
import { useSettings } from "./SettingsContext";
import {
  Field,
  SectionPanel,
  FieldGroup,
  SettingRow,
  choiceClass,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./primitives";

interface ServersSectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

// Derived from the single source of truth (@/lib/vendors) so the six canonical
// vendors + their tier/capability never drift from the Setup wizard or the backend.
const VENDOR_OPTIONS = VENDOR_VALUES;

const NEW_SERVER = {
  name: "", description: "", host: "", username: "", password: "", vendor: "dell",
  /** Undefined: as it was. */
  pick: undefined as ModelPick | null | undefined,
};

/**
 * Servers section — BMC CRUD, credentials, test, per-server tariff (costPerKwh),
 * and FanPilot auto-recover (D-13 brief §5). DEFAULT landing section.
 *
 * Blocker #1 deep-link: the SHELL owns the hash match + navigation to
 * /settings/servers (so the panel is guaranteed mounted); this section owns the
 * one-shot edit-open + cost-input focus, because startEdit + the form state it
 * prefills live here. The shell never reaches into a section's state. The regex
 * `^#server-(.+)-cost$` and the input id `server-${id}-cost` are preserved
 * verbatim; the undefined/new guards are preserved.
 */
export function ServersSection({ headingRef }: ServersSectionProps) {
  const { t } = useTranslation();
  const { online, offlineTip } = useSettings();
  const { servers, setServers } = useServerStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(NEW_SERVER);
  const [testing, setTesting] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ ...NEW_SERVER, cost_per_kwh: null as number | null });
  const { chosen, hydrate, choose } = useRackModelsStore();
  // 04-W2-02: ref on the cost input — reused by the "Configura tariffa" CTA
  // (hash navigation /settings#server-{id}-cost scrolls + focuses this field).
  const costInputRef = useRef<HTMLInputElement>(null);

  // 04-W1-01: FanPilot auto-recover on BMC offline (persisted in app_config).
  const [autoRecover, setAutoRecover] = useState(true);
  const [fanpilotSaving, setFanpilotSaving] = useState(false);
  // quick-260626-4px: resume threshold (hours; persisted as seconds).
  const [resumeHours, setResumeHours] = useState(1);
  const [resumeSavedHours, setResumeSavedHours] = useState(1);
  // quick-260626-4px: fail-safe behavior — BMC auto vs Fixed speed.
  const [failsafeMode, setFailsafeMode] = useState<"bmc_auto" | "fixed">("fixed");
  const [failsafeSpeed, setFailsafeSpeed] = useState(100);
  const [failsafeSpeedSaved, setFailsafeSpeedSaved] = useState(100);

  const loadServers = async () => {
    try {
      const data = await get<{ servers: Server[] }>("/api/servers");
      setServers(data.servers);
    } catch { /* ignore */ }
  };

  useEffect(() => { loadServers(); }, []);
  useEffect(() => void hydrate(), [hydrate]);

  const fronts = useFronts(servers);
  const saveModel = async (id: string | undefined, pick: ModelPick | null | undefined) => {
    if (!id || pick === undefined || pick === (chosen[id] ?? null)) return;
    await choose(id, pick).catch(() => toast.error(t("rack.drawingNotSaved")));
  };

  // Load the FanPilot config (auto-recover / resume / failsafe).
  useEffect(() => {
    get<{ success: boolean; key: string; value: boolean | null }>(
      "/api/system/app-config/fanpilot.auto_recover_on_offline"
    )
      .then((r) => { if (r.value !== null && r.value !== undefined) setAutoRecover(Boolean(r.value)); })
      .catch(() => { /* default ON */ });
    get<{ success: boolean; key: string; value: number | string | null }>(
      "/api/system/app-config/fanpilot.resume_threshold_seconds"
    )
      .then((r) => {
        if (r.value !== null && r.value !== undefined && r.value !== "") {
          const secs = Number(r.value);
          if (!Number.isNaN(secs)) { const hrs = secs / 3600; setResumeHours(hrs); setResumeSavedHours(hrs); }
        }
      })
      .catch(() => { /* default 1h */ });
    get<{ success: boolean; key: string; value: number | string | null }>(
      "/api/system/app-config/fanpilot.failsafe_mode"
    )
      .then((r) => { if (r.value === "bmc_auto" || r.value === "fixed") setFailsafeMode(r.value); })
      .catch(() => { /* default fixed */ });
    get<{ success: boolean; key: string; value: number | string | null }>(
      "/api/system/app-config/fanpilot.failsafe_speed"
    )
      .then((r) => {
        if (r.value !== null && r.value !== undefined && r.value !== "") {
          const n = Number(r.value);
          if (!Number.isNaN(n)) { const c = Math.min(100, Math.max(0, Math.round(n))); setFailsafeSpeed(c); setFailsafeSpeedSaved(c); }
        }
      })
      .catch(() => { /* default 100 */ });
  }, []);

  const startEdit = (s: Server) => {
    setEditForm({
      name: s.name,
      description: s.description ?? "",
      host: s.host,
      username: "",
      password: "",
      vendor: s.vendor ?? "dell",
      pick: undefined,
      cost_per_kwh: s.cost_per_kwh ?? null,
    });
    setEditingId(s.id);
    setDeletingId(null);
    setShowForm(false);
  };

  // "Add server" on the Servers page: open the form, once, so a reload does not open it again.
  useEffect(() => {
    if (!(location.state as { addServer?: boolean } | null)?.addServer) return;
    setShowForm(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  // Blocker #1 deep-link consumer. The shell has already navigated us to
  // /settings/servers preserving the hash; here we open the edit form for the
  // target server and focus the cost input, then clear the hash. Regex + input
  // id + undefined/new guards preserved VERBATIM (04-W2-04 / GAP-B / Decision C).
  useEffect(() => {
    const match = location.hash.match(/^#server-(.+)-cost$/);
    if (!match) return;
    const targetId = match[1]; // string — Decision C, no Number()/parseInt
    if (!targetId || targetId === "undefined" || targetId === "new") return;
    const target = useServerStore.getState().servers.find((s) => s.id === targetId);
    if (target == null) return;
    if (editingId !== targetId) startEdit(target);
    // waitForEl: poll for the cost input (the edit form renders on the next tick).
    let frame = 0;
    let attempts = 0;
    const poll = () => {
      const el = document.getElementById(`server-${targetId}-cost`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        (el as HTMLInputElement).focus();
        navigate(location.pathname + location.search, { replace: true });
        return;
      }
      if (attempts++ < 30) frame = requestAnimationFrame(poll);
    };
    frame = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot deep-link prefill;
    // re-running on editingId/startEdit identity would re-fire scroll/focus on every keystroke.
  }, [location.hash, location.pathname, location.search, navigate]);

  const addServer = async () => {
    if (!form.host || !form.username || !form.password) {
      toast.error(t("settings.credentialsRequired"));
      return;
    }
    setAdding(true);
    try {
      const res = await post<{ success: boolean; error?: string; server_id?: string }>("/api/servers", {
        name: form.name || form.host,
        description: form.description,
        host: form.host,
        username: form.username,
        password: form.password,
        vendor: form.vendor,
      });
      if (res.success) {
        toast.success(t("settings.serverAdded"));
        await saveModel(res.server_id, form.pick);
        setForm(NEW_SERVER);
        setShowForm(false);
        await loadServers();
      } else {
        // A refusal (an address that is not one, for example) comes back in the body with a 200.
        toast.error(refusalText(res.error, t("settings.serverAddFailed")));
      }
    } catch {
      toast.error(t("settings.serverAddFailed"));
    } finally {
      setAdding(false);
    }
  };

  const deleteServer = async (id: string) => {
    setDeletingId(null);
    try {
      await del(`/api/servers/${id}`);
      toast.success(t("settings.serverRemoved"));
      await loadServers();
    } catch {
      toast.error(t("settings.serverDeleteFailed"));
    }
  };

  const testServer = async (id: string) => {
    setTesting(id);
    try {
      const res = await post<{ success: boolean; power_status?: string; error?: string }>(`/api/servers/${id}/test`);
      if (res.success) {
        const status =
          res.power_status === "on"
            ? t("power.online")
            : res.power_status === "off"
              ? t("power.offline")
              : t("power.unknown");
        toast.success(t("settings.testOk", { status }));
        await loadServers();
      } else {
        toast.error(res.error || t("settings.connectionFailed"));
      }
    } catch {
      toast.error(t("settings.connectionFailed"));
    } finally {
      setTesting(null);
    }
  };

  const saveEdit = async (id: string) => {
    if (!editForm.host.trim()) {
      toast.error(t("settings.hostRequired"));
      return;
    }
    const payload: Record<string, unknown> = {
      name: editForm.name,
      description: editForm.description,
      host: editForm.host,
      vendor: editForm.vendor,
    };
    if (editForm.username.trim()) payload.username = editForm.username;
    if (editForm.password.trim()) payload.password = editForm.password;
    payload.cost_per_kwh = editForm.cost_per_kwh;
    try {
      const res = await put<{ success: boolean; error?: string }>(`/api/servers/${id}`, payload);
      // The endpoint reports a refusal in the body with a 200, so success was announced
      // even when nothing had been saved. The message is already localized server-side.
      if (!res.success) {
        toast.error(refusalText(res.error, t("settings.serverUpdateFailed")));
        return;
      }
      toast.success(t("settings.serverUpdated"));
      await saveModel(id, editForm.pick);
      // D-13 warn-but-allow: any monitoring-only (fanCapable=false) vendor warns —
      // derived from @/lib/vendors so hpe/lenovo/generic ALL warn (fixes the old
      // hardcoded unsupported-vendor list that missed 'hp'/'lenovo'). No hard block.
      const vendor = (editForm.vendor || "").toLowerCase();
      const savedServer = servers.find((srv) => srv.id === id);
      if (savedServer?.fanpilot_enabled && !isFanCapable(vendor)) {
        toast.warning(t("settings.fanpilotVendorUnsupported", { vendor }), { duration: 6000 });
      }
      setEditingId(null);
      await loadServers();
    } catch {
      toast.error(t("settings.serverUpdateFailed"));
    }
  };

  const openAddForm = () => {
    setShowForm((prev) => {
      const next = !prev;
      if (next) {
        setEditingId(null);
        setDeletingId(null);
      }
      return next;
    });
  };

  // FanPilot config mutations.
  const saveSetting = (key: string, value: unknown) =>
    accepted(put(`/api/system/app-config/fanpilot.${key}`, { value }));
  const toggleAutoRecover = async () => {
    const next = !autoRecover;
    setAutoRecover(next);
    setFanpilotSaving(true);
    try {
      await saveSetting("auto_recover_on_offline", next);
    } catch {
      setAutoRecover(!next);
      toast.error(t("settings.fanpilot.saveFailed"));
    } finally {
      setFanpilotSaving(false);
    }
  };

  const onSaveResumeThreshold = async () => {
    try {
      await saveSetting("resume_threshold_seconds", Math.round(resumeHours * 3600));
      setResumeSavedHours(resumeHours);
      toast.success(t("settings.fanpilot.resumeThresholdSaved"));
    } catch {
      toast.error(t("settings.fanpilot.saveFailed"));
    }
  };

  const onSelectFailsafeMode = async (mode: "bmc_auto" | "fixed") => {
    if (mode === failsafeMode) return;
    const prev = failsafeMode;
    setFailsafeMode(mode);
    setFanpilotSaving(true);
    try {
      await saveSetting("failsafe_mode", mode);
    } catch {
      setFailsafeMode(prev);
      toast.error(t("settings.fanpilot.saveFailed"));
    } finally {
      setFanpilotSaving(false);
    }
  };

  const onSaveFailsafeSpeed = async () => {
    try {
      await saveSetting("failsafe_speed", failsafeSpeed);
      setFailsafeSpeedSaved(failsafeSpeed);
      toast.success(t("settings.fanpilot.failsafeSpeedSaved"));
    } catch {
      toast.error(t("settings.fanpilot.saveFailed"));
    }
  };

  const renderServerForm = (
    f: typeof form | typeof editForm,
    set: (next: any) => void,
    edit = false,
  ) => {
    const pick = f.pick === undefined ? (edit && editingId && chosen[editingId]) || null : f.pick;
    return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <ModelFields
        pick={pick}
        onPick={(next, vendor = f.vendor) => set({ ...f, pick: next, vendor })}
        automatic={(edit && editingId && fronts[editingId]?.id) || undefined}
        className="sm:col-span-2"
        inputClass={inputClass}
        labelClass="mb-1 block text-xs font-medium text-muted-foreground"
      >
        <Field label={t("setup.server.vendor")}>
          <select value={f.vendor} onChange={(e) => set({ ...f, vendor: e.target.value })} className={inputClass}>
            {VENDORS.map((v) => (
              <option key={v.value} value={v.value}>
                {`${t(v.labelKey)} — ${t(TIER_LABEL_KEY[v.tier])}`}
              </option>
            ))}
          </select>
        </Field>
      </ModelFields>
      <Field label={t("setup.server.name")}>
        <input placeholder={t("setup.server.namePlaceholder")} value={f.name} onChange={(e) => set({ ...f, name: e.target.value })} autoComplete="off" className={inputClass} />
      </Field>
      <Field label={t("setup.server.host")}>
        <input placeholder={t("setup.server.hostPlaceholder")} value={f.host} onChange={(e) => set({ ...f, host: e.target.value })} autoComplete="off" autoCapitalize="none" spellCheck={false} className={inputClass} />
      </Field>
      <Field label={t("setup.server.username")}>
        <input placeholder={edit ? t("settings.editUsernamePlaceholder") : undefined} value={f.username} onChange={(e) => set({ ...f, username: e.target.value })} autoComplete="off" autoCapitalize="none" spellCheck={false} className={inputClass} />
      </Field>
      <Field label={t("setup.server.password")}>
        {/* new-password: the browser must not offer the IPMIDeck login password for a BMC. */}
        <input type="password" placeholder={edit ? t("settings.editPasswordPlaceholder") : undefined} value={f.password} onChange={(e) => set({ ...f, password: e.target.value })} autoComplete="new-password" className={inputClass} />
      </Field>
      <Field label={t("settings.descriptionLabel")} className="sm:col-span-2">
        <input value={f.description} onChange={(e) => set({ ...f, description: e.target.value })} autoComplete="off" className={inputClass} />
      </Field>
    </div>
    );
  };

  const iconBtnClass =
    "inline-flex min-h-(--control-min) min-w-(--control-min) items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9 md:min-w-9";

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.servers")}
      description={t("settings.sections.serversDescription")}
      action={
        <button
          onClick={openAddForm}
          disabled={!online}
          title={offlineTip}
          className={cn(primaryBtnClass, "inline-flex items-center gap-1.5")}
        >
          <Plus className="h-4 w-4" /> {t("settings.add")}
        </button>
      }
    >
      <FieldGroup>
        {showForm && (
          <form
            onSubmit={(e) => { e.preventDefault(); void addServer(); }}
            className="mb-4 space-y-4 rounded-md border border-border bg-muted/40 p-4"
          >
            {renderServerForm(form, setForm)}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className={secondaryBtnClass}>{t("settings.cancel")}</button>
              <button type="submit" disabled={!online || adding} title={offlineTip} className={primaryBtnClass}>
                {t("settings.addServer")}
              </button>
            </div>
          </form>
        )}

        {servers.length === 0 ? (
          <EmptyState
            icon={ServerIcon}
            title={t("settings.noServersTitle")}
            description={t("settings.noServersDescription")}
            action={{ label: t("settings.addAServer"), onClick: () => { setEditingId(null); setShowForm(true); } }}
            className="py-12"
          />
        ) : (
          <div className="space-y-2">
            {servers.map((s) => (
              <div key={s.id}>
                {/* On a phone the state and the buttons go under the picture. */}
                <div className="flex flex-wrap gap-x-5 gap-y-3 rounded-md border border-border p-4">
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="truncate text-sm font-semibold">{s.name}</div>
                    <div className="truncate font-mono text-xs text-muted-foreground">{s.host}</div>
                    {fronts[s.id] && <ServerFront {...fronts[s.id]} className="mt-3" />}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 max-sm:w-full sm:flex-col sm:items-end">
                    {/* Status: colour, icon shape and text, never colour alone. */}
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-medium",
                        s.is_online ? "bg-success/10 text-success" : "bg-danger/10 text-danger",
                      )}
                    >
                      {s.is_online
                        ? <Wifi className="h-3 w-3" aria-hidden="true" />
                        : <WifiOff className="h-3 w-3" aria-hidden="true" />}
                      <span>{s.is_online ? t("settings.aria.serverOnline") : t("settings.aria.serverOffline")}</span>
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => testServer(s.id)}
                        disabled={testing === s.id || !online}
                        title={offlineTip}
                        className={cn(iconBtnClass, "gap-1.5 px-2.5 text-xs font-medium")}
                      >
                        {testing === s.id
                          ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          : <PlugZap className="h-4 w-4" aria-hidden="true" />}
                        {t("settings.aria.testConnection")}
                      </button>
                      <button
                        type="button"
                        onClick={() => (editingId === s.id ? setEditingId(null) : startEdit(s))}
                        aria-expanded={editingId === s.id}
                        aria-label={t("settings.aria.editServer")}
                        title={t("settings.aria.editServer")}
                        className={iconBtnClass}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditingId(null); setDeletingId(s.id); }}
                        disabled={!online}
                        title={offlineTip ?? t("settings.aria.deleteServer")}
                        aria-label={t("settings.aria.deleteServer")}
                        className={cn(iconBtnClass, "text-danger hover:bg-danger/10")}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {deletingId === s.id && (
                  <InlineConfirm
                    className="mt-2"
                    confirmLabel={t("common.delete")}
                    onConfirm={() => void deleteServer(s.id)}
                    onCancel={() => setDeletingId(null)}
                    disabled={!online}
                  >
                    <Trans
                      i18nKey="settings.deleteServerConfirm"
                      values={{ name: s.name }}
                      components={[<strong key="name" className="font-semibold" />]}
                    />
                  </InlineConfirm>
                )}

                {editingId === s.id && (
                  <form
                    onSubmit={(e) => { e.preventDefault(); void saveEdit(s.id); }}
                    className="mt-2 space-y-4 rounded-md border border-border bg-muted/40 p-4"
                  >
                    {renderServerForm(editForm, setEditForm, true)}
                    <div>
                      <label htmlFor={`server-${s.id}-cost`} className="mb-1 block text-xs font-medium text-muted-foreground">
                        {t("settings.costPerKwh")}
                      </label>
                      <input
                        id={`server-${s.id}-cost`}
                        ref={costInputRef}
                        type="number"
                        step="0.001"
                        min="0"
                        placeholder="0.350"
                        value={editForm.cost_per_kwh ?? ""}
                        onChange={(e) => setEditForm({ ...editForm, cost_per_kwh: e.target.value === "" ? null : Number(e.target.value) })}
                        className={cn(inputClass, "tabular-nums sm:w-[calc(50%-0.375rem)]")}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingId(null)} className={secondaryBtnClass}>{t("settings.discardChanges")}</button>
                      <button type="submit" disabled={!online} title={offlineTip} className={primaryBtnClass}>
                        {t("settings.saveChanges")}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </FieldGroup>

      {/* FanPilot — auto-recover, resume threshold, fail-safe behavior. */}
      <FieldGroup title={t("settings.fanpilot.title")}>
        <div className="space-y-6">
          <SettingRow
            labelId="fanpilot-auto-recover-label"
            label={t("settings.fanpilot.autoRecoverLabel")}
            hint={t("settings.fanpilot.autoRecoverHint")}
          >
            <Switch
              checked={autoRecover}
              aria-labelledby="fanpilot-auto-recover-label"
              onClick={toggleAutoRecover}
              disabled={fanpilotSaving || !online}
              title={offlineTip}
            />
          </SettingRow>

          <SettingRow
            wide
            htmlFor="fanpilot-resume-threshold"
            label={t("settings.fanpilot.resumeThresholdLabel")}
            hint={t("settings.fanpilot.resumeThresholdHint")}
          >
            <div className="flex gap-2">
              <input
                id="fanpilot-resume-threshold"
                type="number"
                min={0}
                step={0.5}
                value={resumeHours}
                onChange={(e) => setResumeHours(Math.max(0, Number(e.target.value)))}
                disabled={!online}
                title={offlineTip}
                className={cn(inputClass, "tabular-nums")}
              />
              <button type="button" onClick={onSaveResumeThreshold} disabled={resumeHours === resumeSavedHours || !online} title={offlineTip} className={primaryBtnClass}>
                {t("settings.save")}
              </button>
            </div>
          </SettingRow>

          <SettingRow
            wide
            labelId="fanpilot-failsafe-label"
            label={t("settings.fanpilot.failsafeLabel")}
            hint={t("settings.fanpilot.failsafeHint")}
          >
            <div role="radiogroup" aria-labelledby="fanpilot-failsafe-label" className="flex gap-2">
              {(["fixed", "bmc_auto"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={failsafeMode === mode}
                  onClick={() => onSelectFailsafeMode(mode)}
                  disabled={fanpilotSaving || !online}
                  title={offlineTip}
                  className={cn(choiceClass(failsafeMode === mode), "flex-1")}
                >
                  {mode === "fixed" ? t("settings.fanpilot.failsafeModeFixed") : t("settings.fanpilot.failsafeModeBmcAuto")}
                </button>
              ))}
            </div>
          </SettingRow>

          {failsafeMode === "fixed" && (
            <SettingRow
              wide
              htmlFor="fanpilot-failsafe-speed"
              label={t("settings.fanpilot.failsafeSpeedLabel")}
            >
              <div className="flex items-center gap-3">
                <input
                  id="fanpilot-failsafe-speed"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={failsafeSpeed}
                  onChange={(e) => setFailsafeSpeed(Number(e.target.value))}
                  disabled={!online}
                  title={offlineTip}
                  className="range min-w-0 flex-1"
                />
                <output htmlFor="fanpilot-failsafe-speed" className="w-12 text-right text-sm font-semibold tabular-nums">{failsafeSpeed}%</output>
                <button type="button" onClick={onSaveFailsafeSpeed} disabled={failsafeSpeed === failsafeSpeedSaved || !online} title={offlineTip} className={primaryBtnClass}>
                  {t("settings.save")}
                </button>
              </div>
            </SettingRow>
          )}
        </div>
      </FieldGroup>
    </SectionPanel>
  );
}

export { VENDOR_OPTIONS };
