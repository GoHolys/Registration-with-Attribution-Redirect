import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getUrlModalDescriptors,
  hasUrlModal,
  removeModalQueryParam,
  shouldRedirectUnauthenticatedModal,
} from './modalQuery.ts';

describe('modal query helpers', () => {
  it('maps supported query params to modal descriptors in stable order', () => {
    assert.deepEqual(getUrlModalDescriptors('?promo=SAVE&welcome=1&invite=friend&signup=1'), [
      {
        id: 'url:welcome',
        type: 'welcome',
        source: 'url',
        queryKey: 'welcome',
        params: {},
      },
      {
        id: 'url:promo',
        type: 'promo',
        source: 'url',
        queryKey: 'promo',
        params: { code: 'SAVE' },
      },
      {
        id: 'url:invite',
        type: 'invite',
        source: 'url',
        queryKey: 'invite',
        params: { friendId: 'friend' },
      },
      {
        id: 'url:signup',
        type: 'registration',
        source: 'url',
        queryKey: 'signup',
        params: {},
      },
    ]);
  });

  it('only opens flag modals when the flag value is 1', () => {
    assert.equal(hasUrlModal('?welcome=0&signup=true'), false);
    assert.equal(hasUrlModal('?welcome=1'), true);
    assert.equal(hasUrlModal('?signup=1'), true);
  });

  it('removes only the modal param being closed', () => {
    assert.equal(
      removeModalQueryParam('?utm_source=ad&promo=SAVE&invite=friend', 'promo'),
      '?utm_source=ad&invite=friend',
    );
  });

  it('redirects unauthenticated modal links to register unless already there', () => {
    assert.equal(
      shouldRedirectUnauthenticatedModal({
        pathname: '/',
        search: '?promo=SAVE',
      }),
      true,
    );
    assert.equal(
      shouldRedirectUnauthenticatedModal({
        pathname: '/account',
        search: '?welcome=1',
      }),
      true,
    );
    assert.equal(
      shouldRedirectUnauthenticatedModal({
        pathname: '/register',
        search: '?promo=SAVE',
      }),
      false,
    );
    assert.equal(
      shouldRedirectUnauthenticatedModal({
        pathname: '/',
        search: '?utm_source=ad',
      }),
      false,
    );
  });
});
