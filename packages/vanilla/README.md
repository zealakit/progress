# @zealakit/progress-vanilla

[English](https://github.com/zealakit/progress/blob/main/packages/vanilla/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/vanilla/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/vanilla/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Zero-framework Vanilla JS / static HTML adapter for `ProgressBar`, `ProgressCircle`, and `Stepper`.

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.2`) and `@zealakit/progress` as peer dependencies.

## Installation

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vanilla
```

## Quick Start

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

## License

MIT © Zealakit
