---
"@canon/tokens": major
"@canon/react": patch
---

Increase the default corner radii and update the radius steps used by controls, cards, dialogs, popovers, and segmented controls. Keep the sharp token values. Components that use a different radius step also change in sharp mode.

Remove the soft shape mode. Existing `data-shape="soft"` uses the default radii. React supports tokens 3.x as well as the existing 2.x peer range.
