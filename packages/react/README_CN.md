# @zealakit/progress-react

[English](https://github.com/zealakit/progress/blob/main/packages/react/README.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/packages/react/README_VI.md) | [简体中文](https://github.com/zealakit/progress/blob/main/packages/react/README_CN.md)

![Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

适用于 React 18+ 与 19+ 的无样式、无障碍 `ProgressBar`、`ProgressCircle` 与 `Stepper` 组件。

> **Note** 需要将 `@zealakit/ui-engine`（`^1.0.0-beta.2`）和 `@zealakit/progress` 作为 peer dependency 安装。

## 安装

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react
```

## 快速开始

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

本包**不会**在构建产物顶部内置 `"use client"` 指令。请在导入 `@zealakit/progress-react` 的组件文件顶部添加 `"use client"`。

## 样式钩子

| 钩子 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot` | 所有子部件 | 在 CSS 中选择 `progress-bar-*`、`progress-circle-ring`、`stepper-*` |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`、`"complete"`、`"indeterminate"`、`"active"`、`"completed"`、`"upcoming"`、`"error"`、`"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | 确定态填充百分比（`0%`–`100%`） |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`、`--progress-circle-circumference`、`--progress-circle-dashoffset` |

## 许可证

MIT © Zealakit
