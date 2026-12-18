import { Heart } from 'lucide-react';
import { useSaved, useToggleSaved } from '../../hooks/useSaved';
import type { FreelancerSummary } from '../../types/api';
import { cn } from '../../utils/cn';

export function SaveButton({ freelancer, withLabel = false }: { freelancer: FreelancerSummary; withLabel?: boolean }) {
  const saved = useSaved();
  const toggle = useToggleSaved();
  const isSaved = Boolean(saved.data?.some((f) => f.id === freelancer.id));

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={`Save ${freelancer.fullName}`}
      title={isSaved ? 'Remove from saved' : 'Save for later'}
      disabled={saved.isPending}
      onClick={() => toggle.mutate({ freelancer, save: !isSaved })}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border p-2 text-sm font-medium transition',
        isSaved ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 bg-white text-slate-500 hover:text-rose-600',
        withLabel && 'px-4',
      )}
    >
      <Heart className={cn('size-5', isSaved && 'fill-current')} aria-hidden="true" />
      {withLabel && (isSaved ? 'Saved' : 'Save')}
    </button>
  );
}
