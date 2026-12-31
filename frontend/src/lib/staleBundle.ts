/**
 * Recover from a page that outlived its build.
 *
 * Every page is loaded on demand from a bundle whose name carries a hash of its contents. After
 * an upgrade those names change and the old bundles are gone, so a tab opened before the upgrade
 * fails with "Failed to fetch dynamically imported module" on the next navigation. Reloading
 * fetches the current page, which names the current bundles.
 *
 * At most one reload per minute: if the bundle is missing for some other reason, a second
 * failure right after the reload is shown as the error it is instead of looping.
 */

const STORAGE_KEY = "ipmideck.staleBundleReloadAt";
const MIN_INTERVAL_MS = 60_000;

interface ReloadDeps {
  storage: Pick<Storage, "getItem" | "setItem">;
  reload: () => void;
  now: () => number;
}

/** Reload unless one was already attempted within the last minute; true when it reloads. */
export function reloadForStaleBundle({ storage, reload, now }: ReloadDeps): boolean {
  let last = 0;
  try {
    last = Number(storage.getItem(STORAGE_KEY)) || 0;
  } catch {
    // Unreadable storage: the write below decides.
  }
  if (now() - last < MIN_INTERVAL_MS) return false;
  try {
    storage.setItem(STORAGE_KEY, String(now()));
  } catch {
    // A reload that cannot be remembered cannot be limited, so it is not attempted.
    return false;
  }
  reload();
  return true;
}

const RETRY_MS = 2000;

/**
 * Listen for Vite's signal that an on-demand bundle could not be loaded. The error is shown
 * meanwhile, and stays if a reload was already tried. With the server off there is no newer page
 * to fetch, and a reload would end on the browser's own error: wait until it answers.
 */
export function installStaleBundleReload(win: Window = window): void {
  const reloadOnceItAnswers = async () => {
    const answers = await fetch("/api/health").then((r) => r.ok, () => false);
    if (!answers) {
      setTimeout(reloadOnceItAnswers, RETRY_MS);
      return;
    }
    reloadForStaleBundle({
      storage: win.sessionStorage,
      reload: () => win.location.reload(),
      now: () => Date.now(),
    });
  };
  win.addEventListener("vite:preloadError", () => void reloadOnceItAnswers());
}
