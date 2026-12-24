import { useCallback, useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ResponsiveGridLayout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import { useLayoutStore, type WidgetLayout } from "@/stores/layout-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { useModuleStore } from "@/stores/module-store";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { ALL_SERVERS_WIDGET_IDS, useWidgetRender, getWidgetTitle } from "@/modules/registry";
import { ErrorBoundary, WidgetErrorFallback } from "@/components/ErrorBoundary";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Check, ChevronDown, X } from "lucide-react";
import { put } from "@/api/client";
import { cn, HEADER_ICON_BUTTON } from "@/lib/utils";

export function WidgetGrid() {
  const { t } = useTranslation();
  const { layout, removeWidget, updateLayout, setWidgetServer, updateWidgetConfig } = useLayoutStore();
  const contextServerId = useServerStore((s) => s.contextServerId);
  const servers = useServerStore((s) => s.servers);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  const showIdentity = servers.length > 1;
  const editMode = useEditModeStore((s) => s.editMode);
  const setEditMode = useEditModeStore((s) => s.setEditMode);
  // Below md: (< 768px) the grid stacks to a single column and resize is disabled;
  // a 600ms long-press on a widget body enters edit mode (Wave 7 — 04-W7-01).
  const isMobile = useMediaQuery("(max-width: 767px)");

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
    removeWidget(id);
    const newLayout = layout.filter((w) => w.i !== id);
    put("/api/dashboard/layout", { layout: newLayout }).catch(() => {});
  }, [layout, removeWidget]);

  const handleConfigChange = useCallback((id: string, config: Record<string, unknown>) => {
    updateWidgetConfig(id, config);
    const merged = layout.map((w) =>
      w.i === id ? { ...w, config: { ...(w.config ?? {}), ...config } } : w
    );
    put("/api/dashboard/layout", { layout: merged }).catch(() => {});
  }, [layout, updateWidgetConfig]);

  const handleLayoutChange = useCallback((newLayout: readonly any[]) => {
    // Only the canonical desktop (lg) layout is persisted. Below the lg breakpoint the grid
    // shows a generated single-column stack (view-only); persisting that would overwrite the
    // user's saved arrangement, which is exactly the "resize scrambles everything" bug.
    if (width < 1024) return;
    const updates = newLayout.map((l: any) => ({
      i: l.i,
      x: l.x,
      y: l.y,
      w: l.w,
      h: l.h,
    }));
    updateLayout(updates);
    const merged = layout.map((item) => {
      const u = updates.find((up: any) => up.i === item.i);
      return u ? { ...item, ...u } : item;
    });
    put("/api/dashboard/layout", { layout: merged }).catch(() => {});
  }, [layout, updateLayout, width]);

  const handleSwitchServer = useCallback((itemId: string, newServerId: string) => {
    setWidgetServer(itemId, newServerId);
    const merged = layout.map((w) =>
      w.i === itemId ? { ...w, server_id: newServerId } : w
    );
    put("/api/dashboard/layout", { layout: merged }).catch(() => {});
  }, [layout, setWidgetServer]);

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
  // which left gaps/overlaps ("sminchiato"). View-only — never persisted (see handleLayoutChange).
  let stackY = 0;
  const stackedLayout = [...layout]
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((item) => {
      // One row more for the power controls: their buttons are finger-sized on a phone.
      const h = item.widget_id === "power-controls" ? item.h + 1 : item.h;
      const l = { i: item.i, x: 0, y: stackY, w: 1, h, minW: 1, minH: 1 };
      stackY += h;
      return l;
    });

  return (
    <div ref={containerRef}>
      <ResponsiveGridLayout
        className="react-grid-layout"
        width={width}
        layouts={{ lg: gridLayout, md: gridLayout, sm: stackedLayout, xs: stackedLayout, xxs: stackedLayout }}
        breakpoints={{ lg: 1024, md: 768, sm: 414, xs: 375, xxs: 320 }}
        cols={{ lg: 6, md: 6, sm: 1, xs: 1, xxs: 1 }}
        rowHeight={120}
        margin={[16, 16] as const}
        containerPadding={[0, 0] as const}
        dragConfig={{ enabled: editMode, handle: ".widget-drag-handle" }}
        resizeConfig={{ enabled: !isMobile && editMode }}
        onLayoutChange={handleLayoutChange}
      >
        {layout.map((item) => {
          const widgetServerId = item.server_id || contextServerId;
          const widgetServer = servers.find((s) => s.id === widgetServerId);
          return (
            <div key={item.i}>
              <WidgetCard
                item={item}
                contextServerId={contextServerId}
                servers={servers}
                accentServer={
                  showIdentity && !ALL_SERVERS_WIDGET_IDS.has(item.widget_id) ? widgetServer : undefined
                }
                editMode={editMode}
                isMobile={isMobile}
                onLongPress={() => setEditMode(true)}
                onRemove={handleRemove}
                onConfigChange={handleConfigChange}
                onSwitchServer={handleSwitchServer}
              />
            </div>
          );
        })}
      </ResponsiveGridLayout>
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
  isMobile: boolean;
  onLongPress: () => void;
  onRemove: (id: string) => void;
  onConfigChange: (id: string, config: Record<string, unknown>) => void;
  onSwitchServer: (itemId: string, serverId: string) => void;
}) {
  const { t } = useTranslation();
  const { body, headerActions } = useWidgetRender(
    item,
    contextServerId,
    (config) => onConfigChange(item.i, config)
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
          editMode ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        )}
        // touch-action: none ONLY on the handle, ONLY in edit mode (RESEARCH Pitfall 6).
        // Outside edit mode the user must be able to scroll the page past the header.
        style={editMode ? { touchAction: "none" } : undefined}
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
