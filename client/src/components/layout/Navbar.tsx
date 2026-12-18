import { LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../auth/useAuth';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { roleLink } from '../../auth/homeFor';
import { closeMobileMenu, toggleMobileMenu } from '../../store/slices/uiSlice';
import { cn } from '../../utils/cn';
import { ButtonLink } from '../ui/Button';
import { Container } from './Container';
import { UserMenu } from './UserMenu';

interface NavItem {
  to: string;
  label: string;
  /** Points at a section of a page, so it is never "the current page". */
  section?: boolean;
}

const publicLinks: NavItem[] = [
  { to: '/freelancers', label: 'Find talent' },
  { to: '/#how-it-works', label: 'How it works', section: true },
];
const guestLinks: NavItem[] = [{ to: '/register?role=freelancer', label: 'For freelancers', section: true }];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn('rounded-md px-3 py-2 text-sm font-medium', isActive ? 'text-brand-800' : 'text-slate-700 hover:text-slate-900');

function NavItemLink({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  if (item.section) {
    return (
      <Link to={item.to} className={linkClass({ isActive: false })} onClick={onClick}>
        {item.label}
      </Link>
    );
  }
  return (
    <NavLink to={item.to} className={linkClass} onClick={onClick}>
      {item.label}
    </NavLink>
  );
}

export function Navbar() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.mobileMenuOpen);
  const { user, status } = useAppSelector((s) => s.auth);
  const close = () => dispatch(closeMobileMenu());
  const links = user ? [...publicLinks, roleLink(user)] : [...publicLinks, ...guestLinks];
  const isGuest = status === 'guest';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" onClick={close} className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white shadow-sm">
            A
          </span>
          <span>
            Arifget <span className="text-brand-700">·</span> <span className="font-medium text-slate-500">Demo</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavItemLink key={l.to} item={l} />
          ))}
        </nav>

        <div className="hidden min-w-32 items-center justify-end gap-2 md:flex">
          {user && <UserMenu user={user} />}
          {isGuest && (
            <>
              <ButtonLink to="/login" variant="ghost">
                Log in
              </ButtonLink>
              <ButtonLink to="/register">Join</ButtonLink>
            </>
          )}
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
      </Container>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-slate-200 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavItemLink key={l.to} item={l} onClick={close} />
            ))}
            {user && <MobileLogout onDone={close} />}
            {isGuest && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <ButtonLink to="/login" variant="secondary" onClick={close}>
                  Log in
                </ButtonLink>
                <ButtonLink to="/register" onClick={close}>
                  Join
                </ButtonLink>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

function MobileLogout({ onDone }: { onDone: () => void }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
      onClick={async () => {
        onDone();
        await logout();
        navigate('/');
      }}
    >
      <LogOut className="size-4" aria-hidden="true" /> Log out
    </button>
  );
}
