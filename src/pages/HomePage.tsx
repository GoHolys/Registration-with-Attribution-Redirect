import { Link, useLocation } from 'react-router-dom';
import { Mail, Sparkles, Tag, UserRound } from 'lucide-react';
import { AttributionPanel } from '../components/AttributionPanel';

const modalLinks = [
  { label: 'Welcome', search: '?welcome=1', icon: Sparkles },
  { label: 'Promo', search: '?promo=SUMMER26', icon: Tag },
  { label: 'Invite', search: '?invite=friend-42', icon: Mail },
  { label: 'Registration', search: '?signup=1', icon: UserRound },
];

export function HomePage() {
  const location = useLocation();

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-emerald-700">
            Registration with attribution
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal text-stone-950 sm:text-4xl">
            Preserve first-touch context through sign-up.
          </h1>
          <p className="mt-4 text-base leading-7 text-stone-700">
            Query parameters can open authenticated account modals while marketing
            attribution stays available for the registration payload.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {modalLinks.map(({ label, search, icon: Icon }) => (
            <Link
              key={search}
              to={{ pathname: location.pathname, search }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 transition hover:border-stone-400 hover:bg-stone-50"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </section>
      <AttributionPanel />
    </div>
  );
}
