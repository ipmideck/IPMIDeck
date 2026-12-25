/**
 * Thin in-memory mirror of i18next's active language.
 *
 * Intentionally NOT wrapped in Zustand storage middleware: the i18next
 * browser-languagedetector already owns the `ipmideck-language` localStorage
 * key (caches: ["localStorage"]). A second writer against the same key would
 * cause a hydration race that flips the language on reload. i18next is the
 * single source of truth; this store only reflects it for components that
 * prefer a store selector.
 */

import { create } from "zustand";
import { put } from "@/api/client";
import i18n from "@/i18n";
import { useAuthStore } from "@/stores/auth-store";

interface LanguageState {
  language: string;
  setLanguage: (lng: string) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: i18n.resolvedLanguage ?? i18n.language ?? "en",
  setLanguage: (lng) => {
    void i18n.changeLanguage(lng).then(tellServer);
    set({ language: lng });
  },
}));

/**
 * The Telegram notifications are written by the server, in the language chosen here: any save of
 * their settings carries it. Not before the login, where a refusal would send the user away.
 */
function tellServer() {
  const { loaded, authEnabled, authenticated } = useAuthStore.getState();
  if (!loaded || (authEnabled && !authenticated)) return;
  put("/api/notifications/telegram", {}).catch(() => {});
}

// Keep the mirror in sync when i18next resolves/changes the active language.
i18n.on("languageChanged", (lng) => useLanguageStore.setState({ language: lng }));
