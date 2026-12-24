import { useTranslation } from "react-i18next";
import { AlertOctagon, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { FIELD } from "@/modules/fanpilot/GroupSetting";
import { FanList } from "@/modules/rack/FanControls";
import { ModelFields, modelName } from "@/modules/rack/ModelFields";
import type { PartSensors, Readings, Supply } from "@/modules/rack/partReadings";
import { ReadingValue } from "@/modules/rack/ReadingValue";
import type { FanControlState } from "@/modules/rack/useFanControl";
import type { ServerModel } from "@/modules/rack/useServerModels";
import { sensorNamesForType, unitLabel } from "@/modules/sensors/sensorUtils";
import { SERVER_STATE, type ServerSummary } from "@/modules/sensors/serverSummary";
import { useRackModelsStore } from "@/stores/rack-models-store";

/** "218 V · 0.4 A" */
export const supplyText = ({ voltage, current }: Supply) =>
  [voltage !== null && `${voltage} V`, current !== null && `${current} A`].filter(Boolean).join(" · ");

export const SUPPLY_STATE = {
  ok: { Icon: CheckCircle2, tone: "text-success", labelKey: "widget.psuStatusOk" },
  warning: { Icon: AlertTriangle, tone: "text-warning", labelKey: "widget.psuStatusPredictiveFailure" },
  critical: { Icon: AlertOctagon, tone: "text-danger", labelKey: "widget.psuStatusFailed" },
} as const;

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <dt className="min-w-0 break-words text-muted-foreground">{label}</dt>
      <dd className="flex shrink-0 items-center gap-2 font-mono tabular-nums">{children}</dd>
    </div>
  );
}

function Values({ names, readings }: { names: string[]; readings: Readings }) {
  return names.map((name) => {
    const { value, unit, status } = readings[name];
    return (
      <Line key={name} label={name}>
        <ReadingValue status={status} className="font-medium">
          {value === null || value === undefined ? "—" : `${value} ${unitLabel(unit)}`}
        </ReadingValue>
      </Line>
    );
  });
}

/** Everything about the server taken out of the rack. */
export function ServerPanel({ summary, model, sensors, readings, control, online, headingRef }: {
  summary: ServerSummary;
  model: ServerModel;
  sensors: PartSensors;
  readings: Readings;
  control: FanControlState;
  online: boolean;
  headingRef: React.RefObject<HTMLHeadingElement>;
}) {
  const { t } = useTranslation();
  const { server, state, watts } = summary;
  const { Icon, tone, labelKey } = SERVER_STATE[state];
  const temperatures = sensorNamesForType(readings, "temperature");
  const supplied = sensors.supplies.some((s) => s.voltage !== null);
  // Those of the power supplies are on their own lines.
  const rails = supplied ? [] : sensorNamesForType(readings, "voltage");

  return (
    <div className="space-y-6 p-4">
      <header className="space-y-1">
        <div className="flex items-start justify-between gap-3">
          <h2 ref={headingRef} tabIndex={-1} className="min-w-0 break-words text-lg font-bold leading-tight">
            {server.name}
          </h2>
          <span className={cn("flex shrink-0 items-center gap-1.5 pt-0.5 text-sm font-medium", tone)}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {t(labelKey)}
          </span>
        </div>
        {model.product && <p className="text-sm text-muted-foreground">{model.product}</p>}
        {!model.drawn && <p className="text-sm text-muted-foreground">{t("rack.plainModel")}</p>}
      </header>

      <FanList control={control} readings={readings} online={online} />

      {temperatures.length > 0 && (
        <section aria-labelledby="rack-temperatures">
          <h3 id="rack-temperatures" className="mb-1 text-sm font-semibold">{t("rack.temperatures")}</h3>
          <dl className="text-sm"><Values names={temperatures} readings={readings} /></dl>
        </section>
      )}

      {(watts !== null || sensors.supplies.length > 0 || rails.length > 0) && (
        <section aria-labelledby="rack-power">
          <h3 id="rack-power" className="mb-1 text-sm font-semibold">{t("rack.power")}</h3>
          <dl className="text-sm">
            {watts !== null && (
              <Line label={t("power.powerDraw")}><span className="font-medium">{Math.round(watts)} W</span></Line>
            )}
            {sensors.supplies.map((supply) => {
              const status = supply.status && SUPPLY_STATE[supply.status];
              return (
                <Line key={supply.number} label={`${t("rack.part.psu")} ${supply.number}`}>
                  {supplyText(supply) && <span className="font-medium">{supplyText(supply)}</span>}
                  {status && (
                    <span className={cn("flex items-center gap-1 font-sans", status.tone)}>
                      <status.Icon className="h-4 w-4" aria-hidden="true" />
                      {t(status.labelKey)}
                    </span>
                  )}
                </Line>
              );
            })}
            <Values names={rails} readings={readings} />
          </dl>
        </section>
      )}

      <ModelChoice key={server.id} serverId={server.id} model={model} />
    </div>
  );
}

/** Which drawing stands for the server: its name does not tell the versions of a model apart. */
function ModelChoice({ serverId, model }: { serverId: string; model: ServerModel }) {
  const { t } = useTranslation();
  const pick = useRackModelsStore((s) => s.chosen[serverId]) ?? null;
  const choose = useRackModelsStore((s) => s.choose);
  return (
    <div className="space-y-3 text-sm">
      <ModelFields
        pick={pick}
        onPick={(next) => void choose(serverId, next).catch(() => toast.error(t("rack.drawingNotSaved")))}
        automatic={model.drawn && model.spec.id !== pick ? modelName(model.spec) : undefined}
        lateName
        inputClass={cn(FIELD, "w-full")}
        labelClass="mb-1 block font-semibold"
      />
    </div>
  );
}
