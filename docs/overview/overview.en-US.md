# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Accessible, zero-dependency headless progress indicators and stepper primitives for modern UIs.

**Progress** ships three independent primitives:

- **ProgressBar** — linear determinate and indeterminate progress indicator
- **ProgressCircle** — radial SVG progress ring (`ProgressCircle.Ring` / `ProgressCircleRing`) for determinate metrics and indeterminate loading
- **Stepper** — linear and non-linear multi-step workflow with keyboard navigation and disabled-step skipping

Behavior, value normalization, and WAI-ARIA accessibility only — no colors, icons, or layout. Style with your own CSS via `data-slot`, `data-state`, and `--progress-*` CSS custom properties.

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.3`) as a peer dependency.

## Packages

| Package | Framework | Documentation |
| --- | --- | --- |
| `@zealakit/progress` | Framework-free core / headless | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.en-US.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.en-US.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.en-US.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.en-US.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / static HTML | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.en-US.md) |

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
