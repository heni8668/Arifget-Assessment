import { Briefcase, type LucideIcon } from 'lucide-react';
import { createElement } from 'react';
import { CATEGORY_ICON_OPTIONS } from './categoryIconOptions';

const icons = new Map<string, LucideIcon>(CATEGORY_ICON_OPTIONS.map((o) => [o.value, o.icon]));

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  return createElement(icons.get(name) ?? Briefcase, { className, 'aria-hidden': true });
}
