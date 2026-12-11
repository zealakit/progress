# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Доступные headless-примитивы индикаторов прогресса и пошаговых процессов без зависимостей для современных UI.

**Progress** включает три независимых примитива:

- **ProgressBar** — линейный индикатор детерминированного и недетерминированного прогресса
- **ProgressCircle** — радиальное SVG-кольцо прогресса (`ProgressCircle.Ring` / `ProgressCircleRing`) для метрик и состояния загрузки
- **Stepper** — линейный и нелинейный многошаговый процесс с клавиатурной навигацией и пропуском отключённых шагов

Только поведение, нормализация значений и доступность WAI-ARIA — без цветов, иконок и разметки. Оформляйте собственным CSS через `data-slot`, `data-state` и CSS-переменные `--progress-*`.

> **Note** Требует `@zealakit/ui-engine` (`^1.0.0-beta.2`) в качестве peer dependency.

## Packages

| Пакет | Фреймворк | Документация |
| --- | --- | --- |
| `@zealakit/progress` | Ядро без фреймворка / headless | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ru-RU.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.ru-RU.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ru-RU.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.ru-RU.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / статический HTML | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.ru-RU.md) |

Каждый адаптер фреймворка использует `@zealakit/progress` и `@zealakit/ui-engine` как peer dependencies.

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
