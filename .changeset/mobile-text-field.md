---
'@canon/tokens': minor
---

Add `CanonTextField`, `CanonFieldSize`, and `CanonTextFieldType` to the SwiftUI `CanonUI` library and the Compose `:canon-ui` module. Colors and sizes follow the React styles, `type` sets the keyboard, autocorrection, capitalization, secure entry, and search IME action, `required` adds a `Required` phrase to the accessible name without a visible mark, the focused field draws the React focus border and outline, and tapping the label focuses the field. Native focus and text input modifiers reach the inner input. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
