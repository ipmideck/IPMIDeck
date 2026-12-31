import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DrawnServer } from "@/modules/rack/drawn";
import { ServerFront } from "@/modules/rack/ServerFront";

const BUTTON =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:h-8 lg:w-8";

/** A small rack of servers: the one in the picture is lit, and the next one comes by itself. */
export function ServerPicker({ servers, chosen, waiting, auto, running, onChoose, onAuto, onNext }: {
  servers: DrawnServer[];
  chosen: string;
  /** The chosen one is still being built. */
  waiting: boolean;
  /** They follow one another. Null where nothing moves by itself. */
  auto: boolean | null;
  /** The time of this one is running. */
  running: boolean;
  onChoose: (id: string) => void;
  onAuto: (on: boolean) => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();
  const at = servers.findIndex(({ id }) => id === chosen);
  const step = (by: number) => onChoose(servers[(at + by + servers.length) % servers.length].id);
  const autoLabel = t(auto ? "setup.picker.stop" : "setup.picker.play");
  return (
    <div className="w-full lg:w-48 2xl:w-52">
      <div className="flex items-center gap-1">
        <button type="button" aria-label={t("setup.picker.previous")} onClick={() => step(-1)} className={cn(BUTTON, "lg:hidden")}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold lg:text-right lg:text-xs 2xl:pl-1 2xl:text-left 2xl:text-sm">
          {servers[at].name}
        </p>
        {auto !== null && (
          <button type="button" aria-label={autoLabel} title={autoLabel} onClick={() => onAuto(!auto)} className={BUTTON}>
            {auto ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          </button>
        )}
        <button type="button" aria-label={t("setup.picker.next")} onClick={() => step(1)} className={cn(BUTTON, "lg:hidden")}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div role="group" aria-label={t("rack.drawing")} className="mt-1 hidden flex-col lg:ml-auto lg:flex lg:w-36 2xl:w-auto">
        {servers.map(({ id, name, units }) => {
          const on = id === chosen;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              aria-label={name}
              title={name}
              onClick={() => onChoose(id)}
              className={cn("setup-front relative flex min-h-6 items-center rounded-sm px-1 py-0.5 2xl:py-[3px]", on && "is-on")}
            >
              <ServerFront id={id} units={units} className={cn("rounded-[2px]", on && waiting && "motion-safe:animate-pulse")} />
              {on && auto && (
                <span aria-hidden="true" className="absolute inset-x-1 bottom-0 h-0.5 overflow-hidden rounded-full">
                  <span onAnimationEnd={onNext} data-running={running} className="setup-time block h-full rounded-full bg-primary" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      {/* On a phone the same time runs, without the rack. */}
      {auto && (
        <span aria-hidden="true" className="mx-auto mt-0.5 block h-0.5 w-24 overflow-hidden rounded-full bg-border lg:hidden">
          <span key={chosen} onAnimationEnd={onNext} data-running={running} className="setup-time block h-full rounded-full bg-primary" />
        </span>
      )}
    </div>
  );
}
