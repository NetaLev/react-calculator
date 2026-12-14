# Plan: Input reducer (TDD, Node unit tests)

> **Status: done.** Spec decisions applied, 84 reducer tests pass, and `src/engine/` and `src/input/` have 100% coverage. Next: wire the reducer into the Calculator component with keyboard input, toasts and browser tests.

## Context

The arithmetic engine (PR #5) is merged: `calculate(expression)` and `canAppendDigit(numberLiteral)` exist, but nothing turns key presses into an expression yet. This task builds the pure input reducer. It applies spec rules 1–6, 9, 10, 11 and the Display section to a state, and signals each rejected key so the UI can show a toast later.

Out of scope (follow-ups): toasts in the UI, wiring the Calculator component and keyboard input, browser tests.

The reducer lives in `src/input/reducer/` (`docs/CODE_STYLE.md`, "Logic modules"). It reuses `calculate` (`@/engine/calculate/calculate`), `canAppendDigit` (`@/input/digits/digits`) and `Operator` (`@/engine/parse/parse.types`).

## Decisions (2026-12-14), applied to `docs/SPEC.md`

| #   | Gap in the spec                                | Decision                                                                                                                                                                                                                                                                                         | Spec                    |
| --- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| 1   | What the two lines show around a result        | After `=` the expression line keeps `2 + 3` and the result line shows `5` (or `Error`). An operator then shows `5 +` and clears the result line. CE back to the result restores `2 + 3` / `5`. No live preview while typing. `Error` and its expression stay shown until a key changes something | Display, rules 6, 9, 10 |
| 2   | `=` right after a result                       | Does nothing, no toast                                                                                                                                                                                                                                                                           | Rule 9                  |
| 3   | CE on an inserted `0.`                         | CE removes one character: `0.` → `0`, `-0.` → `-0`. An operator counts as one character                                                                                                                                                                                                          | Rule 10                 |
| 4   | `−` on a lone `-` (rule 1 said "does nothing") | Rejected with the toast, like every operator before a number (simpler: one branch). The only exception is `−` on an empty expression, which types the sign                                                                                                                                       | Rules 1, 4              |

Checked against rules 5, 6, 9, 10, 11 and the acceptance table: no conflicts.

## Design

### Files (`src/input/reducer/`)

- `reducer.types.ts`: `CalculatorState`, `CalculatorAction`, `Rejection`
- `reducer.constants.ts`: `INITIAL_STATE`, `ERROR_DISPLAY`
- `reducer.ts`: `reduce(state, action): CalculatorState` (the `useReducer` signature, for the later wiring)
- `reducer.test.ts`

### State

```ts
type Rejection = 'invalid-format' | 'max-digits'

type CalculatorState = {
  expression: string // expression line, as displayed: '-5 + 2', '0.', '5 ×'
  result: string | null // result line: a result, 'Error', or null while typing
  resumable: { expression: string; result: string } | null
  rejection: Rejection | null
}
```

- The mode is derived from `result`: `null` = typing, `'Error'` = error, anything else = a result. No separate field, so the two can't disagree.
- The expression is its display string, with operators spaced (`2 + 3`, `5 +`). `calculate` ignores spaces, so it is passed through unchanged. Continuing stores the `format` output exactly (WYSIWYG, so `1e+21` stays one number).
- The current number is the text after the last space.
- `resumable` is set when an operator continues from a result. It holds the display to restore when CE removes that operator (decision 1, rule 10). It is cleared by `=`, AC or a new expression.
- `rejection`: a rejected key returns a **new** state object with only `rejection` set (`'invalid-format'` → “Invalid format used”, `'max-digits'` → “Maximum 12 digits”), so the UI can react to every rejection, repeats included. Every other key clears it.

### Actions

```ts
type CalculatorAction =
  | { type: 'digit'; digit: string } // '0'–'9'
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'delete' } // CE
  | { type: 'clear' } // AC
```

### Transitions

- **AC** (any state): `INITIAL_STATE`.
- **Typing:**
  - digit: rejected (`max-digits`) if `!canAppendDigit(current)`. Replaces a lone `0` / `-0` (rule 3). Otherwise appends (after an operator, with a space).
  - `.`: at a number start (empty, `-`, after an operator) inserts `0.`. Rejected (`invalid-format`) if the current number has a point. Otherwise appends.
  - operator: on empty, `−` gives `-`. On empty or `-`, any other case is rejected (`invalid-format`). After an operator it replaces it. Otherwise appends ` op`.
  - `=`: `calculate(expression)`. `incomplete` → rejected (`invalid-format`). `ok` → `result = display`. `error` → `result = 'Error'`.
  - CE: on empty, no-op. Otherwise remove the last character and trailing space. If `resumable` is set and what's left equals `resumable.result`, restore the resumable display.
- **After a result:** digit or `.` → typed on `INITIAL_STATE`. Operator → `expression = 'result op'`, `result = null`, `resumable = {expression, result}`. `=` and CE: no-op.
- **After `Error`:** the key is applied to `INITIAL_STATE`. If that changes nothing (CE) or is rejected (`+ × ÷`, `=`), the `Error` display stays, with the rejection set if there is one.

## Tests (`reducer.test.ts`)

A `press('2 + 3 = CE AC')` helper folds keys from `INITIAL_STATE`. `CE` and `AC` are words, other tokens are split into single keys, `-` and `−` are both subtract. Each rule and example the reducer owns has a test:

- Rule 1: `-` on empty, `-5 + 2 =`, `7 − 10 =`, second `−` on `-` rejected.
- Rule 2: `0.`, `-0.`, `2 + 0.`, second point rejected, `5. =` → `5`, `0.05`.
- Rule 3: `05` → `5`, `-05` → `-5`, `2 + 05` → `2 + 5`, `00` → `0` with no rejection.
- Rule 4: replace (`2 + ×`, `2 + −`), `+ × ÷` on empty rejected, all four on `-` rejected, `2 + × 3 =` → `6`.
- Rule 5: `=` on empty, `-`, `2 +` rejected with no change.
- Rule 6: `1 ÷ 0 =`, `0 ÷ 0 =`, then digit / `−` / `.` / `+` / `=` / CE behave as on empty while `Error` stays when nothing changes. Result `1e+300` (typed through keys) then `× 1000000000 =` → `Error`.
- Rule 9: the four continuation examples, `5 = 3 =`, `.` after a result, second `=` is a no-op, continuing from a negative result (`-3 − 2`).
- Rule 10: AC from typing / result / `Error`, CE one character, CE on `0.` and `-0.`, CE on empty and after a result, CE back to the result (also after an operator replace and after removing a typed number), then a digit starts fresh.
- Rule 11: 13th digit rejected, `-0.` counting, limit per number, continued long result accepts `+` and new digits.
- Display / rejection: result line empty while typing; rejection keeps the other fields and is cleared by the next key.
- Smoke: a few acceptance examples end to end (`2 + 3 × 4 =`, `0.1 + 0.2 =`).

## Verification

- Red/green: `pnpm test:run --project unit src/input/reducer/reducer.test.ts`
- `pnpm test:coverage`: about 100% on `src/input/` and `src/engine/`
- `pnpm lint && pnpm test:run && pnpm build`
