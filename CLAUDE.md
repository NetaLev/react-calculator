# Calculator

A React calculator web app that adds, subtracts, multiplies and divides. Required behaviour is defined in `docs/SPEC.md`.

First-time setup (Node via nvm, pnpm, Playwright Chromium) is in `README.md`.

## Spec

- Read `docs/SPEC.md` before implementing or testing any calculator behaviour. It is the source of truth.
- If behaviour isn't covered by the spec, ask instead of inventing it. Once decided, add the rule to the spec in the same change.

## Code style

- Read `docs/CODE_STYLE.md` before writing code: `type` not `interface`, and one folder per component (`X/X.tsx`, `X.types.ts`, `X.module.css`, …).

## Stack

- React 19 with the React Compiler (`reactCompilerPreset` via `@rolldown/plugin-babel` in `vite.config.ts`)
- Vite 8, TypeScript 6 (kept below 7 because typescript-eslint doesn't support 7 yet)
- Vitest 5 with two projects: `unit` (Node) and `browser` (Playwright provider running headless Chromium)
- ESLint (flat config, `eslint.config.js`) + Prettier (no semicolons, single quotes)
- pnpm, Node from `.nvmrc` (via nvm)

## Commands

- `pnpm dev`: dev server
- `pnpm test:run`: run tests once (`pnpm test` for watch mode); `pnpm test:run --project unit` runs only the Node unit tests
- `pnpm test:coverage`: tests with V8 coverage
- `pnpm lint`, `pnpm format`, `pnpm format:check`
- `pnpm build`: generates CSS Module types, then `tsc -b` + Vite build
- `pnpm typecheck`: CSS Module types + `tsc -b`
- `pnpm css:types`: regenerate `*.module.d.css.ts` (`pnpm dev` keeps these up to date in watch mode)

Before finishing a task, run: `pnpm lint && pnpm test:run && pnpm build`

## Styling

- Component styles go in CSS Modules: `Component.module.css` in the component's folder, next to `Component.tsx`, imported as `import styles from './Component.module.css'`.
- Use camelCase class names (`.displayValue` → `styles.displayValue`). Vite's `localsConvention: 'camelCaseOnly'` means kebab-case names are exposed only as camelCase.
- Class names are type-checked: `typed-css-modules` generates `*.module.d.css.ts` files, so `styles.typo` fails `tsc`. These files are generated and gitignored, so never edit or commit them. After adding or renaming a class, run `pnpm css:types` (or keep `pnpm dev` running).
- `src/index.css` is for global resets and base styles only. Don't use global classes.
- Plain CSS only (modern nesting and custom properties are fine). No Sass or CSS-in-JS.

## Architecture

- Calculator logic is pure TypeScript with no React imports, so it can be unit-tested directly. The arithmetic engine (`parse`, `evaluate`, `decimal`, `format`, and `calculate` as the entry point) lives in `src/engine/`. Input rules (such as `digits`) live in `src/input/`. Each module has its own folder: see `docs/CODE_STYLE.md`.
- Components only render state and forward button or keyboard input to that logic.
- Never use `eval`, `new Function` or similar to evaluate expressions. Parse them explicitly.
- Why the engine uses exact `BigInt` decimals and `Intl` instead of `eval`, `Math` or a library: see `docs/ARCHITECTURE.md`.

## Accessibility

- Every action must work with the mouse alone and with the keyboard alone.
- Use native `<button type="button">` elements. Never remove focus outlines.
- Buttons whose label is a symbol get a word `aria-label` (`÷` → `divide`). Tests query buttons by these names.
- The display is an `<output>` (read-only, not focusable). Never make it an editable field.

## Testing

- Two Vitest projects: `*.test.ts` runs in Node (`unit`), `*.browser.test.tsx` runs in Chromium (`browser`).
- **Component tests run in a real browser**, not jsdom. Use `render` from `vitest-browser-react` and `page` from `vitest/browser`. Make assertions with `await expect.element(page.getBy…(…)).toBe…()`. Do not add jsdom, happy-dom or `@testing-library/react`.
- Test files sit next to the code they test in `src/`: `*.test.ts` for pure logic, `*.browser.test.tsx` for components.
- Query elements the way a user finds them: `page.getByRole('button', { name: '7' })`, not test IDs.
- Every rule and example in `docs/SPEC.md` should be covered by at least one test.
- Run a single file with `pnpm test:run src/path/to/file.test.ts`.

## Conventions

- React Compiler is on: don't hand-write `useMemo` / `useCallback` / `React.memo` for performance.
- Import from `src` with the `@/` alias (`@/App`). It's configured in `vite.config.ts` and `tsconfig.app.json`.
- A pre-commit hook (husky + lint-staged) runs `eslint --fix` and `prettier --write` on staged files.
