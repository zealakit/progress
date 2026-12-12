# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Bộ primitive headless, không phụ thuộc và chuẩn trợ năng cho thanh tiến trình và quy trình nhiều bước trên các framework UI hiện đại.

**Progress** cung cấp ba primitive độc lập:

- **ProgressBar** — thanh tiến trình tuyến tính hỗ trợ chế độ xác định (determinate) và không xác định (indeterminate)
- **ProgressCircle** — vòng tiến trình SVG (`ProgressCircle.Ring` / `ProgressCircleRing`) cho chỉ số phần trăm và trạng thái đang tải
- **Stepper** — quy trình nhiều bước tuyến tính hoặc phi tuyến tính với điều hướng bàn phím và tự bỏ qua bước bị vô hiệu hóa

Chỉ tập trung vào hành vi, chuẩn hóa giá trị và trợ năng WAI-ARIA — không áp đặt màu sắc, biểu tượng hay bố cục. Tự do tạo kiểu bằng CSS qua `data-slot`, `data-state` và các biến CSS `--progress-*`.

> **Note** Yêu cầu `@zealakit/ui-engine` (`^1.0.0-beta.3`) dạng peer dependency.

## Packages

| Gói | Framework | Tài liệu |
| --- | --- | --- |
| `@zealakit/progress` | Lõi headless không phụ thuộc framework | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.vi-VN.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.vi-VN.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.vi-VN.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.vi-VN.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / HTML tĩnh | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.vi-VN.md) |

Mỗi adapter framework đi kèm `@zealakit/progress` và `@zealakit/ui-engine` dưới dạng peer dependency.

## Installation

```bash
# React
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react

# Vue 3
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vue

# Svelte 5
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-svelte

# Vanilla JS
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-vanilla

# Headless core only
pnpm add @zealakit/ui-engine @zealakit/progress
```

## Examples

```bash
pnpm install
pnpm build

pnpm dev:react
pnpm dev:vue
pnpm dev:svelte
pnpm dev:vanilla
pnpm dev:nextjs
```

## License

MIT © Zealakit
