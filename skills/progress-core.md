# `@zealakit/progress` Consumer Guide

Install `@zealakit/ui-engine` alongside `@zealakit/progress` (and your framework adapter):

```bash
pnpm add @zealakit/ui-engine @zealakit/progress @zealakit/progress-react
```

- **ProgressBar / ProgressCircle:** Always provide `aria-label`, `aria-labelledby`, or `ProgressBar.Label` / `ProgressCircle.Label`. Pass `value={null}` (or `indeterminate`) for indeterminate loading.
- **Stepper:** Configure `linear` (default `true`), `orientation` (`"horizontal"` | `"vertical"`), and `wrap` (default `false`). Disabled steps are skipped by arrow keys; linear-locked steps remain focusable with `aria-disabled="true"`.
- **Docs & Specs:** See [Overview](../docs/overview/overview.en-US.md) and [Specs Index](../docs/specs/README.md).
