# @zealakit/progress

[English](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

面向 `ProgressBar`、`ProgressCircle` 与 `Stepper` 的无框架核心内核——纯 TypeScript 状态机、径向 SVG 几何、ARIA prop getters 与 DOM 绑定辅助（`@zealakit/progress/attach`）。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.3`）作为 peer dependency 安装。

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
| `@zealakit/progress` | 纯无 DOM 的控制器、reducer、数值归一化与 prop getters |
| `@zealakit/progress/attach` | 浏览器 DOM 绑定器（`attachProgressBar`、`attachProgressCircle`、`attachStepper`） |

## License

MIT © Zealakit
