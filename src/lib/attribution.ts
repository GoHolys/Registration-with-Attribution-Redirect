import { readJson, writeJson, type KeyValueStorage } from './storage.ts';

export const ATTRIBUTION_STORAGE_KEY = 'registration_attribution_v1';
export const ATTRIBUTION_UPDATED_EVENT = 'registration-attribution-updated';
export const ATTRIBUTION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export type AttributionParams = Record<string, string>;

export interface PersistedAttribution {
  params: AttributionParams;
  capturedAt: string;
  expiresAt: string;
}

const EXACT_ATTRIBUTION_KEYS = new Set(['ref', 'gclid', 'fbclid']);

export function extractAttributionParams(search: string | URLSearchParams): AttributionParams {
  const searchParams =
    search instanceof URLSearchParams ? search : new URLSearchParams(search);
  const attribution: AttributionParams = {};

  searchParams.forEach((value, key) => {
    const trimmedValue = value.trim();
    const isAttributionKey = key.startsWith('utm_') || EXACT_ATTRIBUTION_KEYS.has(key);

    if (isAttributionKey && trimmedValue.length > 0) {
      attribution[key] = trimmedValue;
    }
  });

  return Object.fromEntries(Object.entries(attribution).sort(([a], [b]) => a.localeCompare(b)));
}

export function readStoredAttribution(
  storage: KeyValueStorage = window.localStorage,
): PersistedAttribution | null {
  return readJson(storage, ATTRIBUTION_STORAGE_KEY, isPersistedAttribution);
}

export function clearAttribution(storage: KeyValueStorage = window.localStorage) {
  storage.removeItem(ATTRIBUTION_STORAGE_KEY);
  notifyAttributionUpdated();
}

export function captureAttributionFromSearch({
  search,
  storage = window.localStorage,
  now = new Date(),
  isRegistered = false,
}: {
  search: string | URLSearchParams;
  storage?: KeyValueStorage;
  now?: Date;
  isRegistered?: boolean;
}): PersistedAttribution | null {
  const incoming = extractAttributionParams(search);
  const current = readStoredAttribution(storage);

  if (Object.keys(incoming).length === 0 || isRegistered) {
    return current;
  }

  if (current && !isExpired(current, now)) {
    return current;
  }

  const capturedAt = now.toISOString();
  const persisted: PersistedAttribution = {
    params: incoming,
    capturedAt,
    expiresAt: new Date(now.getTime() + ATTRIBUTION_WINDOW_MS).toISOString(),
  };

  writeJson(storage, ATTRIBUTION_STORAGE_KEY, persisted);
  notifyAttributionUpdated();
  return persisted;
}

export function notifyAttributionUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ATTRIBUTION_UPDATED_EVENT));
  }
}

function isExpired(attribution: PersistedAttribution, now: Date) {
  const expiresAt = Date.parse(attribution.expiresAt);
  return Number.isNaN(expiresAt) || now.getTime() >= expiresAt;
}

function isPersistedAttribution(value: unknown): value is PersistedAttribution {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as PersistedAttribution;
  return (
    typeof candidate.capturedAt === 'string' &&
    typeof candidate.expiresAt === 'string' &&
    isAttributionParams(candidate.params)
  );
}

function isAttributionParams(value: unknown): value is AttributionParams {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  return Object.entries(value).every(
    ([key, paramValue]) => typeof key === 'string' && typeof paramValue === 'string',
  );
}
