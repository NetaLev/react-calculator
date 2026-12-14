# Calculator

A calculator web app that adds, subtracts, multiplies and divides, built with React, Vite and TypeScript.

The source code is on GitHub: [github.com/NetaLev/react-calculator](https://github.com/NetaLev/react-calculator/).

## What was built

- **Full expressions with precedence.** You type a whole expression such as `2 + 3 × 4` and press `=`. `×` and `÷` go before `+` and `−`, and equal operators run left to right, so the result is `14`.
- **Exact arithmetic.** The engine uses `BigInt` decimals instead of floating point, so `0.1 + 0.2` gives `0.3` and `0.3 − 0.1 − 0.2` gives `0`. Only division is rounded, to 12 significant digits. Very large and very small results switch to exponent form (`1e+21`, `1e-7`).
- **Input rules.** These cover negative first numbers, one decimal point per number, leading zeros, an operator replacing the one before it, a 12-digit limit, continuing from a result, and `AC` / `CE`. A rejected key shows a short toast. Division by zero, and results too large to show, display `Error`.
- **A hand-written parser.** Expressions are parsed and evaluated explicitly, never with `eval`.
- **Accessibility.** Every action works with the mouse alone or the keyboard alone, using native buttons and Tab order. Symbol buttons have spoken names (`÷` is "divide"). The display is a read-only `<output>`, and the toast is announced politely.
- **Responsive layout.** The square keys are sized to fit the screen and are never smaller than 44px. The display has a fixed height, so the keypad never moves while you type.
- **Retro LCD theme.** A green LCD display and chunky keys, with hover, press and focus states, and support for reduced motion.

The full behaviour, with acceptance examples, is in [docs/SPEC.md](docs/SPEC.md).

## Documentation

| Document                                     | What it covers                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [docs/SPEC.md](docs/SPEC.md)                 | Required behaviour: model, display, input, layout, the 11 rules, acceptance examples        |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Design decisions: the `BigInt` decimal engine, parser, `Intl` formatting, rejected options  |
| [docs/TESTING.md](docs/TESTING.md)           | What to test, unit and browser tests, how to wait, why spec values are written out          |
| [docs/CODE_STYLE.md](docs/CODE_STYLE.md)     | Code conventions: `type` over `interface`, one folder per component or module, comments     |
| [CLAUDE.md](CLAUDE.md)                       | Project instructions for Claude Code: stack, commands, styling, architecture, accessibility |

## Getting started

### Prerequisites

- [nvm](https://github.com/nvm-sh/nvm) for Node.js (the version is pinned in `.nvmrc`)
- [pnpm](https://pnpm.io)

```sh
nvm install          # installs the Node version from .nvmrc
nvm use
npm i -g pnpm        # Node 25+ no longer bundles corepack
```

### Setup

```sh
pnpm install
pnpm exec playwright install chromium   # browser used by the tests
```

## Running the app

```sh
pnpm dev                  # dev server at http://localhost:5173 (also watches CSS Module types)
```

To build and serve the production version:

```sh
pnpm build                # type-check and build into dist/
pnpm preview              # serve dist/ locally
```

## Running the tests

There are two Vitest projects:

- **`unit`**: `*.test.ts` files run in Node. They test the arithmetic engine (`src/engine/`) and the input rules (`src/input/`) directly.
- **`browser`**: `*.browser.test.tsx` files run in real headless Chromium through Playwright and `vitest-browser-react`. They render the calculator, press its buttons and check what appears on screen.

```sh
pnpm test:run                            # all tests, once
pnpm test:run --project unit             # only the Node unit tests
pnpm test:run --project browser          # only the browser tests
pnpm test:run src/path/to/file.test.ts   # a single file
pnpm test                                # watch mode
pnpm test:coverage                       # V8 coverage report in coverage/
```

Before opening a PR, run the full check:

```sh
pnpm lint && pnpm test:run && pnpm build
```

What to test and how is described in [docs/TESTING.md](docs/TESTING.md).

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
  index.css        # global base styles only
  components/      # React components, one folder each
  engine/          # arithmetic engine (pure TypeScript)
  input/           # input rules and the reducer (pure TypeScript)
docs/
  SPEC.md          # required calculator behaviour
  CODE_STYLE.md    # code conventions
  ARCHITECTURE.md  # design decisions and why
  TESTING.md       # how and what to test
public/            # static assets served as-is
```

Folder and file naming is in `docs/CODE_STYLE.md`. Imports from `src` use the `@/` alias, e.g. `import App from '@/App'`.

## How I used AI

I built this project with [Claude Code](https://claude.com/claude-code), and I worked with it the way I'd work with a colleague, not as a code generator. I set the direction, made the product decisions and reviewed every change. Claude proposed approaches, wrote the code and tests, and asked when something wasn't clear.

### Working with Claude Code as a colleague

- **A shared spec first.** Before any code, we wrote down the required behaviour in [docs/SPEC.md](docs/SPEC.md). When Claude found a case the spec didn't cover, such as `−` on an empty expression, a second decimal point, or what `CE` does after a result, it asked instead of guessing. We decided together, and the decision went into the spec in the same change.
- **Written onboarding.** [CLAUDE.md](CLAUDE.md) and the `docs/` files are the project knowledge a new teammate would need: the stack, commands, conventions, architecture decisions and how to test. Every new session starts from the same rules, so I didn't have to explain the project again each time.
- **Discussing the trade-offs.** We compared options before building, such as `eval` vs a hand-written parser, and floating point vs a decimal library vs `BigInt`. The options we rejected are recorded in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Several focused sessions, one PR each

I split the work into small sessions, each with one goal, its own branch and a reviewable PR (10 in total). The order was intentional: spec first, then failing tests (TDD), then the engine and input logic, then the UI, and the Retro LCD theme last. Spec changes got their own PRs, so behaviour decisions were reviewed apart from the code. Every session ended with `pnpm lint && pnpm test:run && pnpm build` passing.

### Claude Design for the look

For the visual design I used Claude Design in Claude on the web. I explored several visual directions there and chose the **Retro LCD** theme. Then, in a Claude Code session, I had it implemented in the codebase (PR #10): the theme colours, key shape, shadows and focus ring are CSS custom properties, and each component has its own CSS Module. The existing accessibility labels and tests stayed unchanged.

### Guardrails

- The spec is the source of truth, and every rule and acceptance example in it is covered by tests.
- No `eval` or `new Function`: expressions are parsed explicitly.
- Component tests run in a real browser, not a simulated DOM, and never wait with sleeps.
- A pre-commit hook runs ESLint and Prettier. Lint, tests and the build must pass before a PR.
- I reviewed the AI's output through tests and PR review before merging. I didn't accept it on trust.
