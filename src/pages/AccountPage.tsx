import { Link, useLocation } from 'react-router-dom';
import { BadgePercent, Mail, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

const accountLinks = [
  { label: 'Welcome', search: '?welcome=1', icon: Sparkles },
  { label: 'Promo', search: '?promo=ACCOUNT20', icon: BadgePercent },
  { label: 'Invite', search: '?invite=friend-99', icon: Mail },
  { label: 'Registration', search: '?signup=1', icon: UserRound },
];

export function AccountPage() {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.08em] text-blue-700">
          Protected account
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-stone-950">{user?.name}</h1>
        <p className="mt-2 break-words text-stone-700">{user?.email}</p>
      </section>
      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-stone-950">Account modals</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {accountLinks.map(({ label, search, icon: Icon }) => (
            <Link
              key={search}
              to={{ pathname: location.pathname, search }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-stone-300 px-4 text-sm font-semibold text-stone-900 transition hover:border-stone-400 hover:bg-stone-50"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
