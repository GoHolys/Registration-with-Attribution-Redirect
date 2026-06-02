# Registration Attribution Flow

React + TypeScript + Vite implementation of the registration flow in `plan.md`.

## Run

```bash
npm install
npm run dev
npm test
npm run build
```

On Windows PowerShell with script execution disabled, use `npm.cmd` instead of
`npm`.

The focused unit tests use Node's built-in test runner and cover the attribution
rules, URL-modal query behavior, and registration payload/cleanup flow.

## What is implemented

- Routes: `/`, `/register`, and protected `/account`.
- Global modal-stack provider at the app root. Components can call
  `openModal({ type, params })`.
- URL-driven modals for `welcome=1`, `promo=<code>`, `invite=<friendId>`, and
  `signup=1`.
- URL modals are derived from the router location, so cold loads,
  back/forward navigation, and in-app links all use the same behavior.
- Modals render only for authenticated users. Unauthenticated users are routed
  to `/register` and can complete sign-up there.
- First-touch attribution capture for `utm_*`, `ref`, `gclid`, and `fbclid`.
- Attribution is preserved for 30 days for an unregistered user, then replaced
  by the next eligible visit.
- Registration uses a React Query mutation against a mocked `POST /register`
  endpoint.
- On successful registration, the persisted attribution is included in the
  payload, a toast is shown, auth state is established, and attribution is
  cleared.

## Key design decisions

- Attribution rules are implemented as pure, typed functions in
  `src/lib/attribution.ts` with storage injected for tests.
- URL modal behavior is pure in `src/lib/modalQuery.ts`; the React layer only
  renders descriptors and removes the closed modal's own query key.
- Registration payload assembly and attribution clearing live in
  `registerWithAttribution`, so the form component stays focused on UI,
  validation, mutation state, and navigation.
- Local storage is used to model the same browser/user across visits. A real
  product would usually mirror this with server-side attribution persistence
  after authentication.

