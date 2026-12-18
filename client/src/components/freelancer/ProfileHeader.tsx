import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import type { FreelancerProfile } from '../../types/api';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Rating } from '../ui/Rating';

export function ProfileHeader({ profile, actions }: { profile: FreelancerProfile; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <Avatar src={profile.avatarUrl} name={profile.fullName} size="lg" />
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-bold text-slate-900">{profile.fullName}</h1>
          {profile.isHidden && <Badge tone="danger">Hidden</Badge>}
        </div>
        <p className="mt-1 text-lg text-slate-700">{profile.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-4" aria-hidden="true" />
            {profile.location}
          </span>
          <Rating value={profile.rating} count={profile.reviewCount} />
          <Badge tone={profile.isAvailable ? 'success' : 'warning'}>{profile.isAvailable ? 'Available now' : 'Currently busy'}</Badge>
        </div>
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
