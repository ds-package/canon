---
'@canon/tokens': minor
---

Add the hand-written mobile theme entry points next to the generated tokens. SwiftUI gets `CanonTheme`, `EnvironmentValues.canonTheme`, the root `.canonTheme(tint:brand:shape:)` modifier, `CanonFonts.register()`, `.canonTextStyle(_:)`, and `.canonShadow(_:in:)`. Compose gets the `CanonTheme(darkTheme, tint, brand, shape)` composable with the `CanonTheme.colors` and `CanonTheme.radius` accessors, and `Modifier.canonShadow(layers, shape)`. Both platforms bundle the unmodified Pretendard 1.3.9 static OTFs (Regular, Medium, SemiBold, Bold) with the SIL OFL 1.1 license, and the generated Kotlin `CanonTypography` styles now set `fontFamily` to the bundled Pretendard. The npm `buildTokens` output is unchanged.
