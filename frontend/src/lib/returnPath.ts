interface From {
  pathname?: string;
  search?: string;
  hash?: string;
}

/** Where to go after the login: the page that was asked for, or the dashboard. */
export function pathAfterLogin(state: unknown): string {
  const from = (state as { from?: From } | null)?.from;
  if (!from) return "/";
  // "//name" is the address of another site, which the router refuses to open.
  const path = `/${(from.pathname ?? "").replace(/^\/+/, "")}`;
  return `${path}${from.search ?? ""}${from.hash ?? ""}`;
}
