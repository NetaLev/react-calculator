# Architecture

## Arithmetic engine

`src/engine/` computes results as exact decimals on `BigInt`: each number is a coefficient × 10^exponent. Results are rounded to 12 significant digits and formatted with `Intl.NumberFormat`. Addition, subtraction and multiplication are exact. Division keeps 30 significant digits before the final rounding. The parser and the evaluator are hand-written, so they accept exactly the grammar in `SPEC.md`. The parser checks the whole expression with one strict regex and returns `{ operator, operand }` steps. The evaluator makes one iterative pass with a running sum: `×`/`÷` fold into the current term, and `+`/`−` add it to the sum.

Alternatives we rejected:

- **`eval` / `new Function`**: computes with doubles (`0.3 − 0.1 − 0.2` gives `-2.77555756156e-17`). The display symbols (`−`, `×`, `÷`) would still have to be translated and validated first. It is also unsafe and blocked by a strict CSP.
- **`Math`**: works only on doubles and throws on `BigInt`. `Math.round` rounds only to integers, and halves go toward +∞ (`Math.round(-2.5)` is `-2`), while the spec rounds half away from zero. `Math.sumPrecise` adds the exact binary values, so decimal input like `0.1` is still inexact.
- **math.js**: large bundle, and it parses far more syntax than the spec allows, so input would still need validating.
- **big.js**: small and capable, but the engine needs only a few operations, and built-in `BigInt` + `Intl` cover them without a dependency.
- **TC39 Decimal**: the native fix, but not yet shipped in engines.
