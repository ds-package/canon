# @canon/cli

## 0.1.2

### Patch Changes

- a5123dc: Expose token sources and the shared Canon builder so ejected tokens retain the public CSS names and theme selectors. Resolve tokens from the consumer project, preserve existing files on repeated CLI runs, and use current brand tokens in initialization guidance.

  Rebuild token and TypeScript outputs during development, validate public token references, and verify packed consumers before publishing. Theme attributes are supported on the document root.

  Support importing Canon components from Next.js server pages and resolve React declarations for both CommonJS and ESM consumers. Re-running `canon eject` upgrades the unmodified legacy build script to preserve existing app CSS. Custom build scripts and token sources keep their contents.

  Use a Phosphor release with a working CommonJS entry for Node versions that cannot load ESM through `require()`.

- f3dde40: Switch the default brand palette from blue to Gray. Primary Button and IconButton use a near-black fill in light mode and a light Gray fill in dark mode. Override brand 1000 for the light primary fill and brand 400 for the dark primary fill. Brand 600 still drives light links and focus rings. The CLI starter comment shows the new override points.

## 0.1.1

### Patch Changes

- 3dcb13d: Resolve `@canon/tokens` from the consuming project when running `canon eject`.

- a6ca9d7: Copy `tint.json`, `brand.json`, and `shape.json` from `canon eject`, replacing `radius.json` with `shape.json`.
