# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

モダン UI 向けのアクセシブルで依存関係ゼロのヘッドレス進捗インジケーターおよびステッパープリミティブです。

**Progress** は 3 つの独立したプリミティブを提供します：

- **ProgressBar** — 線形の確定状態・不確定状態の進捗インジケーター
- **ProgressCircle** — 確定メトリクスや不確定ローディング向けの放射状 SVG 進捗リング（`ProgressCircle.Ring` / `ProgressCircleRing`）
- **Stepper** — キーボード操作と無効ステップのスキップを備えた線形・非線形のマルチステップワークフロー

振る舞い、値の正規化、WAI-ARIA アクセシビリティのみを提供し、色・アイコン・レイアウトは含みません。`data-slot`、`data-state`、`--progress-*` CSS カスタムプロパティを使って独自の CSS でスタイリングできます。

> **Note** `@zealakit/ui-engine`（`^1.0.0-beta.3`）が peer dependency として必要です。

## Packages

| パッケージ | フレームワーク | ドキュメント |
| --- | --- | --- |
| `@zealakit/progress` | フレームワーク非依存コア / ヘッドレス | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.ja-JP.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.ja-JP.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.ja-JP.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.ja-JP.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / 静的 HTML | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.ja-JP.md) |

各フレームワークアダプターは `@zealakit/progress` と `@zealakit/ui-engine` を peer dependencies として組み合わせます。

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
