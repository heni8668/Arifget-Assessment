import type { ReactNode } from 'react';
import type { FreelancerSummary } from '../../types/api';
import { Skeleton } from '../ui/Skeleton';
import { FreelancerCard } from './FreelancerCard';

export function FreelancerGrid({
  freelancers,
  renderAction,
}: {
  freelancers: FreelancerSummary[];
  renderAction?: (freelancer: FreelancerSummary) => ReactNode;
}) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {freelancers.map((f) => (
        <li key={f.id}>
          <FreelancerCard freelancer={f} action={renderAction?.(f)} />
        </li>
      ))}
    </ul>
  );
}

export function FreelancerGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex gap-4">
            <Skeleton className="size-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="mt-5 h-6 w-full" />
          <Skeleton className="mt-5 h-4 w-1/3" />
        </li>
      ))}
    </ul>
  );
}
