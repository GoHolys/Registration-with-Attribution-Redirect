import { useEffect, useState } from 'react';
import {
  ATTRIBUTION_UPDATED_EVENT,
  readStoredAttribution,
  type PersistedAttribution,
} from '../lib/attribution';

export function AttributionPanel() {
  const [attribution, setAttribution] = useState<PersistedAttribution | null>(() =>
    readStoredAttribution(),
  );
  const entries = attribution ? Object.entries(attribution.params) : [];

  useEffect(() => {
    function refresh() {
      setAttribution(readStoredAttribution());
    }

    refresh();
    window.addEventListener(ATTRIBUTION_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(ATTRIBUTION_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-stone-950">Captured attribution</h2>
        <p className="text-sm text-stone-600">
          {attribution ? `Expires ${formatDate(attribution.expiresAt)}` : 'No attribution stored'}
        </p>
      </div>
      {entries.length > 0 ? (
        <dl className="mt-4 grid gap-2">
          {entries.map(([key, value]) => (
            <div
              key={key}
              className="grid grid-cols-[minmax(7rem,10rem),1fr] gap-3 rounded-md bg-stone-50 px-3 py-2 text-sm"
            >
              <dt className="font-medium text-stone-700">{key}</dt>
              <dd className="min-w-0 break-words text-stone-950">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'unknown';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
