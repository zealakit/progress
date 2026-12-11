# Zealakit Progress

[English](https://github.com/zealakit/progress/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/progress/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/progress/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/progress/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/progress/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/progress/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/progress/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/progress/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Progress cover](https://github.com/zealakit/progress/blob/main/assets/images/progress-cover.jpg?raw=true)

Primitive headless ທີ່ເຂົ້າເຖິງໄດ້ງ່າຍ ບໍ່ມີ dependency ສຳລັບຕົວຊີ້ບອກຄວາມຄືບໜ້າ ແລະ stepper ໃນ UI ສະໄໝໃໝ່.

**Progress** ສະໜອງສາມ primitive ທີ່ແຍກອິດສະຫຼະ:

- **ProgressBar** — ແຖບຄວາມຄືບໜ້າແບບເສັ້ນຊື່ ຮອງຮັບທັງແບບກຳນົດຄ່າ (determinate) ແລະ ບໍ່ກຳນົດຄ່າ (indeterminate)
- **ProgressCircle** — ວົງແຫວນຄວາມຄືບໜ້າ SVG (`ProgressCircle.Ring` / `ProgressCircleRing`) ສຳລັບຕົວຊີ້ວັດ ແລະ ສະຖານະກຳລັງໂຫຼດ
- **Stepper** — ຂັ້ນຕອນການເຮັດວຽກຫຼາຍຂັ້ນຕອນແບບເສັ້ນຊື່ ແລະ ບໍ່ແມ່ນເສັ້ນຊື່ ພ້ອມການນຳທາງດ້ວຍແປ້ນພິມ ແລະ ການຂ້າມຂັ້ນຕອນທີ່ຖືກປິດໃຊ້ງານ

ເນັ້ນສະເພາະພຶດຕິກຳ, ການປັບຄ່າໃຫ້ເປັນມາດຕະຖານ ແລະ ການເຂົ້າເຖິງ WAI-ARIA — ບໍ່ມີສີ, ໄອຄອນ ຫຼື ໂຄງຮ່າງ. ຈັດຮູບແບບດ້ວຍ CSS ຂອງທ່ານເອງຜ່ານ `data-slot`, `data-state` ແລະ CSS custom properties `--progress-*`.

> **Note** ຕ້ອງການ `@zealakit/ui-engine` (`^1.0.0-beta.3`) ເປັນ peer dependency.

## Packages

| ແພັກເກດ | Framework | ເອກະສານ |
| --- | --- | --- |
| `@zealakit/progress` | Core ແບບບໍ່ຂຶ້ນກັບ framework / headless | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/core/overview.lo-LA.md) |
| `@zealakit/progress-react` | React 18+ / 19+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/react/overview.lo-LA.md) |
| `@zealakit/progress-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vue/overview.lo-LA.md) |
| `@zealakit/progress-svelte` | Svelte 5.20+ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/svelte/overview.lo-LA.md) |
| `@zealakit/progress-vanilla` | Vanilla JS / HTML ຄົງທີ່ | [Overview](https://github.com/zealakit/progress/blob/main/docs/packages/vanilla/overview.lo-LA.md) |

ແຕ່ລະ framework adapter ໃຊ້ຄູ່ກັບ `@zealakit/progress` ແລະ `@zealakit/ui-engine` ເປັນ peer dependencies.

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
