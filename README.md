# Calculator

A calculator web app built with React, Vite and TypeScript.

## Prerequisites

- [nvm](https://github.com/nvm-sh/nvm) for Node.js (the version is pinned in `.nvmrc`)
- [pnpm](https://pnpm.io)

```sh
nvm install          # installs the Node version from .nvmrc
nvm use
npm i -g pnpm        # Node 25+ no longer bundles corepack
```

## Setup

```sh
pnpm install
pnpm exec playwright install chromium   # browser used by the tests
```

## Scripts

| Command              | Description                                                               |
| -------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`           | Start the dev server at http://localhost:5173 (+ CSS Module type watcher) |
| `pnpm build`         | Type-check and build for production into `dist/`                          |
| `pnpm preview`       | Serve the production build locally                                        |
| `pnpm typecheck`     | Generate CSS Module types and run `tsc`                                   |
| `pnpm css:types`     | Generate `*.module.d.css.ts` type files for CSS Modules                   |
| `pnpm test`          | Run tests in watch mode (headless Chromium)                               |
| `pnpm test:run`      | Run tests once                                                            |
| `pnpm test:coverage` | Run tests once with a V8 coverage report in `coverage/`                   |
| `pnpm lint`          | Lint with ESLint                                                          |
| `pnpm format`        | Format all files with Prettier                                            |
| `pnpm format:check`  | Check formatting without writing                                          |

A pre-commit hook (husky + lint-staged) runs ESLint and Prettier on staged files.

## Stack

- **React 19** with the **React Compiler** (automatic memoization)
- **Vite 8**
- **Vitest 5** in **browser mode**: tests run in real Chromium via Playwright, using `vitest-browser-react`
- **CSS Modules** (`*.module.css`, camelCase class names) with generated, type-checked class names via `typed-css-modules`
- **TypeScript**, **ESLint**, **Prettier**

## Project layout

```
src/
  main.tsx         # entry point
  App.tsx          # root component
  App.module.css   # component styles (CSS Module)
  App.browser.test.tsx  # browser test, colocated with the component
  index.css        # global base styles only
  components/
    Calculator/    # one folder per component (see docs/CODE_STYLE.md)
      Calculator.tsx
      Calculator.types.ts
      Calculator.constants.ts
      Calculator.module.css
      Calculator.browser.test.tsx
docs/
  SPEC.md          # required calculator behaviour
  CODE_STYLE.md    # code conventions
  ARCHITECTURE.md  # design decisions and why
public/            # static assets served as-is
```

Imports from `src` use the `@/` alias, e.g. `import App from '@/App'`.
