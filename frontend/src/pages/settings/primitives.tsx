import { forwardRef, useId, type ReactNode } from "react";
import { formatNumber } from "@/lib/number";
import { cn } from "@/lib/utils";

/** Human-readable byte size for the System/Data DB-size readout (04-W5-01). */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${formatNumber(n / 1024, 1)} KB`;
  if (n < 1024 ** 3) return `${formatNumber(n / 1024 ** 2, 1)} MB`;
  return `${formatNumber(n / 1024 ** 3, 1)} GB`;
}

interface SectionPanelProps {
  /** id used for aria-labelledby wiring + focus-move target. */
  headingId: string;
  /** Visible section title (translated). */
  title: string;
  /** Optional one-line description under the title. */
  description?: string;
  /** Optional trailing control rendered on the title row (e.g. Add server). */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * Shared panel scaffold for every section: a single H1 that leads the panel and
 * receives focus on section switch (D-13 §8 — focus moves to the panel heading).
 * The heading is the labelledby target for the panel region.
 *
 * The ref lands on the <h1> so the shell can move focus to it after navigation;
 * tabIndex={-1} makes it programmatically focusable without entering the tab order.
 */
export const SectionPanel = forwardRef<HTMLHeadingElement, SectionPanelProps>(
  function SectionPanel({ headingId, title, description, action, className, children }, ref) {
    return (
      <section aria-labelledby={headingId} className={cn("min-w-0", className)}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1
              id={headingId}
              ref={ref}
              tabIndex={-1}
              className="text-xl font-semibold tracking-tight text-foreground outline-none"
            >
              {title}
            </h1>
            {description && (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </section>
    );
  },
);

interface FieldGroupProps {
  /** Group heading (translated). Left out when it would only repeat the section title. */
  title?: string;
  /** Optional one-line description under the group title. */
  description?: string;
  /** Optional trailing control on the group title row. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * A grouped block within a panel. Replaces the old "card per concern" stacking
 * (the brief's two-rails / nested-card risk): a panel is one surface, grouped by
 * thin-ruled blocks with breathing room, not by nested bordered cards.
 */
export function FieldGroup({ title, description, action, children, className }: FieldGroupProps) {
  return (
    <div className={cn("border-t border-border/60 py-6 first:border-t-0 first:pt-0", className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {description && (
              <p className="mt-0.5 max-w-[65ch] text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

interface SettingRowProps {
  /** Name of the setting. */
  label: string;
  /** What it does, in one sentence. */
  hint?: string;
  /** Id of the control, when the label can point at it. */
  htmlFor?: string;
  /** Id for the label itself, for controls named with aria-labelledby (switches, groups). */
  labelId?: string;
  /** Wide controls (selects, inputs) go under the label on a phone; switches stay beside it. */
  wide?: boolean;
  /** A row of a SettingGroup that only counts because of the one above it. */
  nested?: boolean;
  children: ReactNode;
}

/** One setting: what it is on the left, its control on the right, the same in every section. */
export function SettingRow({ label, hint, htmlFor, labelId, wide, nested, children }: SettingRowProps) {
  const labelClass = "block text-sm font-medium text-foreground in-data-setting-group:font-normal";
  return (
    <div
      className={cn(
        "flex",
        wide
          ? "flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          : "items-center justify-between gap-4 sm:gap-6",
        nested && "pl-5",
      )}
    >
      <div className="min-w-0 flex-1">
        {htmlFor ? (
          <label htmlFor={htmlFor} className={labelClass}>{label}</label>
        ) : (
          <span id={labelId} className={labelClass}>{label}</span>
        )}
        {hint && <p className="mt-0.5 max-w-[60ch] text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className={wide ? "w-full sm:w-80 sm:shrink-0" : "shrink-0"}>{children}</div>
    </div>
  );
}

/** Several settings under one heading: the heading leads, the rows under it are lighter and ruled. */
export function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} data-setting-group="" className="mt-8">
      <h3 id={id} className="border-b border-border pb-2 text-sm font-semibold text-foreground">{title}</h3>
      <div className="divide-y divide-border/60 *:py-2.5">{children}</div>
    </div>
  );
}

/** A form field with its name above it, so it stays readable once something is typed in. */
export function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

/** Standard text input styling shared across sections (consistency). */
export const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground min-h-(--control-min) md:min-h-9 focus-visible:ring-2 focus-visible:ring-ring/40";

/** Primary action button styling. */
export const primaryBtnClass =
  "rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 min-h-(--control-min) md:min-h-9 disabled:cursor-not-allowed disabled:opacity-50";

/** Secondary / outline button styling. */
export const secondaryBtnClass =
  "rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted min-h-(--control-min) md:min-h-9 disabled:cursor-not-allowed disabled:opacity-50";

/** Outline button that opens a destructive action (the confirm step is the solid red one). */
export const dangerOutlineBtnClass =
  "rounded-md border border-border px-3 py-2 text-sm font-medium text-danger hover:bg-danger/10 min-h-(--control-min) md:min-h-9 disabled:cursor-not-allowed disabled:opacity-50";

/** One option of a pick-one button group: tinted and outlined when chosen. */
export function choiceClass(selected: boolean): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors min-h-(--control-min) md:min-h-9 disabled:cursor-not-allowed disabled:opacity-50",
    selected
      ? "border-link bg-primary/10 text-foreground"
      : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
  );
}
