---
"@canon/react": minor
---

Breaking: rename the Text `strong` prop to `weight`.

- `<Text strong>` becomes `<Text weight="semibold">`. `weight` accepts `'regular' | 'semibold'` and defaults to `'regular'`. There is no `strong` alias.
- The root element sets `data-weight="semibold"` instead of `data-strong`.
- Component styles read the `--typography-{body|label}-{size}-semibold-*` variables. Rendered size, line height, and weight (600) are unchanged.
