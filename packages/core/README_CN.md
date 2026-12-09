# @zealakit/progress

[English](https://github.com/zealakit/progress/blob/main/packages/core/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/core/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/core/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

适用于 `ProgressBar`、`ProgressCircle` 与 `Stepper` 的无框架核心内核——纯 TypeScript 状态机、环形 SVG 几何计算、ARIA prop getter 以及浏览器 DOM 绑定工具（`@zealakit/progress/attach`）。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）作为 peer dependency 安装。

## 安装

```bash
pnpm add @zealakit/ui-engine @zealakit/progress
```

## 快速开始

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

## 子路径导出

| 子路径 | 用途 |
| --- | --- |
| `@zealakit/progress` | 纯净无 DOM 控制器、reducer、数值归一化与 prop getter |
| `@zealakit/progress/attach` | 浏览器 DOM 绑定器（`attachProgressBar`、`attachProgressCircle`、`attachStepper`） |

## 许可证

MIT © Zealakit
