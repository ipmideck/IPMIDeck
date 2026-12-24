/** What a family brings: only the part the tests look at. */
export interface Family {
  parts: Record<string, unknown>;
  spin?: Record<string, unknown>;
}

export function familyOf(name?: string): Promise<Family | null>;
