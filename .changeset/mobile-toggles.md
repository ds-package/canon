---
'@canon/tokens': minor
---

Add `CanonCheckbox`, `CanonSwitch`, and `CanonValidation` to the SwiftUI `CanonUI` library and the Compose `:canon-ui` module. Colors and sizes follow the React styles, the checkbox marks use the unmodified Phosphor bold `check` and `minus` paths (MIT, bundled with its license), `required` adds a `Required` phrase for assistive technology without a visible mark, and the whole control is one touch target of at least 44pt / 48dp. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
