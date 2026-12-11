# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Primitivas headless accesibles y sin dependencias para indicadores de progreso y flujos por pasos en UIs modernas.

**Progress** incluye tres primitivas independientes:

- **ProgressBar** — indicador de progreso lineal determinista e indeterminado
- **ProgressCircle** — anillo de progreso SVG radial (`ProgressCircle.Ring` / `ProgressCircleRing`) para métricas deterministas y carga indeterminada
- **Stepper** — flujo multipaso lineal y no lineal con navegación por teclado y omisión de pasos deshabilitados

Solo comportamiento, normalización de valores y accesibilidad WAI-ARIA — sin colores, iconos ni diseño visual. Aplica tu propio CSS mediante `data-slot`, `data-state` y las propiedades CSS personalizadas `--progress-*`.

> **Note** Requiere `@zealakit/ui-engine` (`^1.0.0-beta.3`) como peer dependency.

## Packages

| Paquete | Framework | Documentación |
| --- | --- | --- |
| `@zealakit/progress` | Núcleo headless sin framework | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.es-ES.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.es-ES.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.es-ES.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.es-ES.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / HTML estático | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.es-ES.md) |

Cada adaptador de framework se combina con `@zealakit/progress` y `@zealakit/ui-engine` como peer dependencies.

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
