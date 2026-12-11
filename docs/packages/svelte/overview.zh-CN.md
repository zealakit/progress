# @zealakit/progress-svelte

[English](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

基于 Svelte 5 runes 构建的无障碍、无样式 `ProgressBar`、`ProgressCircle` 与 `Stepper` 组件。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）与 `@zealakit/progress` 作为 peer dependencies 安装。

## Installation

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-svelte
```

## Quick Start

```svelte
<script lang="ts">
  import {
    ProgressCircle,
    ProgressCircleRing,
    ProgressCircleTrack,
    ProgressCircleIndicator,
  } from "@zealakit/progress-svelte";
</script>

<ProgressCircle value={65} size={48} strokeWidth={4} aria-label="Upload">
  <ProgressCircleRing>
    <ProgressCircleTrack />
    <ProgressCircleIndicator />
  </ProgressCircleRing>
</ProgressCircle>
```

## Styling Hooks

| Hook | 位置 | 用途 |
| --- | --- | --- |
| `data-slot` | 所有部件 | 在 CSS 中定位 `progress-bar-*`、`progress-circle-ring`、`stepper-*` |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | 确定态填充百分比（`0%`–`100%`） |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## License

MIT © Zealakit
