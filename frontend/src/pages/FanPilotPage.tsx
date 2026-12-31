import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { useBottomBar } from "@/hooks/useBottomBar";
import { useServerStore } from "@/stores/server-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useBackendOnline } from "@/stores/connection-store";
import type { SensorReading } from "@/stores/sensor-store";
import { get, post, put, del } from "@/api/client";
import { accepted, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { Segmented } from "@/components/common/Segmented";
import { sensorNamesForType } from "@/modules/sensors/sensorUtils";
import type { CurvePoint } from "@/modules/fanpilot/CurveEditor";
import { FanGroupsPanel } from "@/modules/fanpilot/FanGroupsPanel";
import {
  groupSpeedsText,
  groupsInUse,
  type FanGroup,
  type FanLayout,
  type GroupSpeed,
} from "@/modules/fanpilot/fanGroups";
import { FAN_MODES, type FanMode } from "@/modules/fanpilot/fanModes";
import { NewProfile, type NewProfileBody } from "@/modules/fanpilot/NewProfile";
import { ProfileEditor } from "@/modules/fanpilot/ProfileEditor";
import { ProfileStrip } from "@/modules/fanpilot/ProfileStrip";
import { profileName } from "@/modules/fanpilot/profileText";
import {
  profileSavePayload,
  profileSensorMode,
  profileSensors,
  type SensorMode,
} from "@/modules/fanpilot/sourceSensors";
import { toast } from "sonner";
import { AlertTriangle, Fan } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface FanProfile {
  id: string;
  name: string;
  description: string;
  curve_points: CurvePoint[];
  hysteresis: number;
  safety_threshold: number;
  source_sensor: string;
  /** Sensors the curve follows (1 to 8); the backend keeps source_sensor as the first. */
  source_sensors: string[];
  /** How several sensors combine: the hottest ("max") or their mean ("avg"). */
  sensor_mode: SensorMode;
  is_preset: boolean;
}

interface FanStatus {
  enabled: boolean;
  mode: FanMode;
  /** Backend returns the active profile as a row `{id, name}` (or null), not a string. */
  profile: { id: number; name: string } | null;
  current_speed_pct: number | null;
  /** What each fan group is doing, empty until its first speed is accepted. */
  groups?: GroupSpeed[];
  /** A temperature is over its limit and every group is held at 100%. */
  hot?: boolean;
}

// localStorage key for "last opened profile" — UI preference only (profiles are
// global, not per-server, so a single key is sufficient). Read on profiles fetch,
// written whenever the operator selects a different profile.
const LAST_PROFILE_KEY = "fanpilot:last-profile-id";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

// Stable empty-readings reference so the Zustand selector below never returns a
// fresh object on each render (otherwise Object.is sees a "change" → infinite
// re-render → React #185 on cold load of /fanpilot). See GAP-04.
const EMPTY_READINGS: Record<string, SensorReading> = {};

// Default values for the preset profiles — sourced from migration 001_initial.sql.
// Used by the "Reset to default" button (preset profiles only).
const PRESET_DEFAULTS: Record<
  string,
  { curve_points: CurvePoint[]; hysteresis: number; safety_threshold: number }
> = {
  Silent: {
    curve_points: [
      { temp: 30, speed: 20 }, { temp: 50, speed: 30 },
      { temp: 70, speed: 60 }, { temp: 85, speed: 100 },
    ],
    hysteresis: 3, safety_threshold: 85,
  },
  Balanced: {
    curve_points: [
      { temp: 30, speed: 30 }, { temp: 50, speed: 50 },
      { temp: 70, speed: 80 }, { temp: 80, speed: 100 },
    ],
    hysteresis: 3, safety_threshold: 85,
  },
  Performance: {
    curve_points: [
      { temp: 30, speed: 50 }, { temp: 50, speed: 70 },
      { temp: 70, speed: 90 }, { temp: 75, speed: 100 },
    ],
    hysteresis: 3, safety_threshold: 85,
  },
  "Full Speed": {
    curve_points: [
      { temp: 20, speed: 100 }, { temp: 100, speed: 100 },
    ],
    hysteresis: 3, safety_threshold: 85,
  },
};

/* ------------------------------------------------------------------ */
/*  Main FanPilot Page                                                 */
/* ------------------------------------------------------------------ */

/** Comparable form of what Save would send, points in temperature order. */
function snapshot(profile: FanProfile): string {
  return JSON.stringify(
    profileSavePayload({
      ...profile,
      curve_points: [...profile.curve_points].sort((a, b) => a.temp - b.temp),
    })
  );
}

export default function FanPilotPage() {
  const { t } = useTranslation();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const sensorReadings = useSensorStore((s) =>
    (contextServerId ? s.readings[contextServerId] : undefined) ?? EMPTY_READINGS
  );
  const online = useBackendOnline();

  // Profiles
  const [profiles, setProfiles] = useState<FanProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editedProfile, setEditedProfile] = useState<FanProfile | null>(null);
  // The profile as stored, to tell whether the editor holds unsaved changes.
  const [savedSnapshot, setSavedSnapshot] = useState("");

  // Fan status
  const [status, setStatus] = useState<FanStatus | null>(null);
  const [manualSpeed, setManualSpeed] = useState(50);
  // Manual or Groups picked but not applied: its controls are open and the server has been sent
  // nothing.
  const [draft, setDraft] = useState<"manual" | "groups" | null>(null);
  // Which fans can be told apart on this server, and the groups in use.
  const [layout, setLayout] = useState<FanLayout | null>(null);
  // The groups as changed on the page, until they are applied.
  const [editedGroups, setEditedGroups] = useState<FanGroup[] | null>(null);
  const [modeLoading, setModeLoading] = useState(false);
  const modeBarRef = useRef<HTMLDivElement>(null);
  // Apply-in-flight guard: prevents the user from spamming Apply (which fired
  // multiple parallel POSTs and toasts) while a request is pending.
  const [applyingSpeed, setApplyingSpeed] = useState(false);
  // `manualSpeed` should reflect the operator's INTENT, not the polled fan state.
  // We seed it ONCE from the first status fetch so the slider starts where the BMC
  // actually is, then stop overwriting it from polling — otherwise the 5s status
  // poll would snap the slider back mid-edit (and the post-apply fetchStatus would
  // do the same before the BMC had reported the new value, making the user think
  // the click silently failed).
  const manualSpeedSeededRef = useRef(false);

  // Loading
  const [loading, setLoading] = useState(true);

  const [creating, setCreating] = useState(false);
  // Where the groups and the curve do not fit side by side, the one in sight.
  const [view, setView] = useState<"groups" | "curve">("groups");
  // Save-and-Activate loading state (disables both Save buttons during the 2-step call)
  const [activating, setActivating] = useState(false);

  // Real temperature sensors on this server — vendor-agnostic, driven by the backend's
  // unit-derived `type` field. Replaces the hardcoded demo names ("CPU Temp", "Inlet Temp"...)
  // that don't exist on most BMCs (e.g. the R720 reports "CPU 1"/"CPU 2"/"Inlet Temp").
  const temperatureSensors = useMemo(
    () => sensorNamesForType(sensorReadings, "temperature"),
    [sensorReadings]
  );

  // Another server can be chosen while an answer is on its way.
  const stillHere = () => useServerStore.getState().contextServerId === contextServerId;
  /** Says which server it is about, once it is no longer the one on the page. */
  const about = (text: string) => {
    if (stillHere()) return text;
    const server = useServerStore.getState().servers.find((s) => s.id === contextServerId);
    return `${server?.name ?? contextServerId}: ${text}`;
  };

  /* ---------- Fetch profiles ---------- */
  const lastRead = useRef(0);
  /** True when the list on the page is the one just read. */
  const fetchProfiles = useCallback(async () => {
    const read = ++lastRead.current;
    try {
      // Backend returns { profiles: [...] } (routes.py:47), NOT a bare array.
      // Unwrap and guard so setProfiles only ever receives an array — otherwise
      // profiles.map(...) in render throws "c.map is not a function".
      const data = await get<{ profiles: FanProfile[] }>("/api/modules/fanpilot/profiles");
      // Asked again since then: this list may be the one before a change.
      if (read !== lastRead.current) return false;
      // The database numbers profiles; the editor compares ids as strings throughout.
      const list = (Array.isArray(data.profiles) ? data.profiles : []).map((p) => ({
        ...p,
        id: String(p.id),
        curve_points:
          typeof p.curve_points === "string" ? JSON.parse(p.curve_points as string) : p.curve_points,
        source_sensors: profileSensors(p),
        sensor_mode: profileSensorMode(p),
      }));
      setProfiles(list);
      if (list.length > 0) {
        // Keep the current selection; otherwise reopen the profile opened last, or the first one
        // when that one was deleted or storage is unavailable.
        let saved: string | null = null;
        try {
          saved = localStorage.getItem(LAST_PROFILE_KEY);
        } catch { /* localStorage may throw in private browsing — ignore */ }
        const exists = (id: string | null) => list.some((p) => p.id === id);
        setSelectedId((cur) => (exists(cur) ? cur : exists(saved) ? saved : list[0].id));
      }
      return true;
    } catch {
      return false; // API may not be ready yet
    }
  }, []);

  /* ---------- Fetch status ---------- */
  const fetchStatus = useCallback(async () => {
    if (!contextServerId) return;
    try {
      // Backend status shape (routes.py:133-137) is { server_id, enabled, profile };
      // it does NOT include `mode` or `current_speed_pct`. So the mode-active
      // highlight (status?.mode === mode) simply never matches and the speed
      // readout (current_speed_pct != null) renders "--" — both best-effort and
      // null-safe. Not redesigned here (out of scope for the GAP-02 fix).
      const data = await get<FanStatus>(
        `/api/modules/fanpilot/${contextServerId}/status`
      );
      if (!stillHere()) return;
      setStatus(data);
      // Seed the slider from the BMC ONCE (first successful status fetch). After
      // that, `manualSpeed` is purely operator-controlled — see manualSpeedSeededRef.
      if (data.current_speed_pct != null && !manualSpeedSeededRef.current) {
        setManualSpeed(data.current_speed_pct);
        manualSpeedSeededRef.current = true;
      }
    } catch {
      // Server may not support it yet
    }
  }, [contextServerId]);

  /* ---------- Fetch the fans that can be told apart ---------- */
  const fetchLayout = useCallback(async () => {
    if (!contextServerId) return;
    try {
      // The groups come with the profiles they follow: without them they would be shown, and sent
      // back, at a fixed speed.
      const profilesRead = fetchProfiles();
      const data = await accepted(get<FanLayout>(`/api/modules/fanpilot/${contextServerId}/fans`));
      if (!(await profilesRead) || !stillHere()) return;
      setLayout(data);
      // A recognition is moving the fans, started before this page was opened: show it.
      if (data.detection.running) setDraft("groups");
    } catch {
      // Groups stay unavailable until the server answers.
    }
  }, [contextServerId, fetchProfiles]);

  useEffect(() => {
    // New server context = re-seed the slider from that server's BMC. Without
    // resetting the ref the slider would keep showing the previous server's
    // last-set value when the operator switches servers.
    manualSpeedSeededRef.current = false;
    setStatus(null);
    setDraft(null);
    setEditedGroups(null);
    setLayout(null);
    setLoading(true);
    Promise.all([fetchLayout(), fetchStatus()]).finally(() => setLoading(false));
  }, [fetchStatus, fetchLayout]);

  // Follow a recognition while it runs.
  const detecting = !!layout?.detection.running;
  useEffect(() => {
    if (!detecting) return;
    const interval = setInterval(fetchLayout, 1000);
    return () => clearInterval(interval);
  }, [detecting, fetchLayout]);

  // Live polling — keeps the Fan Mode highlight, the speed readout and the groups, which can be
  // changed from another device, fresh without a page refresh.
  useEffect(() => {
    if (!contextServerId) return;
    const interval = setInterval(() => {
      void fetchStatus();
      void fetchLayout();
    }, 5000);
    return () => clearInterval(interval);
  }, [contextServerId, fetchStatus, fetchLayout]);

  useBottomBar(modeBarRef, contextServerId);

  /* ---------- Persist last opened profile ---------- */
  useEffect(() => {
    if (selectedId == null) return;
    try {
      localStorage.setItem(LAST_PROFILE_KEY, String(selectedId));
    } catch { /* localStorage may throw in private browsing — ignore */ }
  }, [selectedId]);

  /* ---------- Sync editedProfile when selection changes ---------- */
  const stored = profiles.find((p) => p.id === selectedId);
  const storedSnapshot = stored ? snapshot(stored) : "";
  // Not at every reading of the list: only what is stored replaces what is being edited.
  useEffect(() => {
    setEditedProfile(stored ?? null);
    setSavedSnapshot(storedSnapshot);
  }, [selectedId, storedSnapshot, contextServerId]);

  /* ---------- Auto-fix source sensors that are all missing ----------
   * If NONE of the profile's stored source sensors exists on this server (a default
   * "CPU Temp" left over from demo, or a profile saved against another BMC), swap the
   * list to the first real temperature sensor so the curve has live data. When at least
   * one exists, the missing ones stay listed and marked so the user decides. Local edit
   * only — requires Save to persist. */
  useEffect(() => {
    if (!editedProfile) return;
    if (temperatureSensors.length === 0) return;
    if (editedProfile.source_sensors.some((n) => temperatureSensors.includes(n))) return;
    setEditedProfile((p) => (p ? { ...p, source_sensors: [temperatureSensors[0]] } : p));
  }, [editedProfile, temperatureSensors]);

  // The groups to show: as edited, as stored, or all fans together doing what they do now.
  const groups = useMemo<FanGroup[]>(
    () => editedGroups ?? groupsInUse(layout, status, profiles, { name: t("fanpilot.groupNumber", { number: 1 }), color: 0 }),
    [editedGroups, layout, profiles, status, t]
  );

  // Some servers can only give every fan the same speed.
  const modes = FAN_MODES.filter(({ mode }) => mode !== "groups" || layout?.supported !== false);
  const chosenMode = draft ?? status?.mode;
  const groupsOpen = chosenMode === "groups" && layout !== null;
  const groupsPending =
    groupsOpen && (editedGroups !== null || status?.mode !== "groups" || layout.groups.length === 0);

  const unsaved = !!editedProfile && snapshot(editedProfile) !== savedSnapshot;

  // True for a profile that is driving fans now: all of them, or those of a group.
  // Drives the visibility of "Save and Activate" and keeps "Save" semantically
  // identical to "save the active profile and apply live".
  const inUse = (id: string) =>
    status?.mode === "groups"
      ? !!layout?.groups.some((g) => String(g.profile_id) === id)
      : status?.mode === "fanpilot" && status.profile != null && String(status.profile.id) === id;
  const isActiveProfile = !!editedProfile && inUse(editedProfile.id);

  /* ---------- Handlers ---------- */

  const handleSave = async () => {
    if (!editedProfile) return;
    try {
      await accepted(
        put(`/api/modules/fanpilot/profiles/${editedProfile.id}`, profileSavePayload(editedProfile))
      );
      // If this profile is currently active, the backend wakes the loop on PUT so
      // the change reaches the fans within ~1s.
      toast.success(isActiveProfile ? t("fanpilot.savedApplyingLive") : t("fanpilot.profileSaved"));
      fetchProfiles();
    } catch (e) {
      toast.error(refusalText(e, t("fanpilot.saveFailed")));
    }
  };

  // Save the profile and activate it on the current server (switches the server to
  // FanPilot mode if it isn't already). Only shown for non-active profiles.
  const handleSaveAndActivate = async () => {
    if (!editedProfile || !contextServerId) return;
    setActivating(true);
    try {
      await accepted(
        put(`/api/modules/fanpilot/profiles/${editedProfile.id}`, profileSavePayload(editedProfile))
      );
      await accepted(
        post(`/api/modules/fanpilot/${contextServerId}/mode`, {
          mode: "fanpilot",
          profile_id: editedProfile.id,
        })
      );
      toast.success(about(t("fanpilot.savedAndActivated", { name: profileName(t, editedProfile.name) })));
      if (stillHere()) dropDraft();
      fetchProfiles();
      fetchStatus();
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.saveActivateFailed"))));
    } finally {
      setActivating(false);
    }
  };

  // Reset a preset profile to its migration defaults — local edit only, user clicks
  // Save (or Save and Activate) to persist. The source sensors are intentionally NOT reset
  // because the migration default ("CPU Temp") is the demo bug we already fixed; the
  // auto-fix effect handles invalid sensors transparently.
  const handleReset = () => {
    if (!editedProfile || !editedProfile.is_preset) return;
    const defaults = PRESET_DEFAULTS[editedProfile.name];
    if (!defaults) {
      toast.error(t("fanpilot.noDefaultForPreset"));
      return;
    }
    setEditedProfile({
      ...editedProfile,
      curve_points: defaults.curve_points,
      hysteresis: defaults.hysteresis,
      safety_threshold: defaults.safety_threshold,
    });
    toast.success(t("fanpilot.resetPersistHint"));
  };

  const handleCreate = async (profile: NewProfileBody) => {
    try {
      const created = await accepted(
        post<{ success: boolean; profile_id: number }>("/api/modules/fanpilot/profiles", profile)
      );
      toast.success(t("fanpilot.profileCreated"));
      setCreating(false);
      await fetchProfiles();
      setSelectedId(String(created.profile_id));
      setView("curve");
    } catch (e) {
      toast.error(refusalText(e, t("fanpilot.createFailed")));
    }
  };

  const handleDelete = async () => {
    if (!editedProfile || editedProfile.is_preset) return;
    try {
      await accepted(del(`/api/modules/fanpilot/profiles/${editedProfile.id}`));
      toast.success(t("fanpilot.profileDeleted"));
      fetchProfiles();
    } catch (e) {
      toast.error(refusalText(e, t("fanpilot.deleteFailed")));
    }
  };

  const dropDraft = () => {
    setDraft(null);
    setEditedGroups(null);
  };

  const handleModeChange = async (mode: FanMode) => {
    if (!contextServerId) return;
    if (mode === "manual" || mode === "groups") {
      // Choosing a speed or the groups comes first: only Apply reaches the fans.
      if (chosenMode === mode) return;
      dropDraft();
      if (status?.mode === mode) return;
      if (mode === "manual") {
        setManualSpeed(status?.current_speed_pct ?? 50);
        manualSpeedSeededRef.current = true;
      }
      setDraft(mode);
      setView("groups");
      return;
    }
    if (draft) {
      dropDraft();
      // Going back to the mode the server never left is not a command, unless a recognition
      // left the fans at its own speed.
      if (status?.mode === mode && layout?.detection.error !== "not_restored") return;
    }
    setModeLoading(true);
    try {
      const body: Record<string, unknown> = { mode };
      if (mode === "fanpilot" && selectedId) body.profile_id = selectedId;
      await accepted(post(`/api/modules/fanpilot/${contextServerId}/mode`, body));
      const modeLabel = mode === "auto" ? t("fanpilot.modeAuto") : t("fanpilot.modeFanpilot");
      toast.success(about(t("fanpilot.modeSet", { mode: modeLabel })));
      if (stillHere()) setEditedGroups(null);
      fetchStatus();
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.setModeFailed"))));
    } finally {
      setModeLoading(false);
    }
  };

  const handleManualSpeedApply = async () => {
    if (!contextServerId || applyingSpeed) return; // re-entrancy guard
    setApplyingSpeed(true);
    const speedToApply = manualSpeed;
    try {
      await accepted(
        post(`/api/modules/fanpilot/${contextServerId}/mode`, {
          mode: "manual",
          speed: speedToApply,
        })
      );
      toast.success(about(t("fanpilot.manualSpeedSet", { speed: speedToApply })));
      // The status first, so the slider stays in place while the draft becomes the real mode.
      await fetchStatus();
      if (stillHere()) setDraft(null);
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.setSpeedFailed"))));
    } finally {
      setApplyingSpeed(false);
    }
  };

  const handleGroupsApply = async () => {
    if (!contextServerId || applyingSpeed) return;
    setApplyingSpeed(true);
    // A name cleared and left empty gets its number back.
    const named = groups.map((g) => ({
      ...g,
      name: g.name.trim() || t("fanpilot.groupNumber", { number: (g.color ?? groups.length) + 1 }),
    }));
    try {
      await accepted(
        post(`/api/modules/fanpilot/${contextServerId}/mode`, { mode: "groups", groups: named })
      );
      toast.success(about(t("fanpilot.groupsApplied")));
      await Promise.all([fetchStatus(), fetchLayout()]);
      if (stillHere()) dropDraft();
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.setModeFailed"))));
    } finally {
      setApplyingSpeed(false);
    }
  };

  const handleDetect = async () => {
    if (!contextServerId) return;
    try {
      await accepted(post(`/api/modules/fanpilot/${contextServerId}/fans/detect`));
      // The groups being edited are made of controls that may change.
      if (stillHere()) setEditedGroups(null);
      await fetchLayout();
    } catch (e) {
      toast.error(about(refusalText(e, t("fanpilot.detectError.no_answer"))));
    }
  };

  const handleStopDetecting = () => {
    del(`/api/modules/fanpilot/${contextServerId}/fans/detect`).catch(() =>
      toast.error(about(t("fanpilot.detectError.no_answer")))
    );
  };

  const cancelDraft = () => {
    dropDraft();
    // The Cancel button goes away with the row: keep the keyboard on the mode buttons.
    modeBarRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  };

  /* ---------- Render ---------- */

  const cancelButton = (
    <button
      type="button"
      onClick={cancelDraft}
      disabled={applyingSpeed}
      className="min-h-(--control-min) rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
    >
      {t("common.cancel")}
    </button>
  );
  const applyButton = (onApply: () => void) => (
    <button
      type="button"
      onClick={onApply}
      disabled={!online || applyingSpeed}
      title={!online ? t("header.backendDisconnected") : undefined}
      className="min-h-(--control-min) rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
    >
      {applyingSpeed ? t("fanpilot.applying") : t("fanpilot.apply")}
    </button>
  );

  if (!contextServerId) {
    return (
      <>
        <Header title={t("nav.fanpilot")} />
        <div className="flex-1 overflow-auto p-6">
          <EmptyState
            icon={Fan}
            title={t("fanpilot.noServerTitle")}
            description={t("fanpilot.noServerDescription")}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={t("nav.fanpilot")}
        readout={
          online && status?.current_speed_pct != null && status.mode !== "groups" ? (
            <div className="flex items-center gap-1.5 text-sm">
              {/* Cyan is reserved for cooling. */}
              <Fan className="h-4 w-4 text-cyan-ink" aria-hidden />
              <span className="font-mono font-semibold">{status.current_speed_pct}%</span>
            </div>
          ) : undefined
        }
      />

      <ProfileStrip
        // The one being edited as it is now, before it is saved.
        profiles={profiles.map((p) => (p.id === editedProfile?.id ? editedProfile : p))}
        selectedId={selectedId}
        runningId={status?.mode === "fanpilot" && status.profile ? String(status.profile.id) : null}
        groups={groupsOpen ? groups : []}
        readings={sensorReadings}
        online={online}
        onSelect={(id) => {
          setSelectedId(id);
          setView("curve");
        }}
        onNew={() => setCreating(true)}
      />

      {/* Up to lg one scrolling column, with the mode bar stuck to the bottom. From lg everything
          fits the page: the chart takes the room left, the groups scroll on their own. */}
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
        {groupsOpen && editedProfile && (
          <fieldset aria-label={t("fanpilot.title")} className="shrink-0 px-4 pt-4 sm:px-6 xl:hidden">
            <Segmented
              options={[
                { value: "groups", label: t("fanpilot.groupsTitle") },
                { value: "curve", label: t("fanpilot.viewCurve", { name: profileName(t, editedProfile.name) }) },
              ]}
              value={view}
              onChange={setView}
            />
          </fieldset>
        )}
        <div className="flex flex-1 flex-col lg:min-h-0 xl:flex-row">
          {groupsOpen && (
            <FanGroupsPanel
              key={contextServerId}
              layout={layout}
              groups={groups}
              live={online && !groupsPending ? (status?.groups ?? null) : null}
              hot={online && !!status?.hot}
              profiles={profiles}
              readings={sensorReadings}
              online={online}
              onChange={setEditedGroups}
              onDetect={handleDetect}
              onStop={handleStopDetecting}
              onEditCurve={(id) => {
                setSelectedId(id);
                setView("curve");
              }}
              className={cn(
                "lg:min-h-0 lg:flex-1 xl:w-96 xl:flex-none xl:border-r xl:border-border 2xl:w-[27rem]",
                view === "curve" && editedProfile && "max-xl:hidden"
              )}
            />
          )}
          <div
            className={cn(
              "min-w-0 flex-1 p-4 sm:px-6 lg:min-h-0 lg:overflow-y-auto",
              groupsOpen && view === "groups" && "max-xl:hidden"
            )}
          >
            {editedProfile ? (
              <ProfileEditor
                key={editedProfile.id}
                profile={editedProfile}
                unsaved={unsaved}
                active={isActiveProfile}
                activating={activating}
                online={online}
                sensors={temperatureSensors}
                readings={sensorReadings}
                onChange={(change) => setEditedProfile({ ...editedProfile, ...change })}
                onSave={handleSave}
                onActivate={handleSaveAndActivate}
                onReset={handleReset}
                onDelete={handleDelete}
              />
            ) : loading || profiles.length > 0 ? (
              <EmptyState
                icon={Fan}
                title={t("fanpilot.loadingProfilesTitle")}
                description={t("fanpilot.loadingProfilesDescription")}
              />
            ) : (
              <EmptyState
                icon={Fan}
                title={t("fanpilot.noProfilesTitle")}
                description={t("fanpilot.noProfilesDescription")}
                action={{ label: t("fanpilot.createProfile"), onClick: () => setCreating(true) }}
              />
            )}
          </div>
        </div>

        {/* ---- Fan mode and live status ---- */}
        <div
          ref={modeBarRef}
          className="sticky bottom-0 z-10 shrink-0 border-t border-border bg-card px-4 py-2.5 sm:px-6 sm:py-3 lg:static"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex items-center gap-x-3 max-sm:w-full">
              <span id="fan-mode-label" className="text-sm font-semibold max-sm:sr-only">
                {t("fanpilot.fanMode")}
              </span>
              <div
                role="group"
                aria-labelledby="fan-mode-label"
                className="flex gap-1 rounded-lg bg-muted p-1 max-sm:w-full"
              >
                {modes.map(({ mode, labelKey, descKey, icon: Icon }) => {
                  const active = chosenMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      disabled={
                        modeLoading || !online || detecting || (mode === "groups" && !layout)
                      }
                      onClick={() => handleModeChange(mode)}
                      title={!online ? t("header.backendDisconnected") : t(descKey)}
                      className={cn(
                        "flex min-h-(--control-min) items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8",
                        // Four in a row on a phone: the icon goes over the name.
                        "max-sm:min-w-0 max-sm:flex-1 max-sm:flex-col max-sm:justify-center max-sm:gap-0.5 max-sm:px-1 max-sm:py-1 max-sm:text-xs max-sm:leading-tight",
                        active
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {t(labelKey)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: live status readout — gated on `online` so a stale spinning fan
                or cached speed % never lies about the current state. When offline we
                surface a plain "Disconnected" instead of the last-known mode. */}
            <div className="flex min-w-0 items-center gap-2 text-sm">
              {!online && (
                <span className="flex items-center gap-1.5 text-danger">
                  {/* Offline state pairs the danger token with a non-color companion
                      (the alert glyph + text) so it reads without relying on hue (D-04). */}
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {t("fanpilot.disconnectedStatus")}
                </span>
              )}
              {online && status?.mode === "auto" && (
                <span className="text-muted-foreground">{t("fanpilot.bmcControlling")}</span>
              )}
              {online && status?.mode === "manual" && (
                <span className="text-muted-foreground">
                  {t("fanpilot.fixedAt")}{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {status.current_speed_pct ?? "—"}%
                  </span>
                </span>
              )}
              {online && status?.mode === "fanpilot" && (
                <div className="flex items-center gap-1.5">
                  {/* The active-FanPilot fan carries the cyan cooling motif (D-06,
                      was generic blue) and respects prefers-reduced-motion: the
                      rotation is the one animation on this page, so the
                      component-scoped `motion-reduce:animate-none` makes it a static
                      cyan fan for motion-sensitive users (D-05, PRODUCT.md a11y) —
                      state stays legible (cyan + label + %) without the spin. */}
                  <Fan className="h-4 w-4 animate-fan-spin text-cyan-ink" aria-hidden />
                  <span className="text-muted-foreground">{t("fanpilot.profileLabel")}</span>
                  <span className="font-medium text-foreground">
                    {status.profile ? profileName(t, status.profile.name) : "—"}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-mono font-semibold text-foreground">
                    {status.current_speed_pct ?? "—"}%
                  </span>
                </div>
              )}
              {online && status?.mode === "groups" && (
                <div className="flex min-w-0 items-center gap-1.5">
                  <Fan className="h-4 w-4 shrink-0 animate-fan-spin text-cyan-ink" aria-hidden />
                  <span className="min-w-0 font-medium">
                    {groupSpeedsText(status.groups ?? []) || t("fanpilot.modeGroups")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Manual speed control — full row, in manual mode or while choosing the speed for it.
              The slider thumb carries the cyan cooling motif (D-06): manual fan
              speed is a thermal/cooling affordance, so the thumb reads cyan rather
              than the navy primary reserved for actions. */}
          {chosenMode === "manual" && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <div className="flex min-w-0 max-w-xl flex-1 basis-64 items-center gap-3">
                <label htmlFor="manual-speed" className="shrink-0 text-sm text-muted-foreground">
                  {t("fanpilot.setSpeed")}
                </label>
                <input
                  id="manual-speed"
                  type="range"
                  min={0}
                  max={100}
                  value={manualSpeed}
                  onChange={(e) => setManualSpeed(Number(e.target.value))}
                  className="range min-w-0 flex-1 [--range-thumb:var(--color-cyan)]"
                />
                <span className="w-12 shrink-0 text-right font-mono text-sm font-semibold tabular-nums">
                  {manualSpeed}%
                </span>
              </div>
              {draft && cancelButton}
              {applyButton(handleManualSpeedApply)}
              {draft && (
                <p className="text-sm text-muted-foreground">{t("fanpilot.manualNotApplied")}</p>
              )}
            </div>
          )}
          {groupsPending && groups.length > 0 && !detecting && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              {cancelButton}
              {applyButton(handleGroupsApply)}
              <p className="text-sm text-muted-foreground">{t("fanpilot.groupsNotApplied")}</p>
            </div>
          )}
        </div>
      </main>

      {creating && (
        <NewProfile
          profiles={profiles}
          from={selectedId}
          readings={sensorReadings}
          online={online}
          onCreate={handleCreate}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}
