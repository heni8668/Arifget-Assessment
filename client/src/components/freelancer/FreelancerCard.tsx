import { useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { prefetchFreelancer } from '../../hooks/useFreelancers';
import type { FreelancerSummary } from '../../types/api';
import { formatCurrency } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Rating } from '../ui/Rating';

const MAX_SKILLS = 4;

export function FreelancerCard({ freelancer, action }: { freelancer: FreelancerSummary; action?: ReactNode }) {
  const queryClient = useQueryClient();
  const extraSkills = freelancer.skills.length - MAX_SKILLS;

  return (
    <article
      className="group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      onMouseEnter={() => void prefetchFreelancer(queryClient, freelancer.slug)}
    >
      <div className="flex items-start gap-4">
        <Avatar src={freelancer.avatarUrl} name={freelancer.fullName} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {/* The stretched link makes the whole card clickable while keeping one accessible link. */}
            <Link to={`/freelancers/${freelancer.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
              {freelancer.fullName}
            </Link>
          </h3>
          <p className="truncate text-sm text-slate-600">{freelancer.title}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="size-3.5" aria-hidden="true" />
            {freelancer.location}
          </p>
        </div>
        {action && <div className="relative z-10">{action}</div>}
      </div>

      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
        {freelancer.skills.slice(0, MAX_SKILLS).map((skill) => (
          <li key={skill}>
            <Badge>{skill}</Badge>
          </li>
        ))}
        {extraSkills > 0 && (
          <li>
            <Badge tone="brand">+{extraSkills}</Badge>
          </li>
        )}
      </ul>

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
        <Rating value={freelancer.rating} count={freelancer.reviewCount} compact />
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{formatCurrency(freelancer.hourlyRate)}</span>
          <span>/hr</span>
        </p>
      </div>
      {!freelancer.isAvailable && (
        <span className="absolute right-4 top-4 hidden text-xs text-amber-700 group-hover:inline">Currently busy</span>
      )}
    </article>
  );
}
