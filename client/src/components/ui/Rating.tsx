import { Star } from 'lucide-react';

/** "★ 4.8 (12 reviews)"; shows "New" when there are no reviews yet. */
export function Rating({ value, count, compact = false }: { value: number | null; count: number; compact?: boolean }) {
  if (value === null || count === 0) {
    return <span className="text-sm text-slate-500">New</span>;
  }
  const label = `Rated ${value.toFixed(1)} out of 5 from ${count} review${count === 1 ? '' : 's'}`;
  return (
    <span className="inline-flex items-center gap-1 text-sm" aria-label={label} role="img">
      <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
      <span className="font-semibold text-slate-900">{value.toFixed(1)}</span>
      <span className="text-slate-500">{compact ? `(${count})` : `(${count} review${count === 1 ? '' : 's'})`}</span>
    </span>
  );
}
