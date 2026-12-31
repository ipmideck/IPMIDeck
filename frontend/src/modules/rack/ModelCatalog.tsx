import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useFullScreen } from "@/hooks/useFullScreen";
import { cn } from "@/lib/utils";
import { VENDORS } from "@/lib/vendors";
import type { ModelPart, ModelSpec, PartKind } from "@/modules/rack/engine/model.js";
import { MODELS } from "@/modules/rack/models";
import { PartCard, StageFrame, UnitLabel } from "@/modules/rack/StageFrame";
import { useServerModels } from "@/modules/rack/useServerModels";
import { useBeside, useStage } from "@/modules/rack/useStage";
import { useServerStore } from "@/stores/server-store";

const UNITS = MODELS.map((spec) => ({
  id: spec.id,
  spec,
  lit: true,
  alarm: false,
  lines: [spec.name ?? "", spec.version ?? ""] as [string, string],
}));
const MAKERS = VENDORS.filter(({ value }) => MODELS.some((m) => m.vendor === value));

/** What matters most in a server comes first. */
const ORDER: PartKind[] = [
  "cpu", "dimm", "fan", "drive", "psu", "raid", "network", "riser", "backplane", "chipset", "battery",
  "optical", "mainboard", "controlPanel", "management", "usb", "video", "serial",
];

/** The parts of a server by kind, each kind with the data all its parts have in common. */
function contentsOf(spec: ModelSpec) {
  return ORDER.flatMap((kind) => {
    const parts = spec.parts.filter((p) => p.kind === kind);
    if (parts.length === 0) return [];
    const shared = (parts[0].specs ?? []).filter((line) => parts.every((p) => p.specs?.includes(line)));
    return [{ kind, parts, shared }];
  });
}

/** One model: what is inside, and which of the user's servers it stands for. */
function ModelDetails({ spec, usedBy, pointed, card, beside, onPoint, headingRef }: {
  spec: ModelSpec;
  usedBy: { id: string; name: string }[];
  /** The part under the pointer in the picture. */
  pointed: ModelPart | undefined;
  card: React.ReactNode;
  /** Next to the picture, where the card of a part has its place. */
  beside: boolean;
  onPoint: (parts: ModelPart[]) => void;
  headingRef: React.RefObject<HTMLHeadingElement>;
}) {
  const { t } = useTranslation();
  const contents = useMemo(() => contentsOf(spec), [spec]);
  return (
    <div className="space-y-4 p-4">
      <header>
        <h2 ref={headingRef} tabIndex={-1} className="break-words text-lg font-bold leading-tight outline-none">
          {spec.name}
        </h2>
        <p className="text-sm text-muted-foreground">{[spec.version, `${spec.units}U`].filter(Boolean).join(" · ")}</p>
        {usedBy.length > 0 && (
          <p className="mt-1 text-sm">
            <span className="text-muted-foreground">{t("rack.catalog.usedBy")} </span>
            {usedBy.map(({ id, name }, i) => (
              <span key={id}>
                {i > 0 && ", "}
                <Link to={`/servers?view=rack&server=${id}`} className="font-medium text-link hover:underline">
                  {name}
                </Link>
              </span>
            ))}
          </p>
        )}
      </header>
      {beside && (
        <div className="min-h-24">
          {card ?? <p className="text-xs text-muted-foreground">{t("rack.catalog.pointAtParts")}</p>}
        </div>
      )}
      <ul aria-label={t("rack.catalog.contents")} className="-mx-2 text-sm">
        {contents.map(({ kind, parts, shared }) => (
          <li
            key={kind}
            onMouseEnter={() => onPoint(parts)}
            onMouseLeave={() => onPoint([])}
            className={cn(
              "flex items-baseline justify-between gap-3 rounded-md px-2 py-1 transition-colors hover:bg-muted",
              pointed?.kind === kind && "bg-muted"
            )}
          >
            <span className="shrink-0">
              {t(`rack.part.${kind}`)}
              {parts.length > 1 && <span className="tabular-nums text-muted-foreground"> × {parts.length}</span>}
            </span>
            <span className="min-w-0 truncate text-right text-xs text-muted-foreground">{shared[0]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every server drawn so far in a rack of its own. A click opens one. */
export default function ModelCatalog({ openId, onOpen }: {
  openId: string | null;
  onOpen: (modelId: string | null) => void;
}) {
  const { t } = useTranslation();
  const servers = useServerStore((s) => s.servers);
  const models = useServerModels(servers);
  const spec = MODELS.find((m) => m.id === openId) ?? null;
  const [maker, setMaker] = useState<string | null>(null);
  // An open server stays, whoever made it.
  const units = maker ? UNITS.filter(({ spec: s }) => s.vendor === maker || s === spec) : UNITS;
  const view = useStage({ units, openId: spec?.id ?? null, onOpen, room: { names: 190 } });
  const { stage, ready, hoveredUnit, pointUnit, shownPart, heading, rows } = view;
  const full = useFullScreen<HTMLDivElement>();
  const beside = useBeside(full);

  useEffect(() => {
    const fans = spec?.parts.filter((p) => p.kind === "fan") ?? [];
    stage?.setFans(Object.fromEntries(fans.map((p) => [p.id, 3600])));
  }, [stage, spec]);
  useEffect(() => stage?.select([]), [stage, ready, spec]);

  const pointed = spec?.parts.find((p) => p.id === shownPart && p.kind);
  const card = spec && pointed && <PartCard spec={spec} partId={pointed.id} />;
  const makers = (
    <div role="group" aria-label={t("setup.server.vendor")} className="flex w-fit max-w-full shrink-0 flex-wrap rounded-md border border-border p-0.5">
      {[{ value: null, labelKey: "sel.filterAll" }, ...MAKERS].map(({ value, labelKey }) => (
        <button
          key={labelKey}
          type="button"
          aria-pressed={maker === value}
          onClick={() => {
            setMaker(value);
            if (openId) onOpen(null);
          }}
          className={cn(
            "min-h-(--control-min) rounded text-sm font-medium transition-colors md:min-h-8",
            beside ? "px-2" : "px-3",
            maker === value ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t(labelKey)}
        </button>
      ))}
    </div>
  );
  return (
    <div
      ref={full.ref}
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4",
        full.on && "fixed inset-0 z-40 bg-background p-2 sm:p-3",
        beside && "grid grid-cols-[minmax(0,1fr)_clamp(16rem,22%,20rem)] grid-rows-[minmax(0,1fr)]"
      )}
    >
      {!beside && !full.on && makers}
      <StageFrame
        view={view}
        full={full}
        label={spec ? [spec.name, spec.version].filter(Boolean).join(", ") : t("rack.catalog.picture")}
        open={spec !== null}
        onBack={() => onOpen(null)}
        footer={!beside && card && <div className="mr-12 max-w-72">{card}</div>}
        className={cn(!beside && (full.on ? "min-h-0 flex-1" : "h-[62svh] min-h-80"))}
      >
        {units.map(({ spec: { id, name, version } }) => (
          <UnitLabel key={id} view={view} id={id} name={<span className="truncate">{name}</span>} details={version} />
        ))}
      </StageFrame>
      {(beside || !full.on) && (
        <div className={cn("rounded-lg border border-border bg-card", beside && "flex min-h-0 flex-col overflow-hidden")}>
          {beside && !spec && <div className="border-b border-border p-3">{makers}</div>}
          <div key={spec?.id ?? "list"} className={cn(beside && "min-h-0 flex-1 overflow-y-auto")}>
            {spec ? (
              <ModelDetails
                spec={spec}
                usedBy={servers.filter(({ id }) => models?.[id]?.drawn && models[id].spec.id === spec.id)}
                pointed={pointed}
                card={card}
                beside={beside}
                onPoint={(parts) => stage?.select(parts.map((p) => p.id))}
                headingRef={heading}
              />
            ) : (
              <ul ref={rows} aria-label={t("settings.sections.catalog")} className="divide-y divide-border">
                {units.map(({ spec: { id, name, version, units: height } }) => (
                  <li key={id}>
                    <button
                      type="button"
                      data-unit={id}
                      onClick={() => onOpen(id)}
                      onMouseEnter={() => pointUnit(id)}
                      onMouseLeave={() => pointUnit(null)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted",
                        hoveredUnit === id && "bg-muted"
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{version}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{height}U</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
