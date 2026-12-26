---
'@canon/tokens': minor
---

Add the first mobile components, `CanonButton` and `CanonIconButton`, in the new SwiftUI `CanonUI` library product and the Compose `:canon-ui` module (package `canon.ui`). `CanonButton` takes `variant` (`primary`, `secondary`, `quiet`, `destructive`) and `CanonIconButton` takes `CanonIconButtonVariant` without `destructive`, both defaulting to `secondary` and `lg` with the same colors as the React styles, `control.height` visible heights with a 44pt / 48dp touch target, pressed overlays, pending with a Canon spinner and an accessibility value or state description, and Dynamic Type and font scale growth. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
