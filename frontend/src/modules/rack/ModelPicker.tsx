import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScanSearch, Search } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { cn } from "@/lib/utils";
import { VENDORS } from "@/lib/vendors";
import { DRAWN, HEIGHTS, TOWER, type ModelPick } from "@/modules/rack/drawn";
import { ServerFront } from "@/modules/rack/ServerFront";

const MAKERS = VENDORS.filter(({ value }) => DRAWN.some((m) => m.vendor === value));

const OPTION =
  "rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-offset-0";
const state = (chosen: boolean) =>
  chosen ? "border-link bg-link/10" : "border-transparent hover:border-border hover:bg-muted";

/** A server among the others: what it looks like from the front, and what it is called. */
function Option({ id, units, name, detail, chosen, onClick }: {
  id: string | null;
  units: number;
  name: string;
  detail?: string;
  chosen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onClick}
      className={cn(OPTION, "flex w-full flex-col justify-end gap-2", state(chosen))}
    >
      <ServerFront id={id} units={units} />
      <span className="flex w-full flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{name}</span>
        {detail && <span className="text-sm text-muted-foreground">{detail}</span>}
      </span>
    </button>
  );
}

/** Every server there is a drawing of, by its front, and the heights of the ones there is none of. */
export function ModelPicker({ open, onClose, pick, onPick }: {
  open: boolean;
  onClose: () => void;
  pick: ModelPick | null;
  /** The vendor comes along with a server that has a drawing. */
  onPick: (pick: ModelPick | null, vendor?: string) => void;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [maker, setMaker] = useState<string | null>(null);
  const own = pick !== null && typeof pick === "object" ? pick : null;

  const found = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return MAKERS.filter(({ value }) => !maker || value === maker).flatMap(({ value, labelKey }) => {
      const label = t(labelKey);
      const models = DRAWN.filter((m) => {
        const text = `${label} ${m.name} ${m.version ?? ""} ${m.units}U`.toLowerCase();
        return m.vendor === value && words.every((word) => text.includes(word));
      });
      return models.length > 0 ? [{ label, models }] : [];
    });
  }, [search, maker, t]);

  const choose = (next: ModelPick | null, vendor?: string) => {
    onPick(next, vendor);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("rack.pick.title")}
      description={t("rack.pick.hint")}
      className="sm:w-[min(66rem,calc(100vw-2rem))]"
      // Opens on what is chosen now.
      onOpenAutoFocus={(e) => {
        const chosen = (e.target as HTMLElement).querySelector<HTMLElement>("[data-options] [aria-pressed=true]");
        if (!chosen) return;
        e.preventDefault();
        chosen.focus();
        chosen.scrollIntoView?.({ block: "center" });
      }}
    >
      <div className="flex shrink-0 flex-col gap-2 border-b border-border px-5 pb-3 sm:flex-row sm:items-center">
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("rack.pick.search")}
            aria-label={t("rack.pick.search")}
            className="min-h-(--control-min) w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm md:min-h-9"
          />
        </div>
        <div role="group" aria-label={t("setup.server.vendor")} className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1">
          {[{ value: null, label: t("rack.pick.all") }, ...MAKERS.map((m) => ({ value: m.value, label: t(m.labelKey) }))].map(
            ({ value, label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={maker === value}
                onClick={() => setMaker(value)}
                className={cn(
                  "min-h-(--control-min) shrink-0 rounded-md px-3 text-sm font-medium transition-colors md:min-h-8",
                  maker === value ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      <div data-options className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-2.5 py-4 sm:h-[60rem]">
        <button
          type="button"
          aria-pressed={pick === null}
          onClick={() => choose(null)}
          className={cn(OPTION, "flex w-full items-center gap-3", state(pick === null))}
        >
          <ScanSearch className="h-5 w-5 shrink-0 text-link" aria-hidden="true" />
          <span>
            <span className="block font-semibold">{t("rack.pick.auto")}</span>
            <span className="block text-sm text-muted-foreground">{t("rack.pick.autoHint")}</span>
          </span>
        </button>

        {found.map(({ label, models }) => (
          <section key={label} aria-label={label}>
            <h3 className="mb-1 px-2.5 text-sm font-semibold text-muted-foreground">{label}</h3>
            <div className="grid gap-x-2 gap-y-1 sm:grid-cols-2">
              {models.map((m) => (
                <Option
                  key={m.id}
                  id={m.id}
                  units={m.units}
                  name={m.name}
                  detail={[m.version, `${m.units}U`].filter(Boolean).join(" · ")}
                  chosen={pick === m.id}
                  onClick={() => choose(m.id, m.vendor)}
                />
              ))}
            </div>
          </section>
        ))}
        {found.length === 0 && <p className="px-2.5 text-sm text-muted-foreground">{t("rack.pick.none")}</p>}

        <section aria-label={t("rack.pick.other")}>
          <h3 className="mb-1 px-2.5 text-sm font-semibold text-muted-foreground">{t("rack.pick.other")}</h3>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 lg:grid-cols-5">
            {HEIGHTS.map((units) => (
              <Option
                key={units}
                id={null}
                units={units}
                name={units === TOWER ? t("rack.tower") : `${units}U`}
                chosen={own?.units === units}
                onClick={() => choose({ name: own?.name ?? "", units })}
              />
            ))}
          </div>
        </section>
      </div>
    </Modal>
  );
}
