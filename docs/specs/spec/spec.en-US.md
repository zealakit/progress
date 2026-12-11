# Technical & Behavioral Specification — `@zealakit/progress`

This specification defines the architecture, dependency contracts, value normalization math, radial geometry helpers, state machines, prop/event APIs, accessibility rules, `data-*` and CSS custom property contracts, edge cases, and verification plan for the Zealakit `progress` monorepo (`@zealakit/progress` and its Vanilla, React, Vue, and Svelte adapters).

Every directory convention, TypeScript rule, attribute format, and `@zealakit/ui-engine` integration is grounded in existing sibling packages in the workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Mirrors the 5-package layout used across `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, and `toggle`:

```text
progress/
├── .agents/
│   ├── AGENTS.md                  # Single source of truth for AI/contributor rules
│   ├── rules/
│   └── skills/
│       ├── progress/SKILL.md
│       └── readme-system/SKILL.md
├── AGENTS.md -> .agents/AGENTS.md
├── CLAUDE.md -> .agents/AGENTS.md
├── .cursor -> .agents
├── .oxfmtrc.json                  # Oxfmt formatting rules
├── .oxlintrc.json                 # Oxlint rules (incl. jsx-a11y, typescript/consistent-type-definitions: type)
├── LICENSE                        # MIT
├── README.md                      # Root documentation hub (regular file)
├── docs/
│   ├── overview/                  # 9-locale root overviews
│   ├── packages/                  # 9-locale subpackage overviews
│   └── specs/                     # 9-locale BRD & Technical Specification
├── package.json                   # Root workspace scripts (build, typecheck, test, check, readme:check)
├── pnpm-workspace.yaml            # packages/*, examples/*
├── size-baseline.json             # Gzip byte budgets per published entry (X31)
├── tsconfig.base.json             # ES2022, NodeNext, strict, verbatimModuleSyntax
├── scripts/
│   ├── check-dom-private.mjs      # G4: blocks packages/core/src/dom from exports/files
│   ├── check-engine-usage.mjs     # G1: enforces peer-only @zealakit/ui-engine & bans NS3 sinks
│   ├── check-file-names.mjs       # G8 / X30: enforces kebab-case file & folder names
│   ├── check-html-sinks.mjs       # NS3: bans innerHTML/dangerouslySetInnerHTML/v-html/{@html/setAttribute("style")
│   ├── check-internal-leak.mjs    # Prevents private helpers from leaking into public dist/
│   ├── check-isolation.mjs        # X36: blocks references to any sibling @zealakit/<component>
│   ├── check-local-engine.mjs     # Blocks link:/file: engine paths prior to publish
│   ├── check-readmes.mjs          # Enforces 9-locale docs & npm card parity
│   ├── check-size-regression.mjs  # X31: checks dist gzip sizes against size-baseline.json
│   ├── npm-publish.ts
│   └── pack-packages.mjs
├── tests/
│   └── step-1b/
│       ├── apg-matrix.json        # Shared WAI-ARIA APG coverage matrix across all 4 adapters
│       ├── hydration-matrix.json  # SSR/CSR hydration parity matrix
│       ├── nesting-matrix.json    # Nested Stepper /Progress isolation matrix
│       ├── hydration.test.ts
│       └── matrices.test.ts
├── examples/
│   ├── vanilla/
│   ├── react/
│   ├── vue/
│   ├── svelte/
│   └── nextjs/
├── skills/                        # Consumer-facing integration skills
├── monitor/                       # Local dependency monitor UI
└── packages/
    ├── core/                      # @zealakit/progress (framework-free kernel)
    ├── vanilla/                   # @zealakit/progress-vanilla
    ├── react/                     # @zealakit/progress-react
    ├── vue/                       # @zealakit/progress-vue
    └── svelte/                    # @zealakit/progress-svelte
```

### 1.2 Package Internal File Layouts

All filenames and folders strictly follow `kebab-case` (`X30`, verified by `check-file-names.mjs`). Svelte component files also use `kebab-case.svelte` (matching `disclosure/packages/svelte/src/`).

#### `packages/core/` (`@zealakit/progress`)
```text
packages/core/
├── package.json
├── tsconfig.json
├── tsconfig.pure.json             # Verified DOM-free check: lib: ["ES2022"], types: [], excludes src/dom, src/attach
├── README.md                      # Concise npm package card
├── LICENSE
├── src/
│   ├── index.ts                   # Public framework-free entry (value math, geometry, state machines, prop getters, types)
│   ├── contract.ts                # CONTRACT_VERSION, REACT_PROP_NAMES, toReactProps (pattern-input pattern)
│   ├── attributes/
│   │   ├── index.ts
│   │   └── names.ts               # PROGRESS_SLOTS, ATTR_*, VAR_*, boolAttr(), round(), px(), pct(), ratioStr()
│   ├── shared/
│   │   ├── index.ts
│   │   ├── dev-warn.ts            # Dev-only warning helper (NODE_ENV !== "production")
│   │   ├── errors.ts              # ProgressOptionsError & ProgressErrorCode
│   │   ├── progress-value.ts      # Shared value validation, clamping, ratio/percentage math, 3-state resolver
│   │   └── announcer.ts           # Milestone/completion announcement coordinator via @zealakit/ui-engine announce()
│   ├── store/
│   │   ├── index.ts
│   │   ├── store.ts               # Minimal observable Store<S> with batch() (omniselect/store/store.ts pattern)
│   │   └── controllable.ts        # createControllable<T>() (omniselect/store/controllable.ts pattern)
│   ├── progress-bar/
│   │   ├── index.ts
│   │   ├── options.ts             # ProgressBarOptions, ResolvedProgressBarOptions, resolveProgressBarOptions()
│   │   ├── state.ts               # ProgressBarState, createProgressBarState()
│   │   ├── reducer.ts             # ProgressBarEvent, progressBarReducer()
│   │   ├── prop-getters.ts        # getProgressBarProps(), getProgressBarTrackProps(), getProgressBarIndicatorProps(), getProgressBarLabelProps(), getProgressBarValueTextProps()
│   │   └── controller.ts          # createProgressBarController()
│   ├── progress-circle/
│   │   ├── index.ts
│   │   ├── geometry.ts            # CircleGeometryInput, CircleGeometry, computeCircleGeometry()
│   │   ├── options.ts             # ProgressCircleOptions, ResolvedProgressCircleOptions, resolveProgressCircleOptions()
│   │   ├── state.ts               # ProgressCircleState, createProgressCircleState()
│   │   ├── reducer.ts             # ProgressCircleEvent, progressCircleReducer()
│   │   ├── prop-getters.ts        # getProgressCircleProps(), getProgressCircleRingProps(), getProgressCircleTrackProps(), getProgressCircleIndicatorProps(), getProgressCircleLabelProps(), getProgressCircleValueTextProps()
│   │   └── controller.ts          # createProgressCircleController()
│   ├── stepper/
│   │   ├── index.ts
│   │   ├── status.ts              # StepStatus, SeparatorStatus, resolveStepStatus(), resolveSeparatorStatus()
│   │   ├── options.ts             # StepDescriptor, StepperOptions, ResolvedStepperOptions, resolveStepperOptions()
│   │   ├── state.ts               # StepperState, createStepperState()
│   │   ├── reducer.ts             # StepperEvent, stepperReducer(), canGoToStep()
│   │   ├── prop-getters.ts        # getStepperProps(), getStepperListProps(), getStepperStepProps(), getStepperTriggerProps(), getStepperIndicatorProps(), getStepperSeparatorProps(), getStepperContentProps(), getNextTriggerProps(), getPrevTriggerProps(), getResetTriggerProps()
│   │   └── controller.ts          # createStepperController()
│   ├── dom/                       # PRIVATE — never in package.json exports or files (G4 check:dom-private)
│   │   ├── apply-css-vars.ts      # Safe element.style.setProperty() / removeProperty() helper (zero NS3 sinks)
│   │   ├── attach-progress-bar.ts
│   │   ├── attach-progress-circle.ts
│   │   ├── attach-stepper.ts      # Wraps @zealakit/ui-engine/keyboard createRovingFocus + nested stepper guard
│   │   └── dom-order.ts           # compareDomOrder() using Node.compareDocumentPosition
│   └── attach/                    # Optional subpath `@zealakit/progress/attach` for DOM adapters (pattern-input pattern)
│       └── index.ts
└── tests/
    ├── setup.ts                   # happy-dom bootstrap
    ├── tsconfig.json
    ├── progress-value.test.ts
    ├── progress-bar.test.ts
    ├── progress-circle.test.ts
    ├── stepper.test.ts
    └── dom/
        ├── attach-progress-bar.test.ts
        ├── attach-progress-circle.test.ts
        └── attach-stepper.test.ts
```

#### `packages/vanilla/` (`@zealakit/progress-vanilla`)
```text
packages/vanilla/src/
├── index.ts                       # Exports createProgress, initProgressBar, initProgressCircle, initStepper + types
├── create-progress.ts             # Declarative scanner ([data-progress-bar], [data-progress-circle], [data-stepper])
├── progress-bar.ts                # Imperative & declarative ProgressBar instance
├── progress-circle.ts             # Imperative & declarative ProgressCircle instance
├── stepper.ts                     # Imperative & declarative Stepper instance
└── dom.ts                         # DOM query/sync utilities (createId from @zealakit/ui-engine)
```

#### `packages/react/` (`@zealakit/progress-react`)
```text
packages/react/src/
├── index.ts
├── utils/
│   ├── merge-props.ts
│   └── without-undefined.ts
├── hooks/
│   ├── use-progress-bar.ts
│   ├── use-progress-circle.ts
│   └── use-stepper.ts
├── progress-bar.tsx               # ProgressBar & compound subcomponents (.Track, .Indicator, .Label, .ValueText)
├── progress-bar-context.ts
├── progress-bar-types.ts
├── progress-circle.tsx            # ProgressCircle & compound subcomponents (.Svg, .Track, .Indicator, .Label, .ValueText)
├── progress-circle-context.ts
├── progress-circle-types.ts
├── stepper.tsx                    # Stepper & compound subcomponents (.List, .Step, .Trigger, .Indicator, .Title, .Description, .Separator, .Content, .NextTrigger, .PrevTrigger, .ResetTrigger)
├── stepper-context.ts
└── stepper-types.ts
```

#### `packages/vue/` (`@zealakit/progress-vue`)
Mirrors `disclosure/packages/vue/src/`: **strictly TypeScript files (`defineComponent` + `h()`), zero `.vue` SFCs**.
```text
packages/vue/src/
├── index.ts
├── progress-bar.ts
├── progress-bar-parts.ts
├── progress-bar-context.ts
├── progress-bar-types.ts
├── progress-circle.ts
├── progress-circle-parts.ts
├── progress-circle-context.ts
├── progress-circle-types.ts
├── stepper.ts
├── stepper-parts.ts
├── stepper-context.ts
└── stepper-types.ts
```

#### `packages/svelte/` (`@zealakit/progress-svelte`)
Mirrors `disclosure/packages/svelte/src/`: Svelte 5 runes (``$props``, ``$bindable``, ``$state``, ``$derived``) compiled via `svelte-package -i src -o dist`.
```text
packages/svelte/src/
├── index.ts
├── progress-bar.svelte
├── progress-bar-track.svelte
├── progress-bar-indicator.svelte
├── progress-bar-label.svelte
├── progress-bar-value-text.svelte
├── progress-bar-context.ts
├── progress-bar-types.ts
├── progress-circle.svelte
├── progress-circle-ring.svelte
├── progress-circle-track.svelte
├── progress-circle-indicator.svelte
├── progress-circle-label.svelte
├── progress-circle-value-text.svelte
├── progress-circle-context.ts
├── progress-circle-types.ts
├── stepper.svelte
├── stepper-list.svelte
├── stepper-step.svelte
├── stepper-trigger.svelte
├── stepper-indicator.svelte
├── stepper-separator.svelte
├── stepper-content.svelte
├── stepper-context.ts
└── stepper-types.ts
```

---

## 2. Dependency & `@zealakit/ui-engine` Peer Contract

### 2.1 Package Manifest Matrix

| Package | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

All packages set `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, and declare `@zealakit/ui-engine` (`^1.0.0-beta.3`) and `happy-dom` (`^21.0.4`) in `devDependencies` for build and testing.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` imports **only** from public entry points of `@zealakit/ui-engine` (verified against `ui-engine/package.json` and `ui-engine/src/`). `@zealakit/ui-engine/internal` is **never** used, keeping the peer range `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla adapter / DOM binders | Generates page-unique IDs (`"zealakit-progress-<n>"`) for `aria-labelledby`, `aria-controls`, and `StepperTrigger`/`StepperContent` pairing when no framework `useId()` or consumer `id` is supplied |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Emits opt-in milestone/completion/step-status updates through the single page-wide live region (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Moves focus safely when programmatic or imperative step focus updates are requested |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Tracks `"keyboard"` vs. `"pointer"` modality to drive `data-focus-visible` consistently across `StepperTrigger` and control triggers |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Owns arrow-key navigation, RTL `dir` reversal, `Home`/`End`, `wrap`, disabled-step skipping, and single `tabindex="0"` roving tab stop |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adapters | Prevents `Enter`/`Space`/arrow handling while an IME composition session is active |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adapters | Filters out non-primary mouse buttons (`event.button !== 0`) and secondary pointers on `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Zero Visual Styles (`BR-ARC-04`):** Neither `@zealakit/progress` nor any adapter ships `.css` files, theme tokens, color rules, SVG icons, or `@keyframes` animations. All visual rendering is driven externally via `data-slot`, `data-state`, `data-orientation`, boolean `data-*` attributes, and `--progress-*` / `--progress-circle-*` CSS custom properties.
2. **Safe CSS Custom Property Propagation (Zero `NS3` Sinks):**
   - Framework adapters (React, Vue, Svelte) return a typed `style` object containing only `--progress-*` / `--progress-circle-*` custom properties and merge consumer-supplied `style` after the engine variables so consumer overrides always win.
   - Vanilla / private DOM attach helpers write CSS variables exclusively via `element.style.setProperty(name, value)` and clear them via `element.style.removeProperty(name)` (never `setAttribute("style", ...)` or `.style.cssText = ...`, satisfying `check:html-sinks` / `NS3`).
3. **Pure Core & Private DOM Isolation (`NQ6`):**
   - `packages/core/src/index.ts` must compile cleanly under `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, excluding `src/dom` and `src/attach`).
   - `packages/core/package.json` `"exports"` exposes `.`, `./attach`, and `./package.json`; `src/dom/` is never exported or listed in `files`.
   - Adapters never create custom `aria-live` regions (`NQ2`) or `Symbol.for("@zealakit/...")` registries (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

Both `ProgressBar` and `ProgressCircle` share one deterministic value-normalization, state-derivation, and milestone-announcement engine.

### 3.1 Types & Normalization Algorithm

```ts
export type ProgressStateValue = "loading" | "complete" | "indeterminate";

export type ProgressValueInput = {
  value: number | null | undefined;
  min: number;
  max: number;
  indeterminate?: boolean;
};

export type ProgressValueSnapshot = {
  /** Normalized finite value in [min, max], or `null` when indeterminate. */
  readonly value: number | null;
  readonly min: number;
  readonly max: number;
  /** Normalized 0..1 ratio (rounded to 4 decimals), or `null` when indeterminate. */
  readonly ratio: number | null;
  /** Normalized 0..100 percentage (rounded to 2 decimals), or `null` when indeterminate. */
  readonly percentage: number | null;
  readonly state: ProgressStateValue;
  readonly isComplete: boolean;
  readonly isIndeterminate: boolean;
};
```

**Deterministic Normalization Rules:**

1. **Range Validation (`resolveRange`):**
   - `min` defaults to `0`; `max` defaults to `100`.
   - If `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, throw `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **Indeterminate Check:**
   - If `indeterminate === true || value === null || value === undefined`, return `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **Non-Finite `value` Hardening:**
   - If `Number.isNaN(value)`: emit `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) and return the indeterminate snapshot so neither `aria-valuenow` nor `--progress-percentage` ever emits `NaN`.
   - If `value === Infinity`: emit `devWarn` and clamp to `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - If `value === -Infinity`: emit `devWarn` and clamp to `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Finite Clamping & Precision:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (e.g., `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (e.g., `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Note: `value === 0` (or `value === min`) resolves strictly to `state: "loading"`, `ratio: 0`, `percentage: 0` (never `"indeterminate"`).

### 3.2 Shared State Machine

```mermaid
stateDiagram-v2
    [*] --> Indeterminate : "value = null/undefined/NaN or indeterminate = true"
    [*] --> Loading : "finite value in [min, max)"
    [*] --> Complete : "finite value >= max"

    Indeterminate --> Loading : "SET_VALUE [finite < max and !indeterminate]"
    Indeterminate --> Complete : "SET_VALUE [finite >= max and !indeterminate] -> fire onComplete"

    Loading --> Loading : "SET_VALUE [finite < max]"
    Loading --> Complete : "SET_VALUE [finite >= max] or SET_RANGE [max <= value] -> fire onComplete"
    Loading --> Indeterminate : "SET_INDETERMINATE(true) or SET_VALUE(null/NaN)"

    Complete --> Complete : "SET_VALUE [finite >= max] -> no duplicate onComplete"
    Complete --> Loading : "SET_VALUE [finite < max] or SET_RANGE [max > value] -> re-arm onComplete"
    Complete --> Indeterminate : "SET_INDETERMINATE(true) or SET_VALUE(null/NaN) -> re-arm onComplete"

    Loading --> Loading : "RESET [defaultValue < max]"
    Complete --> Loading : "RESET [defaultValue < max] -> re-arm onComplete"
```

### 3.3 Milestone Announcement Engine (`packages/core/src/shared/announcer.ts`)

Screen-reader announcements are **opt-in** and routed solely through `announce(message, { politeness })` from `@zealakit/ui-engine`:

```ts
export type ProgressAnnounceConfig =
  | boolean
  | {
      /** Percentage thresholds (0..100) that trigger a polite announcement when crossed. Defaults to `[25, 50, 75, 100]`. */
      milestones?: readonly number[];
      /** Whether entering `"indeterminate"` announces once. Defaults to `false`. */
      announceIndeterminate?: boolean;
      /** Custom formatter. Defaults to `"<percentage>% complete"` or `"Complete"`. */
      format?: (snapshot: ProgressValueSnapshot) => string | null | undefined;
    };
```

- When `announce` is `true` or an object, the controller tracks `announcedMilestones: Set<number>`:
  - Each time `percentage` crosses or equals a configured milestone `m` not yet in `announcedMilestones`, mark all crossed milestones `<= percentage` and call `announce(...)` once for the highest crossed milestone (preventing queue flooding on large jumps).
  - If `value` drops back to `min` (or `RESET` runs, or `state` transitions to `"indeterminate"`), clear `announcedMilestones` so a restarted upload announces cleanly.
  - Never create a local `aria-live` element (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** Root `<div role="progressbar">` owning ARIA progress attributes, `data-*` state attributes, and root `--progress-*` custom properties.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** Optional structural `<div aria-hidden="true">` wrapping the indicator bar.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** Optional fill `<div aria-hidden="true">` reflecting current `data-state` and `--progress-percentage` / `--progress-ratio`.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** Optional `<span>` / `<label>` with generated `id` wired automatically to root `aria-labelledby`.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** Optional `<span aria-hidden="true">` displaying the formatted text (`getValueText(snapshot)` or `"<percentage>%"`, empty/omitted or custom when indeterminate) without duplicating root `aria-valuetext`.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` delegates value/range clamping to `resolveProgressSnapshot()` and computes `didComplete` (`prev.state !== "complete" && next.state === "complete"`) and `didStateChange` (`prev.state !== next.state`).

### 4.3 Options, Props & Callbacks

```ts
export type ProgressBarOptions = {
  /** Controlled numeric value (`null` triggers indeterminate). `undefined` selects uncontrolled mode unless `defaultValue` is also omitted. */
  value?: number | null | undefined;
  /** Initial value in uncontrolled mode. Defaults to `0` (or `null` when `indeterminate: true`). */
  defaultValue?: number | null;
  /** Minimum bound. Defaults to `0`. Must be finite and `< max`. */
  min?: number;
  /** Maximum bound. Defaults to `100`. Must be finite and `> min`. */
  max?: number;
  /** Forces indeterminate mode regardless of `value`. Defaults to `false`. */
  indeterminate?: boolean;
  /** Optional explicit root id. */
  id?: string;
  /** Optional explicit id for `ProgressBarLabel` (`aria-labelledby`). */
  labelId?: string;
  /** Formats `aria-valuetext` and default `ProgressBarValueText`. */
  getValueText?: (snapshot: ProgressValueSnapshot) => string;
  /** Called when uncontrolled/controller `setValue` changes the value. */
  onValueChange?: (details: ProgressValueSnapshot) => void;
  /** Edge-triggered when transitioning into `"complete"`. */
  onComplete?: (details: ProgressValueSnapshot) => void;
  /** Called whenever `state` changes (`"loading" | "complete" | "indeterminate"`). */
  onStateChange?: (state: ProgressStateValue, details: ProgressValueSnapshot) => void;
  /** Opt-in milestone announcement config via `@zealakit/ui-engine` `announce()`. */
  announce?: ProgressAnnounceConfig;
  /** Live-region politeness when `announce` is active. Defaults to `"polite"`. */
  announcePoliteness?: Politeness;
};
```

> **Controlled vs. Uncontrolled note:** Unlike boolean switches, `ProgressBar` and `ProgressCircle` often receive `value={null}` intentionally to express **controlled indeterminate loading**. Therefore:
> - `value !== undefined` selects **controlled** mode (including `value={null}`).
> - `value === undefined` selects **uncontrolled** mode, initialized from `defaultValue ?? (indeterminate ? null : min)`.
> - Transitioning `value` between `undefined` and defined (`number | null`) after mount emits a `devWarn` via `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Part | Attribute / CSS Var | Value | Condition |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Always |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Always |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Always |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Determinate only (**omitted** when indeterminate) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | When `getValueText` is supplied, or default `"<percentage>%"` when determinate |
| `ProgressBar` | `aria-labelledby` | `labelId` | When `ProgressBarLabel` is mounted or `labelId` is supplied (and no explicit `aria-label`) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Always |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Always |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Determinate only (omitted when indeterminate) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Always |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Determinate only (omitted when indeterminate) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | When `isComplete === true` (omitted otherwise) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | When `isIndeterminate === true` (omitted otherwise) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Determinate only (removed when indeterminate) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Always |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Determinate only (removed when indeterminate) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (e.g. `"42.5%"`) | Determinate only (removed when indeterminate) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Always |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Always |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Always |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Always |

### 4.5 `ProgressBar` Edge Cases

1. **Custom / Negative / Fractional Ranges:** `min: -50, max: 50, value: 0` resolves cleanly to `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` resolves to `ratio: 0.25`, `percentage: 25`.
2. **Invalid Bounds (`min >= max` or non-finite `min`/`max`):** Throws `ProgressOptionsError` synchronously during option resolution (`code: "INVALID_RANGE"`).
3. **Out-of-Bounds Finite Values:** `value < min` clamps to `min` (`0%`, `"loading"`); `value > max` clamps to `max` (`100%`, `"complete"`).
4. **Zero vs. Indeterminate:** `value: 0` with default `min: 0, max: 100` is determinate `"loading"` (`aria-valuenow="0"`, `data-state="loading"`), never `"indeterminate"`.
5. **Redundant Updates at `max`:** Calling `setValue(100)` twice in a row fires `onComplete` only on the initial transition into `"complete"`. Dropping below `max` (e.g., `setValue(80)`) re-arms `onComplete`.
6. **Dynamic `max` Shrink:** If `value` is `60` and `max` changes from `100` to `50`, `clamped` becomes `50`, `state` transitions to `"complete"`, and `onComplete` fires once.
7. **Accessible Name Warning:** In DOM attach / dev mode, emit `devWarn` if `[role="progressbar"]` lacks `aria-label`, `aria-labelledby`, and `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** Root `<div role="progressbar">` owning the shared value/state ARIA and `data-*` attributes plus both `--progress-*` and `--progress-circle-*` CSS variables.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** Decorative `<svg aria-hidden="true" focusable="false">` carrying calculated `viewBox`.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** Background `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** Foreground arc `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray`, and determinate `stroke-dashoffset`).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** Optional `<span>` wired to `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** Optional `<span aria-hidden="true">` rendering formatted text inside or beside the ring.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` reuses `resolveProgressSnapshot()` and `progressBarReducer` semantics directly, adding a pure DOM-free radial geometry helper:

```ts
export type CircleGeometryInput = {
  /** Outer SVG viewBox width/height in user units (px). Defaults to `48`. */
  size?: number;
  /** Stroke thickness in user units (px). Defaults to `4`. */
  strokeWidth?: number;
  /** Normalized 0..1 ratio, or `null` when indeterminate. */
  ratio: number | null;
};

export type CircleGeometry = {
  readonly size: number;
  readonly strokeWidth: number;
  readonly center: number;
  readonly radius: number;
  readonly circumference: number;
  readonly viewBox: string;
  readonly strokeDasharray: number;
  /** Defined when determinate; `undefined` when indeterminate. */
  readonly strokeDashoffset: number | undefined;
};
```

**Geometry Computation Rules:**

1. Defaults: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Validation: if `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, throw `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. Pure Math (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` formatted as `"0 0 ${round(size, 4)} ${round(size, 4)}"`
   - `strokeDasharray = circumference`
   - `strokeDashoffset = ratio === null ? undefined : round(circumference * (1 - ratio), 4)`

### 5.3 Options, Props & Callbacks

```ts
export type ProgressCircleOptions = ProgressBarOptions & {
  /** Diameter of the circular SVG coordinate system. Defaults to `48`. */
  size?: number;
  /** Stroke thickness of both track and indicator rings. Defaults to `4`. */
  strokeWidth?: number;
};
```

### 5.4 `ProgressCircle` ARIA, SVG, `data-*` & CSS Variable Contract

`ProgressCircle` shares every `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate`, and `--progress-*` attribute with `ProgressBar` (§4.4), changing `data-slot` prefixes to `"progress-circle*"` and adding:

| Part | Attribute / CSS Var | Value | Condition |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Always |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Always |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Always |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Always |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Always |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Determinate only (removed when indeterminate) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Always |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Always |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Always |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Always |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Determinate only (**omitted** when indeterminate) |

> **React SVG Attribute Note:** `packages/core/src/contract.ts` includes `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray`, and `stroke-dashoffset -> strokeDashoffset` in `REACT_PROP_NAMES` so `toReactProps()` converts DOM prop-getter output cleanly without React DOM attribute warnings.

### 5.5 `ProgressCircle` Edge Cases

1. **Invalid Dimensions:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (which would produce zero or negative radius), or `NaN`/`Infinity` dimensions throw `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Compact Sizes:** `size: 16, strokeWidth: 2` produces `center: 8`, `radius: 7`, `circumference: 43.9823` cleanly for inline button/badge spinners.
3. **Indeterminate Dash Handling:** Because `stroke-dashoffset` is omitted in indeterminate mode, consumer CSS animations can freely animate `stroke-dashoffset` and `transform: rotate(...)` without fighting inline SVG attributes.
4. **Boundary Ratios:** `ratio = 0` yields `strokeDashoffset = circumference` (empty arc); `ratio = 1` yields `strokeDashoffset = 0` (full ring).
5. **Dynamic Size / Thickness Update:** Changing `size` or `strokeWidth` mid-stream updates geometry and CSS variables immediately while preserving current progress value, completion status, and `onComplete` state.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** Root container `<div>` owning step state, orientation, linear rules, and control callbacks.
- **`StepperList` (`data-slot="stepper-list"`):** Semantic ordered list `<ol>` owning `createRovingFocus` keyboard management.
- **`StepperStep` (`data-slot="stepper-step"`):** List item `<li>` representing one step (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** Interactive `<button type="button">` inside `StepperStep` (`aria-current="step"` when active, `aria-invalid="true"` on error, `disabled` when disabled, `aria-disabled="true"` when linear-locked).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** Visual step marker `<span aria-hidden="true">` mirroring its step's `data-state` and `data-step-index`.
- **`StepperTitle` (`data-slot="stepper-title"`):** Step heading `<span>` whose `id` feeds `StepperContent`'s `aria-labelledby`.
- **`StepperDescription` (`data-slot="stepper-description"`):** Optional secondary helper text `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`):** Decorative connector `<div aria-hidden="true">` placed between step `i` and step `i + 1` reflecting progression status.
- **`StepperContent` (`data-slot="stepper-content"`):** Optional panel `<div role="region">` paired via `aria-labelledby` / `aria-controls` for step `index`.
- **Control Triggers (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** Optional `<button type="button">` elements wired to `next()`, `prev()`, and `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Each step resolves to one primary `StepStatus` and orthogonal boolean flags:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Deterministic Precedence (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** If `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** Else if `step.error === true` -> `"error"`. *(If `index === activeStep`, `aria-current="step"` and `data-active=""` remain orthogonally present alongside `data-state="error"`, `data-error=""`, and `aria-invalid="true"` so consumers can style an active step that currently has validation errors.)*
3. **Active:** Else if `index === activeStep` -> `"active"`.
4. **Completed:** Else if `step.completed === true` (or `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** Otherwise -> `"upcoming"`.

**Connector Derivation (`resolveSeparatorStatus(index, stepStatuses)` for connector after step `index`, `0 <= index < count - 1`):**

- If `stepStatuses[index] === "error"` -> `"error"`
- Else if `stepStatuses[index] === "completed"` -> `"completed"`
- Else if `stepStatuses[index] === "active"` -> `"active"`
- Else if `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- Otherwise -> `"upcoming"`

### 6.3 State Machine & Transition Rules

```ts
export type StepDescriptor = {
  readonly id?: string;
  readonly disabled?: boolean;
  readonly optional?: boolean;
  readonly error?: boolean;
  readonly completed?: boolean;
};

export type StepperState = {
  readonly activeStep: number;
  readonly steps: readonly StepDescriptor[];
  readonly linear: boolean;
  readonly orientation: "horizontal" | "vertical";
  readonly disabled: boolean;
  readonly hoveredIndex: number;
  readonly pressedIndex: number;
  readonly focusedIndex: number;
  readonly focusVisibleIndex: number;
};
```

```mermaid
stateDiagram-v2
    [*] --> ActiveStep : "initial activeStep = first enabled step at/after defaultActiveStep (or -1 if none)"

    ActiveStep --> ActiveStep : "GO_TO(target) [canGoTo(target) == true]"
    ActiveStep --> ActiveStep : "NEXT [next enabled step exists and !(linear && activeStep has error)]"
    ActiveStep --> WorkflowComplete : "NEXT [no later enabled step exists and !(linear && activeStep has error)]"
    ActiveStep --> ActiveStep : "PREV [earlier enabled step exists]"

    ActiveStep --> ActiveStep : "GO_TO(target) [disabled or linear-locked (no-op)]"
    ActiveStep --> ActiveStep : "SET_STEP_ERROR / SET_STEP_COMPLETED / SET_STEP_DISABLED"

    WorkflowComplete --> ActiveStep : "PREV [last enabled step exists]"
    WorkflowComplete --> ActiveStep : "GO_TO(target) [non-disabled step in range]"
    WorkflowComplete --> ActiveStep : "RESET -> restore initial step & flags"
    ActiveStep --> ActiveStep : "RESET -> restore initial step & flags"
```

**Transition Algorithms:**

1. **`canGoTo(targetIndex)`:**
   - Must satisfy `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - Must satisfy `!state.disabled && !steps[targetIndex].disabled`.
   - If `linear === false`: returns `true` for every non-disabled step.
   - If `linear === true`:
     - Moving **backward** (`targetIndex <= activeStep`) is allowed unless `targetIndex` is disabled.
     - Moving **forward** (`targetIndex > activeStep`) requires every intermediate step `k` (`0 <= k < targetIndex`) that is `!steps[k].disabled && !steps[k].optional` to satisfy `isStepCompleted(k) && !steps[k].error`.
2. **`next()`:**
   - No-op if `state.disabled`, `steps.length === 0`, or `activeStep >= steps.length` (already complete).
   - If `linear === true && steps[activeStep]?.error === true`: blocked (no-op).
   - When `completeOnNext !== false`, marks `activeStep` completed.
   - Scans `i = activeStep + 1 .. steps.length - 1` for the first `!steps[i].disabled`.
   - If found: sets `activeStep = i` and fires `onActiveStepChange(i, details)`.
   - If not found (final enabled step finished): sets `activeStep = steps.length` (`isComplete = true`), fires `onActiveStepChange(steps.length, details)`, and fires `onComplete(details)`.
3. **`prev()`:**
   - No-op if `state.disabled` or `steps.length === 0`.
   - Scans backward from `Math.min(activeStep, steps.length) - 1` down to `0` for the nearest `!steps[i].disabled`.
   - If found: sets `activeStep = i` and fires `onActiveStepChange(i, details)`.
   - If none exists: no-op (`canPrev === false`).
4. **`goTo(index)`:**
   - If `!Number.isInteger(index) || index < 0 || index >= steps.length`: emits `devWarn` and returns without changing state.
   - If `!canGoTo(index)` (disabled or linear-locked): returns without changing state or calling `onActiveStepChange`.
   - Otherwise updates `activeStep = index` and calls `onActiveStepChange(index, details)`.
5. **`reset()`:**
   - Restores `completed`, `error`, and `disabled` flags to initial `steps` descriptor values.
   - Resolves `initialStep` to the first non-disabled index `>= defaultActiveStep` (or `-1` if all disabled).
   - Calls `onActiveStepChange(initialStep, details)` if `activeStep !== initialStep`, and invokes `onReset?.()`.

### 6.4 Options, Props & Callbacks

```ts
export type StepperStepSnapshot = {
  readonly index: number;
  readonly id: string | undefined;
  readonly status: StepStatus;
  readonly active: boolean;
  readonly completed: boolean;
  readonly error: boolean;
  readonly disabled: boolean;
  readonly optional: boolean;
  readonly locked: boolean;
};

export type StepperChangeDetails = {
  readonly activeStep: number;
  readonly previousStep: number;
  readonly isComplete: boolean;
  readonly steps: readonly StepperStepSnapshot[];
};

export type StepperOptions = {
  /** Step metadata descriptors (used in core/hook mode or synced by StepperStep children). */
  steps?: readonly StepDescriptor[];
  /** Total number of steps when descriptors are omitted. */
  stepCount?: number;
  /** Controlled zero-based active step (`stepCount` indicates workflow completion). */
  activeStep?: number | undefined;
  /** Initial active step in uncontrolled mode. Defaults to `0`. */
  defaultActiveStep?: number;
  /** Enforces sequential completion before advancing forward. Defaults to `true`. */
  linear?: boolean;
  /** Automatically marks the current step completed when `next()` advances past it. Defaults to `true`. */
  completeOnNext?: boolean;
  /** Layout & keyboard axis. Defaults to `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  /** Horizontal arrow direction. Defaults to `"auto"`. */
  dir?: RovingDirection;
  /** Whether arrow navigation wraps at boundaries. Defaults to `false`. */
  wrap?: boolean;
  /** Enables single-tab-stop roving tabindex via `@zealakit/ui-engine/keyboard`. Defaults to `true`. */
  rovingFocus?: boolean;
  /** Disables the entire stepper and all controls. */
  disabled?: boolean;
  /** Called when active step changes. */
  onActiveStepChange?: (step: number, details: StepperChangeDetails) => void;
  /** Called once when advancing past or completing the final enabled step. */
  onComplete?: (details: StepperChangeDetails) => void;
  /** Called when `reset()` runs. */
  onReset?: () => void;
  /** Optional announcement on step change, error, or completion via `@zealakit/ui-engine` `announce()`. */
  announce?: boolean | ((details: StepperChangeDetails) => string | null | undefined);
  announcePoliteness?: Politeness;
};
```

### 6.5 Orientation, RTL & Keyboard Navigation (`createRovingFocus`)

`Stepper` delegates roving focus to `createRovingFocus` from `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Configuration passed to `createRovingFocus`:**
  - `container`: the `[data-slot="stepper-list"]` `<ol>` element
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: returns connected `[data-slot="stepper-trigger"]` `<button>` elements sorted by DOM visual order (`compareDocumentPosition`, mirroring `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Skips explicitly disabled steps cleanly while keeping linear-locked upcoming steps reachable so keyboard/screen-reader users can inspect upcoming step labels and hear `aria-disabled="true"`.)*

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Both | Enters/exits the step list via the single `tabindex="0"` trigger (prefers the active trigger if enabled; otherwise first enabled trigger). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Moves focus to next/previous non-disabled trigger (automatically flipped when `dir` is `"rtl"` or computed CSS `direction === "rtl"`). **Does NOT auto-navigate `activeStep`** (manual activation). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Moves focus to next/previous non-disabled trigger, skipping disabled steps. Respects `wrap`. |
| `Home` / `End` | Both | Jumps focus to first / last non-disabled trigger. |
| `Enter` / `Space` | Both | Activates `goTo(index)` for the focused trigger (respecting `linear`, `disabled`, `!event.repeat`, and `!isImeComposing(event)`). Prevents default scrolling on `Space` and duplicate native `<button>` click synthesis on `Enter`/`Space`. |
| Any Arrow / `Home` / `End` | Nested stepper | `Stepper` ignores events whose target belongs to a nested descendant `[data-slot="stepper"]` (and calls `stopPropagation()` when handled), preventing outer steppers from intercepting inner navigation. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Always |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Always |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | Present when `true` (omitted otherwise) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Always (rendered on `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Always (rendered on `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Always |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Always |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | Present when respective condition is `true` |
| `StepperTrigger` | `type` | `"button"` | Always |
| `StepperTrigger` | `aria-current` | `"step"` | When `index === activeStep && !step.disabled` (omitted otherwise) |
| `StepperTrigger` | `aria-invalid` | `"true"` | When `step.error === true` (omitted otherwise) |
| `StepperTrigger` | `disabled` | `true` / `""` | When `stepper.disabled \|\| step.disabled` (omitted otherwise) |
| `StepperTrigger` | `aria-disabled` | `"true"` | When linear-locked (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Managed by `createRovingFocus` when `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / axis | Always |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Transient non-touch hover / active press / keyboard focus modality |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Always |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / axis | Always (for `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | Always; `hidden` / `data-active` controlled by `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Always |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Always |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Always |

### 6.7 `Stepper` Edge Cases

1. **Empty Steps (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` are safe no-ops without throwing.
2. **All Steps Disabled:** `activeStep = -1`, `createRovingFocus` returns `activeIndex = -1` and sets `tabindex="-1"` on all triggers cleanly without throwing.
3. **Initial `defaultActiveStep` Points to Disabled Step:** Uncontrolled initialization emits `devWarn` and selects the first non-disabled step `>= defaultActiveStep` (wrapping to first enabled step if none follow).
4. **Active Step Becomes Dynamically Disabled:** `resolveStepStatus` returns `"disabled"`; `next()`/`prev()` scan outward from `activeStep` to the nearest enabled step, and `rovingFocus.refresh()` moves `tabindex="0"` to the next enabled trigger.
5. **Dynamic Step Count Shrink:** When `steps.length` shrinks so `activeStep >= steps.length`, uncontrolled mode clamps to the last enabled step (or `-1` if empty), while controlled mode emits `devWarn` if `activeStep > nextLength`.
6. **Optional Steps in Linear Mode:** Steps with `optional: true` do not block `canGoTo(laterIndex)` in `linear: true` mode even if `completed === false`.
7. **Error on Active Step in Linear Mode:** `next()` is blocked while `steps[activeStep].error === true`, whereas `prev()` remains enabled so users can navigate backward to fix earlier inputs.
8. **Controlled Rejection:** If controlled `activeStep` stays fixed when `onActiveStepChange` fires, controller state strictly reflects the controlled `activeStep` prop.
9. **Double-Toggle / Double-Advance Prevention:** `Enter` `keydown` and `Space` `keyup` call `event.preventDefault()` on `<button type="button">` triggers so browsers never fire a second synthetic `click`.

---

## 7. Cross-Framework Adapter API Surface

All adapters wrap `@zealakit/progress` and expose idiomatic patterns matching `disclosure`, `pattern-input`, and `omniselect`:

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, all `get*Props()` getters, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | Observable `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Imperative methods + declarative markup `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | React controlled/uncontrolled props (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context keys | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + `*Change` emits (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context helpers | Svelte 5 runes with `$bindable()` props (`bind:value`, `bind:activeStep`) + `on*Change` callbacks |

---

## 8. Master `data-*` & CSS Custom Property Contract

Every constant below is defined once in `packages/core/src/attributes/names.ts` (mirroring `notice/packages/core/src/attributes/names.ts`):

| Attribute / Variable | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | All parts | Stable styling & E2E selector hook |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, track, indicator, step, trigger, separator, content | Primary visual state selector |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Layout & keyboard axis hook |
| `data-complete` | `""` (present when `true`, omitted otherwise) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Completion styling hook |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Indeterminate styling hook |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Orthogonal step state selectors |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Non-touch hover, active press, and `@zealakit/ui-engine` modality focus ring |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Numeric strings / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Headless CSS width/scale/label calculations |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / numeric strings | `ProgressCircle`, `ProgressCircleIndicator` | Headless SVG ring sizing & dash animation hooks |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (typed `Error` subclass in `packages/core/src/shared/errors.ts` with `readonly code: ProgressErrorCode`, mirroring `pattern-input`):
   - `"INVALID_RANGE"`: `min` or `max` is non-finite, or `min >= max`.
   - `"INVALID_DIMENSION"`: `ProgressCircle` `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size`, or non-finite.
   - `"INVALID_ORIENTATION"`: `Stepper` `orientation` is neither `"horizontal"`, `"vertical"`, nor `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` or `defaultActiveStep` is negative or non-integer.
   - `"INVALID_LINEAR_CONFIG"`: Non-boolean `linear`, `wrap`, or `completeOnNext`.
2. **Non-Fatal Dev Warnings (`devWarn`, gated on `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` receiving `NaN` or `±Infinity` values.
   - Switching between controlled (`!== undefined`) and uncontrolled (`undefined`) props mid-lifecycle (`createControllable`).
   - Calling `stepper.goTo(index)` with out-of-bounds or non-integer index.
   - Initializing `Stepper` with `defaultActiveStep` pointing to a disabled step.
   - Duplicate `id` values across `StepDescriptor` entries.
   - Missing accessible name (`!aria-label && !aria-labelledby && !title`) on `[role="progressbar"]` or empty label on `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (no DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/clamping, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, reducers, prop getters, `ProgressOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (`createRovingFocus` integration, RTL arrows, disabled skipping, IME composition guard, `data-focus-visible`, safe `style.setProperty()`). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` against built `dist/` | Testing Library React, `@vue/test-utils`, Svelte 5 mount/bind tests, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% covered across 4 adapters), `hydration-matrix.json` (SSR HTML -> client hydrate with zero mismatch), `nesting-matrix.json` (nested `Stepper` isolation). |
| **Accessibility Audit** | `axe-core` inside adapter tests + Playwright E2E | 0 violations across all states (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verify `role="progressbar"` announcements (omitted `aria-valuenow` when indeterminate, milestone throttling), `aria-current="step"`, `aria-invalid`, and `Stepper` arrow focus movement without accidental step changes. |

### 10.2 Repository Gate Commands (`pnpm check`)

Mirrors `disclosure/package.json` and `ui-engine/package.json`:

1. `pnpm build` (`tsc` for core/vanilla/react/vue; `svelte-package` for svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: peer-only `@zealakit/ui-engine`, no duplicate live regions or global registries)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` absent from `exports` and `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| 5-package monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, `pnpm check` gates | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| `@zealakit/ui-engine` peer contract (`^1.0.0-beta.3`, public entries only) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.en-US.md) |
| Roving focus, IME guard, primary pointer, announcer, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Pure core + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| `data-*` / CSS variable single source of truth & `boolAttr` / `round` helpers | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Adapter conventions (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Core Package Publication vs. Vendoring:** This spec keeps `@zealakit/progress` published (`"private": false`) and referenced via `peerDependencies: { "@zealakit/progress": "workspace:^" }`, matching `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json`, and `chrono/packages/core/package.json`. If private vendoring into `dist/vendor/core` (as described in `disclosure/.agents/AGENTS.md`) is preferred, update `packages/core/package.json` `"private": true` and add `scripts/vendor-core.mjs` before Phase 3.
2. **`ProgressCircle` Option Name:** `strokeWidth` (default `4`) is specified to match SVG `stroke-width` and `--progress-circle-stroke-width`; confirm whether a `thickness` alias should also be supported.
3. **`Stepper` Completion Sentinel (`activeStep === stepCount`):** Confirm whether completing the final enabled step via `next()` should advance `activeStep` to `stepCount` (with `isComplete = true`) or clamp `activeStep` at `stepCount - 1` with a separate `completed` state flag.
4. **`Stepper` Default `wrap` & Linear-Locked Focusability:** Confirm `wrap: false` default for sequential workflows and keeping linear-locked upcoming triggers focusable with `aria-disabled="true"` (skipping only explicitly `disabled` triggers in `createRovingFocus`).
