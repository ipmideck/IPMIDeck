import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useServerStore } from "@/stores/server-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { useEnergyResetStore } from "@/stores/energy-reset-store";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { SUPPORTED_CURRENCIES, currencyOptionLabel, type CurrencyCode } from "@/lib/currency";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { useSettings } from "./SettingsContext";
import {
  SectionPanel,
  FieldGroup,
  SettingRow,
  dangerOutlineBtnClass,
  inputClass,
} from "./primitives";

interface EnergySectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * Energy section — currency (MOVED from Appearance per brief §5) + per-server
 * energy-counter reset / reset-all. Both resets use the destructive inline
 * 2-step confirm pattern (preserved verbatim). Server IDs are STRINGS.
 *
 * The energy-reset store is hydrated at the App shell (App.tsx) so it stays fed
 * even when the user never lands on this section.
 */
export function EnergySection({ headingRef }: EnergySectionProps) {
  const { t } = useTranslation();
  const { formatDateTime } = useDateTimeFormat();
  const { online, offlineTip } = useSettings();
  const { servers } = useServerStore();
  const currency = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);

  const [resetConfirmId, setResetConfirmId] = useState<string | null>(null);
  const [resetAllConfirm, setResetAllConfirm] = useState(false);
  const resets = useEnergyResetStore((s) => s.resets);
  const resetServer = useEnergyResetStore((s) => s.resetServer);
  const resetAll = useEnergyResetStore((s) => s.resetAll);

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.sections.energy")}
      description={t("settings.sections.energyDescription")}
    >
      {/* Currency — moved from Appearance. */}
      <FieldGroup>
        <SettingRow
          wide
          htmlFor="currency-select"
          label={t("settings.currency.label")}
          hint={t("settings.sections.energyCurrencyHint")}
        >
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className={inputClass}
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c} value={c}>{currencyOptionLabel(c)}</option>
            ))}
          </select>
        </SettingRow>
      </FieldGroup>

      {/* Energy counters — per-server + reset-all (destructive confirms). */}
      <FieldGroup
        title={t("settings.energy.title")}
        action={
          <button
            type="button"
            onClick={() => { setResetConfirmId(null); setResetAllConfirm(true); }}
            disabled={servers.length === 0 || !online}
            title={offlineTip}
            className={dangerOutlineBtnClass}
          >
            {t("settings.energy.resetAll")}
          </button>
        }
      >
        {resetAllConfirm && (
          <InlineConfirm
            className="mb-4"
            confirmLabel={t("settings.energy.confirmResetAll")}
            onCancel={() => setResetAllConfirm(false)}
            onConfirm={async () => {
              try { await resetAll(); setResetAllConfirm(false); toast.success(t("settings.energy.resetSuccess")); }
              catch { toast.error(t("settings.energy.resetFailed")); }
            }}
            disabled={!online}
          >
            {t("settings.energy.confirmResetAllBody", { count: servers.length })}
          </InlineConfirm>
        )}

        {servers.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("settings.noServersDescription")}</p>
        ) : (
          <ul className="divide-y divide-border/60 rounded-md border border-border">
            {servers.map((server) => (
              <li key={server.id} className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-foreground">{server.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {resets[server.id]
                        ? t("settings.energy.lastReset", { value: formatDateTime(resets[server.id]!, { seconds: true }) })
                        : t("settings.energy.neverReset")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setResetAllConfirm(false); setResetConfirmId(server.id); }}
                    disabled={!online || resetConfirmId === server.id}
                    title={offlineTip}
                    aria-label={t("settings.energy.resetServer", { name: server.name })}
                    className={dangerOutlineBtnClass}
                  >
                    {t("settings.energy.reset")}
                  </button>
                </div>
                {resetConfirmId === server.id && (
                  <InlineConfirm
                    className="mt-3"
                    confirmLabel={t("settings.energy.confirmReset")}
                    onCancel={() => setResetConfirmId(null)}
                    onConfirm={async () => {
                      try { await resetServer(server.id); setResetConfirmId(null); toast.success(t("settings.energy.resetSuccess")); }
                      catch { toast.error(t("settings.energy.resetFailed")); }
                    }}
                    disabled={!online}
                  >
                    {t("settings.energy.confirmResetBody", { name: server.name })}
                  </InlineConfirm>
                )}
              </li>
            ))}
          </ul>
        )}
      </FieldGroup>
    </SectionPanel>
  );
}
