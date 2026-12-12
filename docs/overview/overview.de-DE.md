# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Barrierefreie, abhängigkeitsfreie Headless-Primitives für Fortschrittsanzeigen und Stepper in modernen UIs.

**Progress** bietet drei unabhängige Primitives:

- **ProgressBar** — lineare determinierte und indeterminierte Fortschrittsanzeige
- **ProgressCircle** — radialer SVG-Fortschrittsring (`ProgressCircle.Ring` / `ProgressCircleRing`) für determinierte Messwerte und indeterminiertes Laden
- **Stepper** — linearer und nicht-linearer mehrstufiger Workflow mit Tastaturnavigation und Überspringen deaktivierter Schritte

Nur Verhalten, Wertnormalisierung und WAI-ARIA-Barrierefreiheit — keine Farben, Icons oder Layouts. Styling über eigenes CSS via `data-slot`, `data-state` und `--progress-*` CSS Custom Properties.

> **Note** Benötigt `@zealakit/ui-engine` (`^1.0.0-beta.3`) als Peer Dependency.

## Packages

| Paket | Framework | Dokumentation |
| --- | --- | --- |
| `@zealakit/progress` | Framework-freier Core / Headless | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.de-DE.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.de-DE.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.de-DE.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.de-DE.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / statisches HTML | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.de-DE.md) |

Jeder Framework-Adapter nutzt `@zealakit/progress` und `@zealakit/ui-engine` als Peer Dependencies.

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
