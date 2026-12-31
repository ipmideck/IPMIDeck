// Runs before the first paint, so that a light page never flashes dark. Same rule as theme-store.ts.
try {
  const { theme } = JSON.parse(localStorage.getItem("ipmideck-theme")).state;
  const dark = theme === "system" ? matchMedia("(prefers-color-scheme: dark)").matches : theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
} catch {
  // Nothing chosen yet: dark, as the page is written.
}
