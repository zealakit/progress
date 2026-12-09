# @zealakit/progress-svelte

[English](https://github.com/zealakit/progress/blob/main/packages/svelte/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/svelte/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/svelte/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Bộ component headless chuẩn trợ năng `ProgressBar`, `ProgressCircle` và `Stepper` xây dựng bằng Svelte 5 runes.

> **Note** Yêu cầu `@zealakit/ui-engine` (`^1.0.0-beta.2`) và `@zealakit/progress` dạng peer dependency.

## Cài đặt

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-svelte
```

## Bắt đầu nhanh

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

## Hook tạo kiểu

| Hook | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot` | Tất cả thành phần | Chọn `progress-bar-*`, `progress-circle-ring`, `stepper-*` trong CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Phần trăm tiến độ xác định (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## Giấy phép

MIT © Zealakit
