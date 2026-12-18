import { Coffee } from 'lucide-react';

export function SlowServerNotice() {
  return (
    <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <Coffee className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">Waking up the demo server…</span> It runs on a free plan that sleeps when idle, so the first
        load can take up to a minute. Thanks for your patience.
      </p>
    </div>
  );
}
