/**
 * Copy text to the clipboard. The async API exists only in a secure context, and a LAN address
 * over plain http is not one, so this falls back to the selection-based copy. Resolves to
 * whether the text was copied.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;opacity:0";
    const focused = document.activeElement as HTMLElement | null;
    // Next to the pressed button: a modal dialog takes focus back from anything outside it.
    (focused?.parentElement ?? document.body).appendChild(area);
    area.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
      focused?.focus?.();
    }
  }
}
