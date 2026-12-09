# @zealakit/progress-vanilla

[English](https://github.com/zealakit/progress/blob/main/packages/vanilla/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/vanilla/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/vanilla/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

适用于 `ProgressBar`、`ProgressCircle` 与 `Stepper` 的无框架 Vanilla JS / 静态 HTML 适配器。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）和 `@zealakit/progress` 作为 peer dependency 安装。

## 安装

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vanilla
```

## 快速开始

```html
<div data-progress-circle data-value="65" data-size="48" data-stroke-width="4">
  <svg data-slot="progress-circle-ring">
    <circle data-slot="progress-circle-track"></circle>
    <circle data-slot="progress-circle-indicator"></circle>
  </svg>
  <span data-slot="progress-circle-label">Upload</span>
  <span data-slot="progress-circle-value-text"></span>
</div>
```

```ts
import {
  createProgress,
  initProgressBar,
  initProgressCircle,
  initStepper,
} from "@zealakit/progress-vanilla";

// Auto-initialize declarative [data-progress-bar], [data-progress-circle], [data-stepper]
const controller = createProgress(document);

// Or initialize individual roots programmatically
const bar = initProgressBar(document.querySelector("#upload-bar")!, {
  defaultValue: 40,
});
bar.setValue(75);
```

## 许可证

MIT © Zealakit
