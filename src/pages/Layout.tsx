import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BadgePercent, Gift, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { useModalStack } from '../features/modals/ModalProvider';

export function Layout({ children }: { children: ReactNode }) {
  const { isAuthenticated, signOut, user } = useAuth();
  const { openModal } = useModalStack();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#f6f4ef] text-stone-950">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="text-base font-semibold tracking-normal text-stone-950">
            Attribution Flow
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            <NavItem to="/">Home</NavItem>
            <NavItem to="/register">Register</NavItem>
            <NavItem to="/account">Account</NavItem>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => openModal({ type: 'promo', params: { code: 'LOCAL10' } })}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-800 transition hover:bg-stone-50"
                >
                  <BadgePercent className="h-4 w-4" aria-hidden="true" />
                  Promo
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 px-3 text-sm font-medium text-stone-800 transition hover:bg-stone-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  navigate({ pathname: '/register', search: location.search }, { replace: false })
                }
                className="inline-flex h-10 items-center gap-2 rounded-md bg-stone-950 px-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Sign up
              </button>
            )}
          </nav>
        </div>
        {isAuthenticated && user ? (
          <div className="border-t border-stone-100 bg-emerald-50">
            <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-sm text-emerald-900">
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span className="min-w-0 truncate">{user.email}</span>
            </div>
          </div>
        ) : null}
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}

function NavItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition',
          isActive ? 'bg-stone-950 text-white' : 'text-stone-700 hover:bg-stone-100',
        ].join(' ')
      }
    >
      {children}
    </NavLink>
  );
}
