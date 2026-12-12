# @zealakit/progress-vue

[English](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

适用于 Vue 3.5+ 的无障碍、无样式 `ProgressBar`、`ProgressCircle` 与 `Stepper` 组件。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.3`）与 `@zealakit/progress` 作为 peer dependencies 安装。

## Installation

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vue
```

## Quick Start

```vue
<script setup lang="ts">
import {
  ProgressCircle,
  ProgressCircleRing,
  ProgressCircleTrack,
  ProgressCircleIndicator,
} from "@zealakit/progress-vue";
</script>

<template>
  <ProgressCircle :value="65" :size="48" :stroke-width="4" aria-label="Upload">
    <ProgressCircleRing>
      <ProgressCircleTrack />
      <ProgressCircleIndicator />
    </ProgressCircleRing>
  </ProgressCircle>
</template>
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
