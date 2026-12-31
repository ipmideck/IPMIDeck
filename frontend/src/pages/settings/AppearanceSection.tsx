import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Moon, Sun, Monitor } from "lucide-react";
import { toast } from "sonner";
import { useThemeStore } from "@/stores/theme-store";
import { useTourStore } from "@/stores/tour-store";
import { useDateTimeFormat, useDisplayPrefsStore } from "@/stores/display-prefs-store";
import { intlLocale } from "@/i18n/languages";
import {
  DEFAULT_DISPLAY_PREFS,
  activeTimeZone,
  formatDate,
  formatTime,
  listTimeZones,
  type DisplayPrefs,
} from "@/lib/datetime";
import { LanguageSelect } from "@/components/LanguageSelect";
import {
  SectionPanel,
  FieldGroup,
  SettingRow,
  choiceClass,
  inputClass,
  secondaryBtnClass,
} from "./primitives";

interface AppearanceSectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * Appearance section — theme, language, and date and time display (currency MOVED to Energy per brief §5).
 * The `data-tour="language-select"` anchor is preserved byte-identical here; the
 * OnboardingTour repoints its language step to /settings/appearance in 06-09.
 */
export function AppearanceSection({ headingRef }: AppearanceSectionProps) {
  const { t } = useTranslation();
  const { theme, setTheme } = useThemeStore();
  const startTour = useTourStore((s) => s.start);

  const themeOptions = [
    { value: "dark" as const, label: t("settings.themeDark"), icon: Moon },
    { value: "light" as const, label: t("settings.themeLight"), icon: Sun },
    { value: "system" as const, label: t("settings.themeSystem"), icon: Monitor },
  ];

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.appearance")}
      description={t("settings.sections.appearanceDescription")}
    >
      <FieldGroup className="space-y-6">
        <SettingRow
          wide
          labelId="theme-label"
          label={t("settings.theme")}
          hint={t("settings.sections.appearanceThemeHint")}
        >
          <div role="radiogroup" aria-labelledby="theme-label" className="flex flex-wrap gap-2">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={theme === opt.value}
              onClick={() => setTheme(opt.value)}
              className={choiceClass(theme === opt.value)}
            >
              <opt.icon className="h-4 w-4" aria-hidden="true" />
              {opt.label}
            </button>
          ))}
          </div>
        </SettingRow>

        {/* The guided tour points at this element by its data-tour name. */}
        <div data-tour="language-select">
          <SettingRow
            wide
            label={t("settings.language")}
            hint={t("settings.sections.appearanceLanguageHint")}
          >
            <LanguageSelect className={inputClass} />
          </SettingRow>
        </div>
      </FieldGroup>

      <DateTimeGroup />

      <FieldGroup className="max-md:hidden">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-sm text-muted-foreground">{t("settings.sections.appearanceTourHint")}</p>
          <button type="button" onClick={startTour} className={secondaryBtnClass}>
            {t("tour.replay")}
          </button>
        </div>
      </FieldGroup>
    </SectionPanel>
  );
}

/**
 * How every timestamp in the interface is written. Each option label shows the current time in
 * that form, so the choice can be made by looking. Saved on the server for every browser.
 */
function DateTimeGroup() {
  const { t, i18n } = useTranslation();
  const prefs = useDisplayPrefsStore((s) => s.prefs);
  const setPrefs = useDisplayPrefsStore((s) => s.setPrefs);
  const { formatDateTime, timeZone } = useDateTimeFormat();

  useEffect(() => {
    void useDisplayPrefsStore.getState().hydrate();
  }, []);

  // The preview and the option examples show the real current time.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const locale = intlLocale(i18n.resolvedLanguage);
  const browserZone = activeTimeZone(DEFAULT_DISPLAY_PREFS);
  const zones = useMemo(() => listTimeZones(prefs.timeZone), [prefs.timeZone]);

  const example = (change: Partial<DisplayPrefs>) => ({ locale, prefs: { ...prefs, ...change } });
  const minuteOnly = { seconds: false };

  function update(change: Partial<DisplayPrefs>) {
    setPrefs({ ...prefs, ...change }).catch(() => {
      toast.error(t("settings.datetime.saveFailed"));
    });
  }

  return (
    <FieldGroup title={t("settings.datetime.title")} description={t("settings.datetime.hint")}>
      <div className="space-y-4">
        <SettingRow wide htmlFor="datetime-zone" label={t("settings.datetime.timeZone")}>
          <select
            id="datetime-zone"
            value={prefs.timeZone}
            onChange={(e) => update({ timeZone: e.target.value })}
            className={inputClass}
          >
            <option value="browser">{t("settings.datetime.timeZoneBrowser", { zone: browserZone })}</option>
            {zones.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </SettingRow>

        <SettingRow wide htmlFor="datetime-clock" label={t("settings.datetime.clock")}>
          <select
            id="datetime-clock"
            value={prefs.timeFormat}
            onChange={(e) => update({ timeFormat: e.target.value as DisplayPrefs["timeFormat"] })}
            className={inputClass}
          >
            <option value="auto">{t("settings.datetime.clockAuto")}</option>
            <option value="24h">
              {t("settings.datetime.clock24", { example: formatTime(now, example({ timeFormat: "24h" }), minuteOnly) })}
            </option>
            <option value="12h">
              {t("settings.datetime.clock12", { example: formatTime(now, example({ timeFormat: "12h" }), minuteOnly) })}
            </option>
          </select>
        </SettingRow>

        <SettingRow wide htmlFor="datetime-seconds" label={t("settings.datetime.seconds")}>
          <select
            id="datetime-seconds"
            value={prefs.seconds}
            onChange={(e) => update({ seconds: e.target.value as DisplayPrefs["seconds"] })}
            className={inputClass}
          >
            <option value="auto">{t("settings.datetime.secondsAuto")}</option>
            <option value="show">{t("settings.datetime.secondsShow")}</option>
            <option value="hide">{t("settings.datetime.secondsHide")}</option>
          </select>
        </SettingRow>

        <SettingRow wide htmlFor="datetime-date" label={t("settings.datetime.dateFormat")}>
          <select
            id="datetime-date"
            value={prefs.dateFormat}
            onChange={(e) => update({ dateFormat: e.target.value as DisplayPrefs["dateFormat"] })}
            className={inputClass}
          >
            <option value="language">
              {t("settings.datetime.dateLanguage", { example: formatDate(now, example({ dateFormat: "language" })) })}
            </option>
            <option value="iso">
              {t("settings.datetime.dateIso", { example: formatDate(now, example({ dateFormat: "iso" })) })}
            </option>
          </select>
        </SettingRow>
      </div>

      <p className="mt-4 text-sm text-muted-foreground tabular-nums">
        {t("settings.datetime.preview", { value: `${formatDateTime(now, { seconds: true })} (${timeZone})` })}
      </p>
    </FieldGroup>
  );
}
