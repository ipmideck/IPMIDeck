import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, Zap } from "lucide-react";
import { ServerDot } from "@/components/common/ServerDot";
import { useBottomBar } from "@/hooks/useBottomBar";
import type { FullScreen } from "@/hooks/useFullScreen";
import { cn } from "@/lib/utils";
import { groupColor } from "@/modules/fanpilot/fanGroups";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import { FanSettings } from "@/modules/rack/FanControls";
import { layoutRack } from "@/modules/rack/layout";
import { matchSensors, type PartSensors, type Readings } from "@/modules/rack/partReadings";
import { edgeOf, ReadingValue } from "@/modules/rack/ReadingValue";
import { ServerPanel, SUPPLY_STATE, supplyText } from "@/modules/rack/ServerPanel";
import { Label, PartCard, StageFrame, UnitLabel } from "@/modules/rack/StageFrame";
import { useFanControl } from "@/modules/rack/useFanControl";
import { useServerModels } from "@/modules/rack/useServerModels";
import { useBeside, useStage } from "@/modules/rack/useStage";
import { unitLabel } from "@/modules/sensors/sensorUtils";
import { SERVER_STATE, type NamedReading, type ServerSummary } from "@/modules/sensors/serverSummary";

const NO_READINGS: Readings = {};
const NO_SENSORS: PartSensors = { parts: {}, intake: null, exhaust: null, supplies: [] };
const LABEL =
  "flex items-center gap-1 whitespace-nowrap rounded-md border border-border bg-card/90 px-1.5 py-0.5 text-xs font-medium tabular-nums shadow-sm";
/** The fans are next to each other: no label is wider than its fan, its marks go above the number. */
const FAN_LABEL =
  "max-w-[max(1.75rem,calc(var(--part-width)-2px))] flex-wrap justify-center gap-x-1 gap-y-0 px-[clamp(0px,calc((var(--part-width)-2.5rem)/4),0.25rem)] text-[length:clamp(0.625rem,calc(var(--part-width)*0.28),0.75rem)] leading-4";

const degrees = ({ value, unit }: Pick<NamedReading, "value" | "unit">) =>
  `${Math.round(value)} ${unitLabel(unit)}`;

/** What the sensors of a part say, on its card. */
function PartReadings({ partId, supply, sensors, readings }: {
  partId: string;
  /** Its number, for a power supply. */
  supply?: string;
  sensors: PartSensors;
  readings: Readings;
}) {
  const { t } = useTranslation();
  const measured = (sensors.parts[partId] ?? []).filter((name) => readings[name]?.value != null);
  const found = sensors.supplies.find((s) => String(s.number) === supply);
  const state = found?.status && SUPPLY_STATE[found.status];
  return (
    <>
      {measured.map((name) => (
        <p key={name} className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-muted-foreground">{name}</span>
          <ReadingValue status={readings[name].status} className="shrink-0 font-mono font-medium tabular-nums">
            {Math.round(readings[name].value as number)} {unitLabel(readings[name].unit)}
          </ReadingValue>
        </p>
      ))}
      {found && (supplyText(found) || state) && (
        <p className="flex items-center justify-between gap-3">
          <span className="font-mono font-medium tabular-nums">{supplyText(found)}</span>
          {state && (
            <span className={cn("flex items-center gap-1", state.tone)}>
              <state.Icon className="h-4 w-4" aria-hidden="true" />
              {t(state.labelKey)}
            </span>
          )}
        </p>
      )}
    </>
  );
}

/** Every server in a 3D rack; the open one is taken out and seen from above, without its lid. */
export default function RackView({ summaries, online, full, openId, onOpen }: {
  summaries: ServerSummary[];
  online: boolean;
  /** Given to the whole view: a small screen then keeps the picture and the settings of the chosen fans. */
  full?: FullScreen;
  openId: string | null;
  onOpen: (serverId: string | null) => void;
}) {
  const { t } = useTranslation();
  const beside = useBeside(full);
  const bar = useRef<HTMLDivElement>(null);
  // Under the picture, the settings open on request: they would cover the fans still to choose.
  const [folded, setFolded] = useState(true);

  const models = useServerModels(summaries.map((s) => s.server));
  const open = summaries.find((s) => s.server.id === openId) ?? null;
  const model = open && models ? models[open.server.id] : null;
  const readings = open?.readings ?? NO_READINGS;
  const sensors = useMemo(
    () => (model ? matchSensors(model.spec, readings) : NO_SENSORS),
    [model, readings]
  );
  const control = useFanControl(open?.server ?? null, readings);

  /** The parts moved by a choice of fans. */
  const partsOf = (fans: string[]) =>
    Object.keys(sensors.parts).filter(
      (id) => id.startsWith("fan-") && sensors.parts[id].some((name) => fans.includes(name))
    );
  const chosenFans = control.chosen.flatMap((c) => partsOf(c.fans));
  const chosenParts = [
    ...chosenFans,
    ...Object.keys(sensors.parts).filter((id) => control.heat.includes(sensors.parts[id][0])),
  ];
  // Each group in its colour, on its fans and on the processors it follows.
  const groupOfPart = (id: string) => {
    const names = sensors.parts[id] ?? [];
    const choice = control.choices.find((c) => c.fans.some((fan) => names.includes(fan)));
    return choice && control.groupOf(choice.control);
  };
  const colours = control.groups.flatMap((group) => {
    const parts = Object.keys(sensors.parts).filter(
      (id) => id.startsWith("fan-") && groupOfPart(id) === group && !chosenFans.includes(id)
    );
    return group.color === undefined || parts.length === 0 ? [] : [{ color: groupColor(group.color), parts }];
  });

  const pick = (partId: string | null) => {
    const names = (partId && sensors.parts[partId]) || [];
    if (partId?.startsWith("cpu-") && names[0] && control.possible) control.toggleHeat(names[0]);
    if (!partId?.startsWith("fan-")) return;
    const choice = control.choices.find((c) => c.fans.some((fan) => names.includes(fan)));
    if (choice) control.toggle(choice.id);
  };

  const units = models && summaries.map(({ server, state, watts, hottest, problem }) => ({
    id: server.id,
    spec: models[server.id].spec,
    lit: state === "on" || state === "unknown",
    alarm: problem !== null,
    lines: [
      server.name,
      [watts !== null && `${Math.round(watts)} W`, hottest && degrees(hottest)].filter(Boolean).join("  "),
    ] as [string, string],
  }));
  const view = useStage({ units, openId, onOpen, onPickPart: pick, room: { names: 184, notes: 232 } });
  const { stage, ready, wide, hoveredUnit, pointUnit, shownPart, heading, rows } = view;

  const speeds = JSON.stringify(
    Object.fromEntries(
      Object.entries(sensors.parts)
        .filter(([id]) => id.startsWith("fan-"))
        .map(([id, [name]]) => [id, readings[name]?.value ?? 0])
    )
  );
  useEffect(() => stage?.setFans(JSON.parse(speeds)), [stage, speeds]);
  const chosenKey = chosenParts.join();
  useEffect(() => stage?.select(chosenKey ? chosenKey.split(",") : []), [stage, chosenKey, ready]);
  const coloursKey = JSON.stringify(colours);
  useEffect(() => stage?.setGroups(JSON.parse(coloursKey)), [stage, coloursKey, ready]);
  const choosing = control.chosen.length > 0 || control.heat.length > 0;
  useBottomBar(bar, choosing);
  useEffect(() => {
    if (!choosing) setFolded(true);
  }, [choosing]);

  const places = models && layoutRack(summaries.map((s) => models[s.server.id].spec.units)).places;
  const several = places?.some((p) => p.rack > 0);

  const degreesOf = (name: string | null) => {
    const reading = name ? readings[name] : undefined;
    return reading?.value == null ? null : degrees({ value: reading.value, unit: reading.unit });
  };

  const card = model && shownPart && (
    <PartCard spec={model.spec} partId={shownPart}>
      <PartReadings
        partId={shownPart}
        supply={shownPart.startsWith("psu-") ? shownPart.slice(4) : undefined}
        sensors={sensors}
        readings={readings}
      />
    </PartCard>
  );

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col",
        beside ? "grid grid-cols-[minmax(0,1fr)_23rem] grid-rows-[minmax(0,1fr)] gap-4" : full?.on ? "gap-2" : "gap-4"
      )}
    >
      <StageFrame
        view={view}
        full={full}
        label={open ? open.server.name : t("rack.picture")}
        open={open !== null}
        onBack={() => onOpen(null)}
        notes={
          model && (
            <div className="hidden w-full sm:block">
              {card ?? <p className="text-xs text-muted-foreground">{t("rack.pointAtParts")}</p>}
            </div>
          )
        }
        footer={card && <div className="sm:hidden">{card}</div>}
        className={cn(!beside && (full?.on ? "min-h-0 flex-1" : "h-[62svh] min-h-80"))}
      >
        {summaries.map(({ server, answers, state, hottest, watts, problem }) => (
          <UnitLabel
            key={server.id}
            view={view}
            id={server.id}
            name={
              <>
                <ServerDot online={answers} className={cn(state === "off" && "bg-muted-foreground", problem && (problem.level === "critical" ? "bg-danger" : "bg-warning"))} />
                <span className="truncate">{server.name}</span>
              </>
            }
            details={
              (hottest || watts !== null) && (
                <span className="font-mono tabular-nums">
                  {[hottest && degrees(hottest), watts !== null && `${Math.round(watts)} W`].filter(Boolean).join(" · ")}
                </span>
              )
            }
          />
        ))}

        {stage && open && (
          <>
            {Object.entries(sensors.parts).map(([id, [name]]) => {
              const value = readings[name]?.value;
              if (value == null) return null;
              const fan = id.startsWith("fan-");
              const chosen = chosenParts.includes(id);
              const { status } = readings[name];
              const groups = fan
                ? [groupOfPart(id)]
                : control.groups.filter((group) => control.follows(group).includes(name));
              return (
                <Label key={id} stage={stage} anchor={{ part: id }} className="-translate-x-1/2 -translate-y-1/2">
                  <span className={cn(LABEL, fan && FAN_LABEL, edgeOf(status), chosen && "border-primary bg-primary text-primary-foreground")}>
                    {groups.map((group) => group?.color !== undefined && <GroupMark key={group.color} color={group.color} />)}
                    <ReadingValue status={status} className={cn(fan && "contents", chosen && "text-inherit")}>
                      {fan ? Math.round(value) : degreesOf(name)}
                    </ReadingValue>
                  </span>
                </Label>
              );
            })}
            {sensors.supplies.filter((s) => s.voltage !== null).map((s) => (
              <Label key={s.number} stage={stage} anchor={{ part: `psu-${s.number}` }} className="-translate-x-1/2 -translate-y-1/2">
                <span className={cn(LABEL, edgeOf(s.status))}>
                  <ReadingValue status={s.status}>{Math.round(s.voltage!)} V</ReadingValue>
                </span>
              </Label>
            ))}
            {degreesOf(sensors.intake) && (
              <Label stage={stage} anchor={{ edge: "intake" }} className="-translate-x-1/2 -translate-y-full">
                <span className={cn(LABEL, edgeOf(readings[sensors.intake!].status))}>
                  {t("servers.intake")}
                  <ReadingValue status={readings[sensors.intake!].status}>{degreesOf(sensors.intake)}</ReadingValue>
                </span>
              </Label>
            )}
            {degreesOf(sensors.exhaust) && (
              <Label stage={stage} anchor={{ edge: "exhaust" }} className="-translate-x-1/2">
                <span className={cn(LABEL, edgeOf(readings[sensors.exhaust!].status))}>
                  {t("rack.exhaust")}
                  <ReadingValue status={readings[sensors.exhaust!].status}>{degreesOf(sensors.exhaust)}</ReadingValue>
                </span>
              </Label>
            )}
          </>
        )}
      </StageFrame>

      <aside className={beside ? "flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card" : "contents"}>
        <div
          className={cn(
            beside ? "min-h-0 flex-1 overflow-y-auto" : "rounded-lg border border-border bg-card",
            !beside && full?.on && "hidden"
          )}
        >
          {open && model ? (
            <ServerPanel
              summary={open}
              model={model}
              sensors={sensors}
              readings={readings}
              control={control}
              online={online}
              headingRef={heading}
            />
          ) : (
            <ul ref={rows} aria-label={t("nav.servers")} className="divide-y divide-border">
              {summaries.map(({ server, answers, state, hottest, watts, problem }, i) => {
                const { Icon, tone, labelKey } = SERVER_STATE[state];
                const place = places?.[i];
                return (
                  <li key={server.id}>
                    <button
                      type="button"
                      data-unit={server.id}
                      onClick={() => onOpen(server.id)}
                      onMouseEnter={() => pointUnit(server.id)}
                      onMouseLeave={() => pointUnit(null)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-muted",
                        hoveredUnit === server.id && "bg-muted"
                      )}
                    >
                      <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                        {place && `${several ? `${place.rack + 1}/` : ""}U${place.unit + 1}`}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 font-semibold">
                          <ServerDot online={answers} className={state === "off" ? "bg-muted-foreground" : undefined} />
                          <span className="truncate">{server.name}</span>
                        </span>
                        <span className={cn("mt-0.5 flex items-center gap-1.5 text-xs", !problem && tone)}>
                          {problem ? (
                            <ReadingValue status={problem.level} className="min-w-0 gap-1.5">
                              <span className="truncate">{problem.names.join(", ")}</span>
                            </ReadingValue>
                          ) : (
                            <>
                              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{t(labelKey)}</span>
                            </>
                          )}
                        </span>
                      </span>
                      <span className="shrink-0 text-right font-mono text-xs tabular-nums">
                        {hottest && <span className="block font-medium">{degrees(hottest)}</span>}
                        {watts !== null && (
                          <span className="flex items-center justify-end gap-1 text-muted-foreground">
                            <Zap className="h-3 w-3" aria-hidden="true" />
                            {Math.round(watts)} W
                          </span>
                        )}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {open && choosing && (
          <div
            ref={bar}
            className={cn(
              "flex flex-col border-border bg-card",
              beside ? "max-h-[72%] border-t" : "sticky bottom-0 z-10 max-h-[70svh] rounded-t-lg border shadow-lg"
            )}
          >
            <FanSettings
              control={control}
              readings={readings}
              online={online}
              followable={Object.keys(sensors.parts).some((id) => id.startsWith("cpu-"))}
              folded={folded && !beside}
              onFold={setFolded}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
