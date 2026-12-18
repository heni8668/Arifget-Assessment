/** Only same-site paths are allowed after login: "/saved" yes, "//evil.test" or "https://…" no. */
export function safeRedirect(next: string | null, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
