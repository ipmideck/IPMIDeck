import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LogOut, Menu, MoreVertical, Terminal, Wifi, WifiOff, RotateCw } from "lucide-react";
import { useCommandStore } from "@/stores/command-store";
import { useServerStore } from "@/stores/server-store";
import { useAuthStore } from "@/stores/auth-store";
import { useConnectionStore, type WSStatus } from "@/stores/connection-store";
import { toast } from "sonner";
import { post } from "@/api/client";
import { cn } from "@/lib/utils";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { MobileNavDrawer } from "./MobileNavDrawer";

interface HeaderProps {
  title: string;
  /** For a page about every server: the current one is not named in front of the title. */
  allServers?: boolean;
  /** A live value of the page. Always visible: it is not an action, so not in the phone menu. */
  readout?: React.ReactNode;
  /** Page actions: in the bar from sm:, in the "more actions" menu on a phone. */
  children?: React.ReactNode;
}

function ConnectionBadge({ status }: { status: WSStatus }) {
  const { t } = useTranslation();
  // D-04: WS status pairs the semantic token color with a distinct lucide icon
  // (Wifi / RotateCw / WifiOff) AND a translated text label that is ALWAYS visible —
  // state never rides on hue alone, even on mobile. Routed through the foundation
  // --color-success/warning/danger tokens (text-success/warning/danger) instead of
  // the old hardcoded emerald/yellow/red-500 (D-01/D-03 — out of the split-brain).
  const StatusIcon =
    status === "connected" ? Wifi : status === "connecting" ? RotateCw : WifiOff;
  const tone =
    status === "connected" ? "bg-success/10 text-success" :
    status === "connecting" ? "bg-warning/10 text-warning" :
    "bg-danger/10 text-danger";
  const label =
    status === "connected" ? t("header.live") :
    status === "connecting" ? t("header.connecting") :
    t("header.offline");
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-medium",
        tone
      )}
    >
      <StatusIcon
        className={cn(
          "h-3 w-3 shrink-0",
          status === "connecting" && "animate-spin"
        )}
        aria-hidden="true"
      />
      {/* Always-visible label — the non-color signal that keeps the state readable
          at every breakpoint (icon shape + text, not just a colored dot). */}
      <span>{label}</span>
    </div>
  );
}

export function Header({ title, allServers = false, readout, children }: HeaderProps) {
  const { t } = useTranslation();
  // Read from the global connection store. The WebSocket itself is hoisted to
  // PageLayout so we don't open a new socket every time the user navigates.
  const status = useConnectionStore((s) => s.wsStatus);
  const contextServer = useServerStore((s) =>
    s.servers.find((srv) => srv.id === s.contextServerId)
  );

  const logOpen = useCommandStore((s) => s.isOpen);
  const toggleLog = useCommandStore((s) => s.toggle);

  // Mobile chrome: hamburger opens the MobileNavDrawer below md:; the page
  // action buttons (passed via children) collapse into a kebab dropdown below sm:.
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [kebabOpen, setKebabOpen] = useState(false);
  const kebabRef = useRef<HTMLButtonElement>(null);
  const closeKebab = useCallback(() => setKebabOpen(false), []);

  // Logout (D-11): rendered inside Header so it appears on EVERY page. Gated on
  // authEnabled && authenticated — hidden in open-access mode (nothing to log out of).
  const authEnabled = useAuthStore((s) => s.authEnabled);
  const authenticated = useAuthStore((s) => s.authenticated);

  async function handleLogout() {
    // Only the server can take the session away. Leaving without its answer would look like a
    // logout and let the next one in. A session that ended by itself has already left.
    try {
      await post("/api/auth/logout");
    } catch {
      if (useAuthStore.getState().authenticated) toast.error(t("header.logoutFailed"));
      return;
    }
    // A full load, so that nothing about the servers stays in the memory of the tab.
    window.location.assign("/login");
  }

  return (
    <header className="flex h-[52px] items-center justify-between border-b border-border bg-card px-4 sm:px-6 shrink-0">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        {/* Hamburger — mobile only (below md:). Opens the MobileNavDrawer. */}
        <button
          onClick={() => setMobileDrawerOpen(true)}
          aria-label={t("nav.openMenu")}
          aria-expanded={mobileDrawerOpen}
          aria-controls="mobile-nav-drawer"
          className="md:hidden -ml-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md hover:bg-muted"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        {contextServer && !allServers && (
          <>
            <span className="hidden truncate text-muted-foreground sm:inline">{contextServer.name}</span>
            <span className="hidden text-muted-foreground sm:inline">/</span>
          </>
        )}
        <span className="truncate font-medium">{title}</span>
        <ConnectionBadge status={status} />
        {readout}
      </div>

      {/* Mobile drawer mount (rendered once; portal lives outside the header flow). */}
      <MobileNavDrawer open={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} />

      <div className="flex items-center gap-2">
        {/* Page action buttons (children): inline above sm:, collapsed into the kebab below sm:. */}
        {children && <div className="hidden items-center gap-2 sm:flex">{children}</div>}

        {/* Kebab overflow — below sm: only, when there are page actions to show. */}
        {children && (
          <div className="sm:hidden">
            <button
              ref={kebabRef}
              onClick={() => setKebabOpen((v) => !v)}
              aria-label={t("nav.moreActions")}
              aria-expanded={kebabOpen}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md hover:bg-muted"
            >
              <MoreVertical className="h-5 w-5" aria-hidden="true" />
            </button>
            {kebabOpen && (
              <AnchoredMenu
                anchorRef={kebabRef}
                onClose={closeKebab}
                minWidth={224}
                className="gap-2 p-3 sm:hidden"
                // Done once an action is picked; a filter list has to stay open to be used.
                onClick={(e) => {
                  if ((e.target as Element).closest("button, a")) closeKebab();
                }}
              >
                {children}
              </AnchoredMenu>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={toggleLog}
          aria-expanded={logOpen}
          aria-controls="command-log"
          aria-label={t("command.logTitle")}
          title={t("command.logTitle")}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground sm:min-h-9 sm:min-w-9"
        >
          <Terminal className="h-4 w-4" aria-hidden="true" />
        </button>

        {authEnabled && authenticated && (
          <button
            onClick={handleLogout}
            aria-label={t("header.logoutAria")}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted sm:min-h-9 sm:min-w-0 sm:py-1"
          >
            <LogOut className="h-4 w-4" />
            {/* Label drops below sm: — icon-only logout stays one tap away (CONTEXT priority). */}
            <span className="hidden sm:inline">{t("header.logout")}</span>
          </button>
        )}
      </div>
    </header>
  );
}
