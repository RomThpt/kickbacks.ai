/** Loopback-base check used by extension.ts to refuse non-loopback HTTP
 *  bases (wave-2B-F01).
 *
 *  `new URL("http://[::1]").hostname` returns `"[::1]"` WITH brackets, so the
 *  brackets must be stripped before comparing against `::1` — otherwise a real
 *  IPv6 loopback base is misclassified as non-loopback and wrongly refused.
 *  Never throws (malformed URL => not loopback => safe-closed). */
export function isLoopbackBase(base: string): boolean {
  try {
    const host = (new URL(base).hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}
