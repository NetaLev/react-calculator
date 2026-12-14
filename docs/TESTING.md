# Testing

## Setup

- Two Vitest projects: `*.test.ts` runs in Node (`unit`), `*.browser.test.tsx` runs in Chromium (`browser`).
- **Component tests run in a real browser**, not jsdom. Use `render` from `vitest-browser-react` and `page` from `vitest/browser`. Make assertions with `await expect.element(page.getBy…(…)).toBe…()`. Do not add jsdom, happy-dom or `@testing-library/react`.
- Test files sit next to the code they test in `src/`. Browser tests (tests that render components) are named `<name>.browser.test.tsx`. Tests of pure logic are named `<name>.test.ts`.
- Run a single file with `pnpm test:run src/path/to/file.test.ts`.

## What to test

- Every rule and example in `docs/SPEC.md` should be covered by at least one test.
- Pure logic (`src/engine/`, `src/input/`) gets unit tests that call its functions directly.
- Browser tests check behaviour the way a user sees it. Render the component a user meets (`Calculator`), press its buttons and check what appears on screen. Don't test a component's internals or a hook on its own when the page-level test already covers the behaviour. A refactor that keeps the behaviour should not need its browser tests changed.
- A small component meant for reuse (`Toast`) may have its own browser tests for the contract other pages rely on, such as its accessible role. Behaviour the spec describes is tested through the page that shows it.

## Writing tests

- Query elements the way a user finds them: `page.getByRole('button', { name: '7' })`, not test IDs.
- Never sleep in tests (`setTimeout`, a `wait(ms)` helper). Wait for a condition instead: `await expect.element(…)` or `expect.poll(…)`.
- To test a duration, use fake timers (`vi.useFakeTimers()`, and `vi.useRealTimers()` in `afterEach`). Move the clock with `act(() => vi.advanceTimersByTimeAsync(ms))` and then check right away with `locator.query()`. Don't use `expect.element` or `expect.poll` there: under fake timers they move the clock forward while they retry, so a wrong duration still passes.

## Spec values are written out

Tests write values that `SPEC.md` defines as literals, even when a constant in `src/` holds the same value: button names (`'divide'`), toast messages (`'Maximum 12 digits'`), timings (800 ms). A test that imports `REJECTION_MESSAGES` and expects the toast to show `REJECTION_MESSAGES['max-digits']` still passes when the constant has a typo, because it only checks that the code agrees with itself. Writing the spec's value checks the code against the spec. Importing would work: it's not a circular dependency, and test files never reach the production bundle.

Test helpers that aren't under test may derive from the constants. For example, the map from symbol to button name that lets a test write `press('2 + 3')` is built from `BUTTONS`, because a separate test pins the names.
