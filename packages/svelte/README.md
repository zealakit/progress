# @zealakit/progress-svelte

[English](https://github.com/zealakit/progress/blob/main/packages/svelte/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/svelte/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/svelte/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Accessible, headless `ProgressBar`, `ProgressCircle`, and `Stepper` components built with Svelte 5 runes.

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.2`) and `@zealakit/progress` as peer dependencies.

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

| Hook | Where | Purpose |
| --- | --- | --- |
| `data-slot` | All parts | Target `progress-bar-*`, `progress-circle-ring`, `stepper-*` in CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Determinate fill percentage (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## License

MIT © Zealakit
