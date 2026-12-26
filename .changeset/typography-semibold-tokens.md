---
"@canon/tokens": minor
---

Rename the emphasized Body and Label typography tokens from `strong` to `semibold`.

- Add `typography.{body|label}.{size}.semibold` and the `--typography-{body|label}-{size}-semibold-*` CSS variables. Values are unchanged (weight 600).
- Deprecate `typography.{body|label}.{size}.strong` and the `--typography-{body|label}-{size}-strong-*` variables. They are kept with the same values and will be removed in a later major.
