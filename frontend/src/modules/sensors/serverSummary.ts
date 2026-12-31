import { CircleHelp, Power, PowerOff, Unplug, type LucideIcon } from "lucide-react";
import { useBackendOnline } from "@/stores/connection-store";
import { usePowerStore } from "@/stores/power-store";
import { useSensorStore, type SensorReading } from "@/stores/sensor-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { pickPowerSensorName } from "@/modules/power/powerShared";
import { processorSensors, unitLabel } from "@/modules/sensors/sensorUtils";

export type Readings = Record<string, SensorReading> | undefined;
export type ServerState = "on" | "off" | "silent" | "unknown";

export interface NamedReading {
  name: string;
  value: number;
  unit: string;
  status: string;
}

/** How hot the processors are together. */
export interface Processors {
  hottest: NamedReading;
  average: number;
  unit: string;
}

export interface ServerSummary {
  server: Server;
  /** Whether what is shown is current: the app is connected and the server's BMC answers. */
  answers: boolean;
  state: ServerState;
  /** Current readings; undefined for a server that does not answer. */
  readings: Readings;
  hottest: NamedReading | null;
  /** The temperature of each processor; none when the server does not give them. */
  processors: NamedReading[];
  /** The air going into the server, when it has a sensor for it. */
  intake: NamedReading | null;
  fans: NamedReading[];
  watts: number | null;
  /** Sensors the BMC itself reports out of range, the worst level only. */
  problem: { level: "critical" | "warning"; names: string[] } | null;
}

/** State as a shape and a word, never as a colour alone. */
export const SERVER_STATE: Record<ServerState, { Icon: LucideIcon; tone: string; labelKey: string }> = {
  on: { Icon: Power, tone: "text-success", labelKey: "power.online" },
  off: { Icon: PowerOff, tone: "text-muted-foreground", labelKey: "power.offline" },
  silent: { Icon: Unplug, tone: "text-danger", labelKey: "widget.serverNotAnswering" },
  unknown: { Icon: CircleHelp, tone: "text-muted-foreground", labelKey: "power.unknown" },
};

function ofType(readings: Readings, type: string): NamedReading[] {
  return Object.entries(readings ?? {}).flatMap(([name, r]) =>
    r.type === type && r.value != null ? [{ name, value: r.value, unit: r.unit, status: r.status }] : []
  );
}

const highest = (list: NamedReading[]) =>
  list.reduce<NamedReading | null>((best, r) => (best && best.value >= r.value ? best : r), null);

export function heatOf(processors: NamedReading[]): Processors | null {
  const hottest = highest(processors);
  return hottest && {
    hottest,
    average: processors.reduce((sum, p) => sum + p.value, 0) / processors.length,
    unit: hottest.unit,
  };
}

/** Whole degrees and watts: in a column they are compared, not studied. */
export const wholeDegrees = (value: number | undefined, unit = "C") =>
  value === undefined ? "—" : `${Math.round(value)} ${unitLabel(unit)}`;
export const wholeWatts = (watts: number | null) => (watts === null ? "—" : `${Math.round(watts)} W`);

function worstProblem(readings: Readings): ServerSummary["problem"] {
  for (const level of ["critical", "warning"] as const) {
    const names = Object.entries(readings ?? {})
      .filter(([, r]) => r.status === level)
      .map(([name]) => name);
    if (names.length > 0) return { level, names };
  }
  return null;
}

export function summarize(
  server: Server,
  readings: Readings,
  powerStatus: string | undefined,
  online: boolean
): ServerSummary {
  // The last readings of a server that stopped answering would pass for current ones.
  const answers = online && !!server.is_online;
  const live = answers ? readings : undefined;
  const temperatures = ofType(live, "temperature");
  const processors = new Set(processorSensors(live).values());
  return {
    server,
    answers,
    state: !online
      ? "unknown"
      : !answers
        ? "silent"
        : powerStatus === "on" || powerStatus === "off"
          ? powerStatus
          : "unknown",
    readings: live,
    hottest: highest(temperatures),
    processors: temperatures.filter((r) => processors.has(r.name)),
    intake: temperatures.find((r) => /inlet|intake|ambient/i.test(r.name)) ?? null,
    fans: ofType(live, "fan"),
    watts: live?.[pickPowerSensorName(live) ?? ""]?.value ?? null,
    problem: worstProblem(live),
  };
}

export type AllServers = ReturnType<typeof useServerSummaries>;

/** Every server with its current readings, what they draw together and how hot they are. */
export function useServerSummaries() {
  const servers = useServerStore((s) => s.servers);
  const readings = useSensorStore((s) => s.readings);
  const power = usePowerStore((s) => s.statusByServer);
  const online = useBackendOnline();
  const summaries = servers.map((s) => summarize(s, readings[s.id], power[s.id]?.status, online));
  const measured = summaries.filter((s) => s.watts !== null);
  return {
    online,
    summaries,
    /** How many servers the total is made of: not all of them measure it, or answer. */
    measured: measured.length,
    /** Of the processors of every server. */
    heat: heatOf(summaries.flatMap((s) => s.processors)),
    totalWatts: measured.length > 0 ? measured.reduce((sum, s) => sum + (s.watts as number), 0) : null,
  };
}
