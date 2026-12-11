# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

面向现代 UI 的无样式、零依赖、无障碍进度指示器与步骤条原语。

**Progress** 提供三个独立原语：

- **ProgressBar** — 线性确定态与不确定态进度条
- **ProgressCircle** — 环形 SVG 进度指示器（`ProgressCircle.Ring` / `ProgressCircleRing`），适用于度量指标与加载状态
- **Stepper** — 支持线性与非线性流程、键盘导航及跳过禁用步骤的多步骤引导器

仅负责状态机、数值归一化与 WAI-ARIA 无障碍语义——不包含颜色、图标或布局样式。可通过 `data-slot`、`data-state` 和 `--progress-*` CSS 变量自由定制样式。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）作为 peer dependency 安装。

## Packages

| 包名 | 框架 | 文档 |
| --- | --- | --- |
| `@zealakit/progress` | 无框架核心 / Headless | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.zh-CN.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.zh-CN.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.zh-CN.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.zh-CN.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / 静态 HTML | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.zh-CN.md) |

每个框架适配器均以 `@zealakit/progress` 与 `@zealakit/ui-engine` 作为 peer dependency。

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
