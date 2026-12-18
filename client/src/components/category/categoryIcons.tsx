import {
  Box,
  Briefcase,
  ChartColumn,
  Clapperboard,
  Code,
  Headset,
  Languages,
  Megaphone,
  Music,
  Palette,
  PenLine,
  type LucideIcon,
} from 'lucide-react';
import { createElement } from 'react';

/** Explicit map (not a dynamic import of every icon) keeps the bundle small. Unknown names fall back to a briefcase. */
const icons: Record<string, LucideIcon> = {
  code: Code,
  palette: Palette,
  'pen-line': PenLine,
  megaphone: Megaphone,
  clapperboard: Clapperboard,
  languages: Languages,
  'chart-column': ChartColumn,
  headset: Headset,
  music: Music,
  box: Box,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  return createElement(icons[name] ?? Briefcase, { className, 'aria-hidden': true });
}
