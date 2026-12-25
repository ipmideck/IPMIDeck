import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Settings } from "lucide-react";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { ServerDot } from "@/components/common/ServerDot";
import { switchServer } from "@/lib/switchServer";
import { cn } from "@/lib/utils";
import { ServerFront } from "@/modules/rack/ServerFront";
import { useFronts, type Front } from "@/modules/rack/useIdentities";
import { useServerStore, type Server } from "@/stores/server-store";

/** How many servers are in sight at once; the others are one click further. */
const SHOWN = 5;

/** The first servers, always with the current one among them. */
function split(servers: Server[], current: string | null): [Server[], Server[]] {
  const shown = servers.slice(0, SHOWN);
  const chosen = servers.find((s) => s.id === current);
  if (chosen && !shown.includes(chosen)) shown[SHOWN - 1] = chosen;
  return [shown, servers.filter((s) => !shown.includes(s))];
}

/** A server by name and by front. The room for the picture is kept while it is not known yet. */
function ServerButton({ server, front, current, autoFocus, onClick }: {
  server: Server;
  front: Front | undefined;
  current: boolean;
  autoFocus?: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      autoFocus={autoFocus}
      aria-current={current || undefined}
      title={[server.host, front?.model].filter(Boolean).join(" · ")}
      className={cn(
        "group block w-full rounded-md px-2.5 py-1.5 text-left transition-colors",
        current ? "bg-muted" : "hover:bg-muted/60"
      )}
    >
      <span className="flex items-center gap-2">
        <ServerDot online={!!server.is_online} className="h-2 w-2" />
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-sm font-medium transition-colors",
            !current && "text-muted-foreground group-hover:text-foreground"
          )}
        >
          {server.name}
        </span>
        {!server.is_online && <span className="sr-only">{t("settings.aria.serverOffline")}</span>}
      </span>
      <span className="mt-1 block min-h-4">
        {front && (
          <ServerFront
            {...front}
            // A tall server shows its top: all of them are as wide as the menu.
            className={cn(
              "max-h-9 object-cover object-top transition-[opacity,filter]",
              !server.is_online ? "opacity-40 grayscale" : !current && "opacity-75 group-hover:opacity-100"
            )}
          />
        )}
      </span>
    </button>
  );
}

/** The servers at the bottom of the side menu, or at the top of the one for phones. */
export function ServerSwitcher({ className, inline = false, onLeave }: {
  className?: string;
  /** The other servers open in the list itself: a menu over a drawer would close the drawer. */
  inline?: boolean;
  /** Called when a click goes to another page. */
  onLeave?: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const servers = useServerStore((s) => s.servers);
  const current = useServerStore((s) => s.contextServerId);
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [first, others] = split(servers, current);
  const shown = inline && open ? [...first, ...others] : first;
  const fronts = useFronts(open ? servers : shown);

  // Five do not always fit in height: the current one is always in sight.
  useEffect(() => {
    listRef.current?.querySelector("[aria-current]")?.scrollIntoView?.({ block: "nearest" });
  }, [current, servers.length]);

  const closeMenu = () => {
    setOpen(false);
    moreRef.current?.focus();
  };

  const button = (server: Server, autoFocus = false) => (
    <ServerButton
      key={server.id}
      server={server}
      front={fronts[server.id]}
      current={server.id === current}
      autoFocus={autoFocus}
      onClick={() => {
        switchServer(server.id);
        if (open && !inline) closeMenu();
      }}
    />
  );

  return (
    <section aria-label={t("nav.selectServer")} data-tour="server-switcher" className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex shrink-0 items-center justify-between pb-1 pl-2">
        <h2 className="text-xs font-medium text-muted-foreground">{t("nav.servers")}</h2>
        <button
          type="button"
          onClick={() => {
            onLeave?.();
            navigate("/settings");
          }}
          aria-label={t("sidebar.manageServers")}
          title={t("sidebar.manageServers")}
          className="flex min-h-(--control-min) min-w-(--control-min) items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-7 md:min-w-7"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div ref={listRef} className="min-h-0 space-y-0.5 overflow-y-auto overscroll-contain">
        {servers.length === 0 && (
          <p className="px-2 pb-1 text-sm text-muted-foreground">{t("sidebar.noServersConfigured")}</p>
        )}
        {shown.map((server) => button(server))}
      </div>
      {others.length > 0 && (
        <button
          ref={moreRef}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-0.5 flex min-h-(--control-min) w-full shrink-0 items-center justify-between rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-8"
        >
          {inline && open ? t("fanpilot.collapse") : t("sidebar.moreServers", { count: others.length })}
          <ChevronRight className={cn("h-4 w-4 transition-transform motion-reduce:transition-none", open && "-rotate-90")} aria-hidden="true" />
        </button>
      )}
      {open && !inline && (
        <AnchoredMenu anchorRef={moreRef} onClose={closeMenu} aria-label={t("nav.selectServer")} role="group">
          <div className="space-y-0.5 overflow-y-auto p-1.5">{others.map((server, i) => button(server, i === 0))}</div>
        </AnchoredMenu>
      )}
    </section>
  );
}
