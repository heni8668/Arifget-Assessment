import { Heart } from 'lucide-react';
import { FreelancerGrid, FreelancerGridSkeleton } from '../components/freelancer/FreelancerGrid';
import { SaveButton } from '../components/freelancer/SaveButton';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useSaved } from '../hooks/useSaved';
import { Container } from '../components/layout/Container';

export default function SavedPage() {
  const saved = useSaved();
  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Saved freelancers</h1>
      <p className="mt-1 text-slate-600">Your shortlist, ready when you are.</p>
      <div className="mt-8">
        {saved.isPending ? (
          <FreelancerGridSkeleton count={3} />
        ) : saved.isError ? (
          <ErrorState message="We could not load your saved freelancers." onRetry={() => saved.refetch()} />
        ) : saved.data.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-10" />}
            title="No saved freelancers yet"
            description="Tap the heart on any freelancer to keep them here."
            action={<ButtonLink to="/freelancers">Browse freelancers</ButtonLink>}
          />
        ) : (
          <FreelancerGrid freelancers={saved.data} renderAction={(f) => <SaveButton freelancer={f} />} />
        )}
      </div>
    </Container>
  );
}
