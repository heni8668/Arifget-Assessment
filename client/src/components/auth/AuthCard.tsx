import { CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '../layout/Container';

const highlights = [
  'Search skilled Ethiopian freelancers by skill, category or rate',
  'Compare profiles, services and reviews from real clients',
  'Save favourites and come back to them on any device',
];

/** Split auth layout: brand panel on desktop, focused form card everywhere. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto grid grid-cols-1 max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-brand-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div aria-hidden="true" className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="relative">
            <p className="flex items-center gap-2.5 text-lg font-bold">
              <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-brand-800">
                A
              </span>
              Arifget · Demo
            </p>
            <h2 className="mt-10 text-3xl font-bold leading-tight tracking-tight">Where Ethiopian talent meets ambitious teams.</h2>
            <ul className="mt-8 space-y-4">
              {highlights.map((text) => (
                <li key={text} className="flex gap-3 text-sm text-brand-100">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-300" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative mt-10 text-xs text-brand-200/80">All people and data in this demo are fictional.</p>
        </aside>

        <div className="p-6 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </Container>
  );
}
