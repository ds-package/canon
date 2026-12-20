---
"@canon/cli": patch
"@canon/react": patch
---

Expose token sources and the shared Canon builder so ejected tokens retain the public CSS names and theme selectors. Resolve tokens from the consumer project, preserve existing files on repeated CLI runs, and use current brand tokens in initialization guidance.

Rebuild token and TypeScript outputs during development, validate public token references, and verify packed consumers before publishing. Theme attributes are supported on the document root.

Support importing Canon components from Next.js server pages and resolve React declarations for both CommonJS and ESM consumers. Re-running `canon eject` upgrades the unmodified legacy build script to preserve existing app CSS. Custom build scripts and token sources keep their contents.

Use a Phosphor release with a working CommonJS entry for Node versions that cannot load ESM through `require()`.
