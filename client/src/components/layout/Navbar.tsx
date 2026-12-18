import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { closeMobileMenu, toggleMobileMenu } from '../../store/slices/uiSlice';
import { cn } from '../../utils/cn';
import { ButtonLink } from '../ui/Button';

interface NavItem {
  to: string;
  label: string;
}

const publicLinks: NavItem[] = [
  { to: '/freelancers', label: 'Find talent' },
  { to: '/#categories', label: 'Categories' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn('rounded-md px-3 py-2 text-sm font-medium', isActive ? 'text-brand-800' : 'text-slate-700 hover:text-slate-900');

export function Navbar() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.mobileMenuOpen);
  const close = () => dispatch(closeMobileMenu());

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" onClick={close} className="text-lg font-bold tracking-tight text-slate-900">
          Arifget <span className="text-brand-700">·</span> <span className="font-medium text-slate-500">Demo</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {publicLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink to="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink to="/register">Join</ButtonLink>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => dispatch(toggleMobileMenu())}
        >
          {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-slate-200 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {publicLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={close}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <ButtonLink to="/login" variant="secondary" onClick={close}>
                Log in
              </ButtonLink>
              <ButtonLink to="/register" onClick={close}>
                Join
              </ButtonLink>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
