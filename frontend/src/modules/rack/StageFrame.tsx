import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut, type LucideIcon } from "lucide-react";
import { Switch } from "@/components/common/Switch";
import type { FullScreen } from "@/hooks/useFullScreen";
import { cn } from "@/lib/utils";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import { BUTTON } from "@/modules/rack/FanControls";
import type { Anchor, Stage } from "@/modules/rack/stage";
import type { StageView } from "@/modules/rack/useStage";
import { useBezelStore } from "@/stores/bezel-store";

/** Something written over the picture that follows a server or a part. */
export function Label({ stage, anchor, className, children }: {
  stage: Stage;
  anchor: Anchor;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(anchor);
  useEffect(() => stage.track(ref.current!, JSON.parse(key) as Anchor), [stage, key]);
  return (
    <div ref={ref} className="group/label pointer-events-none invisible absolute left-0 top-0">
      <div className={cn("absolute w-max", className)}>{children}</div>
    </div>
  );
}

/** The name of a server beside it in the rack, or on its front where there is no room beside. */
export function UnitLabel({ view, id, name, details }: {
  view: StageView;
  id: string;
  name: React.ReactNode;
  /** A second line, where the server is tall enough for it. */
  details?: React.ReactNode;
}) {
  const { stage, several, hoveredUnit } = view;
  const pointed = hoveredUnit === id;
  const wide = view.wide && !several;
  return (
    <Label
      stage={stage!}
      anchor={{ unit: id, at: wide ? "side" : "front" }}
      className={cn("-translate-y-1/2", !wide && "-translate-x-1/2")}
    >
      <div
        className={cn(
          "max-w-44 rounded-md border bg-card/90 px-2 py-0.5 text-xs shadow-sm transition-colors group-data-[lines=1]/label:py-0",
          pointed ? "border-ring" : several ? "hidden" : "border-border group-data-[lines=0]/label:hidden"
        )}
      >
        <span className="flex items-center gap-1.5 font-semibold">{name}</span>
        {wide && details && (
          <span className="block truncate text-muted-foreground group-data-[lines=0]/label:hidden group-data-[lines=1]/label:hidden">
            {details}
          </span>
        )}
      </div>
    </Label>
  );
}

/** What the part under the pointer is. The children say what its sensors read. */
export function PartCard({ spec, partId, children }: { spec: ModelSpec; partId: string; children?: React.ReactNode }) {
  const { t } = useTranslation();
  const part = spec.parts.find((p) => p.id === partId);
  if (!part?.kind) return null;
  return (
    <div className="space-y-1.5 rounded-lg border border-border bg-card/95 p-3 text-sm shadow-md">
      <h3 className="font-semibold">{[t(`rack.part.${part.kind}`), part.tag].filter(Boolean).join(" ")}</h3>
      {children}
      {part.specs && (
        <ul className="text-xs leading-relaxed text-muted-foreground">
          {part.specs.map((line) => <li key={line}>{line}</li>)}
        </ul>
      )}
    </div>
  );
}

const GROUP = "flex overflow-hidden rounded-md border border-border bg-card/95 shadow-sm";

function ViewButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex min-h-(--control-min) min-w-(--control-min) items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-9 md:min-w-9"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

/** Puts the front bezels on all the servers, or takes them off. */
function BezelSwitch() {
  const { t } = useTranslation();
  const { shown, toggle } = useBezelStore();
  return (
    <label className="flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card/95 pl-2.5 pr-1 text-xs font-medium shadow-sm md:gap-2 md:py-1 md:pr-2">
      {t("rack.bezels")}
      <Switch checked={shown} onClick={toggle} />
    </label>
  );
}

/** The picture with its buttons. The children are the labels over it. */
export function StageFrame({ view, full, label, open, onBack, notes, footer, className, children }: {
  view: StageView;
  /** How the picture gets the whole screen. */
  full?: FullScreen;
  /** What the picture shows, for who does not see it. */
  label: string;
  /** A server is out of the rack. */
  open: boolean;
  onBack: () => void;
  /** Beside the open server, under the way back. */
  notes?: React.ReactNode;
  /** Over the lower edge of the picture. */
  footer?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const { stage, ready, failed, opening, wide, bezels, holder } = view;
  const fullButton = full && (
    <ViewButton
      icon={full.on ? Minimize2 : Maximize2}
      label={t(full.on ? "rack.exitFullScreen" : "rack.fullScreen")}
      onClick={full.toggle}
    />
  );
  // On a phone the row at the top has no room for it.
  const fullBelow = !wide && fullButton;
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-lg border border-border bg-[radial-gradient(120%_90%_at_50%_40%,var(--color-card),var(--color-background))]",
        className
      )}
    >
      <div ref={holder} role="img" aria-label={label} className="absolute inset-0" />
      {(!ready || opening) && (
        <p role="status" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
          {ready ? (
            <span className="rounded-md border border-border bg-card/95 px-3 py-2 shadow-sm">{t("rack.opening")}</span>
          ) : (
            t(failed ? "rack.no3d" : "rack.preparing")
          )}
        </p>
      )}
      {stage && ready && children}
      {open && (
        <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-col items-start gap-2 sm:inset-x-3 sm:top-3 sm:w-52">
          <button
            type="button"
            onClick={onBack}
            className={cn(BUTTON, "pointer-events-auto border border-border bg-card/95 shadow-sm hover:bg-muted")}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("rack.back")}
          </button>
          {ready && notes}
        </div>
      )}
      {ready && (bezels || fullBelow || (open && footer)) && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex flex-col items-start gap-2 sm:inset-x-3 sm:bottom-3">
          {(bezels || fullBelow) && (
            <div className="flex w-full items-end *:pointer-events-auto">
              {bezels && <BezelSwitch />}
              {fullBelow && <div className={cn(GROUP, "ml-auto")}>{fullBelow}</div>}
            </div>
          )}
          {open && footer && <div className="w-full">{footer}</div>}
        </div>
      )}
      {stage && ready && (
        <div className={cn(GROUP, "absolute right-2 top-2 sm:bottom-3 sm:right-3 sm:top-auto sm:flex-col")}>
          <ViewButton icon={ZoomIn} label={t("rack.zoomIn")} onClick={() => stage.zoom(0.8)} />
          <ViewButton icon={ZoomOut} label={t("rack.zoomOut")} onClick={() => stage.zoom(1.25)} />
          <ViewButton icon={RotateCcw} label={t("rack.resetView")} onClick={() => stage.resetView()} />
          {wide && fullButton}
        </div>
      )}
    </div>
  );
}
