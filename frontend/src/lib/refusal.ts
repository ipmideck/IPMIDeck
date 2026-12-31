/** The API said no: a 200 whose body is { success: false, error }. */
export class Refusal extends Error {}

/**
 * Waits for a write and throws when the server refused it. Without this a refused command
 * resolves like an accepted one, and the interface announces something that did not happen.
 */
export async function accepted<T>(answer: Promise<T>): Promise<T> {
  const body = await answer;
  const { success, error } = (body ?? {}) as { success?: boolean; error?: string };
  if (success === false) throw new Refusal(error ?? "");
  return body;
}

/**
 * What to tell the user about a failed write: the server's own sentence when it gave one.
 * Bare codes ("out_of_range") and network errors mean nothing to a reader and get `fallback`.
 */
export function refusalText(e: unknown, fallback: string): string {
  const text = e instanceof Refusal ? e.message : typeof e === "string" ? e : "";
  return text && !/^[\w-]+$/.test(text) ? text : fallback;
}
