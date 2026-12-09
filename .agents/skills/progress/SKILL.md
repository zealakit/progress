# Zealakit Progress Skill

Use this skill when building or integrating `ProgressBar`, `ProgressCircle`, or `Stepper` in `@zealakit/progress`.

## Architecture
- **Core (`@zealakit/progress`):** Framework-free value normalization (`resolveProgressSnapshot`), SVG radial geometry (`computeCircleGeometry`), stepper state machine (`createStepperController`), prop getters, and `data-*` / `--progress-*` contracts.
- **Attach (`@zealakit/progress/attach`):** Browser attachment helpers (`attachProgressBar`, `attachProgressCircle`, `attachStepper`) wrapping `@zealakit/ui-engine` (`createRovingFocus`, `isImeComposing`, `isPrimaryPointer`, `announce`, `getModality`, `subscribeModality`).
- **Adapters:** `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte`.

## Styling Contract
- Zero shipped CSS files. Style via `[data-slot]`, `[data-state]`, `[data-orientation]`, `[data-complete]`, `[data-indeterminate]`, and `--progress-*` / `--progress-circle-*` custom properties.
