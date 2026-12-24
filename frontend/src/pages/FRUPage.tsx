import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { Header } from "@/components/layout/Header";
import { useServerStore } from "@/stores/server-store";
import { useSensorStore } from "@/stores/sensor-store";
import { useBackendOnline } from "@/stores/connection-store";
import { get, post } from "@/api/client";
import { copyText } from "@/lib/clipboard";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { RefreshCw, Copy, ServerOff, CircuitBoard, Server, Cpu, Info } from "lucide-react";

interface FRUData {
  sections: Record<string, { field: string; value: string }[]>;
  fetched_at: string | null;
}

/** Strip ipmitool's "FRU Device Description :" noise and give common devices a friendly label. */
function cleanSection(raw: string, t: TFunction): string {
  const s = raw.replace(/^FRU Device Description\s*:?\s*/i, "").trim();
  if (/builtin fru device/i.test(s)) return t("fru.section.systemBoard");
  if (/^(board|chassis|product)$/i.test(s)) return t(`fru.section.${s.toLowerCase()}`);
  const ps = s.match(/^PS(\d+)/i);
  if (ps) return t("fru.section.powerSupply", { n: ps[1] });
  const bp = s.match(/^BP(\d+)/i);
  if (bp) return t("fru.section.backplane", { n: bp[1] });
  if (/^PERC/i.test(s) || /storage cntlr/i.test(s)) return t("fru.section.storageController");
  if (/^NDC/i.test(s)) return t("fru.section.networkDaughterCard");
  return s || raw;
}

/** The field name in the interface language; ipmitool's own name when it is not a standard one. */
function fieldLabel(field: string, t: TFunction): string {
  const key = field
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (_, c: string) => c.toUpperCase());
  return t(`fru.field.${key}`, { defaultValue: field });
}

/** Pick the first present value among candidate field names within a section. */
function pick(fields: { field: string; value: string }[], names: string[]): string | undefined {
  for (const n of names) {
    const f = fields.find((x) => x.field.toLowerCase() === n.toLowerCase());
    if (f?.value) return f.value;
  }
  return undefined;
}

export default function FRUPage() {
  const { t } = useTranslation();
  const { formatDateTime } = useDateTimeFormat();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const readings = useSensorStore((s) => (contextServerId ? s.readings[contextServerId] : undefined));
  const [data, setData] = useState<FRUData | null>(null);
  const [loading, setLoading] = useState(false);
  // True once this server has answered, so "no data" is never shown while still asking.
  const [loaded, setLoaded] = useState(false);
  const online = useBackendOnline();

  const loadFRU = async (serverId: string) => {
    try {
      const res = await get<FRUData>(`/api/modules/fru/${serverId}`);
      // The server may have been switched while this one was answering.
      if (useServerStore.getState().contextServerId === serverId) setData(res);
    } catch { /* ignore */ }
    if (useServerStore.getState().contextServerId === serverId) setLoaded(true);
  };

  const refresh = async () => {
    if (!contextServerId) return;
    setLoading(true);
    try {
      const res = await post<{ success: boolean; error?: string }>(
        `/api/modules/fru/${contextServerId}/refresh`
      );
      // An unreachable BMC is answered with a 200 and success: false.
      if (!res.success) {
        toast.error(res.error || t("fru.refreshFailed"));
        return;
      }
      await loadFRU(contextServerId);
      toast.success(t("fru.refreshed"));
    } catch {
      toast.error(t("fru.refreshFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Never leave the previous server's hardware on screen under the new server's name.
    setData(null);
    setLoaded(false);
    if (contextServerId) void loadFRU(contextServerId);
  }, [contextServerId]);

  const copyToClipboard = async (text: string) => {
    if (await copyText(text)) toast.success(t("fru.copied"));
    else toast.error(t("fru.copyFailed"));
  };

  const copyButton = (value: string, field: string) => (
    <button
      type="button"
      onClick={() => void copyToClipboard(value)}
      aria-label={t("fru.copyField", { field })}
      title={t("fru.copyField", { field })}
      className="inline-flex min-h-(--control-min) min-w-(--control-min) shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:min-h-7 md:min-w-7"
    >
      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );

  const sections = data?.sections || {};
  const hasSections = Object.keys(sections).length > 0;

  // CPUs detected — inferred from per-CPU temperature sensors (IPMI FRU has no CPU inventory).
  const cpuCount = useMemo(() => {
    if (!readings) return 0;
    return Object.entries(readings).filter(
      ([name, r]) => r?.type === "temperature" && /^cpu\b/i.test(name)
    ).length;
  }, [readings]);

  // Build a system summary from the system-board / product / chassis FRU devices, EXCLUDING
  // peripheral devices (PSUs, backplanes, storage controllers, NIC) whose own "Board Product"
  // would otherwise be mistaken for the system model. Works for both the real BMC naming
  // ("Builtin FRU Device") and the demo/clean naming ("BOARD"/"PRODUCT"/"CHASSIS").
  const summary = useMemo(() => {
    const sysFields: { field: string; value: string }[] = [];
    for (const [k, f] of Object.entries(sections)) {
      if (/\bPS\d|power\s*sup|^bp\d|backplane|perc|storage cntlr|\bndc\b|\bdrive\b|network/i.test(k)) continue;
      sysFields.push(...f);
    }
    if (sysFields.length === 0) return null;
    const model = pick(sysFields, ["Product Name", "Board Product"]);
    const vendor = pick(sysFields, ["Product Manufacturer", "Board Mfg"]);
    const serviceTag = pick(sysFields, ["Product Serial", "Chassis Serial", "Board Serial"]);
    const assetTag = pick(sysFields, ["Product Asset Tag", "Chassis Asset Tag"]);
    if (!model && !vendor && !serviceTag) return null;
    return { model, vendor, serviceTag, assetTag };
  }, [sections]);

  return (
    <>
      <Header title={t("nav.fru")}>
        <button
          onClick={refresh}
          disabled={loading || !online || !contextServerId}
          title={!online ? t("header.backendDisconnected") : undefined}
          className="flex min-h-(--control-min) items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> {t("fru.refresh")}
        </button>
      </Header>
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        {!hasSections ? (
          !contextServerId ? (
            <EmptyState
              icon={ServerOff}
              title={t("fru.noServerTitle")}
              description={t("fru.noServerDescription")}
            />
          ) : !loaded ? (
            <div className="mx-auto max-w-6xl space-y-6" aria-hidden="true">
              <div className="h-36 animate-pulse rounded-lg border border-border bg-muted" />
              <div className="h-64 animate-pulse rounded-lg border border-border bg-muted" />
            </div>
          ) : (
            <EmptyState
              icon={CircuitBoard}
              title={t("fru.noDataTitle")}
              description={t("fru.noDataDescription")}
            />
          )
        ) : (
          // Earned hierarchy (D-06): a max-width frame lets the warm canvas border the
          // lifted surfaces; no new color, only the inherited blueprint layers + weight.
          <div className="mx-auto max-w-6xl space-y-6">
            {/* System overview — the headline specs, pulled from the system-board FRU device.
                The lead card: elevated off the canvas (shadow-sm) so it reads as primary. */}
            {summary && (summary.model || summary.vendor || summary.serviceTag) && (
              <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Server className="h-6 w-6 text-link" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {/* Value-first: the system model is the lead element, foreground + bold. */}
                    <h2 className="text-xl font-bold leading-tight text-foreground">{summary.model || t("fru.unknownSystem")}</h2>
                    <p className="text-sm text-muted-foreground">{summary.vendor}</p>
                    <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-xs">
                      {summary.serviceTag && (
                        // Stacked label-over-value: the muted field name is secondary,
                        // the mono value is the foreground lead (value-first, D-06).
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-muted-foreground">{t("fru.serviceTag")}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-sm font-semibold text-foreground">{summary.serviceTag}</span>
                            {copyButton(summary.serviceTag, t("fru.serviceTag"))}
                          </div>
                        </div>
                      )}
                      {summary.assetTag && (
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs text-muted-foreground">{t("fru.assetTag")}</span>
                          <span className="flex min-h-(--control-min) items-center font-mono text-sm font-semibold text-foreground md:min-h-7">{summary.assetTag}</span>
                        </div>
                      )}
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("fru.cpusDetected")}
                        </span>
                        {/* Inferred from live sensor readings — when offline that count
                            would be the LAST seen, so we render an em dash instead. */}
                        <span className="flex min-h-(--control-min) items-center font-mono text-sm font-semibold text-foreground md:min-h-7">{online && cpuCount > 0 ? cpuCount : "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Honest capability note — IPMI/FRU does not expose CPU model or RAM. */}
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                {t("fru.capabilityNote")}
              </p>
            </div>

            {/* All FRU devices, with cleaned/friendly section names. Each card earns
                hierarchy via the inherited blueprint layers (D-06): the card surface lifts
                off the canvas (shadow-sm + hover), a surface-2 header band carries a LEGIBLE
                (non-muted) device title as the scan anchor, and field VALUES lead each row. */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(sections).map(([section, fields]) => (
                <div key={section} className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                  <div className="border-b border-border bg-muted px-4 py-2.5">
                    <h3 className="text-sm font-semibold text-foreground">{cleanSection(section, t)}</h3>
                  </div>
                  <div className="divide-y divide-border">
                    {fields.map((f, i) => (
                      <div key={i} className="flex min-h-(--control-min) items-center justify-between gap-4 px-4 py-1 md:min-h-9">
                        <span className="shrink-0 text-xs text-muted-foreground">{fieldLabel(f.field, t)}</span>
                        <div className="flex min-w-0 items-center gap-1">
                          <span className="min-w-0 text-right font-mono text-xs font-semibold text-foreground [overflow-wrap:anywhere]">{f.value}</span>
                          {/serial|part/i.test(f.field) && copyButton(f.value, fieldLabel(f.field, t))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {data?.fetched_at && (
              <p className="text-xs text-muted-foreground">
                {/* Label keyed in Plan 02; the date VALUE now formats in the active locale (D-16). */}
                {t("fru.lastUpdated", { value: formatDateTime(data.fetched_at, { seconds: true }) })}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
