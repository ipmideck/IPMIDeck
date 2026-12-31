import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { get, post, put } from "@/api/client";
import { toast } from "sonner";
import { accepted, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { Switch } from "@/components/common/Switch";
import { useSettings } from "./SettingsContext";
import {
  SectionPanel,
  FieldGroup,
  SettingRow,
  dangerOutlineBtnClass,
  formatBytes,
  primaryBtnClass,
  secondaryBtnClass,
} from "./primitives";

interface SystemSectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * System section — Data (retention/db-stats/cleanup) + Network (HTTPS/cert/
 * gen-cert) + Backup (download/restore). Three destructive 2-step confirms live
 * here (cleanup, HTTPS-enable, restore) — preserved verbatim.
 *
 * certPath/keyPath are read from the shell context (NOT section-local state) so
 * the generated paths survive navigating away from System and back (medium caveat).
 */
export function SystemSection({ headingRef }: SystemSectionProps) {
  const { t, i18n } = useTranslation();
  const { formatDateTime } = useDateTimeFormat();
  const { online, offlineTip, certPath, setCertPath, keyPath, setKeyPath } = useSettings();
  const dataLocale = i18n.resolvedLanguage || "en";

  // --- Data ---
  const [retentionDays, setRetentionDays] = useState(30);
  const [retentionSaved, setRetentionSaved] = useState(30);
  const [dbStats, setDbStats] = useState({ db_size_bytes: 0, sensor_readings_rows: 0, oldest_reading_timestamp: null as string | null });
  const [cleanupConfirm, setCleanupConfirm] = useState(false);
  const [cleanupBusy, setCleanupBusy] = useState(false);

  const refreshDbStats = async () => {
    try {
      const r = await get<{ success: boolean; db_size_bytes: number; sensor_readings_rows: number; oldest_reading_timestamp: string | null }>("/api/system/db-stats");
      if (r.success) {
        setDbStats({ db_size_bytes: r.db_size_bytes, sensor_readings_rows: r.sensor_readings_rows, oldest_reading_timestamp: r.oldest_reading_timestamp });
      }
    } catch { /* offline indicator handles connectivity */ }
  };

  useEffect(() => {
    get<{ success: boolean; days: number }>("/api/system/retention-days")
      .then((r) => { if (r.success) { setRetentionDays(r.days); setRetentionSaved(r.days); } })
      .catch(() => { /* keep default 30 */ });
    void refreshDbStats();
  }, []);

  const onSaveRetention = async () => {
    try {
      await accepted(put("/api/system/retention-days", { days: retentionDays }));
      setRetentionSaved(retentionDays);
      toast.success(t("settings.data.retentionSaved"));
    } catch {
      toast.error(t("settings.data.saveFailed"));
    }
  };

  const onRunCleanup = async () => {
    setCleanupBusy(true);
    try {
      const r = await post<{ success: boolean; deleted_rows: number }>("/api/system/retention-cleanup-now");
      if (r.success) { toast.success(t("settings.data.cleanupDone")); setCleanupConfirm(false); await refreshDbStats(); }
    } catch {
      toast.error(t("settings.data.cleanupFailed"));
      setCleanupConfirm(false);
    } finally {
      setCleanupBusy(false);
    }
  };

  // --- Network ---
  const [https, setHttps] = useState(false);
  const [httpsConfirm, setHttpsConfirm] = useState(false);
  const [networkBusy, setNetworkBusy] = useState(false);

  // The switch shows what is stored: starting it at "off" hid an HTTPS that was already on.
  useEffect(() => {
    get<{ success: boolean; https: boolean; cert_path: string; key_path: string }>("/api/system/https")
      .then((r) => {
        if (!r.success) return;
        setHttps(r.https);
        if (r.cert_path) setCertPath(r.cert_path);
        if (r.key_path) setKeyPath(r.key_path);
      })
      .catch(() => { /* offline indicator handles connectivity */ });
  }, [setCertPath, setKeyPath]);

  const onGenCert = async () => {
    setNetworkBusy(true);
    try {
      const r = await post<{ success: boolean; cert_path?: string; key_path?: string; error?: string }>("/api/system/gen-cert");
      if (r.success && r.cert_path && r.key_path) {
        setCertPath(r.cert_path);
        setKeyPath(r.key_path);
        toast.success(t("settings.network.genCertDone"));
      } else {
        toast.error(refusalText(r.error, t("settings.network.saveFailed")));
      }
    } catch {
      toast.error(t("settings.network.saveFailed"));
    } finally {
      setNetworkBusy(false);
    }
  };

  const applyHttps = async (next: boolean) => {
    setNetworkBusy(true);
    try {
      const r = await put<{ success: boolean; error?: string }>("/api/system/https", { https: next });
      if (!r.success) {
        toast.error(refusalText(r.error, t("settings.network.saveFailed")));
        return;
      }
      setHttps(next);
      setHttpsConfirm(false);
      toast.success(t("settings.network.httpsSaved"));
    } catch {
      toast.error(t("settings.network.saveFailed"));
    } finally {
      setNetworkBusy(false);
    }
  };

  const onToggleHttps = async () => {
    if (!https && !httpsConfirm) { setHttpsConfirm(true); return; }
    await applyHttps(!https);
  };

  // --- Backup & Restore ---
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const onDownloadBackup = async () => {
    try {
      const res = await fetch("/api/system/backup", { method: "POST", credentials: "include" });
      if (!res.ok) throw new Error("backup_failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ipmideck-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(t("settings.backup.downloadDone"));
    } catch {
      toast.error(t("settings.backup.downloadFailed"));
    }
  };

  const onRestore = async () => {
    if (!restoreFile) return;
    try {
      const res = await fetch("/api/system/restore", {
        method: "POST",
        headers: { "Content-Type": "application/zip" },
        body: restoreFile,
        credentials: "include",
      });
      const j = (await res.json()) as { success: boolean; error?: string };
      if (j.success) {
        toast.success(t("settings.backup.restoreUploaded"));
        setRestoreConfirm(false);
        setRestoreFile(null);
        if (restoreInputRef.current) restoreInputRef.current.value = "";
      } else {
        toast.error(refusalText(j.error, t("settings.backup.restoreFailed")));
      }
    } catch {
      toast.error(t("settings.backup.restoreFailed"));
    }
  };

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.sections.system")}
      description={t("settings.sections.systemDescription")}
    >
      {/* Data */}
      <FieldGroup title={t("settings.data.title")}>
        <div className="space-y-6">
          <SettingRow
            wide
            htmlFor="retention-days"
            label={t("settings.data.retentionLabel")}
            hint={t("settings.data.retentionHint")}
          >
            <div className="flex items-center gap-3">
              <input
                id="retention-days"
                type="range"
                min={7}
                max={365}
                step={1}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                disabled={!online}
                className="range min-w-0 flex-1"
              />
              <output htmlFor="retention-days" className="w-10 text-right text-sm font-semibold tabular-nums">{retentionDays}</output>
              <button type="button" onClick={onSaveRetention} disabled={retentionDays === retentionSaved || !online} title={offlineTip} className={primaryBtnClass}>
                {t("settings.save")}
              </button>
            </div>
          </SettingRow>

          <dl className="space-y-2 text-sm">
            {[
              [t("settings.data.dbSize"), formatBytes(dbStats.db_size_bytes)],
              [t("settings.data.rowCount"), dbStats.sensor_readings_rows.toLocaleString(dataLocale)],
              [
                t("settings.data.oldestReading"),
                dbStats.oldest_reading_timestamp
                  ? formatDateTime(dbStats.oldest_reading_timestamp, { seconds: true })
                  : "—",
              ],
            ].map(([name, value]) => (
              <div key={name} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="text-right font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          {/* The nightly cleanup and this button both use the saved value, not the slider's. */}
          {cleanupConfirm ? (
            <InlineConfirm
              confirmLabel={t("settings.data.confirmCleanup")}
              onCancel={() => setCleanupConfirm(false)}
              onConfirm={() => void onRunCleanup()}
              disabled={cleanupBusy || !online}
            >
              {t("settings.data.confirmCleanupBody", { days: retentionSaved })}
            </InlineConfirm>
          ) : (
            <button type="button" onClick={() => setCleanupConfirm(true)} disabled={!online} title={offlineTip} className={dangerOutlineBtnClass}>
              {t("settings.data.runCleanup")}
            </button>
          )}
        </div>
      </FieldGroup>

      {/* Network */}
      <FieldGroup title={t("settings.network.title")}>
        <div className="space-y-6">
          <SettingRow
            labelId="https-label"
            label={t("settings.network.httpsLabel")}
            hint={t("settings.network.httpsHint")}
          >
            <Switch
              checked={https}
              aria-labelledby="https-label"
              onClick={onToggleHttps}
              disabled={networkBusy || !online}
              title={offlineTip}
            />
          </SettingRow>

          <div className="rounded-md border border-warning/40 bg-warning/5 p-3">
            <p className="flex items-start gap-2 text-sm text-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <span>{t("settings.network.selfSignedNote")}</span>
            </p>
            {httpsConfirm && !https && (
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setHttpsConfirm(false)} className={secondaryBtnClass}>{t("settings.cancel")}</button>
                <button type="button" autoFocus onClick={onToggleHttps} disabled={networkBusy || !online} title={offlineTip} className={primaryBtnClass}>
                  {t("settings.network.confirmHttps")}
                </button>
              </div>
            )}
          </div>

          <dl className="space-y-3 text-sm">
            {[
              [t("settings.network.certPath"), certPath],
              [t("settings.network.keyPath"), keyPath],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="mt-0.5 break-all font-mono text-xs text-foreground">{value || "—"}</dd>
              </div>
            ))}
          </dl>

          <button type="button" onClick={onGenCert} disabled={networkBusy || !online} title={offlineTip} className={secondaryBtnClass}>
            {t("settings.network.genCertButton")}
          </button>
        </div>
      </FieldGroup>

      {/* Backup & Restore */}
      <FieldGroup title={t("settings.backup.title")}>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="min-w-0 text-sm text-muted-foreground">{t("settings.backup.downloadHint")}</p>
            <button type="button" onClick={onDownloadBackup} disabled={!online} title={offlineTip} className={primaryBtnClass}>
              {t("settings.backup.downloadBackup")}
            </button>
          </div>

          <div className="space-y-3">
            <SettingRow
              wide
              htmlFor="restore-file"
              label={t("settings.backup.uploadRestore")}
              hint={t("settings.backup.restoreHint")}
            >
              <input
                id="restore-file"
                ref={restoreInputRef}
                type="file"
                accept=".zip"
                onChange={(e) => { setRestoreConfirm(false); setRestoreFile(e.target.files?.[0] ?? null); }}
                className="w-full text-sm text-muted-foreground file:mr-3 file:min-h-(--control-min) file:cursor-pointer file:rounded-md file:border file:border-solid file:border-border file:bg-background file:px-3 file:text-sm file:font-medium file:text-foreground md:file:min-h-9"
              />
            </SettingRow>
            {restoreFile && !restoreConfirm && (
              <div className="flex sm:justify-end">
                <button type="button" onClick={() => setRestoreConfirm(true)} disabled={!online} title={offlineTip} className={dangerOutlineBtnClass}>
                  {t("settings.backup.uploadRestore")}
                </button>
              </div>
            )}
            {restoreConfirm && (
              <InlineConfirm
                confirmLabel={t("settings.backup.confirmRestore")}
                onCancel={() => setRestoreConfirm(false)}
                onConfirm={() => void onRestore()}
                disabled={!online}
              >
                {t("settings.backup.confirmRestoreBody")}
              </InlineConfirm>
            )}
          </div>
        </div>
      </FieldGroup>
    </SectionPanel>
  );
}
