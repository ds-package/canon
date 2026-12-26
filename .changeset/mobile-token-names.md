---
'@canon/tokens': minor
---

Export `cssPath`, `toKebab`, and `AXES` from `@canon/tokens/build`. The mobile token generator reuses `cssPath` and `AXES` for the CSS naming rule and theme axis defaults, and `toKebab` exposes the kebab-case rule of CSS variable names so other tools can reuse it. `buildTokens` output is unchanged.
