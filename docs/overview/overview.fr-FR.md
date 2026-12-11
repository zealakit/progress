# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Primitives headless accessibles et sans dépendances pour indicateurs de progression et parcours par étapes dans les interfaces modernes.

**Progress** fournit trois primitives indépendantes :

- **ProgressBar** — indicateur de progression linéaire déterminé et indéterminé
- **ProgressCircle** — anneau de progression SVG radial (`ProgressCircle.Ring` / `ProgressCircleRing`) pour les métriques déterminées et le chargement indéterminé
- **Stepper** — workflow multi-étapes linéaire et non linéaire avec navigation au clavier et saut des étapes désactivées

Uniquement le comportement, la normalisation des valeurs et l'accessibilité WAI-ARIA — sans couleurs, icônes ni mise en page. Appliquez votre propre CSS via `data-slot`, `data-state` et les propriétés CSS personnalisées `--progress-*`.

> **Note** Nécessite `@zealakit/ui-engine` (`^1.0.0-beta.2`) comme peer dependency.

## Packages

| Package | Framework | Documentation |
| --- | --- | --- |
| `@zealakit/progress` | Cœur headless sans framework | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.fr-FR.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.fr-FR.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.fr-FR.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.fr-FR.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / HTML statique | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.fr-FR.md) |

Chaque adaptateur de framework s'associe avec `@zealakit/progress` et `@zealakit/ui-engine` en tant que peer dependencies.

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
