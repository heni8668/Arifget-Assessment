import { ArrowRight, BadgeCheck, Search, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { CategoryGrid, CategoryGridSkeleton } from '../components/category/CategoryGrid';
import { useAuth } from '../auth/useAuth';
import { FreelancerGrid, FreelancerGridSkeleton } from '../components/freelancer/FreelancerGrid';
import { SaveButton } from '../components/freelancer/SaveButton';
import { SearchBar } from '../components/search/SearchBar';
import { ButtonLink } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { useCategories } from '../hooks/useCategories';
import { useFreelancers } from '../hooks/useFreelancers';

const steps = [
  { icon: Search, title: 'Search', text: 'Describe what you need or browse a category.' },
  { icon: Users, title: 'Compare', text: 'Check skills, rates and honest reviews from real clients.' },
  { icon: BadgeCheck, title: 'Hire', text: 'Pick the right person and get your project moving.' },
];

const popular = ['React', 'Logo design', 'Translation', 'Flutter', 'SEO'];

export default function HomePage() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const categories = useCategories();
  const featured = useFreelancers({ sort: 'rating', limit: 6 });

  const search = (q: string) => navigate(q ? `/freelancers?q=${encodeURIComponent(q)}` : '/freelancers');

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Welcome to Arifget · Demo</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Hire skilled Ethiopian freelancers, fast.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Developers, designers, writers and marketers ready to help your business grow, all in one place.
          </p>
          <div className="mx-auto mt-8 max-w-2xl">
            <SearchBar onSearch={search} size="lg" />
          </div>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-600">
            <span>Popular:</span>
            {popular.map((term) => (
              <Link
                key={term}
                to={`/freelancers?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 hover:border-brand-600 hover:text-brand-800"
              >
                {term}
              </Link>
            ))}
          </p>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900">Browse by category</h2>
        <p className="mt-1 text-slate-600">Find the right expertise for your project.</p>
        <div className="mt-6">
          {categories.isPending ? (
            <CategoryGridSkeleton />
          ) : categories.isError ? (
            <ErrorState message="We could not load categories." onRetry={() => categories.refetch()} />
          ) : (
            <CategoryGrid categories={categories.data} />
          )}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Top-rated freelancers</h2>
              <p className="mt-1 text-slate-600">Trusted by clients across Ethiopia.</p>
            </div>
            <Link to="/freelancers" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800">
              See all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6">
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
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-2xl border border-slate-200 p-6 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-800 px-8 py-10 text-white sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold">Are you a freelancer?</h2>
            <p className="mt-1 text-brand-100">Create a profile, list your services and get discovered by clients.</p>
          </div>
          <ButtonLink to="/register?role=freelancer" variant="secondary" size="lg">
            Join as a freelancer
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
