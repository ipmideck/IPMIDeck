import { get } from "@/api/client";
import { useDisplayPrefsStore } from "@/stores/display-prefs-store";
import { useAlertingStore } from "@/stores/alerting-store";
import { useCurrencyStore } from "@/stores/currency-store";
import { useEnergyResetStore } from "@/stores/energy-reset-store";
import { useServerStore, type Server } from "@/stores/server-store";

const RETRY_MS = 3000;

/**
 * Post-auth data load (servers + dashboard context). Factored out (REVIEWS #5)
 * so App boot and LoginPage success run the IDENTICAL bootstrap and cannot drift.
 * Call ONLY when (!authEnabled || authenticated) — never while login is required,
 * so the protected /api/servers fetch never 401s into a loaded:[] state (REVIEWS #4).
 * A list that cannot be read is asked for again: an empty one would open the first-run setup.
 */
export async function bootstrapAppData(): Promise<void> {
  let servers: Server[] | undefined;
  while (!servers) {
    try {
      servers = (await get<{ servers: Server[] }>("/api/servers")).servers;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
  useServerStore.getState().setServers(servers);
  const ctx = await get<{ server_id: string | null }>("/api/dashboard/context").catch(() => null);
  // The saved server may have been deleted since.
  if (ctx?.server_id && servers.some((s) => s.id === ctx.server_id)) {
    useServerStore.getState().setContextServer(ctx.server_id);
  }
  // How dates and times are shown. Not awaited: until it lands the defaults apply, which
  // match the formats used before the preference existed.
  void useDisplayPrefsStore.getState().hydrate();
  // Loaded here, not when the app starts: before the login they would be refused.
  void useCurrencyStore.getState().hydrate();
  void useEnergyResetStore.getState().hydrate();
  void useAlertingStore.getState().hydrate();
}
