# @zealakit/progress-vanilla

[English](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Адаптер Vanilla JS / статического HTML без фреймворков для `ProgressBar`, `ProgressCircle` и `Stepper`.

> **Note** Требует `@zealakit/ui-engine` (`^1.0.0-beta.3`) и `@zealakit/progress` в качестве peer dependencies.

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
