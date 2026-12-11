# Amer Karim - Titration

The titration practical as a working page: the volume of base that reaches the equivalence point, the pH at
any point of a strong acid with a strong base titration, the whole curve drawn with the equivalence marked,
the pH jump around it, and which indicator fits that jump.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The equivalence volume** from `cA VA = cB VB`.
- **The pH at any volume added**: acid in excess before the equivalence point, base in excess after it, and
  exactly seven at it, with the region named so the answer says why.
- **The curve**, drawn from the same function with the equivalence point marked by a vertical line and pH 7
  by a dashed one.
- **The jump**: the pH one percent before and one percent after the equivalence point, which is the reason
  an indicator works there, and the indicators from the course table whose range sits inside it.
- Refusals: a zero concentration, a negative volume added, too few points for a curve and a jump fraction
  outside the sensible range all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the equivalence, the pH, the curve and the jump, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js` and drawing the curve.
- `test/titration.test.mjs` - the suite.

## License

MIT, Amer Karim.