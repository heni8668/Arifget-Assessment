import { useState } from 'react';
import { cn } from '../../utils/cn';

const sizes = { sm: 'size-10 text-sm', md: 'size-14 text-base', lg: 'size-24 text-2xl' } as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export function Avatar({ src, name, size = 'md' }: { src?: string; name: string; size?: keyof typeof sizes }) {
  const [failed, setFailed] = useState(false);
  const dimension = { sm: 40, md: 56, lg: 96 }[size];
  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800', sizes[size])}
      >
        {initials(name)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={dimension}
      height={dimension}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('shrink-0 rounded-full object-cover', sizes[size])}
    />
  );
}
