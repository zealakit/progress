# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Bộ primitive headless, không phụ thuộc và chuẩn trợ năng cho thanh tiến trình và quy trình nhiều bước trên các framework UI hiện đại.

**Progress** cung cấp ba primitive độc lập:

- **ProgressBar** — thanh tiến trình tuyến tính hỗ trợ chế độ xác định (determinate) và không xác định (indeterminate)
- **ProgressCircle** — vòng tiến trình SVG (`ProgressCircle.Ring` / `ProgressCircleRing`) cho chỉ số phần trăm và trạng thái đang tải
- **Stepper** — quy trình nhiều bước tuyến tính hoặc phi tuyến tính với điều hướng bàn phím và tự bỏ qua bước bị vô hiệu hóa

Chỉ tập trung vào hành vi, chuẩn hóa giá trị và trợ năng WAI-ARIA — không áp đặt màu sắc, biểu tượng hay bố cục. Tự do tạo kiểu bằng CSS qua `data-slot`, `data-state` và các biến CSS `--progress-*`.

> **Note** Yêu cầu `@zealakit/ui-engine` (`^1.0.0-beta.2`) dạng peer dependency.

## Các gói

| Gói | Framework | Tài liệu |
| --- | --- | --- |
| `@zealakit/progress` | Lõi headless không phụ thuộc framework | [packages/core/README_VI.md](https://github.com/zealakit/progress/blob/main/packages/core/README_VI.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [packages/react/README_VI.md](https://github.com/zealakit/progress/blob/main/packages/react/README_VI.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [packages/vue/README_VI.md](https://github.com/zealakit/progress/blob/main/packages/vue/README_VI.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [packages/svelte/README_VI.md](https://github.com/zealakit/progress/blob/main/packages/svelte/README_VI.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / HTML tĩnh | [packages/vanilla/README_VI.md](https://github.com/zealakit/progress/blob/main/packages/vanilla/README_VI.md) |

Mỗi adapter framework đi kèm `@zealakit/progress` và `@zealakit/ui-engine` dưới dạng peer dependency.

## Cài đặt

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

## Ví dụ

```bash
pnpm install
pnpm build

pnpm dev:react
pnpm dev:vue
pnpm dev:svelte
pnpm dev:vanilla
pnpm dev:nextjs
```

## Giấy phép

MIT © Zealakit
