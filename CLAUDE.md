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
- `pnpm build`: generates CSS Module types, then `tsc -b` + Vite build
- `pnpm typecheck`: CSS Module types + `tsc -b`
- `pnpm css:types`: regenerate `*.module.d.css.ts` (`pnpm dev` keeps these up to date in watch mode)

Before finishing a task, run: `pnpm lint && pnpm test:run && pnpm build`

## Styling

- Component styles go in CSS Modules: `Component.module.css` next to `Component.tsx`, imported as `import styles from './Component.module.css'`.
- Use camelCase class names (`.displayValue` → `styles.displayValue`). Vite's `localsConvention: 'camelCaseOnly'` means kebab-case names are exposed only as camelCase.
- Class names are type-checked: `typed-css-modules` generates `*.module.d.css.ts` files, so `styles.typo` fails `tsc`. These files are generated and gitignored, so never edit or commit them. After adding or renaming a class, run `pnpm css:types` (or keep `pnpm dev` running).
- `src/index.css` is for global resets and base styles only. Don't use global classes.
- Plain CSS only (modern nesting and custom properties are fine). No Sass or CSS-in-JS.

## Conventions

- **Tests run in a real browser**, not jsdom. Use `render` from `vitest-browser-react` and `page` from `vitest/browser`. Make assertions with `await expect.element(page.getBy…(…)).toBe…()`. Do not add jsdom, happy-dom or `@testing-library/react`.
- Test files are `*.test.tsx` and sit next to the code they test in `src/`.
- React Compiler is on: don't hand-write `useMemo` / `useCallback` / `React.memo` for performance.
- Import from `src` with the `@/` alias (`@/App`). It's configured in `vite.config.ts` and `tsconfig.app.json`.
- A pre-commit hook (husky + lint-staged) runs `eslint --fix` and `prettier --write` on staged files.
