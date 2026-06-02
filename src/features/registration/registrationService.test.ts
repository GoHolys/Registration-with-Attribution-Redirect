import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ATTRIBUTION_STORAGE_KEY } from '../../lib/attribution.ts';
import { createFakeStorage } from '../../test/fakeStorage.ts';
import type { RegisterRequest } from './registerApi.ts';
import { registerWithAttribution } from './registrationService.ts';

describe('registration service', () => {
  it('posts persisted attribution with the registration payload and clears it on success', async () => {
    const storage = createFakeStorage({
      [ATTRIBUTION_STORAGE_KEY]: JSON.stringify({
        params: { utm_source: 'newsletter', gclid: 'abc123' },
        capturedAt: '2026-01-01T00:00:00.000Z',
        expiresAt: '2026-01-31T00:00:00.000Z',
      }),
    });
    let postedPayload: RegisterRequest | null = null;
    const post = async (payload: RegisterRequest) => {
      postedPayload = payload;
      return {
        user: {
          id: 'user-1',
          name: payload.name,
          email: payload.email,
        },
        receivedAttribution: payload.attribution,
      };
    };

    await registerWithAttribution({
      values: {
        name: 'Ariel User',
        email: 'Ariel@Example.com',
        password: 'password123',
      },
      storage,
      post,
    });

    assert.deepEqual(postedPayload, {
      name: 'Ariel User',
      email: 'ariel@example.com',
      password: 'password123',
      attribution: {
        gclid: 'abc123',
        utm_source: 'newsletter',
      },
    });
    assert.equal(storage.getItem(ATTRIBUTION_STORAGE_KEY), null);
  });

  it('keeps attribution when the mocked register request fails', async () => {
    const storage = createFakeStorage({
      [ATTRIBUTION_STORAGE_KEY]: JSON.stringify({
        params: { ref: 'partner' },
        capturedAt: '2026-01-01T00:00:00.000Z',
        expiresAt: '2026-01-31T00:00:00.000Z',
      }),
    });
    const post = async (_payload: RegisterRequest) => {
      throw new Error('network failed');
    };

    await assert.rejects(
      registerWithAttribution({
        values: {
          name: 'Ariel User',
          email: 'ariel@example.com',
          password: 'password123',
        },
        storage,
        post,
      }),
      /network failed/,
    );

    assert.notEqual(storage.getItem(ATTRIBUTION_STORAGE_KEY), null);
  });
});
