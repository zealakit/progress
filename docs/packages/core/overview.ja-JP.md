# @zealakit/progress

[English](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

`ProgressBar`、`ProgressCircle`、`Stepper` 向けのフレームワーク非依存ヘッドレスコア — 純粋な TypeScript 状態機械、放射 SVG ジオメトリ、ARIA prop getters、DOM アタッチ補助（`@zealakit/progress/attach`）を提供します。

> **Note** `@zealakit/ui-engine`（`^1.0.0-beta.2`）が peer dependency として必要です。

## Installation

```bash
pnpm add @zealakit/ui-engine @zealakit/progress
```

## Quick Start

```ts
import {
  createProgressBarController,
  createProgressCircleController,
  createStepperController,
} from "@zealakit/progress";

const circle = createProgressCircleController({
  defaultValue: 65,
  size: 48,
  strokeWidth: 4,
});

circle.getRootProps();      // role="progressbar", aria-valuenow="65", --progress-circle-*
circle.getRingProps();      // data-slot="progress-circle-ring", viewBox="0 0 48 48"
circle.getTrackProps();     // cx, cy, r, stroke-width
circle.getIndicatorProps(); // stroke-dasharray, stroke-dashoffset
```

## Subpath Exports

| Subpath | 用途 |
| --- | --- |
| `@zealakit/progress` | 純粋で DOM 非依存のコントローラー、リデューサー、値正規化、prop getters |
| `@zealakit/progress/attach` | ブラウザ DOM バインダー（`attachProgressBar`、`attachProgressCircle`、`attachStepper`） |

## License

MIT © Zealakit
