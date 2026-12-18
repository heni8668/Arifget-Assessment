import { ArrowLeft, Calendar, Clock, Languages, UserX } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { useAppDispatch } from '../app/store';
import { useAuth } from '../auth/useAuth';
import { ContactModal } from '../components/freelancer/ContactModal';
import { ProfileHeader } from '../components/freelancer/ProfileHeader';
import { ReviewForm } from '../components/freelancer/ReviewForm';
import { RemoveReviewButton } from '../components/freelancer/RemoveReviewButton';
import { ReviewList } from '../components/freelancer/ReviewList';
import { SaveButton } from '../components/freelancer/SaveButton';
import { ServiceList } from '../components/freelancer/ServiceList';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { SlowServerNotice } from '../components/ui/SlowServerNotice';
import { useFreelancer } from '../hooks/useFreelancers';
import { useSlowLoading } from '../hooks/useSlowLoading';
import { toApiError } from '../services/apiClient';
import { openModal } from '../store/slices/uiSlice';
import { formatCurrency, formatDate } from '../utils/format';
import { Container } from '../components/layout/Container';

export default function FreelancerProfilePage() {
  const { slug = '' } = useParams();
  const dispatch = useAppDispatch();
  const { can, user } = useAuth();
  const query = useFreelancer(slug);
  const slow = useSlowLoading(query.isPending);

  if (query.isPending) {
    return (
      <Container className="py-10">
        {slow && <SlowServerNotice />}
        <PageSpinner label="Loading profile…" />
      </Container>
    );
  }

  if (query.isError) {
    const notFound = toApiError(query.error).status === 404;
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        {notFound ? (
          <EmptyState
            icon={<UserX className="size-10" />}
            title="Freelancer not found"
            description="This profile does not exist or is no longer available."
            action={<ButtonLink to="/freelancers">Browse freelancers</ButtonLink>}
          />
        ) : (
          <ErrorState message="We could not load this profile." onRetry={() => query.refetch()} />
        )}
      </div>
    );
  }

  const profile = query.data;

  return (
    <Container className="py-8">
      <Link to="/freelancers" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to search
      </Link>

      <Card className="mt-4 p-6 sm:p-8">
        <ProfileHeader
          profile={profile}
          actions={
            <>
              {can('saved:write') && <SaveButton freelancer={profile} withLabel />}
              <Button onClick={() => dispatch(openModal('contact'))}>Contact</Button>
            </>
          }
        />
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="p-6">
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-lg font-semibold text-slate-900">
                About
              </h2>
              <p className="mt-3 whitespace-pre-line text-slate-700">{profile.bio || 'This freelancer has not written a bio yet.'}</p>
            </section>
            <section aria-labelledby="skills-heading" className="mt-6">
              <h2 id="skills-heading" className="text-lg font-semibold text-slate-900">
                Skills
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <li key={s}>
                    <Badge tone="brand">{s}</Badge>
                  </li>
                ))}
              </ul>
            </section>
          </Card>

          <Card className="p-6">
            <section aria-labelledby="services-heading">
              <h2 id="services-heading" className="mb-4 text-lg font-semibold text-slate-900">
                Services
              </h2>
              <ServiceList services={profile.services} />
            </section>
          </Card>

          <Card className="p-6">
            <section aria-labelledby="reviews-heading">
              <h2 id="reviews-heading" className="mb-4 text-lg font-semibold text-slate-900">
                Reviews ({profile.reviewCount})
              </h2>
              {can('review:create') && !profile.reviews.some((r) => r.reviewer.id === user?.id) && (
                <div className="mb-6">
                  <ReviewForm slug={profile.slug} />
                </div>
              )}
              <ReviewList
                reviews={profile.reviews}
                renderReviewActions={
                  can('review:delete') ? (review) => <RemoveReviewButton slug={profile.slug} review={review} /> : undefined
                }
              />
            </section>
          </Card>
        </div>

        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <p className="text-sm text-slate-600">Hourly rate</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(profile.hourlyRate)}
              <span className="text-base font-normal text-slate-500">/hr</span>
            </p>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="size-4 text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Availability</dt>
                <dd>{profile.isAvailable ? 'Available for new work' : 'Not taking new work right now'}</dd>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Languages className="size-4 text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Languages</dt>
                <dd>{profile.languages.join(', ') || '—'}</dd>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="size-4 text-slate-400" aria-hidden="true" />
                <dt className="sr-only">Member since</dt>
                <dd>Member since {formatDate(profile.memberSince)}</dd>
              </div>
            </dl>
            <p className="mt-5 text-sm text-slate-600">
              Category:{' '}
              <Link to={`/freelancers?category=${profile.category.slug}`} className="font-medium text-brand-700 hover:underline">
                {profile.category.name}
              </Link>
            </p>
          </Card>
        </aside>
      </div>

      <ContactModal name={profile.fullName} />
    </Container>
  );
}
