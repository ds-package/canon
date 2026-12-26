# @canon/react

## 0.2.0

### Minor Changes

- 28e224a: Add Link, Divider, Card, and display-only List and ListItem components.
- 9a87b5f: Add Badge, Spinner, Banner, and ToastProvider with a provider-scoped useToast hook.
- 8d77bcd: Change Button and IconButton defaults.
  - Button now defaults to `variant="secondary"` and `size="lg"` (was `primary` and `md`).
  - IconButton now defaults to `variant="secondary"` and `size="lg"` (was `quiet` and `md`).
  - IconButton no longer accepts `variant="destructive"`. Use a labeled Button for destructive actions.
  - The secondary variant now uses the neutral control fill without a border, matching Figma.
  - Variant names are unchanged. Pass `variant="primary"` for the main action in an area, and pass `size="md"` to keep the previous size.

- df1cd9a: Match the visible icon-to-label spacing of the square Button in Figma. The gap is 4px at every size, down from 8px for `xl`, `lg`, `md`, and `sm`. The `xs` gap stays at 4px.
- 4cea5ab: Add Tabs, SegmentedControl, and ToggleButton with Canon token styles and keyboard interactions.
- 561af81: Add the Preview Button and IconButton interfaces, including the 56px `xl` size, allow Canon Button to trigger Dialog, and strengthen contrast across supported interactive token states.
- b67bd16: Add Avatar, Skeleton, Breadcrumb, and Accordion with Canon token styles and accessible defaults.
- 6152ae0: Add Tag, Slider, ComboBox, and Stepper components with documentation and interactive previews.
- 561af81: Add the Preview Checkbox component with native form behavior, validation messaging, and accessible checked and indeterminate states.
- 8094f03: Add Thumbnail, Timestamp, HoverCard, and MetadataList for compact content previews and metadata.
- 9b71957: Add Field for connecting a label, description, and validation error to a form control.
- 546a905: Align tokens with Figma variables.
  - Rename semantic colors to the Figma structure: `background/default`, `surface/tinted`, `text/default|low|lowest`, `icon/default|low`, `status/{intent}/emphasis|default|low`, `control/accent`, `control/selected*`, `control/neutral`. Old names are removed without aliases.
  - Hover and pressed states on filled controls now layer `overlay/*` tokens instead of dedicated `solid-hover` and `solid-pressed` colors.
  - Rename spacing to the Figma scale (`--spacing-100` = 8px), add `--control-height-*`, `--icon-size-*`, `--border-width-*`, and follow the Figma radius steps.
  - Use the neutral gray ramp from Figma and put `gray/700` back on the ramp.
  - `@canon/react` styles use the new token names and require `@canon/tokens` 2.x.

- 1cc952f: Add size="xl" to TextField, TextArea, Select, and NumberField.
- f498a9e: Add ButtonGroup, ToggleButtonGroup, AvatarGroup, and VisuallyHidden.
- 27c809d: Add ClickableCard, SelectableCard, SelectableCardGroup, and InfoTip with keyboard and touch interactions.
- a1a5639: Add the Label/15 typography and use it for the `md` Button to match Figma.
  - Add `font.size.15`, `typography.label.15.default`, and `typography.label.15.semibold` with the `--font-size-15` and `--typography-label-15-*` CSS variables (15px, line-height 22px).
  - The `md` Button label is now 15px / 22px instead of 14px / 20px. The height stays 40px. ToggleButton `md` stays 14px.

- a5e8b52: Add Toolbar, Outline, and OverflowList components.
- 7177130: Add Table, Pagination, ProgressBar, and EmptyState for read-only data, local page navigation, task progress, and empty content.
- 561af81: Add the Preview NumberField interface with localized formatting, steppers, range constraints, form behavior, and nullable controlled values.
- 70fac7a: Add Popover, Tooltip, Menu, and MenuItem with Canon styling and React Aria interaction behavior.
- eca92ac: Add Blockquote, Code, Kbd, and StatusDot with token-based styles and semantic markup.
- a2bb5c2: Add AspectRatio, FormLayout with FormLayoutGroup, Grid, and Section for media, forms, equal-width columns, and named page regions.
- 561af81: Add the Preview RadioGroup and RadioOption components with accessible single-selection and native form behavior.
- 003477b: Increase the default corner radii and update the radius steps used by controls, cards, dialogs, popovers, feedback surfaces, and segmented controls. Match Figma’s sharp scale with 2px increments from `xs` through `3xl` and raise `4xl` by 4px.

  Remove the soft shape mode. Existing `data-shape="soft"` uses the default radii.

- 561af81: Add the Preview Select and SelectItem interfaces with accessible keyboard selection, validation messaging, and native form integration.
- 561af81: Make component state interfaces explicit and consistent.
  - Replace Select and TextField `onChange` with `onValueChange`.
  - Replace Dialog `dismissable` with `closeOnInteractOutside`.
  - Replace Dialog `keyboardDismissDisabled` with `closeOnEscape={false}`.
  - Stop accepting arbitrary React Aria props through Canon components. Button, Select, and TextField now expose a tested allowlist instead, including the form and focus integration props each component supports.
  - Allow rich React content in TextArea, NumberField, and RadioGroup labels without changing their accessible names.

- 873a55b: Align Button horizontal padding with Figma. Padding on each side increases from 16px to 20px for `xl`, from 8px to 12px for `sm`, and from 6px to 8px for `xs`. The `lg` and `md` sizes keep 16px and 12px, respectively.
- 561af81: Add the Preview Switch component with accessible setting state and native form behavior.
- b3aec54: Add `labelHidden` and `resize` to TextArea. `labelHidden` hides the label visually and keeps it as the accessible name. `resize` takes `vertical` (default) or `none`.
- 561af81: Add the Preview TextArea interface with visible labels, form behavior, validation messaging, rows, and three sizes.
- 561af81: Add the Preview TextField interface with visible labels, form behavior, validation messaging, and three sizes.
- 22133ca: Add Text, Heading, and Stack with Canon typography and spacing tokens.
- a0dc022: Breaking: rename the Text `strong` prop to `weight`.
  - `<Text strong>` becomes `<Text weight="semibold">`. `weight` accepts `'regular' | 'semibold'` and defaults to `'regular'`. There is no `strong` alias.
  - The root element sets `data-weight="semibold"` instead of `data-strong`.
  - Component styles read the `--typography-{body|label}-{size}-semibold-*` variables. Rendered size, line height, and weight (600) are unchanged.

### Patch Changes

- c39860d: Match the Figma default state for TextField, TextArea, NumberField, Select, and ComboBox: the control is filled with `control/neutral` and has no border. Hover adds `overlay/hover` instead of a stronger border. Selected and invalid borders and the focus ring are unchanged. Read-only now looks the same as the default state, as in Figma. A disabled Select shows its placeholder in `text/disabled`.
- a5123dc: Expose token sources and the shared Canon builder so ejected tokens retain the public CSS names and theme selectors. Resolve tokens from the consumer project, preserve existing files on repeated CLI runs, and use current brand tokens in initialization guidance.

  Rebuild token and TypeScript outputs during development, validate public token references, and verify packed consumers before publishing. Theme attributes are supported on the document root.

  Support importing Canon components from Next.js server pages and resolve React declarations for both CommonJS and ESM consumers. Re-running `canon eject` upgrades the unmodified legacy build script to preserve existing app CSS. Custom build scripts and token sources keep their contents.

  Use a Phosphor release with a working CommonJS entry for Node versions that cannot load ESM through `require()`.

- b3aec54: Align the Checkbox and Switch description and the Checkbox error message with the start of the label next to the control.
- a4b3ced: Add the shared gray/975 color and use it for the dark raised surface. Render Dialog panels on the shared raised surface without a box shadow.
- f3dde40: Switch the default brand palette from blue to Gray. Primary Button and IconButton use a near-black fill in light mode and a light Gray fill in dark mode. Override brand 1000 for the light primary fill and brand 400 for the dark primary fill. Brand 600 still drives light links and focus rings. The CLI starter comment shows the new override points.
- 151822f: Keep IconButton square at every size by removing shared Button padding. Existing heights and both corner shapes are preserved.
- bb9bc47: Show the keyboard focus ring on TextField, TextArea, ComboBox, and NumberField inputs, alongside the selected border, to match Figma.
- b45fcfa: Render input labels (Field, TextField, TextArea, Select, NumberField, ComboBox, Slider, RadioGroup) as Label/14 Medium instead of Label/14 SemiBold to match Figma.
- 9a87b5f: Add primitive durations, easing curves, and semantic motion tokens. Use semantic motion for Switch and Dialog, and share a continuous rotation for Button loading and Spinner.
- 8442ef6: Ship component styles alongside their implementations while preserving the public React and CSS entry points.
- be87bbd: Document component selection guidance and constraints as JSDoc in the published type declarations. For components with a doc, the `### 언제 쓰나` and `### 쓰지 않는 경우` sections are generated from the `## 선택` section of `docs/components/<component>.md`, between `<!-- canon:selection -->` markers, so editors and agents read the same guidance as the docs site. Button and IconButton have these sections today.
- ec862d7: Draw the SelectableCard keyboard focus ring outside the card, with the same gap as inputs, so the selected border stays visible.
- bd39677: Render the SelectableCard title with the Label/14 SemiBold typography (14px, line-height 20px, weight 600) to match Figma. It had no typography rule and inherited the size, line height, and weight 400 from its surroundings.
- da6fa7c: Add corner smoothing tokens and use them to approximate Figma's smoothed corners on square React components in supporting browsers.
- db14233: Keep Toast above open Select lists.
- fe97fc2: Add selected border colors and the 5xl radius, and use 1px focus, selected, and strong border widths. Align the Dialog header, close target, and footer gap with Figma.

  Use blue keyboard focus rings and separate them from the selected border on active inputs and open Select triggers.

- Updated dependencies [db455ba]
- Updated dependencies [a4b3ced]
- Updated dependencies [f3dde40]
- Updated dependencies [a1a5639]
- Updated dependencies [91853ee]
- Updated dependencies [91853ee]
- Updated dependencies [91853ee]
- Updated dependencies [91853ee]
- Updated dependencies [91853ee]
- Updated dependencies [91853ee]
- Updated dependencies [9a87b5f]
- Updated dependencies [003477b]
- Updated dependencies [da6fa7c]
- Updated dependencies [fe97fc2]
- Updated dependencies [a0dc022]
  - @canon/tokens@3.0.0

## 0.1.0

### Minor Changes

- eb4e717: Add the first Canon React package with Dialog parts built on React Aria Components.
