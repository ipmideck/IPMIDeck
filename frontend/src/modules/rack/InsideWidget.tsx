import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AlertOctagon, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Air, AIR_LONG, airColor, airSpeed } from "@/modules/rack/InsideAir";
import { insideAddress, InsideLoading } from "@/modules/rack/InsideHeaderActions";
import { insidePicture, type InsidePicture, type Place } from "@/modules/rack/insidePicture";
import { ACROSS, freeAtTheBack, OUTSIDE, placesIn, staggered, type InsideView } from "@/modules/rack/insidePlaces";
import { matchSensors, type Readings } from "@/modules/rack/partReadings";
import { edgeOf, ReadingValue } from "@/modules/rack/ReadingValue";
import { SUPPLY_STATE } from "@/modules/rack/ServerPanel";
import { useServerModels, type ServerModel } from "@/modules/rack/useServerModels";
import { unitLabel } from "@/modules/sensors/sensorUtils";
import { SERVER_STATE, summarize } from "@/modules/sensors/serverSummary";
import { useBackendOnline } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useSensorStore, type SensorReading } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";

const ALERT = {
  warning: { Icon: AlertTriangle, labelKey: "widget.statusWarning", line: "border-warning/60 bg-warning/10", tone: "text-warning" },
  critical: { Icon: AlertOctagon, labelKey: "widget.statusCritical", line: "border-danger/60 bg-danger/10", tone: "text-danger" },
} as const;

/** The colour laid on a part. Out of range it blinks. */
const PART = {
  ok: "border-success/80 bg-success/25",
  warning: "animate-alert border-warning bg-warning/45",
  critical: "animate-alert border-danger bg-danger/45",
};

type Level = keyof typeof PART;
const LEVELS = ["critical", "warning"] as const;
const NO_READINGS: Readings = {};

const withUnit = ({ value, unit }: SensorReading) =>
  value == null ? "" : `${Math.round(value)} ${unitLabel(unit)}`;

interface PartState {
  /** Without a reading there is only its state to show. */
  text?: string;
  status: Level | null;
  sensors: string[];
}

/** The parts of a server that say how they are, each with its reading. */
function partStates(model: ServerModel, readings: Readings) {
  const { parts, supplies, intake, exhaust } = matchSensors(model.spec, readings);
  const states: Record<string, PartState> = {};
  for (const [id, sensors] of Object.entries(parts)) {
    const status = LEVELS.find((level) => sensors.some((name) => readings[name].status === level)) ?? "ok";
    // Of the two rotors of a fan, the one that is not well.
    const read = sensors.map((name) => readings[name]).filter((r) => r.value != null);
    const reading = read.find((r) => r.status === status) ?? read[0];
    if (!reading) continue;
    states[id] = { text: id.startsWith("fan-") ? String(Math.round(reading.value!)) : withUnit(reading), status, sensors };
  }
  for (const { number, voltage, status, sensors } of supplies) {
    if (voltage === null && !status) continue;
    states[`psu-${number}`] = { ...(voltage !== null && { text: `${Math.round(voltage)} V` }), status, sensors };
  }
  return { states, intake, exhaust };
}

const NOTHING: ReturnType<typeof partStates> = { states: {}, intake: null, exhaust: null };

/** One server without its lid: its parts in the colour of their state, and the air that goes through. */
export default function InsideWidget({ serverId, view = "horizontal" }: { serverId: string; view?: InsideView }) {
  const server = useServerStore((s) => s.servers.find(({ id }) => id === serverId));
  // Another server is another picture: nothing of the last one stays.
  return server ? <Inside key={server.id} server={server} view={view} /> : null;
}

function Inside({ server, view }: { server: Server; view: InsideView }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const online = useBackendOnline();
  const all = useSensorStore((s) => s.readings[server.id]);
  const power = usePowerStore((s) => s.statusByServer[server.id]?.status);
  const { answers, state, readings = NO_READINGS, fans, problem } = summarize(server, all, power, online);

  const servers = useMemo(() => [server], [server]);
  const model = useServerModels(servers)?.[server.id];
  const spec = model?.spec;
  const found = useMemo(() => (spec ? insidePicture(spec) : null), [spec]);
  const [made, setMade] = useState<{ of: typeof found; picture: InsidePicture | null } | null>(null);
  useEffect(() => {
    if (!(found instanceof Promise)) return;
    let current = true;
    const keep = (picture: InsidePicture | null) => current && setMade({ of: found, picture });
    found.then(keep, () => keep(null));
    return () => {
      current = false;
    };
  }, [found]);
  const ready = made?.of === found ? made : null;
  const picture = found instanceof Promise ? ready?.picture : found;

  const { states, intake, exhaust } = useMemo(() => (model ? partStates(model, readings) : NOTHING), [model, readings]);
  const seen = new Set(
    picture
      ? [intake, exhaust, ...Object.entries(states).flatMap(([id, { sensors }]) => (picture.places[id] ? sensors : []))]
      : []
  );
  // What is on the picture blinks there: only the rest needs a line of its own.
  const unseen = problem?.names.filter((name) => !seen.has(name)) ?? [];
  const alert = problem && ALERT[problem.level];
  const { Icon: StateIcon, tone, labelKey } = SERVER_STATE[state];

  return (
    <div className={cn("-m-1.5 flex h-[calc(100%+0.75rem)] flex-col gap-2 text-xs", !online && "opacity-50 grayscale")}>
      {/* Without the values, or it would be read out again at every reading. */}
      <p role="status" className="sr-only">
        {[t(labelKey), problem && `${t(alert!.labelKey)}: ${problem.names.join(", ")}`].filter(Boolean).join(". ")}
      </p>
      {(state !== "on" || unseen.length > 0) && (
        <div aria-hidden="true" className="flex min-h-7 shrink-0 items-center gap-3 px-1">
          {state !== "on" && (
            <span className={cn("flex shrink-0 items-center gap-1.5 font-medium", tone)}>
              <StateIcon className="h-4 w-4" />
              {t(labelKey)}
            </span>
          )}
          {alert && unseen.length > 0 && (
            <span className={cn("flex min-w-0 items-center gap-1.5 rounded-md border px-2 py-1 font-medium", alert.line)}>
              <alert.Icon className={cn("animate-alert h-4 w-4 shrink-0", alert.tone)} />
              <span className="truncate">
                <span className={cn("font-semibold", alert.tone)}>{t(alert.labelKey)}:</span>{" "}
                {unseen.map((name) => [name, withUnit(readings[name])].filter(Boolean).join(" ")).join(", ")}
              </span>
            </span>
          )}
        </div>
      )}

      {/* The button in the title bar does the same. */}
      <div
        onClick={() => navigate(insideAddress(server.id))}
        className="flex min-h-0 flex-1 cursor-pointer items-center justify-center [container-type:size]"
      >
        {picture ? (
          <Picture
            picture={picture}
            view={view}
            states={states}
            nameOf={(id) => {
              const part = spec?.parts.find((p) => p.id === id);
              return part ? [t(`rack.part.${part.kind}`), part.tag].filter(Boolean).join(" ") : id;
            }}
            intake={intake ? readings[intake] : undefined}
            exhaust={exhaust ? readings[exhaust] : undefined}
            still={!answers || state === "off"}
            speed={airSpeed(fans)}
          />
        ) : ready ? (
          <p className="max-w-prose text-center text-muted-foreground">{t("rack.no3d")}</p>
        ) : (
          <InsideLoading />
        )}
      </div>
    </div>
  );
}

const CHIP =
  "relative flex shrink-0 items-center whitespace-nowrap rounded border bg-card/90 px-1 font-mono font-medium leading-[1.35] tabular-nums shadow-sm";

/** As large as the room allows. Everything on it is in millimetres of the server, or in percent. */
function Picture({ picture, view, states, nameOf, intake, exhaust, still, speed }: {
  picture: InsidePicture;
  view: InsideView;
  states: Record<string, PartState>;
  nameOf: (id: string) => string;
  intake?: SensorReading;
  exhaust?: SensorReading;
  /** Off or silent: grey, and no air. */
  still: boolean;
  speed: number;
}) {
  const { t } = useTranslation();
  const standing = view === "vertical";
  const long = picture.ratio * ACROSS + 2 * OUTSIDE;
  const ratio = standing ? ACROSS / long : long / ACROSS;
  const places = useMemo(() => placesIn(picture.places, picture.ratio, view), [picture, view]);
  const sides = useMemo(() => staggered(places, view), [places, view]);
  const free = `${freeAtTheBack(places, view)}%`;
  const mm = (n: number) => `calc(var(--mm) * ${n})`;

  const air = [
    { end: "intake", labelKey: "servers.intake", reading: intake, at: standing ? { bottom: 0, left: "50%" } : { left: 0, top: "50%" } },
    { end: "exhaust", labelKey: "rack.exhaust", reading: exhaust, at: standing ? { top: 0, left: free } : { right: 0, top: free } },
  ];

  return (
    <div
      data-view={view}
      className="@container relative"
      style={
        {
          width: `min(100cqw, ${100 * ratio}cqh)`,
          aspectRatio: ratio,
          "--mm": `calc(100cqw / ${standing ? ACROSS : long})`,
        } as React.CSSProperties
      }
    >
      {/* Drawn with the front on the left, and turned to stand. */}
      <div
        className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", standing && "-rotate-90")}
        style={{ width: mm(long), height: mm(ACROSS) }}
      >
        <img
          src={picture.url}
          alt=""
          draggable={false}
          className={cn("absolute top-0 h-full max-w-none select-none", still && "opacity-50 grayscale")}
          style={{ left: mm(OUTSIDE), width: mm(long - 2 * OUTSIDE) }}
        />
        {!still && speed > 0 && (
          <>
            <Air color={airColor(intake)} speed={speed} start={0} />
            <Air color={airColor(exhaust)} speed={speed} start={long - AIR_LONG} />
          </>
        )}
      </div>
      <ul>
        {Object.entries(states).map(([id, { text, status }]) => {
          const place: Place | undefined = places[id];
          if (!place) return null;
          const [left, top, width, height] = place;
          const name = nameOf(id);
          const Good = SUPPLY_STATE.ok.Icon;
          return (
            <li
              key={id}
              title={name}
              data-state={status ?? undefined}
              className="absolute flex items-center justify-center"
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
            >
              {status && <span className={cn("absolute inset-0 rounded-sm border-2", PART[status])} />}
              <span
                className={cn(CHIP, "border-border text-[length:clamp(0.625rem,calc(var(--mm)*19),1rem)]", edgeOf(status))}
                style={sides[id] && { translate: `0 ${sides[id] * 58}%` }}
              >
                <span className="sr-only">{name}: </span>
                {text ? (
                  <ReadingValue status={status}>{text}</ReadingValue>
                ) : status === "ok" ? (
                  <Good className="h-[1.2em] w-[1.2em] text-success" role="img" aria-label={t(SUPPLY_STATE.ok.labelKey)} />
                ) : (
                  <ReadingValue status={status}>{null}</ReadingValue>
                )}
              </span>
            </li>
          );
        })}
        {air.map(
          ({ end, labelKey, reading, at }) =>
            reading?.value != null && (
              <li
                key={end}
                title={t(labelKey)}
                data-state={reading.status}
                className={cn("absolute", standing ? "-translate-x-1/2" : "-translate-y-1/2")}
                style={at}
              >
                <span
                  className={cn(CHIP, "border-2 px-1.5 text-[length:clamp(0.75rem,calc(var(--mm)*26),1.375rem)] font-semibold")}
                  style={{ borderColor: airColor(reading) }}
                >
                  <span className="sr-only">{t(labelKey)}: </span>
                  <ReadingValue status={reading.status}>{withUnit(reading)}</ReadingValue>
                </span>
              </li>
            )
        )}
      </ul>
    </div>
  );
}
