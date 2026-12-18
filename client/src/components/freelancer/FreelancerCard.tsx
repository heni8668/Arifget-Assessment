import { useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { prefetchFreelancer } from '../../hooks/useFreelancers';
import type { FreelancerSummary } from '../../types/api';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { Rating } from '../ui/Rating';

const MAX_SKILLS = 4;

export function FreelancerCard({ freelancer, action }: { freelancer: FreelancerSummary; action?: ReactNode }) {
  const queryClient = useQueryClient();
  const extraSkills = freelancer.skills.length - MAX_SKILLS;

  return (
    <article
      className="group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5"
      onMouseEnter={() => void prefetchFreelancer(queryClient, freelancer.slug)}
    >
      <div className="flex items-start gap-4">
        <span className="relative shrink-0">
          <Avatar src={freelancer.avatarUrl} name={freelancer.fullName} />
          <span
            aria-hidden="true"
            className={cn(
              'absolute bottom-0.5 right-0.5 size-3.5 rounded-full ring-2 ring-white',
              freelancer.isAvailable ? 'bg-emerald-500' : 'bg-slate-300',
            )}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {/* The stretched link makes the whole card clickable while keeping one accessible link. */}
            <Link to={`/freelancers/${freelancer.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
              {freelancer.fullName}
            </Link>
          </h3>
          <p className="truncate text-sm text-slate-600">{freelancer.title}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{freelancer.location}</span>
          </p>
        </div>
        {action && <div className="relative z-10">{action}</div>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-md bg-brand-50 px-2 py-0.5 font-medium text-brand-800">{freelancer.category.name}</span>
        <span className={cn('font-medium', freelancer.isAvailable ? 'text-emerald-700' : 'text-slate-500')}>
          {freelancer.isAvailable ? 'Available now' : 'Currently busy'}
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Skills">
        {freelancer.skills.slice(0, MAX_SKILLS).map((skill) => (
          <li key={skill} className="rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-700">
            {skill}
          </li>
        ))}
        {extraSkills > 0 && (
          <li className="rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-500">+{extraSkills}</li>
        )}
      </ul>

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <Rating value={freelancer.rating} count={freelancer.reviewCount} compact />
          <div className="text-right">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Hourly rate · Ethiopian Birr</p>
            <p className="text-sm text-slate-500">
              <span className="text-base font-semibold text-slate-900">{formatCurrency(freelancer.hourlyRate)}</span>
              <span>/hr</span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
