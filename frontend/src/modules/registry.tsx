/**
 * Widget registry — maps widget_id to React component.
 * This is the static frontend registry (Phase 1: all built-in).
 *
 * Each renderer returns { body, headerActions } so the widget card chrome
 * (view toggles, reset buttons, sensor filters) can live in the card HEADER
 * via WidgetGrid's headerActions slot — keeping the widget body clean and
 * the action buttons out of the way of drag/resize controls.
 */

import { lazy, Suspense } from "react";
import { InsideHeaderActions, InsideLoading } from "@/modules/rack/InsideHeaderActions";
import type { InsideView } from "@/modules/rack/insidePlaces";
import { MetricWidget } from "@/modules/sensors/widgets/MetricWidget";
import { SensorChart, SensorChartHeaderActions } from "@/modules/sensors/widgets/SensorChart";
import { VoltagesWidget, VoltagesHeaderActions, type VoltagesView } from "@/modules/sensors/widgets/VoltagesWidget";
import { ServersHeaderActions, ServersWidget } from "@/modules/sensors/widgets/ServersWidget";
import { RecentEventsWidget, RecentEventsHeaderActions } from "@/modules/sel/widgets/RecentEventsWidget";
import { PowerStatusWidget } from "@/modules/power/widgets/PowerStatusWidget";
import { PowerControlsWidget, PowerControlsHeaderActions } from "@/modules/power/widgets/PowerControlsWidget";
import { PowerStatsWidget, PowerStatsHeaderActions } from "@/modules/power/widgets/PowerStatsWidget";
import { EnergyCostWidget, EnergyCostHeaderActions } from "@/modules/power/widgets/EnergyCostWidget";
import { PsuRedundancyWidget } from "@/modules/power/widgets/PsuRedundancyWidget";
import { FanPilotStatusWidget } from "@/modules/fanpilot/widgets/FanPilotStatusWidget";
import { CHART_TYPE_LABEL, type ChartType } from "@/modules/sensors/sensorUtils";
import type { WidgetLayout } from "@/stores/layout-store";
import { useModuleStore } from "@/stores/module-store";
import i18n from "@/i18n";
import { moduleName } from "@/lib/moduleNames";
import type { TFunction } from "i18next";
import { PowerOff } from "lucide-react";

/** Its drawings are heavy: only a dashboard that has it loads them. */
const InsideWidget = lazy(() => import("@/modules/rack/InsideWidget"));

interface Size {
  w: number;
  h: number;
}

/** Persist a widget-config change (e.g. MetricWidget sensor selection), with a new size if it needs
 *  one. Wired by WidgetGrid. */
export type ConfigChange = (config: Record<string, unknown>, size?: Size) => void;

interface WidgetProps {
  serverId: string;
  config?: Record<string, unknown>;
  onConfigChange?: ConfigChange;
}

const INSIDE_SIZE: Record<InsideView, Size> = { horizontal: { w: 4, h: 4 }, vertical: { w: 2, h: 5 } };

/** Result of rendering a widget: body fills the card content area; optional
 *  headerActions render in the card title bar between the title and the
 *  server-tag/X buttons. */
export interface WidgetRenderResult {
  body: React.ReactNode;
  headerActions?: React.ReactNode;
}

export const WIDGET_MAP: Record<
  string,
  (props: WidgetProps & { layout: WidgetLayout }) => WidgetRenderResult
> = {
  "sensors-metric": ({ serverId, config, onConfigChange }) => ({
    body: (
      <MetricWidget
        serverId={serverId}
        sensorName={(config?.sensor as string) || undefined}
        label={(config?.label as string) || undefined}
        onSelectSensor={
          onConfigChange ? (name) => onConfigChange({ sensor: name }) : undefined
        }
      />
    ),
  }),
  "sensors-chart": ({ serverId, config, onConfigChange }) => {
    const chartType = (config?.type as "temperature" | "fan" | "power") || "temperature";
    const hiddenSensors = (config?.hiddenSensors as string[]) || undefined;
    const view = (config?.view as "chart" | "cards") || "chart";
    const onHiddenChange = onConfigChange
      ? (hidden: string[]) => onConfigChange({ hiddenSensors: hidden })
      : undefined;
    const onViewChange = onConfigChange
      ? (v: "chart" | "cards") => onConfigChange({ view: v })
      : undefined;
    return {
      body: (
        <SensorChart
          serverId={serverId}
          chartType={chartType}
          hiddenSensors={hiddenSensors}
          onHiddenChange={onHiddenChange}
          view={view}
          onViewChange={onViewChange}
        />
      ),
      headerActions: (
        <SensorChartHeaderActions
          serverId={serverId}
          chartType={chartType}
          hiddenSensors={hiddenSensors}
          onHiddenChange={onHiddenChange}
          view={view}
          onViewChange={onViewChange}
        />
      ),
    };
  },
  "sensors-voltages": ({ serverId, config, onConfigChange }) => {
    const props = {
      serverId,
      hiddenSensors: (config?.hiddenSensors as string[]) || undefined,
      onHiddenChange: onConfigChange
        ? (hidden: string[]) => onConfigChange({ hiddenSensors: hidden })
        : undefined,
      view: (config?.view as VoltagesView) || "list",
      onViewChange: onConfigChange
        ? (view: VoltagesView) => onConfigChange({ view })
        : undefined,
    };
    return { body: <VoltagesWidget {...props} />, headerActions: <VoltagesHeaderActions {...props} /> };
  },
  "sensors-servers": () => ({ body: <ServersWidget />, headerActions: <ServersHeaderActions /> }),
  "sensors-inside": ({ serverId, config, layout, onConfigChange }) => {
    const view: InsideView = config?.view === "vertical" ? "vertical" : "horizontal";
    const upright = layout.h > layout.w;
    return {
      body: (
        <Suspense fallback={<InsideLoading />}>
          <InsideWidget serverId={serverId} view={view} />
        </Suspense>
      ),
      headerActions: (
        <InsideHeaderActions
          serverId={serverId}
          view={view}
          onViewChange={
            onConfigChange &&
            // A server standing in a wide card would be tiny, and the other way round.
            ((next) => onConfigChange({ view: next }, upright === (next === "vertical") ? undefined : INSIDE_SIZE[next]))
          }
        />
      ),
    };
  },
  "sel-recent": ({ serverId }) => ({
    body: <RecentEventsWidget serverId={serverId} />,
    headerActions: <RecentEventsHeaderActions serverId={serverId} />,
  }),
  "power-status": ({ serverId }) => ({
    body: <PowerStatusWidget serverId={serverId} />,
  }),
  "power-controls": ({ serverId, config, onConfigChange }) => {
    const view = (config?.view as "compact" | "chart") || "compact";
    const onViewChange = onConfigChange
      ? (v: "compact" | "chart") => onConfigChange({ view: v })
      : undefined;
    return {
      body: (
        <PowerControlsWidget
          serverId={serverId}
          view={view}
          onViewChange={onViewChange}
        />
      ),
      headerActions: (
        <PowerControlsHeaderActions
          serverId={serverId}
          view={view}
          onViewChange={onViewChange}
        />
      ),
    };
  },
  "power-stats": ({ serverId }) => ({
    body: <PowerStatsWidget serverId={serverId} />,
    // 04-W6-03: Export CSV button in the card header toolbar.
    headerActions: <PowerStatsHeaderActions serverId={serverId} />,
  }),
  // 04-W2-06: Energy Cost — derives w/h from the saved layout so the widget can
  // pick its 2x2 (cost-only) vs 3x2 (chart) layout (Decision N kWh chart inside).
  "power-energy-cost": ({ serverId, layout }) => ({
    body: <EnergyCostWidget serverId={serverId} w={layout.w} h={layout.h} />,
    // 04-W6-03: Export CSV button in the card header toolbar.
    headerActions: <EnergyCostHeaderActions serverId={serverId} />,
  }),
  // 04-W5-02: PSU Redundancy — derives w/h from the saved layout to pick 2x2 (per-PSU
  // cards) vs 2x1 (status pill + N-of-M-OK). PSUs detected by sensor TYPE (Decision S).
  "power-psu-redundancy": ({ serverId, layout }) => ({
    body: <PsuRedundancyWidget serverId={serverId} w={layout.w} h={layout.h} />,
  }),
  "fanpilot-status": ({ serverId }) => ({
    body: <FanPilotStatusWidget serverId={serverId} />,
  }),
};

/** Widgets about every server at once: no server to choose, and no server colour on the card. */
export const ALL_SERVERS_WIDGET_IDS = new Set(["sensors-servers"]);

/** The rows of a widget as wide as the page, for a page that narrow. */
export function phoneRows({ widget_id, h, config }: WidgetLayout, width = 360): number {
  // The buttons of the power controls are finger-sized on a phone.
  if (widget_id === "power-controls") return h + 1;
  // A server lying down is as tall as the width allows: with more rows it would float in the middle.
  if (widget_id === "sensors-inside" && config?.view !== "vertical")
    return Math.min(h, Math.ceil((width / 1.75 + 52) / 136));
  return h;
}

export function renderWidget(
  layout: WidgetLayout,
  defaultServerId: string,
  onConfigChange?: ConfigChange
): WidgetRenderResult {
  const renderer = WIDGET_MAP[layout.widget_id];
  if (!renderer) {
    return {
      body: (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {i18n.t("widget.unknownWidget", { id: layout.widget_id })}
        </div>
      ),
    };
  }
  const serverId = layout.server_id || defaultServerId;
  return renderer({ serverId, config: layout.config, layout, onConfigChange });
}

/** Placeholder rendered in the widget body when the owning module is disabled. */
function DisabledPlaceholder({ moduleId }: { moduleId: string }) {
  // Module-store gate is reactive; read the active language so the placeholder
  // re-translates on language change without a hook (it's rendered inside the grid).
  return (
    <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
      <PowerOff className="mb-2 h-5 w-5" />
      <p>{i18n.t("widget.moduleDisabled")}</p>
      <p className="mt-1 text-xs">
        {i18n.t("widget.moduleDisabledHint", {
          module: moduleName(i18n.t, moduleId, moduleId),
        })}
      </p>
    </div>
  );
}

/**
 * Render hook — gates on the owning module's enabled state via a real
 * useModuleStore subscription so a toggle re-renders reactively. Returns the
 * same { body, headerActions } shape as renderWidget; when the module is
 * disabled, headerActions is omitted (no chrome on the placeholder).
 *
 * MUST be called at the top level of a component (React hook rules) — see
 * WidgetGrid's WidgetCard subcomponent.
 */
export function useWidgetRender(
  layout: WidgetLayout,
  defaultServerId: string,
  onConfigChange?: ConfigChange
): WidgetRenderResult {
  const enabled = useModuleStore((s) => s.isEnabled(layout.module_id));
  if (!enabled) {
    return { body: <DisabledPlaceholder moduleId={layout.module_id} /> };
  }
  return renderWidget(layout, defaultServerId, onConfigChange);
}

export function getWidgetTitle(layout: WidgetLayout, t: TFunction): string {
  // sensors-metric title is the (BMC-sourced) sensor name when set, otherwise a
  // translated generic. The chart "type" is an app-defined axis, translated below.
  const titles: Record<string, string> = {
    "sensors-metric": (layout.config?.sensor as string) || t("widget.titleSensor"),
    "sensors-chart": t(CHART_TYPE_LABEL[(layout.config?.type as ChartType) ?? "temperature"]),
    "sensors-voltages": t("widget.titleVoltages"),
    "sensors-servers": t("widget.titleAllServers"),
    "sensors-inside": t("widget.titleInside"),
    "sel-recent": t("widget.titleRecentEvents"),
    "power-status": t("widget.titlePower"),
    "power-controls": t("widget.titlePowerControl"),
    "power-stats": t("widget.titlePowerStats"),
    "power-energy-cost": t("widget.titleEnergyCost"),
    "power-psu-redundancy": t("widget.titlePsuRedundancy"),
    "fanpilot-status": t("widget.titleFanpilot"),
    "fanpilot-curve": t("widget.titleFanCurve"),
  };
  return titles[layout.widget_id] || layout.widget_id;
}

/** What can be added: every widget, once for each of its views. */
export interface WidgetOffer {
  id: string;
  /** What makes this view. */
  config?: Record<string, unknown>;
  /** Says what this view shows; without it, the text about the widget does. */
  descKey?: string;
  /** Without it, the size the backend gives the widget. */
  size?: Size;
}

/** What to look for it under, in the order shown. */
export const WIDGET_GROUPS: { nameKey: string; offers: WidgetOffer[] }[] = [
  {
    nameKey: "widget.serversName",
    offers: [
      { id: "sensors-inside" },
      { id: "sensors-inside", config: { view: "vertical" }, descKey: "widget.viewInsideVerticalDesc", size: INSIDE_SIZE.vertical },
      { id: "sensors-servers" },
      { id: "sel-recent" },
    ],
  },
  {
    nameKey: "widget.viewTemperature",
    offers: [
      { id: "sensors-chart", config: { type: "temperature", view: "chart" }, descKey: "widget.viewTemperatureDesc" },
      { id: "sensors-metric" },
    ],
  },
  {
    nameKey: "widget.titleFans",
    offers: [
      { id: "sensors-chart", config: { type: "fan", view: "cards" }, descKey: "widget.viewFanCardsDesc" },
      { id: "sensors-chart", config: { type: "fan", view: "chart" }, descKey: "widget.viewFanChartDesc" },
      { id: "fanpilot-status" },
    ],
  },
  {
    nameKey: "widget.titlePower",
    offers: [
      { id: "power-controls", config: { view: "compact" }, descKey: "widget.viewCompactDesc" },
      { id: "power-controls", config: { view: "chart" }, descKey: "widget.viewLiveChartDesc" },
      { id: "power-psu-redundancy" },
      { id: "power-status" },
    ],
  },
  {
    nameKey: "power.powerDraw",
    offers: [
      { id: "sensors-chart", config: { type: "power", view: "chart" }, descKey: "widget.viewPowerDesc" },
      { id: "power-stats" },
      { id: "power-energy-cost" },
    ],
  },
  {
    nameKey: "widget.titleVoltages",
    offers: [
      { id: "sensors-voltages", config: { view: "list" }, descKey: "widget.viewVoltageListDesc" },
      { id: "sensors-voltages", config: { view: "chart" }, descKey: "widget.viewVoltageChartDesc" },
    ],
  },
];
