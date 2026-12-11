# Agent instructions (Progress)

This repo is a **pnpm monorepo** of headless progress and workflow primitives (`ProgressBar`, `ProgressCircle`, `Stepper`) for Vanilla JS, React, Vue 3, and Svelte 5. Framework-free math, geometry, state machines, and prop getters live in `packages/core` (`@zealakit/progress`), while private DOM helpers live in `packages/core/src/dom/` and are consumed by adapters through `@zealakit/progress/attach`.

`.agents/` is the single source of truth for repository-specific AI instructions: `AGENTS.md`, `CLAUDE.md`, and `.cursor/` are symlinks into it.

## Hard boundaries

- **Peer-only `@zealakit/ui-engine` (`NS1`, `X23`):** All 5 packages declare `"dependencies": {}` and `"@zealakit/ui-engine": "^1.0.0-beta.2"` in `peerDependencies` and `devDependencies`. Import only from public entries (`.`, `./keyboard`, `./pointer`)—never `/internal`.
- **Component isolation (`X36`):** Never import, bundle, or reference any sibling `@zealakit/*` UI component package.
- **Private DOM boundary (`NQ6`, `G4`):** `packages/core/src/dom/` must never appear in `package.json` `exports` or `files`. `packages/core/src/index.ts` must pass `tsconfig.pure.json` (`lib: ["ES2022"]`, zero DOM globals).
- **Headless:** Zero visual CSS files, themes, colors, keyframes, or SVG icons. CSS custom properties (`--progress-*`, `--progress-circle-*`) are written only via typed style objects (React/Vue/Svelte) or `element.style.setProperty()` / `removeProperty()` (Vanilla/DOM attach)—never `setAttribute("style", ...)` or `.style.cssText` (`NS3`).
- **SSR safety:** Never access `window`, `document`, `navigator`, or `matchMedia` during module evaluation or initial component render.
- **TypeScript:** `type` aliases, not `interface`; `import type` for type-only imports; ESM with explicit `.js` relative specifiers; `exactOptionalPropertyTypes: true` in adapters.
- **Naming (`X30`):** All code files and folders are `kebab-case`.
- **Vue & Svelte:** `packages/vue/src/` contains strictly `.ts` files (`defineComponent` + `h()`), zero `.vue` files. `packages/svelte/src/` uses Svelte 5 runes (`$props`, `$bindable`, `$state`, `$derived`, `$effect`) compiled with `svelte-package`.
- **Tests:** `node --test` + `happy-dom` against built `dist/`.
- **Documentation (`9` locales):** Root `README.md` is a short overview at root `README.md`; 9-locale overviews live in `docs/overview/overview.<locale>.md` and `docs/packages/<pkg>/overview.<locale>.md`; specs live in `docs/specs/{brd,spec}/<name>.<locale>.md` (indexed by `docs/specs/README.md`); `packages/<pkg>/README.md` is a concise real English npm card. Never hard-wrap paragraphs (`.oxfmtrc.json` sets `"proseWrap": "never"`). Verify with `pnpm readme:check`.
