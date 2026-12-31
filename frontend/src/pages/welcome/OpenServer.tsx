import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { DRAWN } from "@/modules/rack/drawn";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import { Label } from "@/modules/rack/StageFrame";
import type { WelcomeStage } from "@/modules/rack/welcomeStage";
import { Greeting, INERT } from "./Greeting";
import { ServerPicker } from "./ServerPicker";
import off from "./off.webp";

/** What these servers usually read: fan speed, processors, air in and air out. Different makers, heights and years. */
const USUAL: Record<string, [number, number, number, number]> = {
  "poweredge-r720": [3600, 46, 21, 36],
  "proliant-dl380-gen9": [4300, 41, 22, 34],
  "supermicro-846": [5100, 52, 23, 39],
  "poweredge-r770": [6200, 57, 20, 41],
  "system-x3650-m4": [3900, 44, 22, 35],
  "poweredge-r630": [7400, 49, 21, 38],
  "superserver-5018d-fn8t": [2900, 48, 24, 37],
};
const SERVERS = Object.keys(USUAL).map((id) => DRAWN.find((server) => server.id === id)!);
const FIRST = SERVERS[0].id;

/** After this long the title comes anyway, with or without the server. */
const PATIENCE_MS = 9000;

const CHIP =
  "block whitespace-nowrap rounded border bg-card/90 px-1.5 font-mono font-medium leading-[1.4] tabular-nums shadow-sm";
const CENTRED = "-translate-x-1/2 -translate-y-1/2";

/** The picture was taken with the lens of a wide screen; a tall one sees more. */
const pictureHeight = () => (innerWidth < innerHeight ? Math.tan((13 * Math.PI) / 180) / Math.tan((17 * Math.PI) / 180) : 1);

/** The room for the server, beside the title or above it. */
function room() {
  return innerWidth >= 1024
    ? { top: 90, bottom: 24, left: Math.min(560, innerWidth * 0.4), right: 12 }
    : { top: 172, bottom: Math.max(290, innerHeight * 0.38), left: 4, right: 4 };
}

/** The title on two lines, as it fits the display of a server. */
function twoLines(title: string): [string, string] {
  const at = title.startsWith("IPMIDeck") ? title.indexOf(" ") : title.lastIndexOf(" ");
  return [title.slice(0, at), title.slice(at + 1)];
}

/** The 3D scene and the drawings are heavy: they come after the page. */
async function load() {
  const [{ WelcomeStage }, { MODELS }] = await Promise.all([
    import("@/modules/rack/welcomeStage"),
    import("@/modules/rack/models"),
  ]);
  return { WelcomeStage, specOf: (id: string) => MODELS.find((model) => model.id === id)! };
}
type Drawings = Awaited<ReturnType<typeof load>>;

/** Readings that move a little, as real ones do, each over its part of the server. */
function Readings({ stage, spec, live, pointed }: {
  stage: WelcomeStage;
  spec: ModelSpec;
  live: boolean;
  /** The part under the pointer, which gets its name. */
  pointed: string | null;
}) {
  const { t } = useTranslation();
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [fan, cpu, intake, exhaust] = USUAL[spec.id];
  const [now, setNow] = useState(() => {
    const of = (kind: string) => spec.parts.filter((part) => part.kind === kind).map((part) => part.id);
    return {
      fans: Object.fromEntries(of("fan").map((id, i) => [id, fan + ((i * 7) % 4) * 40 - 60])),
      cpus: Object.fromEntries(of("cpu").map((id, i) => [id, cpu - i * 3])),
      exhaust,
    };
  });
  useEffect(() => {
    if (!live || calm) return;
    const near = (value: number, base: number, step: number, reach: number) =>
      Math.min(base + reach, Math.max(base - reach, value + (Math.random() - 0.5) * 2 * step));
    const each = (all: Record<string, number>, base: number, step: number, reach: number) =>
      Object.fromEntries(
        Object.entries(all).map(([id, value]) => [id, Math.random() < 0.55 ? near(value, base, step, reach) : value])
      );
    const timer = setInterval(
      () =>
        setNow((last) => ({
          fans: each(last.fans, fan, 90, fan * 0.05),
          cpus: each(last.cpus, cpu - 1.5, 1, 3.4),
          exhaust: near(last.exhaust, exhaust, 0.5, 1.4),
        })),
      1300
    );
    return () => clearInterval(timer);
  }, [live, calm, fan, cpu, exhaust]);
  useEffect(() => {
    if (live) stage.setFans(now.fans);
  }, [stage, live, now.fans]);

  const part = spec.parts.find(({ id }) => id === pointed);
  return (
    <div aria-hidden="true" style={{ opacity: "var(--shown, 0)" }} className="pointer-events-none text-sm lg:text-base">
      {Object.entries(now.fans).map(([id, rpm]) => (
        <Label key={id} stage={stage} anchor={{ part: id }} className={CENTRED}>
          <span className={cn(CHIP, "setup-speed border-border")}>{Math.round(rpm / 10) * 10}</span>
        </Label>
      ))}
      {Object.entries(now.cpus).map(([id, degrees]) => (
        <Label key={id} stage={stage} anchor={{ part: id }} className={CENTRED}>
          <span className={cn(CHIP, "border-border")}>{Math.round(degrees)} °C</span>
        </Label>
      ))}
      {([["intake", intake, "#4a9eff"], ["exhaust", now.exhaust, "#f5a03c"]] as const).map(([edge, degrees, color]) => (
        <Label key={edge} stage={stage} anchor={{ edge }} className={CENTRED}>
          <span className={cn(CHIP, "border-2 font-semibold")} style={{ borderColor: color }}>{Math.round(degrees)} °C</span>
        </Label>
      ))}
      {part?.kind && (
        <Label key={`name ${part.id}`} stage={stage} anchor={{ part: part.id }} className="-translate-x-1/2 -translate-y-[190%]">
          <span className="whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-xs font-semibold text-background shadow-md">
            {[t(`rack.part.${part.kind}`), part.tag].filter(Boolean).join(" ")}
          </span>
        </Label>
      )}
    </div>
  );
}

/**
 * The welcome page. A server greets on its own display, then it opens and the title comes beside it;
 * after that others take its place, by themselves or chosen from the small rack.
 */
export function OpenServer({ start, leaving, seen, onGreet }: {
  start: (logo: DOMRect) => void;
  leaving: boolean;
  /** Not the first time: everything is there at once. */
  seen: boolean;
  onGreet: () => void;
}) {
  const { t } = useTranslation();
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");
  const scene = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [drawings, setDrawings] = useState<Drawings | null>(null);
  const [stage, setStage] = useState<WelcomeStage | null>(null);
  const [failed, setFailed] = useState(false);
  const [greeted, setGreeted] = useState(seen);
  const [chosen, setChosen] = useState(FIRST);
  /** Null while one goes and the other is not there yet. */
  const [inPicture, setInPicture] = useState<string | null>(FIRST);
  const hiding = useRef<Promise<unknown> | null>(null);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);
  const title = t("setup.welcomeTitle");
  const lines = useMemo(() => twoLines(title), [title]);
  const latest = useRef({ lines, greeted, onGreet });
  latest.current = { lines, greeted, onGreet };

  useEffect(() => {
    let gone = false;
    let made: WelcomeStage | undefined;
    let wasOpen = false;
    const { style } = scene.current!;
    const giveUp = () => {
      style.setProperty("--k", "1");
      setGreeted(true);
    };
    const late = setTimeout(() => made || giveUp(), PATIENCE_MS);
    const pad = () => {
      const free = room();
      made?.setPadding(free, free, free);
    };
    addEventListener("resize", pad);
    void (async () => {
      const loaded = await load();
      if (gone) return;
      made = new loaded.WelcomeStage(
        holder.current!,
        { onReady() {}, onOpen() {}, onHoverUnit() {}, onHoverPart: setPointed, onPickPart() {} },
        ({ rise, shown }) => {
          style.setProperty("--k", rise.toFixed(4));
          style.setProperty("--shown", shown.toFixed(3));
          if (rise > 0.78) setGreeted(true);
          if (shown >= 1 !== wasOpen) setOpen((wasOpen = shown >= 1));
        }
      );
      pad();
      await made.show(loaded.specOf(FIRST), latest.current.lines, latest.current.greeted ? "none" : "first");
      if (gone) return;
      setDrawings(loaded);
      setStage(made);
      made.play();
    })().catch(() => {
      if (gone) return;
      setFailed(true);
      giveUp();
    });
    return () => {
      gone = true;
      clearTimeout(late);
      removeEventListener("resize", pad);
      made?.dispose();
    };
  }, []);

  useEffect(() => {
    if (greeted) return latest.current.onGreet();
    const hurry = () => stage?.hurry();
    addEventListener("pointerdown", hurry);
    addEventListener("keydown", hurry);
    return () => {
      removeEventListener("pointerdown", hurry);
      removeEventListener("keydown", hurry);
    };
  }, [greeted, stage]);

  // The display speaks the language chosen above.
  useEffect(() => stage?.say(lines), [stage, lines]);

  // Another server: the one there goes, the new one comes in its place.
  useEffect(() => {
    if (!stage || !drawings || chosen === inPicture) return;
    let gone = false;
    const spec = drawings.specOf(chosen);
    const el = holder.current!;
    void (async () => {
      await drawings.WelcomeStage.prepare(spec);
      if (gone) return;
      if (inPicture !== null) {
        scene.current!.style.setProperty("--shown", "0");
        setOpen(false);
        setPointed(null);
        hiding.current = calm
          ? null
          : el.animate(
              { opacity: 0, transform: "translate(-3%, 1.5%)" },
              { duration: 320, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" }
            ).finished;
        // This runs again, for the server that is chosen by then.
        return setInPicture(null);
      }
      await hiding.current;
      if (gone) return;
      await stage.show(spec, latest.current.lines, "next");
      if (gone) return;
      setInPicture(chosen);
      if (!calm) {
        el.animate(
          [{ opacity: 0, transform: "translate(4%, -2%)" }, { opacity: 1, transform: "none" }],
          { duration: 620, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }
      stage.play();
      // One that cannot be built is left out.
    })().catch(() => !gone && setChosen(inPicture ?? FIRST));
    return () => {
      gone = true;
    };
  }, [stage, drawings, chosen, inPicture, calm]);

  // The shapes of the next one are ready before its turn.
  const next = SERVERS[(SERVERS.findIndex(({ id }) => id === chosen) + 1) % SERVERS.length].id;
  useEffect(() => {
    if (!drawings || !open || !auto || calm || leaving) return;
    const timer = setTimeout(() => void drawings.WelcomeStage.prepare(drawings.specOf(next)).catch(() => {}), 1200);
    return () => clearTimeout(timer);
  }, [drawings, open, auto, calm, next, leaving]);

  useEffect(() => stage?.highlightPart(pointed), [stage, pointed]);
  useEffect(() => stage?.leave(leaving), [stage, leaving]);

  const on = greeted && !leaving;
  return (
    <div
      data-leaving={leaving}
      className="setup-welcome absolute inset-x-0 top-0 h-svh"
      onPointerDown={(e) => {
        // Who turns the server is looking at it.
        if (greeted && e.target instanceof HTMLCanvasElement) setAuto(false);
      }}
    >
      <div
        ref={scene}
        className="absolute inset-0 overflow-hidden bg-[radial-gradient(90%_75%_at_50%_30%,var(--color-card),var(--color-background))] lg:bg-[radial-gradient(60%_80%_at_70%_52%,var(--glow),var(--color-background))]"
      >
        <div aria-hidden="true" className="setup-scene absolute inset-0">
          {!seen && (
            <img
              src={off}
              alt=""
              style={{ height: `${100 * pictureHeight()}%` }}
              className={cn(
                "absolute left-1/2 top-1/2 w-auto max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity delay-200 duration-300",
                stage && "opacity-0",
                failed && "brightness-[1.7]"
              )}
            />
          )}
          <div className={cn("absolute inset-0 transition-opacity duration-500", stage ? "opacity-100" : "opacity-0")}>
            <div ref={holder} className="absolute inset-0" />
          </div>
        </div>
        {stage && drawings && inPicture && (
          <Readings key={inPicture} stage={stage} spec={drawings.specOf(inPicture)} live={open} pointed={pointed} />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 mx-auto flex w-full max-w-7xl flex-col justify-end px-6 pb-24 lg:justify-center lg:px-14 lg:pb-28 lg:pt-24">
        <Greeting
          start={start}
          on={on}
          className="pointer-events-auto max-w-md items-center self-center text-center lg:items-start lg:self-start lg:text-left"
        />
      </div>
      {stage && (
        <div
          data-on={on}
          {...(on ? {} : INERT)}
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          className="setup-picker absolute inset-x-3 top-[6.75rem] z-10 lg:inset-x-auto lg:right-6 lg:top-24"
        >
          <ServerPicker
            servers={SERVERS}
            chosen={chosen}
            waiting={chosen !== inPicture}
            auto={calm ? null : auto}
            running={open && !held && !pointed && chosen === inPicture}
            onChoose={(id) => {
              setAuto(false);
              setChosen(id);
            }}
            onAuto={setAuto}
            onNext={() => setChosen(next)}
          />
        </div>
      )}
    </div>
  );
}
