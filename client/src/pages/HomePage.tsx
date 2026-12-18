import { ArrowRight, BadgeCheck, Lock, MapPin, MessageSquareQuote, Search, Star, Users, Wallet } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { CategoryGrid, CategoryGridSkeleton } from '../components/category/CategoryGrid';
import { FreelancerGrid, FreelancerGridSkeleton } from '../components/freelancer/FreelancerGrid';
import { SaveButton } from '../components/freelancer/SaveButton';
import { Container } from '../components/layout/Container';
import { SearchBar } from '../components/search/SearchBar';
import { Avatar } from '../components/ui/Avatar';
import { ButtonLink } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { useCategories } from '../hooks/useCategories';
import { useFreelancers } from '../hooks/useFreelancers';
import type { FreelancerSummary } from '../types/api';
import { formatCurrency } from '../utils/format';
import { summarizeMarketplace, type MarketplaceSummary } from '../utils/marketplaceStats';

const popular = ['React', 'Logo design', 'Translation', 'Flutter', 'SEO'];

const steps = [
  { icon: Search, title: 'Search', text: 'Describe what you need or browse a category to see who fits.' },
  { icon: Users, title: 'Compare', text: 'Check skills, services, hourly rates and reviews from real clients.' },
  { icon: BadgeCheck, title: 'Hire', text: 'Contact the right person and get your project moving.' },
];

const reasons = [
  { icon: MapPin, title: 'Local expertise', text: 'Professionals who know the Ethiopian market, languages and time zone.' },
  { icon: Wallet, title: 'Transparent rates', text: 'Hourly rates and service prices in ETB, visible before you reach out.' },
  { icon: MessageSquareQuote, title: 'Honest reviews', text: 'Only signed-in clients can review, one review per freelancer.' },
  { icon: Lock, title: 'Secure by design', text: 'Role-based access, hashed passwords and short-lived sessions.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const categories = useCategories();
  const featured = useFreelancers({ sort: 'rating', limit: 6 });

  const search = (q: string) => navigate(q ? `/freelancers?q=${encodeURIComponent(q)}` : '/freelancers');
  const summary = categories.data ? summarizeMarketplace(categories.data) : undefined;

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-brand-50/80 via-white to-white">
        <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <Container className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-800 shadow-sm">
              <span className="size-1.5 rounded-full bg-brand-500" aria-hidden="true" />
              Welcome to Arifget · Demo
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
              Hire skilled Ethiopian freelancers, fast.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Developers, designers, writers and marketers ready to help your business grow, all in one place.
            </p>
            <div className="mt-8 max-w-2xl">
              <SearchBar onSearch={search} size="lg" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span className="font-medium">Popular:</span>
              {popular.map((term) => (
                <Link
                  key={term}
                  to={`/freelancers?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 transition hover:border-brand-600 hover:text-brand-800"
                >
                  {term}
                </Link>
              ))}
            </div>
            <MarketplaceGlance summary={summary} />
          </div>

          <TalentPreview freelancers={featured.data?.data.slice(0, 3)} />
        </Container>
      </section>

      <section id="categories" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="Categories"
            title="Browse by category"
            text="Compare categories by supply, rating, starting rate and in-demand skills."
            link={{ to: '/freelancers', label: 'All freelancers' }}
          />
          <div className="mt-8">
            {categories.isPending ? (
              <CategoryGridSkeleton />
            ) : categories.isError ? (
              <ErrorState message="We could not load categories." onRetry={() => categories.refetch()} />
            ) : (
              <CategoryGrid categories={categories.data} />
            )}
          </div>
        </Container>
      </section>

      <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="Featured"
            title="Top-rated freelancers"
            text="The highest-rated professionals, based on reviews from clients."
            link={{ to: '/freelancers?sort=rating', label: 'See all' }}
          />
          <div className="mt-8">
            {featured.isPending ? (
              <FreelancerGridSkeleton />
            ) : featured.isError ? (
              <ErrorState message="We could not load freelancers." onRetry={() => featured.refetch()} />
            ) : (
              <FreelancerGrid
                freelancers={featured.data.data}
                renderAction={can('saved:write') ? (f) => <SaveButton freelancer={f} /> : undefined}
              />
            )}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">How it works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">From search to hire in three steps</h2>
            <p className="mt-3 text-slate-600">No sign-up needed to browse. Create a free account when you are ready to save or review.</p>
            <ol className="mt-8 space-y-6">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                      <Icon className="size-4 text-brand-700" aria-hidden="true" />
                      {title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="sr-only">Why Arifget</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {reasons.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-brand-950 px-6 py-12 text-white sm:px-12 lg:py-14">
            <div aria-hidden="true" className="bg-grid-light absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent)]" />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight">Are you a freelancer?</h2>
                <p className="mt-2 text-lg text-brand-100">
                  Create a profile, list your services with clear prices and get discovered by clients looking for your skills.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink to="/register?role=freelancer" variant="secondary" size="lg">
                  Join as a freelancer
                </ButtonLink>
                <Link
                  to="/freelancers"
                  className="inline-flex h-12 items-center justify-center rounded-lg px-6 text-base font-medium text-white ring-1 ring-white/30 transition-colors hover:bg-white/10"
                >
                  Browse talent
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

function SectionHeader({ eyebrow, title, text, link }: { eyebrow: string; title: string; text: string; link: { to: string; label: string } }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-2 text-slate-600">{text}</p>
      </div>
      <Link to={link.to} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
        {link.label} <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function MarketplaceGlance({ summary }: { summary?: MarketplaceSummary }) {
  const items = [
    { label: 'Freelancers', value: summary?.freelancers },
    { label: 'Categories', value: summary?.categories },
    { label: 'Client reviews', value: summary?.reviews },
    { label: 'Average rating', value: summary?.avgRating?.toFixed(1) },
  ];
  return (
    <section aria-label="Marketplace at a glance" className="mt-10 max-w-2xl">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        {items.map(({ label, value }) => (
          <div key={label} className="bg-white px-4 py-3">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {summary ? (value ?? '—') : <Skeleton className="h-7 w-10" />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Decorative preview of real top-rated profiles; the featured grid below is the accessible list. */
function TalentPreview({ freelancers }: { freelancers?: FreelancerSummary[] }) {
  return (
    <div className="relative hidden lg:block" aria-hidden="true">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand-100 via-white to-sky-50 blur-2xl" />
      <div className="relative rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900">Top-rated right now</p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Live data
          </span>
        </div>
        <ul className="mt-5 space-y-3">
          {freelancers
            ? freelancers.map((f) => (
                <li key={f.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                  <Avatar src={f.avatarUrl} name={f.fullName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{f.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{f.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="flex items-center justify-end gap-1 text-sm font-semibold text-slate-900">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {f.rating?.toFixed(1) ?? 'New'}
                    </p>
                    <p className="text-xs text-slate-500">{formatCurrency(f.hourlyRate)}/hr</p>
                  </div>
                </li>
              ))
            : Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-16 rounded-2xl" />
                </li>
              ))}
        </ul>
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-center">
          <PreviewFact label="Rates in" value="ETB" />
          <PreviewFact label="Time zone" value="EAT" />
          <PreviewFact label="To browse" value="Free" />
        </div>
      </div>
    </div>
  );
}

function PreviewFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-base font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
