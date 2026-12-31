import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Heart,
  Code2,
  Globe,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/common/Switch";
import { useUIOverlayStore } from "@/stores/ui-overlay-store";
import { useUpdateStore } from "@/stores/update-store";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { useSettings } from "./SettingsContext";
import { SectionPanel, FieldGroup, SettingRow, secondaryBtnClass } from "./primitives";

interface AboutSectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * About section — live version (/api/config), creator attribution (VERBATIM,
 * preserved from the monolith; no new/duplicated personal data), and sponsor.
 *
 * It also carries the update controls, because this is where an operator already comes to ask
 * "what am I running": the version, what changed in it, whether a newer one exists, and whether
 * the app is allowed to find out.
 */
export function AboutSection({ headingRef }: AboutSectionProps) {
  const { t } = useTranslation();
  // The browser's own locale, as this line has always used; zone and clock follow the preference.
  const { formatDateTime } = useDateTimeFormat({ browserLocale: true });
  const { appVersion, online, offlineTip } = useSettings();
  const setChangelogOpen = useUIOverlayStore((s) => s.setChangelogOpen);
  const setUpdateOpen = useUIOverlayStore((s) => s.setUpdateOpen);

  const state = useUpdateStore((s) => s.state);
  const loadState = useUpdateStore((s) => s.loadState);
  const checkNow = useUpdateStore((s) => s.checkNow);
  const setConsent = useUpdateStore((s) => s.setConsent);
  const checking = useUpdateStore((s) => s.checking);

  // The outcome of the last button press, distinct from the stored state: pressing Check and
  // learning "you are already up to date" is an answer, and it has to be visible even though
  // nothing about the state changed.
  const [result, setResult] = useState<"upToDate" | "available" | "failed" | null>(null);
  const [consentError, setConsentError] = useState(false);

  useEffect(() => {
    if (state === null) void loadState();
  }, [state, loadState]);

  const suppressed = state !== null && !state.enabled;
  const consent = Boolean(state?.consent);
  const version = appVersion ?? state?.current_version ?? null;

  const lastChecked = state?.checked_at
    ? formatDateTime(state.checked_at, { seconds: true })
    : null;

  async function handleCheck() {
    setResult(null);
    const next = await checkNow();
    // A failed check still carries the update an earlier one found; that answer stays true, so
    // it is shown rather than hidden behind the failure.
    if (next?.update_available) setResult("available");
    else if (next === null || next.error) setResult("failed");
    else setResult("upToDate");
  }

  async function handleConsent(next: boolean) {
    setConsentError(false);
    try {
      await setConsent(next);
    } catch {
      setConsentError(true);
    }
  }

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.about.title")}
      description={t("settings.sections.aboutDescription")}
    >
      <FieldGroup>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">{t("settings.version")}</span>
            {/* The version opens the same history the sidebar opens — one place to read it. */}
            <button
              type="button"
              onClick={() => setChangelogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-sm min-h-(--control-min) md:min-h-8 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {version ?? "—"}
              <span className="font-sans text-xs text-muted-foreground underline underline-offset-2">
                {t("updates.releaseNotes")}
              </span>
            </button>
          </div>
          <div className="border-t border-border/60" />
          <div className="flex items-start gap-3 pt-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">LT</div>
            <div>
              <p className="text-sm font-medium">Luigi Tanzillo</p>
              <p className="text-xs text-muted-foreground">{t("settings.creatorRole")}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <a href="https://github.com/dev-luigi" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground md:min-h-8">
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> dev-luigi <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a href="https://luigitanzillo.it/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground md:min-h-8">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" /> luigitanzillo.it <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a href="https://github.com/sponsors/dev-luigi" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-pink-500/40 bg-pink-500/10 px-2.5 text-xs font-medium text-pink-700 transition-colors hover:bg-pink-500/20 md:min-h-8 dark:text-pink-400">
                  <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> {t("settings.sponsor")} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </FieldGroup>

      <FieldGroup
        title={t("updates.settingsTitle")}
        description={t("updates.settingsDescription")}
      >
        {/* When the configuration forbids it, the controls are inert AND the reason is named.
            An operator must never be left clicking something that silently does nothing. */}
        {suppressed && (
          <p
            role="status"
            className="mb-4 flex items-start gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t("updates.suppressedByConfig")}</span>
          </p>
        )}

        <SettingRow
          labelId="updates-consent-label"
          label={t("updates.consentLabel")}
          hint={t("updates.consentHint")}
        >
          <Switch
            checked={consent}
            aria-labelledby="updates-consent-label"
            disabled={suppressed || !online}
            title={!online ? offlineTip : undefined}
            onClick={() => void handleConsent(!consent)}
          />
        </SettingRow>

        {consentError && (
          <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t("updates.consentFailed")}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleCheck()}
            disabled={suppressed || checking || !online}
            title={!online ? offlineTip : undefined}
            className={cn(secondaryBtnClass, "inline-flex items-center gap-2")}
          >
            {checking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            {checking ? t("updates.checking") : t("updates.checkNow")}
          </button>

          {lastChecked && (
            <span className="text-xs text-muted-foreground">
              {t("updates.lastChecked", { when: lastChecked })}
            </span>
          )}
        </div>

        {/* Every outcome is announced, and none of them relies on colour alone. */}
        <div className="mt-3 min-h-[1.25rem]">
          {result === "upToDate" && (
            <p role="status" className="flex items-center gap-1.5 text-sm text-success">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t("updates.upToDate", { version: version ?? "" })}
            </p>
          )}
          {result === "available" && (
            <p
              role="status"
              className={cn(
                "flex flex-wrap items-center gap-1.5 text-sm",
                state?.is_security ? "text-danger" : "text-foreground",
              )}
            >
              {state?.is_security ? (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              {state?.is_security
                ? t("updates.securityUpdateAvailable", { version: state?.latest_version })
                : t("updates.updateAvailable", { version: state?.latest_version })}
              <button
                type="button"
                onClick={() => setUpdateOpen(true)}
                className="inline-flex items-center gap-1 font-medium underline underline-offset-2 hover:no-underline"
              >
                {t("updateDialog.open")}
              </button>
            </p>
          )}
          {result === "failed" && (
            <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t("updates.checkFailed")}
            </p>
          )}
        </div>
      </FieldGroup>
    </SectionPanel>
  );
}
