# Code Style

Project conventions on top of what ESLint and Prettier enforce.

## Comments

- Write code that explains itself through clear names and structure. Add a comment only when the code really can't explain itself, such as a non-obvious workaround.
- Don't write comments that restate the code, JSDoc on self-explanatory fields, or notes about future work.

## TypeScript

- Use `type`, never `interface`. ESLint enforces this (`@typescript-eslint/consistent-type-definitions`).

## Components

Each component has its own folder named after it. Component `X` lives in `src/components/X/`:

| File                 | Contents                                                      |
| -------------------- | ------------------------------------------------------------- |
| `X.tsx`              | The React component                                           |
| `X.types.ts`         | Its object types                                              |
| `X.module.css`       | Its CSS Module, if it has styles                              |
| `X.constants.ts`     | Static data it renders, such as a list of buttons to map over |
| `X.browser.test.tsx` | Its browser tests                                             |
| `X.<part>.test.ts`   | Tests for its pure logic or data, e.g. `X.constants.test.ts`  |

Only add the files a component needs. Example: `src/components/Calculator/`.

A private helper that only builds a constant stays in the constants file, unexported. For example, `digit` and `operator` in `Calculator.constants.ts` build the entries of `BUTTONS`.

`src/App.tsx` is the root entry and stays in `src/`.

## Logic modules

Pure TypeScript logic follows the same pattern, in camelCase. Module `x` lives in `src/<area>/x/`, where `<area>` is `engine` (arithmetic) or `input` (input rules):

| File             | Contents               |
| ---------------- | ---------------------- |
| `x.ts`           | The module's functions |
| `x.types.ts`     | Its types              |
| `x.constants.ts` | Its constants          |
| `x.test.ts`      | Its unit tests         |

Only add the files a module needs. A type or constant lives in the module that owns it. Other modules import it from there with the `@/` alias (`@/engine/decimal/decimal.types`). Example: `src/engine/decimal/`.

## Tests

See `docs/TESTING.md`.

## Accessibility

- Don't add ARIA attributes that repeat what an element already has natively. Examples: `aria-live` or `aria-atomic` on `<output>` (its implicit `status` role already sets them), `role="button"` on `<button>`, or an `aria-label` that matches the visible text.
- Add ARIA only where it changes something: naming an element that has no name (`aria-label="Display"`), or giving a role to an element that has none (`role="group"` on a `div`).

## CSS

- Don't declare a property whose value is already its default for that element, whether that's the CSS initial value or the browser's default style. Examples: `display: block` on a `div`, `padding: 0` on an `h1`, `inline-size: 100%` on a block element, or `grid-template-rows: auto auto` when implicit rows are already `auto`.
