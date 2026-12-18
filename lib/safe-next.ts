const PARSE_BASE = "http://safe-next.invalid";

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    if (c < 0x20 || c === 0x7f) return true;
  }
  return false;
}

/** A link to another sign-in page that remembers where the person was going. */
export function withNext(path: string, next: string): string {
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
}

/**
 * Returns `value` when it is a path on this site (e.g. `/p/123/bugs?dept=DESIGN`),
 * otherwise null. Use it on every `next` value before navigating to it.
 */
export function safeNext(value: string | string[] | null | undefined): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  // Browsers read "//host" and "/\host" as other sites, and the URL parser
  // drops tabs and newlines, so "/\t/host" would also become "//host".
  if (value.startsWith("//") || value.includes("\\") || hasControlChar(value)) return null;
  try {
    return new URL(value, PARSE_BASE).origin === PARSE_BASE ? value : null;
  } catch {
    return null;
  }
}
