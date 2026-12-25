import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { DRAWN, TOWER, type ModelPick } from "@/modules/rack/drawn";
import { ModelPicker } from "@/modules/rack/ModelPicker";
import { ServerFront } from "@/modules/rack/ServerFront";

/** What a rack can look like, while it is not known which server is in it. */
const SOME = ["poweredge-r630", "proliant-dl380-gen9", "poweredge-r720xd"];

/** Which server it is, by its front: one of those drawn in 3D, or the height and name of another. */
export function ModelFields({ pick, onPick, automatic, lateName = false, inputClass, labelClass, className, children }: {
  /** Null: recognised by its name. */
  pick: ModelPick | null;
  /** The vendor comes along with a server that has a drawing. */
  onPick: (pick: ModelPick | null, vendor?: string) => void;
  /** What "automatic" stands for right now: a drawing. */
  automatic?: string;
  /** Hands over the name once it is written, not at every letter. */
  lateName?: boolean;
  inputClass: string;
  labelClass: string;
  /** Around the picture: the other fields follow the grid of the form. */
  className?: string;
  /** Asked only when the drawing does not already tell it: the vendor. */
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const own = pick !== null && typeof pick === "object" ? pick : null;
  const drawn = DRAWN.find((m) => m.id === (pick ?? automatic));
  const rename = (name: string) => own && name.trim() !== own.name && onPick({ ...own, name: name.trim() });
  const height = (units: number) => (units === TOWER ? t("rack.tower") : `${units}U`);

  const title = own ? own.name || t("rack.drawingOther") : drawn ? drawn.name : t("rack.pick.auto");
  const detail = own
    ? height(own.units)
    : drawn
      ? [drawn.version, height(drawn.units)].filter(Boolean).join(" · ")
      : t("rack.pick.autoHint");

  return (
    <>
      <div className={cn("@container", className)}>
        <span className={labelClass}>{t("rack.drawing")}</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="group flex w-full flex-col overflow-hidden rounded-lg @xl:flex-row border border-input bg-background text-left transition-colors hover:border-link/60"
        >
          <span className="flex flex-col justify-center gap-px bg-[#0b0c0e] p-3 @xl:w-1/2">
            {own || drawn ? (
              <ServerFront id={own ? null : drawn!.id} units={own?.units ?? drawn!.units} />
            ) : (
              SOME.map((id) => (
                <ServerFront
                  key={id}
                  id={id}
                  units={DRAWN.find((m) => m.id === id)?.units}
                  className="opacity-45 transition-opacity group-hover:opacity-70"
                />
              ))
            )}
          </span>
          <span className="flex min-w-0 flex-1 items-center justify-between gap-3 px-3 py-2 @xl:px-4">
            <span className="min-w-0">
              <span className="block break-words font-semibold">{title}</span>
              <span className="block text-sm text-muted-foreground">
                {!own && drawn && pick === null ? `${detail} · ${t("rack.pick.recognised")}` : detail}
              </span>
            </span>
            <span className="shrink-0 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-link group-hover:bg-link/10">
              {t(pick === null && !drawn ? "rack.pick.choose" : "rack.pick.change")}
            </span>
          </span>
        </button>
        <ModelPicker open={open} onClose={() => setOpen(false)} pick={pick} onPick={onPick} />
      </div>
      {own && (
        <label className="block">
          <span className={labelClass}>{t("rack.modelName")}</span>
          <input
            defaultValue={own.name}
            maxLength={64}
            placeholder="PowerEdge T440"
            onChange={lateName ? undefined : (e) => rename(e.target.value)}
            onBlur={lateName ? (e) => rename(e.target.value) : undefined}
            onKeyDown={lateName ? (e) => e.key === "Enter" && e.currentTarget.blur() : undefined}
            autoComplete="off"
            className={inputClass}
          />
        </label>
      )}
      {typeof pick !== "string" && children}
    </>
  );
}
