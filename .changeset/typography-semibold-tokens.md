---
"@canon/tokens": minor
---

Rename the emphasized Body and Label typography tokens from `strong` to `semibold`.

- Add `typography.{body|label}.{size}.semibold` and the `--typography-{body|label}-{size}-semibold-*` CSS variables. Values are unchanged (weight 600).
- Remove `typography.{body|label}.{size}.strong` and the `--typography-{body|label}-{size}-strong-*` variables. Use the `semibold` names.
