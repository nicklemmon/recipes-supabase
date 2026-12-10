# Agent instructions

Read this file together with `CLAUDE.md`.

## Testing

### Prefer real boundaries

- Do **not** mock app modules (`src/api/*`, hooks, routers) to fake network success or failure.
- For HTTP/network behavior, use **[MSW](https://mswjs.io/)** (Mock Service Worker). Intercept the
  real request at the network boundary. Let the app code run as it does in production.
- Narrow spies (for example `vi.spyOn` on `localStorage` or `matchMedia`) are fine when the thing
  under test is browser API wiring, not a stand-in for your own fetch layer.

### Never write tautological tests

A tautological test only restates the code. It cannot fail when the product is wrong. These tests
are **actively harmful**: they add noise, give false confidence, and slow refactors.

**Avoid:**

- Asserting that a mock returned the value you configured on that same mock
- Asserting implementation details (internal function called with exact args) when a user-visible
  result would prove the same thing
- Snapshotting or copying production logic into the test and “verifying” the copy
- Tests whose arrange and assert are the same fact in different words

**Prefer:**

- Arrange a realistic input or MSW response
- Act through the public UI or public function
- Assert an observable outcome (what the user sees, what the function returns, what request was
  sent)

If a test would still pass after deleting the feature, delete the test instead.

## Effects

Don't use `useEffect` or `useLayoutEffect`. Lint blocks importing them (`no-restricted-imports` in
`.oxlintrc.json`). Most effects in this app would copy data that TanStack Router or TanStack Query
already manages, and copies go stale. The router fix in #103 is an example: the header kept an old
session because it was read once and kept.

Use these instead:

| You want to…                                                   | Use                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Load data for a page                                           | The route's `loader` with `loadQuery(context.queryClient, …)`, then `useSuspenseQuery` in the component |
| Check auth, redirect, or compute something on every navigation | `beforeLoad`. Return values to add them to the router context                                           |
| Read the session                                               | `context.session` in `beforeLoad` or `loader`, or `Route.useRouteContext()` in a component              |
| Keep state in the URL (filters, search, tabs)                  | `validateSearch` and `Route.useSearch()`, and change it with `navigate({ search })`                     |
| Re-run loaders after something changed                         | `router.invalidate()`, or `queryClient.invalidateQueries(…)` for cached data                            |
| React to a click, submit or other user action                  | The event handler itself                                                                                |
| Show a value computed from props or state                      | Compute it during render                                                                                |
| Run code when the router changes                               | `router.subscribe(…)` next to `createRouter` in `src/main.tsx`, outside React                           |

### When an effect is the only option

Some code must keep a browser API in sync with React, such as `ResizeObserver` or the Wake Lock API.
In that case:

1. Put the effect in its own hook in `src/hooks/`.
2. Add `// oxlint-disable-next-line no-restricted-imports -- <reason>` above the import, saying why
   nothing above works.
3. Mention the effect in the pull request description, so a reviewer can check the reason.
