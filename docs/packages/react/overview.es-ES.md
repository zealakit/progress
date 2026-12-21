# @zealakit/progress-react

[English](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Componentes headless accesibles `ProgressBar`, `ProgressCircle` y `Stepper` para React 18+ y 19+.

> **Note** Requiere `@zealakit/ui-engine` (`^1.0.0`) y `@zealakit/progress` como peer dependencies.

## Installation

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react
```

## Quick Start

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

Este paquete incluye la directiva `"use client"` en el nivel superior para poder importarse directamente en React Server Components y límites de cliente de Next.js App Router.

## Styling Hooks

| Hook | Dónde | Propósito |
| --- | --- | --- |
| `data-slot` | Todas las partes | Seleccionar `progress-bar-*`, `progress-circle-ring`, `stepper-*` en CSS |
| `data-state` | Bar / Circle / Step / Separator | `"loading"`, `"complete"`, `"indeterminate"`, `"active"`, `"completed"`, `"upcoming"`, `"error"`, `"disabled"` |
| `--progress-percentage` | ProgressBar / ProgressCircle | Porcentaje de relleno determinado (`0%`–`100%`) |
| `--progress-circle-*` | ProgressCircle | `--progress-circle-size`, `--progress-circle-circumference`, `--progress-circle-dashoffset` |

## License

MIT © Zealakit
