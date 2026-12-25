import { Drawer } from "vaul";
import { UpgradeButton } from "./UpgradeButton";
import { VersionButton } from "./VersionButton";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Fan,
  List,
  Cpu,
  Package,
  Server,
  Settings,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { ServerSwitcher } from "./ServerSwitcher";

// Same stable nav structure as the desktop Sidebar — labels resolved via t() so the
// drawer re-translates on language change.
const navItems = [
  { labelKey: "nav.dashboard", path: "/", icon: LayoutDashboard },
  { labelKey: "nav.servers", path: "/servers", icon: Server },
  { labelKey: "nav.fanpilot", path: "/fanpilot", icon: Fan },
  { labelKey: "nav.sel", path: "/sel", icon: List },
  { labelKey: "nav.fru", path: "/fru", icon: Cpu },
];

const systemItems = [
  { labelKey: "nav.modules", path: "/modules", icon: Package },
  { labelKey: "nav.settings", path: "/settings", icon: Settings },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Mobile navigation drawer (Wave 7 — 04-W7-01). Below `md:` the desktop Sidebar is
 * hidden; the Header hamburger opens this vaul left-direction drawer instead. The
 * server-context selector sits at the TOP of the drawer (CONTEXT 04-W7-01 — account/
 * context at the top is the expected mobile pattern), nav items below. vaul provides
 * the ARIA focus-trap, swipe-to-dismiss, tap-outside, and ESC handling.
 */
export function MobileNavDrawer({ open, onClose }: Props) {
  const { t } = useTranslation();

  return (
    <Drawer.Root open={open} onOpenChange={(v) => !v && onClose()} direction="left">
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Drawer.Content
          aria-describedby={undefined}
          id="mobile-nav-drawer"
          className="fixed bottom-0 left-0 top-0 z-50 flex w-[280px] flex-col border-r border-border bg-sidebar outline-none"
        >
          <Drawer.Title className="sr-only">{t("nav.openMenu")}</Drawer.Title>

          {/* Logo + version. Same control as the desktop sidebar — the mobile surface must not
              be the one where the version and the history are unreachable. Opening it closes the
              drawer, so the dialog is not stacked on top of a drawer the operator cannot see. */}
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-sm font-bold text-background">
                ID
              </div>
              <div className="flex min-w-0 items-center whitespace-nowrap">
                <span className="text-sm font-semibold">IPMIDeck</span>
                <VersionButton onOpen={onClose} />
              </div>
              <UpgradeButton className="ml-auto" onOpen={onClose} />
            </div>
          </div>

          {/* At the top: which server the pages are about comes before the pages. */}
          <ServerSwitcher inline onLeave={onClose} className="max-h-[50dvh] shrink-0 border-b border-border px-2 pb-2 pt-1" />

          {/* Platform nav */}
          <nav className="flex-1 overflow-y-auto p-2">
            <p className="px-2 pb-2 pt-1 text-xs font-medium text-muted-foreground">
              {t("sidebar.platform")}
            </p>
            <div className="flex flex-col gap-0.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                      isActive ? "bg-muted text-foreground" : "hover:bg-muted hover:text-foreground",
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {t(item.labelKey)}
                </NavLink>
              ))}
            </div>

            <p className="px-2 pb-2 pt-4 text-xs font-medium text-muted-foreground">
              {t("sidebar.system")}
            </p>
            <div className="flex flex-col gap-0.5">
              {systemItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                      isActive ? "bg-muted text-foreground" : "hover:bg-muted hover:text-foreground",
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {t(item.labelKey)}
                </NavLink>
              ))}
            </div>
          </nav>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
