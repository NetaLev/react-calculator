# Calculator Spec

## Goal

A calculator that performs the four basic arithmetic operations: addition, subtraction, multiplication and division. Source: the product requirements.

## Model

- The user builds a full expression, for example `2 + 3 × 4`, and evaluates it with `=`.
- Evaluation uses standard operator precedence: `×` and `÷` before `+` and `−`. Operators of equal precedence evaluate left to right.
  - `2 + 3 × 4 = 14`
  - `8 ÷ 4 × 2 = 4`

## Display

- **Expression display area:** the expression being typed, using the symbols `+ − × ÷`.
- **Result display area:** the result after `=`, or `Error`. It is empty while an expression is being typed (no live preview).
- After `=`, the expression display area keeps the evaluated expression: `2 + 3` with `5` in the result display area.
- The expression has no length limit. The expression display area fills the display above the result display area, up to a maximum height of 15% of the screen height. A long expression wraps onto more lines; beyond that height (or the room a result wrapped onto more lines leaves it) the expression display area scrolls, and it scrolls to the end whenever the expression changes, so the latest input is visible.
- **Toast:** a rejected key (rules 2, 4, 5 and 11) shows a short message near the display for 800 ms. A repeated rejection restarts the 800 ms. The next key that isn't rejected hides it straight away. Screen readers announce it politely (`role="status"`), without interrupting.

## Input

The buttons are the only input. There are no keyboard shortcuts: keyboard users press the buttons themselves (see Layout and accessibility).

| Action        | Button | Spoken name   |
| ------------- | ------ | ------------- |
| Digit         | `0–9`  | its number    |
| Decimal point | `.`    | decimal point |
| Add           | `+`    | add           |
| Subtract      | `−`    | subtract      |
| Multiply      | `×`    | multiply      |
| Divide        | `÷`    | divide        |
| Evaluate      | `=`    | equals        |
| Clear all     | `AC`   | all clear     |
| Delete last   | `CE`   | delete        |

## Layout and accessibility

```
[ display:     expression ]
[                  result ]
[    ] [    ] [ CE ] [ AC ]
[ 7  ] [ 8  ] [ 9  ] [ ÷  ]
[ 4  ] [ 5  ] [ 6  ] [ ×  ]
[ 1  ] [ 2  ] [ 3  ] [ −  ]
[ 0  ] [ .  ] [ =  ] [ +  ]
```

- The calculator fills the full height of the screen and adapts to its width.
- The display is exactly as wide as the keypad, centred with it and directly above it. Its height is fixed: room for the expression display area at its maximum height (15% of the screen height) and one line of the result display area. So the keypad never moves or resizes while an expression is typed.
- Buttons are always square. Each is the largest square that lets the display and the whole keypad fit the screen height: on wide screens the height sets the size, on narrow screens the width does (leaving empty space below the keypad). Buttons never go below 44px.
- The display is read-only and only the buttons change it. It is not focusable, except that the expression display area becomes a tab stop while it scrolls, so keyboard users can scroll it with the arrow keys.
- Every action works with the mouse alone and with the keyboard alone. The keyboard uses native button behaviour only: Tab moves between the buttons, following the grid left to right, top to bottom, and Enter or Space presses the focused one. The page adds no key handlers of its own.

## Rules

1. **Negative numbers.** Only the first number of an expression can be negative. `−` on an empty expression types the sign `-`; pressing it again is ignored, with the toast (rule 4). Anywhere else, `−` is the subtract operator. The sign is shown as `-` (hyphen) and subtraction as `−` (U+2212): `-5 + 2`, `7 − 10`.
2. **Decimals.** A number can contain at most one decimal point; a second `.` is ignored and the UI shows the toast “Invalid format used”. Typing `.` at the start of a number inserts `0.`, also after the sign: `-` then `.` gives `-0.`. A number may end with a point: `5.` counts as `5`.
3. **Leading zeros.** A digit typed after a lone `0` replaces it: `0` then `5` gives `5`, and `-0` then `5` gives `-5`. Zeros after the point are kept (`0.05`).
4. **Operators.** Typing an operator right after another operator replaces it (`2 + ×` becomes `2 ×`, `2 +` then `−` becomes `2 −`). Typing an operator before there is a number (on an empty expression, or one that is only `-`) is ignored, and the UI shows the toast “Invalid format used”, except `−` on an empty expression (rule 1).
5. **Incomplete expressions.** Pressing `=` on an empty expression, on a lone `-` (rule 1), or on one ending in an operator does nothing, and the UI shows the toast “Invalid format used”.
6. **Division by zero.** Dividing any number by zero, including `0 ÷ 0`, shows `Error`. After `Error`, every key behaves as it does on an empty expression. `Error` and its expression stay shown until a key changes something.
7. **Precision.** Addition, subtraction and multiplication are exact, so `0.1 + 0.2` shows `0.3` and `0.3 − 0.1 − 0.2` shows `0`. Only division may need rounding. Results are rounded to 12 significant digits, half away from zero (`…2.5` → `…3`, `-…2.5` → `-…3`), and trailing zeros are dropped: `1 ÷ 3` shows `0.333333333333`. In plain form, rounded-away digits show as zeros (`999998999999000000`). Zero is always shown as `0`, never `-0`.
8. **Large and small numbers.** Results with a size of `1e+21` or more, or below `1e-6` (but not 0), use exponent form: `1e+21`, `1e-7`. `0.000001` stays plain. The form is chosen after rounding, so `999999999999999999999` shows `1e+21`. A result too large to format (above about `1.8e+308`) shows `Error`, as in rule 6. Very small results have no practical limit (`1e-600` is shown).
9. **After a result:**
   - typing an operator continues from the result as displayed: the expression display area shows `5 +` and the result display area clears (`= 5`, then `+ 2 =` gives `7`; `1 ÷ 3 =`, then `× 3 =` gives `0.999999999999`)
   - typing a digit or `.` starts a new expression
   - `=` does nothing, with no toast
10. **Clear and delete.** `AC` clears everything. `CE` removes the last character typed and does nothing on an empty expression or after a result. An operator counts as one character. An inserted `0.` loses only its point: `0.` becomes `0`, `-0.` becomes `-0`. When `CE` removes the operator typed right after a result, the display shows that result and its expression again (`2 + 3` / `5`) and rule 9 applies to the next key.
11. **Digit limit.** A typed number has at most 12 digits (0–9, including a leading `0`; the sign and point don't count). A further digit is ignored and the UI shows the toast “Maximum 12 digits”. Results continued under rule 9 are exempt.

## Out of scope

Parentheses, percent, square root, memory keys and calculation history.

## Acceptance examples

| Input                                          | Result                |
| ---------------------------------------------- | --------------------- |
| `2 + 3 =`                                      | `5`                   |
| `7 − 10 =`                                     | `-3`                  |
| `6 × 7 =`                                      | `42`                  |
| `10 ÷ 4 =`                                     | `2.5`                 |
| `2 + 3 × 4 =`                                  | `14`                  |
| `8 ÷ 4 × 2 =`                                  | `4`                   |
| `10 − 4 − 3 =`                                 | `3`                   |
| `-5 + 2 =`                                     | `-3`                  |
| `0.1 + 0.2 =`                                  | `0.3`                 |
| `0.3 − 0.1 − 0.2 =`                            | `0`                   |
| `1.1 − 1 − 0.1 =`                              | `0`                   |
| `1 ÷ 3 =`                                      | `0.333333333333`      |
| `2 ÷ 3 =`                                      | `0.666666666667`      |
| `246913578025 ÷ 2 =`                           | `123456789013`        |
| `-5 × 0 =`                                     | `0`                   |
| `1 ÷ 0 =`                                      | `Error`               |
| `0 ÷ 0 =`                                      | `Error`               |
| `999999 × 999999999999 =`                      | `999998999999000000`  |
| `999999999999 × 999999999999 =`                | `9.99999999998e+23`   |
| `100000000000 × 10000000000 =`                 | `1e+21`               |
| `999999999999 × 1000000000 + 999999999 =`      | `1e+21`               |
| `1 ÷ 1000000 =`                                | `0.000001`            |
| `1 ÷ 10000000 =`                               | `1e-7`                |
| `1e+300` (a result) then `× 1000000000 =`      | `Error`               |
| `2 + =`                                        | no change, toast      |
| `5. =`                                         | `5`                   |
| `2 + × 3 =`                                    | `6`                   |
| `5 =` then `+ 2 =`                             | `7`                   |
| `1 ÷ 3 =` then `× 3 =`                         | `0.999999999999`      |
| `100000000000 × 10000000000 =` then `÷ 1000 =` | `1000000000000000000` |
| `5 =` then `3 =`                               | `3`                   |
