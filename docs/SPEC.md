# Calculator Spec

> **Status: draft.** Review before implementation starts. When a rule changes, update this file in the same change as the code and tests.

## Goal

A calculator that performs the four basic arithmetic operations: addition, subtraction, multiplication and division. Source: the product requirements.

## Model

- The user builds a full expression, for example `2 + 3 × 4`, and evaluates it with `=`.
- Evaluation uses standard operator precedence: `×` and `÷` before `+` and `−`. Operators of equal precedence evaluate left to right.
  - `2 + 3 × 4 = 14`
  - `8 ÷ 4 × 2 = 4`

## Display

- **Expression line:** the expression being typed, using the symbols `+ − × ÷`.
- **Result line:** the result after `=`, or `Error`.

## Input

| Action        | Button | Keyboard       |
| ------------- | ------ | -------------- |
| Digit         | `0–9`  | `0–9`          |
| Decimal point | `.`    | `.`            |
| Add           | `+`    | `+`            |
| Subtract      | `−`    | `-`            |
| Multiply      | `×`    | `*`            |
| Divide        | `÷`    | `/`            |
| Evaluate      | `=`    | `Enter` or `=` |
| Clear all     | `AC`   | `Escape`       |
| Delete last   | `CE`   | `Backspace`    |

## Layout and accessibility

```
[ display: expression line / result line ]
[    ] [    ] [ CE ] [ AC ]
[ 7  ] [ 8  ] [ 9  ] [ ÷  ]
[ 4  ] [ 5  ] [ 6  ] [ ×  ]
[ 1  ] [ 2  ] [ 3  ] [ −  ]
[ 0  ] [ .  ] [ =  ] [ +  ]
```

- The calculator fills the full height of the screen and adapts to its width.
- Buttons are always square. Each is the largest square that lets the whole keypad fit under the display: on wide screens the height sets the size, on narrow screens the width does (leaving empty space below the keypad). Buttons never go below 44px.
- The display is read-only. Only the buttons and their keyboard keys change it.
- Every action works with the mouse alone and with the keyboard alone. Tab order follows the grid, left to right, top to bottom.
- Spoken button names: digits use their number; `.` decimal point, `+` add, `−` subtract, `×` multiply, `÷` divide, `=` equals, `CE` delete, `AC` all clear.

## Rules

1. **Negative numbers.** `−` may start a number at the beginning of the expression or right after another operator: `-5 + 2`, `2 × -3`.
2. **Decimals.** A number can contain at most one decimal point. Typing `.` at the start of a number inserts `0.`.
3. **Leading zeros.** A number can't start with more than one zero: typing `0` then `5` gives `5`, not `05`.
4. **Replacing operators.** Typing an operator right after another operator replaces it (`2 + ×` becomes `2 ×`), except for `−` starting a negative number (rule 1).
5. **Incomplete expressions.** Pressing `=` on an empty expression or one ending in an operator does nothing.
6. **Division by zero.** The result shows `Error`. The next input starts a new expression.
7. **Precision.** Results are rounded to 12 significant digits and trailing zeros are dropped, so `0.1 + 0.2` shows `0.3`.
8. **Large and small numbers.** Very large or very small results use exponent form, following JavaScript's number-to-string rules: `1e+21` and above, and below `1e-7` (for example `1e-8`).
9. **After a result:**
   - typing an operator continues from the result (`= 5`, then `+ 2 =` gives `7`)
   - typing a digit or `.` starts a new expression
10. **Clear and delete.** `AC` clears everything. `CE` removes the last character typed and does nothing on an empty expression or after a result.

## Out of scope

Parentheses, percent, square root, memory keys and calculation history.

## Acceptance examples

| Input              | Result           |
| ------------------ | ---------------- |
| `2 + 3 =`          | `5`              |
| `7 − 10 =`         | `-3`             |
| `6 × 7 =`          | `42`             |
| `10 ÷ 4 =`         | `2.5`            |
| `2 + 3 × 4 =`      | `14`             |
| `8 ÷ 4 × 2 =`      | `4`              |
| `10 − 4 − 3 =`     | `3`              |
| `2 × -3 =`         | `-6`             |
| `0.1 + 0.2 =`      | `0.3`            |
| `1 ÷ 3 =`          | `0.333333333333` |
| `1 ÷ 0 =`          | `Error`          |
| `2 + =`            | no change        |
| `2 + × 3 =`        | `6`              |
| `5 =` then `+ 2 =` | `7`              |
| `5 =` then `3 =`   | `3`              |
