# @zealakit/progress-react

[English](https://github.com/zealakit/progress/blob/main/packages/react/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/react/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/react/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Bộ component headless chuẩn trợ năng `ProgressBar`, `ProgressCircle` và `Stepper` cho React 18+ và 19+.

> **Note** Yêu cầu `@zealakit/ui-engine` (`^1.0.0-beta.2`) và `@zealakit/progress` dạng peer dependency.

## Cài đặt

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react
```

## Bắt đầu nhanh

### ProgressBar

```tsx
import { ProgressBar } from "@zealakit/progress-react";

export function UploadProgress({ value }: { value: number | null }) {
  return (
    <ProgressBar value={value}>
      <ProgressBar.Label>Archive upload</ProgressBar.Label>
      <ProgressBar.ValueText />
      <ProgressBar.Track>
        <ProgressBar.Indicator />
      </ProgressBar.Track>
    </ProgressBar>
  );
}
```

### ProgressCircle

```tsx
import { ProgressCircle } from "@zealakit/progress-react";

export function SyncCircle({ value }: { value: number | null }) {
  return (
    <ProgressCircle value={value} size={48} strokeWidth={4} aria-label="Syncing">
      <ProgressCircle.Ring>
        <ProgressCircle.Track />
        <ProgressCircle.Indicator />
      </ProgressCircle.Ring>
    </ProgressCircle>
  );
}
```

### Stepper

```tsx
import { Stepper } from "@zealakit/progress-react";

export function OnboardingStepper() {
  return (
    <Stepper defaultActiveStep={0} linear>
      <Stepper.List>
        <Stepper.Step index={0}>
          <Stepper.Trigger>
            <Stepper.Indicator>1</Stepper.Indicator>
            <Stepper.Title>Account</Stepper.Title>
          </Stepper.Trigger>
          <Stepper.Separator />
        </Stepper.Step>
        <Stepper.Step index={1}>
          <Stepper.Trigger>
            <Stepper.Indicator>2</Stepper.Indicator>
            <Stepper.Title>Review</Stepper.Title>
          </Stepper.Trigger>
        </Stepper.Step>
      </Stepper.List>
      <Stepper.Content index={0}>Create credentials</Stepper.Content>
      <Stepper.Content index={1}>Confirm setup</Stepper.Content>
      <Stepper.PrevTrigger>Back</Stepper.PrevTrigger>
      <Stepper.NextTrigger>Next</Stepper.NextTrigger>
    </Stepper>
  );
}
```

## Next.js App Router

Gói này **không** gắn sẵn chỉ thị `"use client"` ở đầu bundle. Hãy thêm `"use client"` vào tệp component có import `@zealakit/progress-react`.

## Hook tạo kiểu

| Hook | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot` | Tất cả thành phần | Chọn `progress-bar-*`, `progress-circle-ring`, `stepper-*` trong CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Phần trăm tiến độ xác định (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## Giấy phép

MIT © Zealakit
