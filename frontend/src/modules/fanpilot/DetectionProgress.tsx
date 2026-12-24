import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import type { Detection } from "@/modules/fanpilot/fanGroups";

/** The first step, where every fan slows down, lasts this much longer than trying one command. */
const START_WEIGHT = 1.5;

/** The recognition of the fans while it runs: how far it is, what it is doing, what it has found. */
export function DetectionProgress({ detection, onStop, autoFocus }: {
  detection: Detection;
  onStop: () => void;
  autoFocus?: boolean;
}) {
  const { t } = useTranslation();
  const { phase, command, total, fans, step_seconds } = detection;
  const steps = START_WEIGHT + total;
  const done = phase === "start" ? 0 : phase === "end" ? steps : START_WEIGHT + fans.length;
  // Where this step will have brought the bar: it moves there while the step lasts.
  const ahead = phase === "start" ? START_WEIGHT * 0.95 : phase === "test" ? done + 0.95 : steps;
  const share = (value: number) => Math.min(1, value / steps);
  const [target, setTarget] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setTarget(total > 0 ? Math.min(1, ahead / steps) : 0));
    return () => cancelAnimationFrame(id);
  }, [ahead, steps, total]);

  return (
    <div className="space-y-3">
      <p role="status" className="text-sm font-medium">
        {phase === "end"
          ? t("fanpilot.detectingEnd")
          : phase === "test" && command
            ? t("fanpilot.detectingTest", { number: command })
            : t("fanpilot.detectingStart")}
      </p>
      <div
        role="progressbar"
        aria-label={t("fanpilot.detectFans")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={total > 0 ? Math.round(share(done) * 100) : 0}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full origin-left rounded-full bg-cyan transition-transform ease-linear motion-reduce:transition-none"
          style={{
            transform: `scaleX(${target})`,
            transitionDuration: `${phase === "end" ? 0.4 : (step_seconds ?? 1)}s`,
          }}
        />
      </div>
      {total > 0 && (
        <p className="text-sm text-muted-foreground">
          {t("fanpilot.detecting", { found: fans.length, total })}
        </p>
      )}
      {fans.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {fans.map((fan) => (
            <li key={fan} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              {fan}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        autoFocus={autoFocus}
        onClick={onStop}
        disabled={phase === "end"}
        className="inline-flex min-h-(--control-min) items-center justify-center rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 md:min-h-9"
      >
        {t("fanpilot.stopDetecting")}
      </button>
    </div>
  );
}
