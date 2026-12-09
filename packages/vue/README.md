# @zealakit/progress-vue

[English](https://github.com/zealakit/progress/blob/main/packages/vue/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/vue/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/vue/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Accessible, headless `ProgressBar`, `ProgressCircle`, and `Stepper` components for Vue 3.5+.

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.2`) and `@zealakit/progress` as peer dependencies.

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

| Hook | Where | Purpose |
| --- | --- | --- |
| `data-slot` | All parts | Target `progress-bar-*`, `progress-circle-ring`, `stepper-*` in CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Determinate fill percentage (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## License

MIT © Zealakit
