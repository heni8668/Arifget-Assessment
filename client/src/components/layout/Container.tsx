import type { ElementType, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * The one page width: 1280px, growing to 1408px on very wide screens so large
 * monitors are not mostly margin.
 */
export function Container({ as: Tag = 'div', className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  return <Tag className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 2xl:max-w-[88rem]', className)}>{children}</Tag>;
}
