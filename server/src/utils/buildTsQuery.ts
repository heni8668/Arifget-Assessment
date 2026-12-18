const MAX_TOKENS = 8;

/**
 * Turns free text into a safe prefix tsquery: "React dev" -> "react:* & dev:*".
 * Everything that is not a letter or digit is treated as a separator, so tsquery
 * operators (& | ! ( ) :) typed by users can never reach Postgres.
 * Returns null when nothing searchable is left.
 */
export function buildTsQuery(q: string | undefined): string | null {
  if (!q) return null;
  const tokens = q
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, MAX_TOKENS);
  return tokens.length ? tokens.map((t) => `${t}:*`).join(' & ') : null;
}
