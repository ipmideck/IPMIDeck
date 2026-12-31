import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { GridLayout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import { useLayoutStore, type WidgetLayout } from "@/stores/layout-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { useModuleStore } from "@/stores/module-store";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { ALL_SERVERS_WIDGET_IDS, useWidgetRender, getWidgetTitle, phoneRows, type ConfigChange } from "@/modules/registry";
import { CELLS_FROM, COLUMNS, columnOf, freePlace, GAP, placeAt, resizeAt, ROW, showWidget, span, withoutGaps } from "@/components/dashboard/gridPlaces";
import { ErrorBoundary, WidgetErrorFallback } from "@/components/ErrorBoundary";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Check, ChevronDown, X } from "lucide-react";
import { put } from "@/api/client";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";

/** What the store has now, and not what was last drawn: that can have a widget still in the air. */
const save = () =>
  put("/api/dashboard/layout", { layout: useLayoutStore.getState().layout }).catch(() => {});

/** A widget on its way here from the "Add widget" panel. */
export interface DraggedWidget {
  widget: WidgetLayout;
  /** The point it is held by, from 0 to 1 of its width and height. */
  held: { x: number; y: number };
}

export function WidgetGrid({ adding = false, dragged = null, onDropped }: {
  /** The "Add widget" panel is open: leave room for one more row. */
  adding?: boolean;
  dragged?: DraggedWidget | null;
  onDropped?: () => void;
}) {
  const { t } = useTranslation();
  const { layout: saved, setLayout, updateLayout, setWidgetServer, updateWidgetConfig } = useLayoutStore();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const servers = useServerStore((s) => s.servers);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  const showIdentity = servers.length > 1;
  // Where the dragged widget would go now. The saved layout stays as it is until the drop.
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => setTarget(null), [dragged]);
  const layout = useMemo(
    () => (dragged && target ? placeAt(saved, { ...dragged.widget, ...target }) : saved),
    [saved, dragged, target]
  );
  const editMode = useEditModeStore((s) => s.editMode);
  const setEditMode = useEditModeStore((s) => s.setEditMode);
  // Below md: (< 768px) the grid stacks to a single column and resize is disabled;
  // a 600ms long-press on a widget body enters edit mode (Wave 7 — 04-W7-01).
  const isMobile = useMediaQuery("(max-width: 767px)");
  // Too narrow for the columns: one widget under the other, and nothing to move.
  const narrow = width < CELLS_FROM;

  // Hydrate the module-enabled map once on mount so useWidgetRender can gate
  // disabled-module widgets (MOD-01 D-14). Done here, not in Dashboard.tsx.
  useEffect(() => {
    useModuleStore.getState().loadModules();
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleRemove = useCallback((id: string) => {
    setLayout(withoutGaps(useLayoutStore.getState().layout.filter((w) => w.i !== id)));
    void save();
  }, [setLayout]);

  const handleConfigChange = useCallback((id: string, ...[config, size]: Parameters<ConfigChange>) => {
    updateWidgetConfig(id, config);
    if (size) setLayout(resizeAt(useLayoutStore.getState().layout, id, size));
    void save();
  }, [updateWidgetConfig, setLayout]);

  /** A widget was moved or resized by hand. What the grid reports on its own is not kept. */
  const handleMove = useCallback((moved: readonly { i: string; x: number; y: number; w: number; h: number }[]) => {
    updateLayout(moved.map(({ i, x, y, w, h }) => ({ i, x, y, w, h })));
    void save();
  }, [updateLayout]);

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    if (!dragged) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (narrow) return;
    const { widget: { w, h }, held } = dragged;
    const rect = e.currentTarget.getBoundingClientRect();
    const column = columnOf(width);
    const left = e.clientX - rect.left - held.x * span(w, column);
    const top = e.clientY - rect.top - held.y * span(h, ROW);
    const x = Math.min(COLUMNS - w, Math.max(0, Math.round(left / (column + GAP))));
    const y = Math.max(0, Math.round(top / (ROW + GAP)));
    if (target?.x !== x || target.y !== y) setTarget({ x, y });
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    if (!dragged) return;
    e.preventDefault();
    const next = target ? layout : placeAt(saved, { ...dragged.widget, ...freePlace(saved, dragged.widget) });
    setLayout(next);
    void save();
    // Not where it was dropped: one under the other, the new ones come last.
    if (!target) showWidget(dragged.widget.i);
    onDropped?.();
  }

  const handleSwitchServer = useCallback((itemId: string, newServerId: string) => {
    setWidgetServer(itemId, newServerId);
    void save();
  }, [setWidgetServer]);

  if (!contextServerId) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        {t("widget.noServerConfigured")}
      </div>
    );
  }

  const gridLayout = layout.map((item) => ({
    i: item.i,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
    minW: 1,
    minH: 1,
  }));

  // Narrow-screen layout: a predictable single-column stack in reading order (top-to-bottom,
  // then left-to-right). Avoids react-grid-layout's auto-generated reflow,
  // which left gaps and overlaps. Only to look at: it is never saved.
  let stackY = 0;
  const stackedLayout = [...layout]
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((item) => {
      const h = phoneRows(item, width);
      const l = { i: item.i, x: 0, y: stackY, w: 1, h, minW: 1, minH: 1 };
      stackY += h;
      return l;
    });

  return (
    <div
      ref={containerRef}
      // Both have to accept it, or a quick release over a new element is lost.
      onDragEnter={onDragOver}
      onDragOver={onDragOver}
      onDragLeave={(e) => {
        const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
        const out = e.relatedTarget
          ? !e.currentTarget.contains(e.relatedTarget as Node)
          : // Safari does not say where it goes.
            e.clientX <= left || e.clientX >= right || e.clientY <= top || e.clientY >= bottom;
        if (out) setTarget(null);
      }}
      onDrop={onDrop}
      className={cn(
        "flex-1 rounded-lg",
        adding && "md:pb-34",
        (dragged || (adding && layout.length === 0)) &&
          "outline-2 outline-offset-4 outline-dashed outline-primary/50"
      )}
    >
      {/* Not ResponsiveGridLayout: when the heights change together with the number of columns, it
          goes back and forth between the two layouts for ever. */}
      <GridLayout
        className="react-grid-layout"
        width={width}
        layout={narrow ? stackedLayout : gridLayout}
        gridConfig={{ cols: narrow ? 1 : COLUMNS, rowHeight: ROW, margin: [GAP, GAP], containerPadding: [0, 0] }}
        // The buttons of the title bar are not a handle: with a finger they would not be pressed.
        dragConfig={{ enabled: editMode && !narrow, handle: ".widget-drag-handle", cancel: "button" }}
        resizeConfig={{ enabled: editMode && !narrow }}
        onDragStop={handleMove}
        onResizeStop={handleMove}
      >
        {layout.map((item) => {
          if (item.i === dragged?.widget.i)
            return <div key={item.i} className="rounded-lg border-2 border-dashed border-primary bg-primary/15" />;
          const widgetServerId = item.server_id || contextServerId;
          const widgetServer = servers.find((s) => s.id === widgetServerId);
          return (
            <div key={item.i} id={`widget-${item.i}`}>
              <WidgetCard
                item={item}
                contextServerId={contextServerId}
                servers={servers}
                accentServer={
                  showIdentity && !ALL_SERVERS_WIDGET_IDS.has(item.widget_id) ? widgetServer : undefined
                }
                editMode={editMode}
                movable={editMode && !narrow}
                isMobile={isMobile}
                onLongPress={() => setEditMode(true)}
                onRemove={handleRemove}
                onConfigChange={handleConfigChange}
                onSwitchServer={handleSwitchServer}
              />
            </div>
          );
        })}
      </GridLayout>
    </div>
  );
}

/**
 * Per-widget card. Factored into its own component so the useWidgetRender hook
 * is called at the top level (React hook rules) — calling it inside the
 * layout.map() callback would violate them.
 */
function WidgetCard({
  item,
  contextServerId,
  servers,
  accentServer,
  editMode,
  movable,
  isMobile,
  onLongPress,
  onRemove,
  onConfigChange,
  onSwitchServer,
}: {
  item: WidgetLayout;
  contextServerId: string;
  servers: Server[];
  accentServer: Server | undefined;
  editMode: boolean;
  movable: boolean;
  isMobile: boolean;
  onLongPress: () => void;
  onRemove: (id: string) => void;
  onConfigChange: (id: string, ...change: Parameters<ConfigChange>) => void;
  onSwitchServer: (itemId: string, serverId: string) => void;
}) {
  const { t } = useTranslation();
  const { body, headerActions } = useWidgetRender(
    item,
    contextServerId,
    (...change) => onConfigChange(item.i, ...change)
  );
  const title = getWidgetTitle(item, t);
  const [serverMenuOpen, setServerMenuOpen] = useState(false);
  const serverButtonRef = useRef<HTMLButtonElement>(null);
  const closeServerMenu = useCallback(() => setServerMenuOpen(false), []);

  // Long-press (600ms) to enter edit mode — mobile only, when not already editing.
  // Attached to the card wrapper, NOT the drag handle (the handle owns its own touch
  // behaviour once edit mode is on). Any move/end/cancel clears the pending timer.
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTouchTimer = useCallback(() => {
    if (touchTimer.current) {
      clearTimeout(touchTimer.current);
      touchTimer.current = null;
    }
  }, []);
  const onTouchStart = useCallback(() => {
    if (!isMobile || editMode) return;
    clearTouchTimer();
    touchTimer.current = setTimeout(() => onLongPress(), 600);
  }, [isMobile, editMode, onLongPress, clearTouchTimer]);

  return (
    <div
      className={cn(
        // D-06: lift the card off the canvas. The card surface (--color-card) already
        // sits above the page canvas (--color-background); a real shadow + the tinted
        // header band below give the elevation the eye needs to read each tile as a
        // distinct layer from ~2m, instead of separation riding on a 1px hairline.
        "group @container relative h-full rounded-lg shadow-md overflow-hidden border transition-shadow hover:shadow-lg",
        editMode ? "border-dashed border-primary/50 bg-card/95" : "border-border bg-card"
      )}
      // The whole outline takes a tint of the server's colour, to tell mixed dashboards apart.
      style={
        accentServer && !editMode
          ? { borderColor: `color-mix(in srgb, ${accentServer.color} 45%, var(--color-border))` }
          : undefined
      }
      onTouchStart={onTouchStart}
      onTouchMove={clearTouchTimer}
      onTouchEnd={clearTouchTimer}
      onTouchCancel={clearTouchTimer}
    >
      <div
        className={cn(
          // D-06: a faintly tinted header band (--color-muted = blueprint surface-2)
          // reads as a third layer above the card body, so the title row is a real
          // header instead of dissolving into the tile.
          "widget-drag-handle flex h-9 items-center justify-between gap-2 border-b border-border bg-muted/40 pl-3 pr-1.5",
          movable ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        )}
        // Only where it is a handle: anywhere else a finger on the header scrolls the page.
        style={movable ? { touchAction: "none" } : undefined}
      >
        <span
          title={title}
          className="min-w-0 truncate text-xs font-semibold text-foreground/90 select-none"
        >
          {title}
        </span>
        <div className="flex shrink-0 items-center gap-0.5">
          {headerActions && (
            <span
              onMouseDown={(e) => e.stopPropagation()}
              className="flex items-center gap-0.5"
            >
              {headerActions}
            </span>
          )}
          {accentServer && (
            <>
              <button
                ref={serverButtonRef}
                type="button"
                aria-label={`${t("widget.switchServer")}: ${accentServer.name}`}
                title={accentServer.name}
                aria-haspopup="true"
                aria-expanded={serverMenuOpen}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => setServerMenuOpen((o) => !o)}
                className={HEADER_ICON_BUTTON}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: accentServer.color }}
                />
                {/* On a narrow card the dot stands for the server and leaves room for the title. */}
                <span className="hidden max-w-32 truncate @[17rem]:inline">{accentServer.name}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </button>
              {serverMenuOpen && (
                <AnchoredMenu anchorRef={serverButtonRef} onClose={closeServerMenu} minWidth={200}>
                  <div className="min-h-0 overflow-y-auto py-1">
                    {servers.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-current={s.id === accentServer.id}
                        onClick={() => {
                          onSwitchServer(item.i, s.id);
                          closeServerMenu();
                        }}
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted",
                          s.id === accentServer.id && "font-medium"
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: s.color }}
                        />
                        <span className="min-w-0 flex-1 truncate">{s.name}</span>
                        {s.id === accentServer.id && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </AnchoredMenu>
              )}
            </>
          )}
          {editMode && (
            <button
              type="button"
              aria-label={t("widget.removeWidget", { name: title })}
              title={t("widget.removeWidget", { name: title })}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => onRemove(item.i)}
              className={cn(HEADER_ICON_BUTTON, "hover:text-danger")}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <div className="p-3" style={{ height: "calc(100% - 2.25rem)" }}>
        <ErrorBoundary renderFallback={(err) => <WidgetErrorFallback error={err} />}>
          {body}
        </ErrorBoundary>
      </div>
    </div>
  );
}
