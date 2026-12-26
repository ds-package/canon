# @canon/tokens

## 3.0.0

### Major Changes

- 003477b: Increase the default corner radii and update the radius steps used by controls, cards, dialogs, popovers, feedback surfaces, and segmented controls. Match Figma’s sharp scale with 2px increments from `xs` through `3xl` and raise `4xl` by 4px.

  Remove the soft shape mode. Existing `data-shape="soft"` uses the default radii.

- a0dc022: Rename the emphasized Body and Label typography tokens from `strong` to `semibold`.
  - Add `typography.{body|label}.{size}.semibold` and the `--typography-{body|label}-{size}-semibold-*` CSS variables. Values are unchanged (weight 600).
  - Breaking: remove `typography.{body|label}.{size}.strong` and the `--typography-{body|label}-{size}-strong-*` variables. Use the `semibold` names.

### Minor Changes

- a4b3ced: Add the shared gray/975 color and use it for the dark raised surface. Render Dialog panels on the shared raised surface without a box shadow.
- f3dde40: Switch the default brand palette from blue to Gray. Primary Button and IconButton use a near-black fill in light mode and a light Gray fill in dark mode. Override brand 1000 for the light primary fill and brand 400 for the dark primary fill. Brand 600 still drives light links and focus rings. The CLI starter comment shows the new override points.
- a1a5639: Add the Label/15 typography and use it for the `md` Button to match Figma.
  - Add `font.size.15`, `typography.label.15.default`, and `typography.label.15.semibold` with the `--font-size-15` and `--typography-label-15-*` CSS variables (15px, line-height 22px).
  - The `md` Button label is now 15px / 22px instead of 14px / 20px. The height stays 40px. ToggleButton `md` stays 14px.

- 91853ee: Add the first mobile components, `CanonButton` and `CanonIconButton`, in the new SwiftUI `CanonUI` library product and the Compose `:canon-ui` module (package `canon.ui`). `CanonButton` takes `variant` (`primary`, `secondary`, `quiet`, `destructive`) and `CanonIconButton` takes `CanonIconButtonVariant` without `destructive`, both defaulting to `secondary` and `lg` with the same colors as the React styles, `control.height` visible heights with a 44pt / 48dp touch target, pressed overlays, pending with a Canon spinner and an accessibility value or state description, and Dynamic Type and font scale growth. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
- 91853ee: Generate the component dimension tokens for mobile. `control.height`, `icon.size`, and `border.width` are now public `CanonControl`, `CanonIcon`, and `CanonBorder` members in Swift (pt) and Kotlin (dp), following the same naming rule as the other mobile groups. The npm `buildTokens` output is unchanged.
- 91853ee: Add `CanonTextField`, `CanonFieldSize`, and `CanonTextFieldType` to the SwiftUI `CanonUI` library and the Compose `:canon-ui` module. Colors and sizes follow the React styles, `type` sets the keyboard, autocorrection, capitalization, secure entry, and search IME action, `required` adds a `Required` phrase to the accessible name without a visible mark, the focused field draws the React focus border and outline, and tapping the label focuses the field. Native focus and text input modifiers reach the inner input. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
- 91853ee: Add the hand-written mobile theme entry points next to the generated tokens. SwiftUI gets `CanonTheme`, `EnvironmentValues.canonTheme`, the root `.canonTheme(tint:brand:shape:)` modifier, `CanonFonts.register()`, `.canonTextStyle(_:)`, and `.canonShadow(_:in:)`. Compose gets the `CanonTheme(darkTheme, tint, brand, shape)` composable with the `CanonTheme.colors` and `CanonTheme.radius` accessors, and `Modifier.canonShadow(layers, shape)`. Both platforms bundle the unmodified Pretendard 1.3.9 static OTFs (Regular, Medium, SemiBold, Bold) with the SIL OFL 1.1 license, and the generated Kotlin `CanonTypography` styles now set `fontFamily` to the bundled Pretendard. The npm `buildTokens` output is unchanged.
- 91853ee: Add `CanonCheckbox`, `CanonSwitch`, and `CanonValidation` to the SwiftUI `CanonUI` library and the Compose `:canon-ui` module. Colors and sizes follow the React styles, the checkbox marks use the unmodified Phosphor bold `check` and `minus` paths (MIT, bundled with its license), `required` adds a `Required` phrase for assistive technology without a visible mark, and the whole control is one touch target of at least 44pt / 48dp. Mobile distribution has no separate version yet, so this change is recorded with `@canon/tokens`.
- 91853ee: Export `cssPath`, `toKebab`, and `AXES` from `@canon/tokens/build`. The mobile token generator reuses `cssPath` and `AXES` for the CSS naming rule and theme axis defaults, and `toKebab` exposes the kebab-case rule of CSS variable names so other tools can reuse it. `buildTokens` output is unchanged.
- 9a87b5f: Add primitive durations, easing curves, and semantic motion tokens. Use semantic motion for Switch and Dialog, and share a continuous rotation for Button loading and Spinner.
- da6fa7c: Add corner smoothing tokens and use them to approximate Figma's smoothed corners on square React components in supporting browsers.
- fe97fc2: Add selected border colors and the 5xl radius, and use 1px focus, selected, and strong border widths. Align the Dialog header, close target, and footer gap with Figma.

  Use blue keyboard focus rings and separate them from the selected border on active inputs and open Select triggers.

### Patch Changes

- db455ba: Lighten the dark-mode `border/focus` token from `blue/500` to `blue/300` so the keyboard focus ring keeps at least 3:1 contrast on every dark surface, including `surface/overlay`.

## 2.0.0

### Major Changes

- 546a905: Align tokens with Figma variables.
  - Rename semantic colors to the Figma structure: `background/default`, `surface/tinted`, `text/default|low|lowest`, `icon/default|low`, `status/{intent}/emphasis|default|low`, `control/accent`, `control/selected*`, `control/neutral`. Old names are removed without aliases.
  - Hover and pressed states on filled controls now layer `overlay/*` tokens instead of dedicated `solid-hover` and `solid-pressed` colors.
  - Rename spacing to the Figma scale (`--spacing-100` = 8px), add `--control-height-*`, `--icon-size-*`, `--border-width-*`, and follow the Figma radius steps.
  - Use the neutral gray ramp from Figma and put `gray/700` back on the ramp.
  - `@canon/react` styles use the new token names and require `@canon/tokens` 2.x.

### Patch Changes

- 561af81: Add the Preview Button and IconButton interfaces, including the 56px `xl` size and its 14px default-shape radius, allow Canon Button to trigger Dialog, and strengthen contrast across supported interactive token states.
- a5123dc: Expose token sources and the shared Canon builder so ejected tokens retain the public CSS names and theme selectors. Resolve tokens from the consumer project, preserve existing files on repeated CLI runs, and use current brand tokens in initialization guidance.

  Rebuild token and TypeScript outputs during development, validate public token references, and verify packed consumers before publishing. Theme attributes are supported on the document root.

- Resolve token declarations for both CommonJS and ESM consumers.

## 1.0.0

### Major Changes

- a6ca9d7: Add theme axes that vary independently of the light/dark scheme, mirroring the Figma variable collections.
  - `tint` (`data-tint="warm"`): warm surfaces and borders with cool ink, referenced from Dawn.
  - `brand` (`data-brand`): brand ramp `--brand-*` and `--semantic-accent-*`; `text.link` and `border.focus` now follow the brand. Default is blue, so nothing changes visually.
  - `shape` (`data-shape="sharp" | "soft"`): swaps the `--radius-*` scale. Adds `--radius-xs`.
  - `radius.json` is replaced by `shape.json`; `--radius-*` names are unchanged.
  - `canon eject` copies the new token files (`tint.json`, `brand.json`, `shape.json`).

  Restructure semantic colors by layer: `background` (page), `surface` (cards, callouts), `control` (UI fills). Breaking, no aliases.
  - `surface/body` -> `background/base`, `surface/inverse` -> `background/inverse`.
  - `status/*/subtle` -> `surface/{informative,positive,notice,negative}`, `accent/subtle` -> `surface/accent`.
  - `neutral/*`, `accent/{solid*,on-solid}`, `status/*/{solid*,on-solid}` -> `control/{neutral,accent,informative,positive,notice,negative}/*`.
  - Adds `control/disabled`. `status/*` and `accent` keep only `text` and `border`.
  - `tint` keys follow: `tint.*.background.base`, `tint.*.control.neutral.*`.
  - Dark `surface/overlay` moves from gray/950 to gray/900 so the dark layers step up one tone each: default 1000, raised 950, overlay 900.
  - Adds `text/placeholder` (gray/700 light, gray/600 dark) and `text/helper` (gray/700 light, gray/500 dark). They reference primitives directly, so they do not vary with `data-tint`.
  - Adds the 13px step: `--font-size-13` and the `Body/13`, `Body/13 Strong`, `Label/13`, `Label/13 Strong` typography tokens (line-height 20px for Body, 18px for Label).

### Patch Changes

- 3dcb13d: Include raw token sources in the published tokens package and resolve them from the consuming project when running `canon eject`.

  Add a package-consumption smoke test for the ESM, CJS, CSS, and CLI entry points.
