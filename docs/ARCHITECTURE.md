# Architecture

## Arithmetic engine

`src/engine/` computes results as exact decimals on `BigInt`: each number is a coefficient × 10^exponent. Results are rounded to 12 significant digits and formatted with `Intl.NumberFormat`. Addition, subtraction and multiplication are exact. Division keeps 30 significant digits before the final rounding. The parser and the evaluator are hand-written, so they accept exactly the grammar in `SPEC.md`. The parser checks the whole expression with one strict regex and returns `{ operator, operand }` steps. The evaluator makes one iterative pass with a running sum: `×`/`÷` fold into the current term, and `+`/`−` add it to the sum.

Subtract is `−` (U+2212) and the hyphen `-` is always part of a number: the sign of the first number (`-5`), a carried-over negative result (`-3 − 2`) or a negative exponent (`1e-7`). So the parser treats every `−` as an operator without looking at what's around it, and `-1e-7 − 2` reads unambiguously. The `−` button always sends `−`, and the reducer turns it into the sign only on an empty expression (rule 1).

`format` gives `Intl.NumberFormat` a `<coefficient>e<exponent>` string (`toNumericString`), never a JS number, so the value stays exact and the string doesn't grow with the exponent. The plain or exponent form is chosen on the rounded value: the result is formatted in scientific notation first and its exponent decides (so `999999999999.9e9` gives `1e+21`).

The range limits come from Intl. Above `Number.MAX_VALUE` (~`1.8e+308`) it returns `∞`, which shows `Error`. ICU throws below about `1e-999999999`, but reaching that takes about 83 million keypresses (each `÷` moves the exponent by at most about 12), so it isn't guarded. Only the final result is checked: intermediate values are exact `BigInt` with no limit.

Alternatives we rejected:

- **`eval` / `new Function`**: computes with doubles (`0.3 − 0.1 − 0.2` gives `-2.77555756156e-17`). The display symbols (`−`, `×`, `÷`) would still have to be translated and validated first. It is also unsafe and blocked by a strict CSP.
- **`Math`**: works only on doubles and throws on `BigInt`. `Math.round` rounds only to integers, and halves go toward +∞ (`Math.round(-2.5)` is `-2`), while the spec rounds half away from zero. `Math.sumPrecise` adds the exact binary values, so decimal input like `0.1` is still inexact.
- **math.js**: large bundle, and it parses far more syntax than the spec allows, so input would still need validating.
- **big.js**: small and capable, but the engine needs only a few operations, and built-in `BigInt` + `Intl` cover them without a dependency.
- **TC39 Decimal**: the native fix, but not yet shipped in engines.

## Input reducer

`src/input/reducer/` turns key presses into display state. `reduce(state, action)` has the `useReducer` signature.

- The mode comes from `result`: `null` while typing, `'Error'`, or a result. There is no separate mode field, so the two can't disagree.
- `expression` is the text shown in the expression display area (`2 + 3`, `5 ×`). `calculate` ignores spaces, so it is passed through unchanged. Continuing after a result stores the result as shown (rule 9), so `1e+21` stays one number.
- `resumable` holds the display (`2 + 3` / `5`) that `CE` restores when it removes the operator typed right after a result (rule 10).
- A rejected key returns a new state object with `rejection` set (`'invalid-format'` or `'max-digits'`), so the UI can show a toast for every rejection, repeats included. Every other key clears it.
