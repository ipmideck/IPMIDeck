import { put } from "@/api/client";
import { useServerStore } from "@/stores/server-store";

/** Make a server the current one, here and for the next visit. */
export function switchServer(id: string): void {
  const { contextServerId, setContextServer } = useServerStore.getState();
  if (id === contextServerId) return;
  setContextServer(id);
  put("/api/dashboard/context", { server_id: id }).catch(() => {});
}
