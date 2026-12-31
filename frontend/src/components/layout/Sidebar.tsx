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
import { UpgradeButton } from "./UpgradeButton";
import { VersionButton } from "./VersionButton";

// Only stable paths + i18n keys live at module load; labels are resolved via t() in
// render so the nav re-translates on language change.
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

export function Sidebar() {
  const { t } = useTranslation();

  return (
    <aside className="hidden md:flex h-full w-[var(--sidebar-width)] flex-col border-r border-border bg-sidebar sticky top-0 shrink-0">
      {/* Logo + version. The version is a control, not decoration: it identifies the running
          build and opens the history that explains it. */}
      <div className="shrink-0 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background font-bold text-sm">
            ID
          </div>
          <div className="flex min-w-0 items-center whitespace-nowrap">
            <span className="text-sm font-semibold">IPMIDeck</span>
            <VersionButton />
          </div>
          <UpgradeButton className="ml-auto" />
        </div>
      </div>

      {/* Platform nav */}
      <div className="shrink-0 px-2 pt-3">
        <p className="px-2 pb-2 text-xs font-medium text-muted-foreground">
          {t("sidebar.platform")}
        </p>
        <nav className="flex flex-col gap-0.5" data-tour="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              data-tour={item.path === "/fanpilot" ? "nav-fanpilot" : undefined}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                  isActive
                    ? "bg-muted text-foreground"
                    : "hover:bg-muted hover:text-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* System nav */}
      <div className="shrink-0 px-2 pb-3 pt-4">
        <p className="px-2 pb-2 text-xs font-medium text-muted-foreground">
          {t("sidebar.system")}
        </p>
        <nav className="flex flex-col gap-0.5">
          {systemItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                  isActive
                    ? "bg-muted text-foreground"
                    : "hover:bg-muted hover:text-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </div>

      <ServerSwitcher className="mt-auto border-t border-border px-2 pb-3 pt-2" />
    </aside>
  );
}
