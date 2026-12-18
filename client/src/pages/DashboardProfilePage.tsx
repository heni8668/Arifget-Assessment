import { EyeOff, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import { ProfileForm } from '../components/dashboard/ProfileForm';
import { ServiceEditor } from '../components/dashboard/ServiceEditor';
import { SkillsEditor } from '../components/dashboard/SkillsEditor';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { PageSpinner } from '../components/ui/Spinner';
import { useMyProfile } from '../hooks/useMyProfile';

export default function DashboardProfilePage() {
  const profile = useMyProfile();

  if (profile.isPending) return <PageSpinner label="Loading your profile…" />;
  if (profile.isError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorState message="We could not load your profile." onRetry={() => profile.refetch()} />
      </div>
    );
  }

  const data = profile.data;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My profile</h1>
          <p className="mt-1 text-slate-600">This is what clients see when they find you.</p>
        </div>
        <Link
          to={`/freelancers/${data.slug}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          View public profile <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {data.isHidden && (
        <div role="status" className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <EyeOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>Your profile has been hidden by an admin and does not appear in search. You can still edit it.</p>
        </div>
      )}

      <div className="mt-8 space-y-6">
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Details</h2>
          <ProfileForm profile={data} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Skills</h2>
          <SkillsEditor initialSkills={data.skills} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Services</h2>
          <ServiceEditor services={data.services} />
        </Card>
      </div>
    </div>
  );
}
