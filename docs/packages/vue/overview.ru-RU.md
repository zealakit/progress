# @zealakit/progress-vue

[English](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Доступные headless-компоненты `ProgressBar`, `ProgressCircle` и `Stepper` для Vue 3.5+.

> **Note** Требует `@zealakit/ui-engine` (`^1.0.0-beta.3`) и `@zealakit/progress` в качестве peer dependencies.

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

| Хук | Где | Назначение |
| --- | --- | --- |
| `data-slot` | Все части | Выбор `progress-bar-*`, `progress-circle-ring`, `stepper-*` в CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Процент заполнения в определённом режиме (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## License

MIT © Zealakit
