import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { del, get, put } from "@/api/client";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { Modal } from "@/components/common/Modal";
import { columnOf, freePlace, ROW, showWidget, span } from "@/components/dashboard/gridPlaces";
import type { DraggedWidget } from "@/components/dashboard/WidgetGrid";
import { ErrorBoundary, WidgetErrorFallback } from "@/components/ErrorBoundary";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { getWidgetTitle, phoneRows, renderWidget, WIDGET_GROUPS } from "@/modules/registry";
import { useBackendOnline } from "@/stores/connection-store";
import { useLayoutStore, type WidgetLayout } from "@/stores/layout-store";
import { useServerStore } from "@/stores/server-store";

/** What the backend says of a widget; a module that is off sends none of its own. */
interface CatalogWidget {
  widget_id: string;
  module_id: string;
  default_w: number;
  default_h: number;
}

interface Offer {
  item: WidgetLayout;
  title: string;
  description: string;
}

/** Nothing inside can be pressed or reached with the keyboard: some widgets turn servers off. */
const INERT = { inert: "" } as React.HTMLAttributes<HTMLDivElement>;

/** The title band of a card. */
const BAND = 36;
/** Room for a preview in the panel, and the column of a common dashboard to draw it in. */
const PREVIEW_HEIGHT = 208;
const COLUMN = columnOf(1200);

/** The widgets to add, live: a panel under the dashboard to drag them from, a window on a phone. */
export function WidgetCatalog({ onClose, onDrag }: {
  onClose: () => void;
  /** A widget left the panel, or its trip ended. */
  onDrag: (dragged: DraggedWidget | null) => void;
}) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { layout, addWidget, setLayout } = useLayoutStore();
  const servers = useServerStore((s) => s.servers);
  const contextServerId = useServerStore((s) => s.contextServerId);
  const online = useBackendOnline();
  const [widgets, setWidgets] = useState<CatalogWidget[] | null>(null);
  const [chosenServer, setChosenServer] = useState<string | null>(null);
  const [chosenGroup, setChosenGroup] = useState<string | null>(null);
  /** For screen readers: the others see it light up on the dashboard. */
  const [added, setAdded] = useState("");
  const [resetting, setResetting] = useState<"asking" | "running" | null>(null);
  const serverId = chosenServer ?? contextServerId;

  useEffect(() => {
    get<{ widgets: CatalogWidget[] }>("/api/dashboard/widgets")
      .then((data) => setWidgets(data.widgets ?? []))
      .catch(() => setWidgets([]));
  }, []);

  const groups = WIDGET_GROUPS.map(({ nameKey, offers }) => ({
    nameKey,
    offers: offers.flatMap(({ id, config, descKey, size }): Offer[] => {
      const widget = widgets?.find((w) => w.widget_id === id);
      if (!widget) return [];
      const item: WidgetLayout = {
        i: [id, ...Object.values(config ?? {})].join("-"),
        widget_id: id,
        module_id: widget.module_id,
        server_id: serverId ?? undefined,
        x: 0,
        y: 0,
        w: size?.w ?? widget.default_w,
        h: size?.h ?? widget.default_h,
        config,
      };
      return [{ item, title: getWidgetTitle(item, t), description: t(descKey ?? `widget.catalog.${id}`) }];
    }),
  })).filter(({ offers }) => offers.length > 0);
  const group = groups.find(({ nameKey }) => nameKey === chosenGroup) ?? groups[0];

  const placed = (item: WidgetLayout) => ({ ...item, i: `${item.widget_id}-${Date.now()}` });

  function add(item: WidgetLayout) {
    const widget = { ...placed(item), ...freePlace(layout, item) };
    addWidget(widget);
    put("/api/dashboard/layout", { layout: [...layout, widget] }).catch(() => {});
    if (isMobile) {
      toast.success(t("widget.added"));
      onClose();
    } else setAdded(`${t("widget.added")}: ${getWidgetTitle(item, t)}`);
    showWidget(widget.i);
  }

  async function reset() {
    setResetting("running");
    try {
      // The answer is the default set.
      const res = await del<{ layout: WidgetLayout[] }>("/api/dashboard/layout");
      setLayout(res.layout || []);
      toast.success(t("widget.resetLayoutDone"));
      onClose();
    } catch {
      toast.error(t("widget.resetLayoutFailed"));
      setResetting(null);
    }
  }

  const serverChoice = servers.length > 1 && (
    <label className="flex min-w-0 items-center gap-2 text-sm">
      <span className="shrink-0 text-muted-foreground">{t("widget.serversName")}</span>
      <select
        value={serverId ?? ""}
        onChange={(e) => setChosenServer(e.target.value)}
        className="min-h-(--control-min) min-w-0 max-w-56 rounded-md border border-border bg-background px-3 text-sm font-medium md:min-h-8"
      >
        {servers.map((server) => (
          <option key={server.id} value={server.id}>
            {server.name}
          </option>
        ))}
      </select>
    </label>
  );
  const resetButton = (
    <button
      type="button"
      onClick={() => setResetting("asking")}
      disabled={!online || resetting !== null}
      title={online ? undefined : t("header.backendDisconnected")}
      className="flex min-h-(--control-min) shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
    >
      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      {t("widget.resetLayout")}
    </button>
  );
  const resetQuestion = (
    <InlineConfirm
      confirmLabel={t(resetting === "running" ? "widget.resetting" : "widget.reset")}
      onConfirm={() => void reset()}
      onCancel={() => setResetting(null)}
      disabled={resetting === "running" || !online}
    >
      {t("widget.resetLayoutConfirm")}
    </InlineConfirm>
  );
  const nothing =
    widgets === null ? (
      <div className="flex flex-1 items-center justify-center py-12">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    ) : !serverId || !group ? (
      <p className="flex-1 py-12 text-center text-sm text-muted-foreground">
        {t(serverId ? "widget.noWidgets" : "widget.noServerConfigured")}
      </p>
    ) : null;

  const card = (offer: Offer, scale: number) => (
    <OfferCard
      key={`${offer.item.i}-${serverId}`}
      offer={offer}
      serverId={serverId!}
      scale={scale}
      disabled={!online}
      onAdd={() => add(offer.item)}
      onDrag={isMobile ? undefined : (held) => onDrag(held && { widget: placed(offer.item), held })}
    />
  );

  if (isMobile)
    return (
      <Modal open onClose={onClose} title={t("widget.catalogTitle")}>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto border-t border-border bg-background p-4">
          {serverChoice}
          {nothing ??
            groups.map(({ nameKey, offers }) => (
              <section key={nameKey}>
                <h3 className="mb-2 text-base font-semibold">{t(nameKey)}</h3>
                <ul className="flex flex-col gap-3">{offers.map((offer) => card(offer, 1))}</ul>
              </section>
            ))}
          {resetting ? resetQuestion : resetButton}
        </div>
      </Modal>
    );

  return (
    <Panel title={t("widget.catalogTitle")} hint={t("widget.dragHint")} onClose={onClose} tools={<>{serverChoice}{resetButton}</>}>
      <p role="status" className="sr-only">{added}</p>
      {resetting ? (
        <div className="flex-1 p-4">
          <div className="max-w-2xl">{resetQuestion}</div>
        </div>
      ) : (
        nothing ?? (
          <>
            <div className="flex w-40 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-border p-2">
              {groups.map(({ nameKey }) => (
                <button
                  key={nameKey}
                  type="button"
                  aria-pressed={nameKey === group.nameKey}
                  onClick={() => setChosenGroup(nameKey)}
                  className={cn(
                    "min-h-9 shrink-0 rounded-md px-3 text-left text-sm font-medium transition-colors",
                    nameKey === group.nameKey
                      ? "bg-primary/15 text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {t(nameKey)}
                </button>
              ))}
            </div>
            <ul
              key={group.nameKey}
              // A mouse wheel only goes up and down.
              onWheel={(e) => {
                if (!e.shiftKey) e.currentTarget.scrollLeft += e.deltaY;
              }}
              className="flex min-w-0 flex-1 items-start gap-3 overflow-auto bg-background p-3"
            >
              {group.offers.map((offer) => card(offer, Math.min(0.75, PREVIEW_HEIGHT / (span(offer.item.h, ROW) - BAND))))}
            </ul>
          </>
        )
      )}
    </Panel>
  );
}

/** Under the page and not over it: the dashboard stays in sight and in use. */
function Panel({ title, hint, tools, onClose, children }: {
  title: string;
  hint: string;
  tools: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    function onKey(e: KeyboardEvent) {
      // A window or a menu over the page closes first.
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector('[role="dialog"], [role="menu"]')) close.current();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={title}
      className="flex h-84 max-h-[60dvh] shrink-0 flex-col border-t border-border bg-card shadow-[0_-8px_24px_rgb(0_0_0/0.18)] outline-none"
    >
      <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border pl-4 pr-2">
        <h2 className="shrink-0 text-sm font-semibold">{title}</h2>
        <p className="min-w-0 truncate text-sm text-muted-foreground">{hint}</p>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {tools}
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">{children}</div>
    </section>
  );
}

function OfferCard({ offer: { item, title, description }, serverId, scale, disabled, onAdd, onDrag }: {
  offer: Offer;
  serverId: string;
  /** 1 fills the width there is, less draws the widget as on the dashboard and shrinks it. */
  scale: number;
  disabled: boolean;
  onAdd: () => void;
  /** Where it is held, then null at the end. Without it the card cannot be dragged. */
  onDrag?: (held: DraggedWidget["held"] | null) => void;
}) {
  const { t } = useTranslation();
  const whole = scale === 1;
  const width = span(item.w, COLUMN);
  const height = span(whole ? phoneRows(item) : item.h, ROW) - BAND;

  return (
    <li
      draggable={!!onDrag && !disabled}
      onDragStart={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.dataTransfer.effectAllowed = "copy";
        // Firefox starts no drag without something to carry.
        e.dataTransfer.setData("text/plain", title);
        onDrag?.({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
      }}
      onDragEnd={() => onDrag?.(null)}
      // The button below does the same for the keyboard.
      onClick={() => !disabled && onAdd()}
      title={disabled ? t("header.backendDisconnected") : description}
      className={cn(
        "group shrink-0 select-none overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-[border-color,box-shadow]",
        disabled
          ? "cursor-not-allowed opacity-60"
          : cn("hover:border-primary hover:shadow-md", onDrag ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"),
        !whole && "min-w-44"
      )}
    >
      <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-muted/40 pl-3 pr-1.5">
        <span className="min-w-0 truncate text-xs font-semibold text-foreground/90">{title}</span>
        <button
          type="button"
          disabled={disabled}
          aria-label={`${t("common.add")}: ${title}. ${description}`}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div
        {...INERT}
        className="pointer-events-none mx-auto overflow-hidden"
        style={whole ? { height } : { width: width * scale, height: height * scale }}
      >
        <div
          className="@container h-full origin-top-left p-3"
          style={whole ? undefined : { width, height, transform: `scale(${scale})` }}
        >
          <ErrorBoundary renderFallback={(err) => <WidgetErrorFallback error={err} />}>
            {renderWidget(item, serverId).body}
          </ErrorBoundary>
        </div>
      </div>
    </li>
  );
}
