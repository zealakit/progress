# @zealakit/progress-vue

[English](https://github.com/zealakit/progress/blob/main/packages/vue/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/vue/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/vue/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

适用于 Vue 3.5+ 的无样式、无障碍 `ProgressBar`、`ProgressCircle` 与 `Stepper` 组件。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）和 `@zealakit/progress` 作为 peer dependency 安装。

## 安装

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vue
```

## 快速开始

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

## 样式钩子

| 钩子 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot` | 所有子部件 | 在 CSS 中选择 `progress-bar-*`、`progress-circle-ring`、`stepper-*` |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`、`"complete"`、`"indeterminate"`、`"active"`、`"completed"`、`"upcoming"`、`"error"`、`"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | 确定态填充百分比（`0%`–`100%`） |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`、`--progress-circle-circumference`、`--progress-circle-dashoffset` |

## 许可证

MIT © Zealakit
