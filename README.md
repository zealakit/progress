# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Accessible, zero-dependency headless progress indicators and stepper primitives for modern UIs.

**Progress** ships three independent primitives:

- **ProgressBar** — linear determinate and indeterminate progress indicator
- **ProgressCircle** — radial SVG progress ring (`ProgressCircle.Ring` / `ProgressCircleRing`) for determinate metrics and indeterminate loading
- **Stepper** — linear and non-linear multi-step workflow with keyboard navigation and disabled-step skipping

Behavior, value normalization, and WAI-ARIA accessibility only — no colors, icons, or layout. Style with your own CSS via `data-slot`, `data-state`, and `--progress-*` CSS custom properties.

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.2`) as a peer dependency.

## Packages

| Package | Framework | Documentation |
| --- | --- | --- |
| `@zealakit/progress` | Framework-free core / headless | [packages/core/README.md](https://github.com/zealakit/progress/blob/main/packages/core/README.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [packages/react/README.md](https://github.com/zealakit/progress/blob/main/packages/react/README.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [packages/vue/README.md](https://github.com/zealakit/progress/blob/main/packages/vue/README.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [packages/svelte/README.md](https://github.com/zealakit/progress/blob/main/packages/svelte/README.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / static HTML | [packages/vanilla/README.md](https://github.com/zealakit/progress/blob/main/packages/vanilla/README.md) |

Each framework adapter pairs with `@zealakit/progress` and `@zealakit/ui-engine` as peer dependencies.

## Installation

```bash
# React
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react

# Vue 3
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vue

# Svelte 5
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-svelte

# Vanilla JS
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vanilla

# Headless core only
pnpm add @zealakit/ui-engine @zealakit/progress
```

## Examples

```bash
pnpm install
pnpm build

pnpm dev:react
pnpm dev:vue
pnpm dev:svelte
pnpm dev:vanilla
pnpm dev:nextjs
```

## License

MIT © Zealakit
