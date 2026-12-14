# Code Style

Project conventions on top of what ESLint and Prettier enforce.

## TypeScript

- Use `type`, never `interface`. ESLint enforces this (`@typescript-eslint/consistent-type-definitions`).

## Components

Each component has its own folder named after it. Component `X` lives in `src/components/X/`:

| File             | Contents                                                      |
| ---------------- | ------------------------------------------------------------- |
| `X.tsx`          | The React component                                           |
| `X.types.ts`     | Its object types                                              |
| `X.module.css`   | Its CSS Module, if it has styles                              |
| `X.constants.ts` | Static data it renders, such as a list of buttons to map over |
| `X.test.tsx`     | Its browser tests                                             |

Only add the files a component needs. Example: `src/components/Calculator/`.

`src/App.tsx` is the root entry and stays in `src/`.
