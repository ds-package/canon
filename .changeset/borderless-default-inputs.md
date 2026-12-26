---
"@canon/react": patch
---

Match the Figma default state for TextField, TextArea, NumberField, Select, and ComboBox: the control is filled with `control/neutral` and has no border. Hover adds `overlay/hover` instead of a stronger border. Selected and invalid borders and the focus ring are unchanged. Read-only now looks the same as the default state, as in Figma. A disabled Select shows its placeholder in `text/disabled`.
