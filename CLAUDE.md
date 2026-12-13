# Calculator

A React calculator app. It currently renders only "Hello World".

## Stack

- React 19 with the React Compiler (`reactCompilerPreset` via `@rolldown/plugin-babel` in `vite.config.ts`)
- Vite 8, TypeScript 6 (kept below 7 because typescript-eslint doesn't support 7 yet)
- Vitest 5 **browser mode**: Playwright provider running headless Chromium
- ESLint (flat config, `eslint.config.js`) + Prettier (no semicolons, single quotes)
- pnpm, Node from `.nvmrc` (via nvm)

## Commands

- `pnpm dev`: dev server
- `pnpm test:run`: run tests once (`pnpm test` for watch mode)
- `pnpm test:coverage`: tests with V8 coverage
- `pnpm lint`, `pnpm format`, `pnpm format:check`
- `pnpm build`: `tsc -b` + Vite build

Before finishing a task, run: `pnpm lint && pnpm test:run && pnpm build`

## Conventions

- **Tests run in a real browser**, not jsdom. Use `render` from `vitest-browser-react` and `page` from `vitest/browser`. Make assertions with `await expect.element(page.getBy…(…)).toBe…()`. Do not add jsdom, happy-dom or `@testing-library/react`.
- Test files are `*.test.tsx` and sit next to the code they test in `src/`.
- React Compiler is on: don't hand-write `useMemo` / `useCallback` / `React.memo` for performance.
- Import from `src` with the `@/` alias (`@/App`). It's configured in `vite.config.ts` and `tsconfig.app.json`.
- A pre-commit hook (husky + lint-staged) runs `eslint --fix` and `prettier --write` on staged files.
