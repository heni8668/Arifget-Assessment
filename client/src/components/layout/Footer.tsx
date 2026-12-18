import { Link } from 'react-router';
import { Container } from './Container';

const columns = [
  {
    title: 'For clients',
    links: [
      { to: '/freelancers', label: 'Find talent' },
      { to: '/#how-it-works', label: 'How it works' },
      { to: '/register', label: 'Create an account' },
    ],
  },
  {
    title: 'For freelancers',
    links: [
      { to: '/register?role=freelancer', label: 'Join as a freelancer' },
      { to: '/login', label: 'Log in' },
    ],
  },
  {
    title: 'Popular skills',
    links: [
      { to: '/freelancers?q=React', label: 'React' },
      { to: '/freelancers?q=Logo%20design', label: 'Logo design' },
      { to: '/freelancers?q=Translation', label: 'Translation' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <Container className="grid grid-cols-1 gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <p className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">
              A
            </span>
            Arifget · Demo
          </p>
          <p className="mt-3 text-sm text-slate-600">
            A freelancer marketplace demo connecting businesses with skilled Ethiopian professionals.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-semibold text-slate-900">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-slate-600 hover:text-brand-800">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-slate-200">
        <Container className="flex flex-col gap-2 py-5 text-xs text-slate-500 sm:flex-row sm:justify-between">
          <p>Built as an assessment demo for Arifget.</p>
          <p>All people, reviews and data shown are fictional.</p>
        </Container>
      </div>
    </footer>
  );
}
