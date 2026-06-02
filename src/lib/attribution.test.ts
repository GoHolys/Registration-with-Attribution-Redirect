import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ATTRIBUTION_STORAGE_KEY,
  ATTRIBUTION_WINDOW_MS,
  captureAttributionFromSearch,
  extractAttributionParams,
  readStoredAttribution,
} from './attribution.ts';
import { createFakeStorage } from '../test/fakeStorage.ts';

describe('attribution', () => {
  it('extracts supported params and ignores unrelated query values', () => {
    assert.deepEqual(
      extractAttributionParams(
        '?utm_source=newsletter&utm_campaign=launch&ref=partner&gclid=google&fbclid=meta&promo=SAVE',
      ),
      {
        fbclid: 'meta',
        gclid: 'google',
        ref: 'partner',
        utm_campaign: 'launch',
        utm_source: 'newsletter',
      },
    );
  });

  it('keeps the first touch within 30 days for an unregistered user', () => {
    const storage = createFakeStorage();
    const firstDate = new Date('2026-01-01T00:00:00.000Z');

    captureAttributionFromSearch({
      search: '?utm_source=first',
      storage,
      now: firstDate,
    });

    const result = captureAttributionFromSearch({
      search: '?utm_source=second',
      storage,
      now: new Date(firstDate.getTime() + ATTRIBUTION_WINDOW_MS - 1),
    });

    assert.deepEqual(result?.params, { utm_source: 'first' });
    assert.deepEqual(readStoredAttribution(storage)?.params, { utm_source: 'first' });
  });

  it('overwrites attribution after 30 days when the user has not registered', () => {
    const storage = createFakeStorage();
    const firstDate = new Date('2026-01-01T00:00:00.000Z');
    const secondDate = new Date(firstDate.getTime() + ATTRIBUTION_WINDOW_MS);

    captureAttributionFromSearch({
      search: '?utm_source=first',
      storage,
      now: firstDate,
    });

    const result = captureAttributionFromSearch({
      search: '?utm_source=second&ref=partner',
      storage,
      now: secondDate,
    });

    assert.deepEqual(result?.params, { ref: 'partner', utm_source: 'second' });
    assert.equal(result?.capturedAt, secondDate.toISOString());
  });

  it('does not capture new attribution after registration', () => {
    const storage = createFakeStorage();

    captureAttributionFromSearch({
      search: '?utm_source=ignored',
      storage,
      now: new Date('2026-01-01T00:00:00.000Z'),
      isRegistered: true,
    });

    assert.equal(storage.getItem(ATTRIBUTION_STORAGE_KEY), null);
  });
});
