import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Review } from '../../types/api';
import { formatShortDate } from '../../utils/format';

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden="true" className={i < value ? 'size-4 fill-amber-400 text-amber-400' : 'size-4 text-slate-300'} />
      ))}
    </span>
  );
}

export function ReviewList({ reviews, renderReviewActions }: { reviews: Review[]; renderReviewActions?: (review: Review) => ReactNode }) {
  if (!reviews.length) return <p className="text-sm text-slate-600">No reviews yet.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {reviews.map((r) => (
        <li key={r.id} className="py-4 first:pt-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900">{r.reviewer.fullName}</p>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                <Stars value={r.rating} />
                <time dateTime={r.createdAt}>{formatShortDate(r.createdAt)}</time>
              </div>
            </div>
            {renderReviewActions?.(r)}
          </div>
          <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
        </li>
      ))}
    </ul>
  );
}
