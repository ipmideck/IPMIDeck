import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useServerStore } from "@/stores/server-store";
import { useUIOverlayStore } from "@/stores/ui-overlay-store";
import { useBackendOnline } from "@/stores/connection-store";
import { useModuleStore } from "@/stores/module-store";
import { usePowerStore } from "@/stores/power-store";
import { get, post, put } from "@/api/client";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { ServerDot } from "@/components/common/ServerDot";
import { accepted, refusalText } from "@/lib/refusal";
import { isFanCapable } from "@/lib/vendors";
import { profileName } from "@/modules/fanpilot/profileText";
import { sendPowerCommand, type PowerAction } from "@/modules/power/powerCommand";
import { CMDK_GROUP } from "@/lib/utils";
import {
  LayoutDashboard,
  Fan,
  List,
  Cpu,
  Package,
  Settings,
  Server,
  Power,
  PowerOff,
  RefreshCw,
  Volume2,
  type LucideIcon,
} from "lucide-react";

// Only stable paths/keys + icons at module load; labels resolved via t() in render.
const pages = [
  { labelKey: "nav.dashboard", path: "/", icon: LayoutDashboard },
  { labelKey: "nav.servers", path: "/servers", icon: Server },
  { labelKey: "nav.fanpilot", path: "/fanpilot", icon: Fan },
  { labelKey: "nav.sel", path: "/sel", icon: List },
  { labelKey: "nav.fru", path: "/fru", icon: Cpu },
  { labelKey: "nav.modules", path: "/modules", icon: Package },
  { labelKey: "nav.settings", path: "/settings", icon: Settings },
];

interface PaletteAction {
  id: string;
  labelKey: string;
  keywords: string[];
  icon: LucideIcon;
  /** Power command to send to the current server… */
  power?: PowerAction;
  /** …or built-in fan profile to activate on it. */
  profile?: string;
  /** What it does to a running server. Set on the ones that need a yes first. */
  warningKey?: string;
}

const actions: PaletteAction[] = [
  { id: "powerOn", labelKey: "palette.powerOn", power: "on", keywords: ["power", "start", "boot"], icon: Power },
  // The clean shutdown. Cutting the power stays on the dashboard, next to the server's readings.
  { id: "powerOff", labelKey: "palette.powerOff", power: "soft", warningKey: "power.softOffHint", keywords: ["power", "shutdown", "stop"], icon: PowerOff },
  { id: "powerCycle", labelKey: "palette.powerCycle", power: "cycle", warningKey: "power.cycleHint", keywords: ["restart", "reboot", "cycle"], icon: RefreshCw },
  { id: "switchSilent", labelKey: "palette.switchSilent", profile: "Silent", keywords: ["fan", "quiet", "silent", "profile"], icon: Volume2 },
  { id: "switchBalanced", labelKey: "palette.switchBalanced", profile: "Balanced", keywords: ["fan", "balanced", "profile"], icon: Volume2 },
  { id: "switchPerformance", labelKey: "palette.switchPerformance", profile: "Performance", keywords: ["fan", "performance", "loud", "profile"], icon: Volume2 },
];

export function CommandPalette() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { servers, contextServerId, setContextServer } = useServerStore();
  const online = useBackendOnline();
  const powerEnabled = useModuleStore((s) => s.isEnabled("power"));
  const fansEnabled = useModuleStore((s) => s.isEnabled("fanpilot"));
  const powerState = usePowerStore((s) => s.statusByServer[contextServerId ?? ""]?.status);
  // The action waiting for a yes, shown in place of the list.
  const [confirming, setConfirming] = useState<PaletteAction | null>(null);
  const setCommandOpen = useUIOverlayStore((s) => s.setCommandOpen);
  const commandOpenRequest = useUIOverlayStore((s) => s.commandOpenRequest);

  // Mirror the palette's local open state into ui-overlay-store.commandOpen so the
  // keyboard-shortcuts guard suppresses nav/server shortcuts while the palette is open
  // (D-07 / REVIEWS MED #9). The palette still owns its own open state — this only syncs.
  useEffect(() => {
    setCommandOpen(open);
    if (!open) setConfirming(null);
  }, [open, setCommandOpen]);

  // React to the onboarding tour's inward "request open" flag (260608-7kj): the
  // tour sets requestCommandOpen(true/false) during its command-palette step to
  // open/close the REAL palette live. This drives local `open`, so the outward
  // mirror above still fires (keeping the keyboard ?-guard intact). Cmd+K and the
  // local open state remain the source of truth for normal use.
  useEffect(() => {
    setOpen(commandOpenRequest);
  }, [commandOpenRequest]);

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function handleSelectServer(id: string) {
    setContextServer(id);
    setOpen(false);
    try {
      await put("/api/dashboard/context", { server_id: id });
    } catch {
      // silently fail
    }
  }

  function handleSelectPage(path: string) {
    navigate(path);
    setOpen(false);
  }

  const server = servers.find((s) => s.id === contextServerId);
  // Only what makes sense for this server right now: "on" while it is off, the others while it
  // runs (the same rule as the power widget), and fan profiles where the fans can be driven.
  const available =
    server && online
      ? actions.filter((a) =>
          a.power
            ? powerEnabled && (a.power === "on" ? powerState !== "on" : powerState !== "off")
            : fansEnabled && isFanCapable(server.vendor || "dell")
        )
      : [];

  async function runAction(action: PaletteAction) {
    setOpen(false);
    if (!server) return;
    if (action.power) return sendPowerCommand(t, server.id, action.power);
    try {
      const data = await get<{ profiles: { id: number; name: string; is_preset: boolean }[] }>(
        "/api/modules/fanpilot/profiles"
      );
      const profile = data.profiles.find((p) => p.is_preset && p.name === action.profile);
      if (!profile) throw new Error(`no built-in profile named ${action.profile}`);
      await accepted(
        post(`/api/modules/fanpilot/${server.id}/mode`, { mode: "fanpilot", profile_id: profile.id })
      );
      toast.success(t("fanpilot.modeSet", { mode: profileName(t, profile.name) }));
    } catch (e) {
      toast.error(refusalText(e, t("fanpilot.setModeFailed")));
    }
  }

  // When the onboarding tour drives the palette open (260608-7kj), it must coexist
  // with the react-joyride overlay/tooltip instead of trapping focus underneath it.
  // The default cmdk Command.Dialog renders a MODAL Radix dialog (focus trap +
  // outside-inert/pointer-events:none + its own z-50 overlay) — that makes the
  // joyride tooltip's buttons unclickable. For the tour-driven open we instead
  // render a NON-MODAL Radix dialog (no focus trap, no inert, no Radix overlay)
  // and raise the content ABOVE the joyride overlay (zIndex 10000) so the palette
  // is visible over the dim while the joyride tooltip (floater = overlay+1 = 10001)
  // still floats on top and stays interactive.
  const tourDriven = commandOpenRequest;

  // Shared inner content (input + grouped list). Identical for both modes — only
  // the surrounding dialog (modal vs non-modal) and z-index differ.
  const paletteInner = confirming && server ? (
    <div
      className="rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-2xl"
      // cmdk keeps Enter for its list, and the buttons would never receive it.
      onKeyDown={(e) => {
        if (e.key === "Enter") e.stopPropagation();
      }}
    >
      <InlineConfirm
        confirmLabel={t(confirming.labelKey)}
        onConfirm={() => void runAction(confirming)}
        onCancel={() => setConfirming(null)}
      >
        <strong className="font-semibold">{server.name}</strong>
        <br />
        {t(confirming.warningKey!)}
      </InlineConfirm>
    </div>
  ) : (
    <div className="rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden">
        <Command.Input
          autoFocus
          placeholder={t("palette.placeholder")}
          className="w-full border-b border-border bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <Command.List className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
          <Command.Empty className="px-4 py-6 text-center text-sm text-muted-foreground">
            {t("palette.empty")}
          </Command.Empty>

          {/* Servers */}
          {servers.length > 0 && (
            <Command.Group
              heading={t("palette.groupServers")}
              className={CMDK_GROUP}
            >
              {servers.map((server) => (
                <Command.Item
                  key={server.id}
                  value={`server ${server.name} ${server.host}`}
                  onSelect={() => handleSelectServer(server.id)}
                  className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <Server className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <ServerDot online={server.is_online} />
                    <span className="truncate">{server.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">{server.host}</span>
                  </div>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {/* Pages */}
          <Command.Group
            heading={t("palette.groupPages")}
            className={CMDK_GROUP}
          >
            {pages.map((page) => {
              const label = t(page.labelKey);
              return (
                <Command.Item
                  key={page.path}
                  value={`page ${label}`}
                  onSelect={() => handleSelectPage(page.path)}
                  className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <page.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{label}</span>
                </Command.Item>
              );
            })}
          </Command.Group>

          {/* Actions — the heading names the server they are sent to. */}
          {server && available.length > 0 && (
            <Command.Group
              heading={`${t("palette.groupActions")} · ${server.name}`}
              className={CMDK_GROUP}
            >
              {available.map((action) => {
                const label = t(action.labelKey);
                return (
                  <Command.Item
                    key={action.id}
                    value={`action ${label}`}
                    keywords={action.keywords}
                    onSelect={() =>
                      action.warningKey ? setConfirming(action) : void runAction(action)
                    }
                    className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer aria-selected:bg-accent aria-selected:text-accent-foreground"
                  >
                    <action.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span>{label}</span>
                  </Command.Item>
                );
              })}
            </Command.Group>
          )}
        </Command.List>
      </div>
  );

  // Tour-driven: NON-MODAL so the joyride tooltip stays interactive (no focus
  // trap, no outside-inert, no Radix overlay). Raise the content above the
  // joyride overlay (z 10000) so the palette shows over the dim; the joyride
  // floater (10001) still renders on top and its buttons remain clickable.
  // We render Radix Dialog.Root directly (NOT cmdk's Command.Dialog) because
  // cmdk's Command.Dialog does not forward `modal` to Dialog.Root at runtime —
  // it only passes open/onOpenChange and spreads the rest onto Command.Root.
  if (tourDriven) {
    return (
      <Dialog.Root open={open} onOpenChange={setOpen} modal={false}>
        <Dialog.Portal>
          {/* No own overlay: the joyride overlay (z 10000) already dims the page.
              The palette content sits ABOVE it (10001) so it shows over the dim,
              while the joyride floater/tooltip (also 10001, but its portal mounts
              AFTER this one via the step `before` hook) renders on top and stays
              clickable. Non-modal Radix renders no overlay of its own here. */}
          <Dialog.Content
            aria-label={t("palette.label")}
            aria-describedby={undefined}
            // Stable anchor for the onboarding tour's command step (260608-7kj
            // step-6 fix): the tour targets this element with a SIDE placement so
            // its tooltip renders OUTSIDE the palette rectangle (not centered
            // behind it), keeping the Next/Done/Back/Skip buttons clickable.
            data-tour="command-palette"
            className="fixed top-[15%] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg"
            style={{ zIndex: 10001 }}
            // Keep the tour in control of dismissal: don't auto-close on outside
            // interaction (the user may click the joyride tooltip buttons).
            onInteractOutside={(e) => e.preventDefault()}
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            <Dialog.Title className="sr-only">{t("palette.label")}</Dialog.Title>
            <Command label={t("palette.label")} loop>
              {paletteInner}
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  // Normal Cmd+K: keep the EXISTING modal behavior (focus trap, z-50 overlay) and
  // the commandOpen mirror intact so the `?`-suppression guard (260608-6fw) works.
  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t("palette.label")}
      loop
      overlayClassName="fixed inset-0 bg-black/50 z-50"
      contentClassName="fixed top-[15%] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg"
    >
      {/* Visually-hidden Radix title: cmdk renders these children inside its
          internal RadixDialog.Content, satisfying Radix's DialogTitle
          accessibility requirement (F1). The palette has no visible title. */}
      <Dialog.Title className="sr-only">{t("palette.label")}</Dialog.Title>
      <Dialog.Description className="sr-only">{t("palette.placeholder")}</Dialog.Description>
      {paletteInner}
    </Command.Dialog>
  );
}
