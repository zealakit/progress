# @zealakit/progress

[English](https://github.com/zealakit/progress/blob/main/packages/core/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/core/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/core/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Lõi headless không phụ thuộc framework cho `ProgressBar`, `ProgressCircle` và `Stepper` — state machine TypeScript thuần, tính toán hình học vòng SVG, prop getter chuẩn ARIA và helper gắn DOM (`@zealakit/progress/attach`).

> **Note** Yêu cầu `@zealakit/ui-engine` (`^1.0.0-beta.2`) dạng peer dependency.

## Cài đặt

```bash
pnpm add @zealakit/ui-engine @zealakit/progress
```

## Bắt đầu nhanh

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

| Subpath | Mục đích |
| --- | --- |
| `@zealakit/progress` | Controller thuần không phụ thuộc DOM, reducer, chuẩn hóa giá trị và prop getter |
| `@zealakit/progress/attach` | Hàm gắn DOM trình duyệt (`attachProgressBar`, `attachProgressCircle`, `attachStepper`) |

## Giấy phép

MIT © Zealakit
