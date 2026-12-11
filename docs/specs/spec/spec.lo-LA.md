# Technical & Behavioral Specification — `@zealakit/progress`

ຂໍ້ກຳນົດນີ້ກຳນົດສະຖາປັດຕະຍະກຳ, ສັນຍາການເພິ່ງພາ (dependency contracts), ການຄຳນວນປັບຄ່າມາດຕະຖານ, ຕົວຊ່ວຍເລຂາຄະນິດວົງມົນ, state machines, prop/event APIs, ກົດລະບຽບການເຂົ້າເຖິງ (accessibility), ສັນຍາ `data-*` ແລະ CSS custom property, ກໍລະນີຂອບເຂດ (edge cases), ແລະ ແຜນການກວດສອບສຳລັບ Zealakit `progress` monorepo (`@zealakit/progress` ແລະ ອະແດັບເຕີ Vanilla, React, Vue, ແລະ Svelte).

ທຸກໆມາດຕະຖານໄດເຣັກທໍຣີ, ກົດ TypeScript, ຮູບແບບ attribute, ແລະ ການເຊື່ອມຕໍ່ `@zealakit/ui-engine` ແມ່ນອີງຕາມແພັກເກັດພີ່ນ້ອງທີ່ມີຢູ່ແລ້ວໃນ workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

ສະທ້ອນໂຄງຮ່າງ 5 ແພັກເກັດທີ່ໃຊ້ໃນ `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, ແລະ `toggle`:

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

ຊື່ໄຟລ໌ ແລະ ໂຟນເດີທັງໝົດຕ້ອງປະຕິບັດຕາມ `kebab-case` ຢ່າງເຂັ້ມງວດ (`X30`, ກວດສອບໂດຍ `check-file-names.mjs`). ໄຟລ໌ຄອມໂພເນັນ Svelte ຍັງໃຊ້ `kebab-case.svelte` ເຊັ່ນກັນ (ກົງກັບ `disclosure/packages/svelte/src/`).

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
ສະທ້ອນ `disclosure/packages/vue/src/`: **ໄຟລ໌ TypeScript ຢ່າງເຂັ້ມງວດ (`defineComponent` + `h()`), ບໍ່ມີ `.vue` SFCs**.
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
ສະທ້ອນ `disclosure/packages/svelte/src/`: Svelte 5 runes (``$props``, ``$bindable``, ``$state``, ``$derived``) ຄອມໄພລ໌ຜ່ານ `svelte-package -i src -o dist`.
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

| ແພັກເກັດ | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

ທຸກໆແພັກເກັດຕັ້ງຄ່າ `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, ແລະ ປະກາດ `@zealakit/ui-engine` (`^1.0.0-beta.2`) ແລະ `happy-dom` (`^21.0.4`) ໃນ `devDependencies` ສຳລັບການ build ແລະ ທົດສອບ.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` ນຳເຂົ້າ**ສະເພາະ**ຈາກຈຸດເຂົ້າສາທາລະນະຂອງ `@zealakit/ui-engine` (ກວດສອບທຽບກັບ `ui-engine/package.json` ແລະ `ui-engine/src/`). **ບໍ່ເຄີຍ**ໃຊ້ `@zealakit/ui-engine/internal`, ໂດຍຮັກສາຊ່ວງ peer ໄວ້ທີ່ `^1.0.0-beta.2` (`X23`).

| ຈຸດເຂົ້າ | ສັນຍາລັກທີ່ນຳເຂົ້າ | ໃຊ້ໂດຍ | ຈຸດປະສົງ |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla adapter / DOM binders | ສ້າງ ID ທີ່ບໍ່ຊ້ຳກັນໃນໜ້າ (`"zealakit-progress-<n>"`) ສຳລັບການຈັບຄູ່ `aria-labelledby`, `aria-controls`, ແລະ `StepperTrigger`/`StepperContent` ເມື່ອບໍ່ມີ `useId()` ຂອງ framework ຫຼື `id` ຈາກຜູ້ໃຊ້ |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | ສົ່ງການອັບເດດ milestone/completion/step-status ແບບເລືອກເປີດຜ່ານ live region ດຽວທົ່ວໜ້າ (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | ຍ້າຍໂຟກັສຢ່າງປອດໄພເມື່ອມີການຮ້ອງຂໍອັບເດດໂຟກັສຂັ້ນຕອນແບບໂປຣແກຣມ ຫຼື ແບບຄຳສັ່ງ |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | ຕິດຕາມໂໝດ `"keyboard"` ທຽບກັບ `"pointer"` ເພື່ອຂັບເຄື່ອນ `data-focus-visible` ຢ່າງສອດຄ່ອງໃນທົ່ວ `StepperTrigger` ແລະ control triggers |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | ຈັດການການນຳທາງດ້ວຍປຸ່ມລູກສອນ, ການປີ້ນທິດ RTL `dir`, `Home`/`End`, `wrap`, ການຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານ, ແລະ roving tab stop ດຽວ `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, ອະແດັບເຕີ | ປ້ອງກັນການຈັດການປຸ່ມ `Enter`/`Space`/ລູກສອນໃນຂະນະທີ່ IME ກຳລັງພິມປະກອບຄຳ |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, ອະແດັບເຕີ | ກັ່ນຕອງປຸ່ມເມົາສ໌ທີ່ບໍ່ແມ່ນປຸ່ມຫຼັກ (`event.button !== 0`) ແລະ pointer ສຳຮອງໃນ `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **ບໍ່ມີ Visual Styles (`BR-ARC-04`):** ທັງ `@zealakit/progress` ແລະ ອະແດັບເຕີໃດໆບໍ່ໄດ້ສົ່ງໄຟລ໌ `.css`, ໂທເຄັນທີມ, ກົດສີ, ໄອຄອນ SVG, ຫຼື ອະນິເມຊັນ `@keyframes`. ການສະແດງຜົນທາງສາຍຕາທັງໝົດຖືກຂັບເຄື່ອນຈາກພາຍນອກຜ່ານ `data-slot`, `data-state`, `data-orientation`, attribute `data-*` ແບບ boolean, ແລະ CSS custom properties `--progress-*` / `--progress-circle-*`.
2. **ການສົ່ງຕໍ່ CSS Custom Property ທີ່ປອດໄພ (ບໍ່ມີ `NS3` Sinks):**
   - Framework adapters (React, Vue, Svelte) ສົ່ງຄືນອັອບເຈັກ `style` ທີ່ມີປະເພດກຳນົດຊັດເຈນເຊິ່ງມີສະເພາະ custom properties `--progress-*` / `--progress-circle-*` ແລະ ລວມ `style` ທີ່ຜູ້ໃຊ້ສົ່ງມາໄວ້ຫຼັງຕົວແປຂອງ engine ເພື່ອໃຫ້ການຂຽນທັບຂອງຜູ້ໃຊ້ຊະນະສະເໝີ.
   - Vanilla / private DOM attach helpers ຂຽນຕົວແປ CSS ຜ່ານ `element.style.setProperty(name, value)` ເທົ່ານັ້ນ ແລະ ລຶບອອກຜ່ານ `element.style.removeProperty(name)` (ບໍ່ເຄີຍໃຊ້ `setAttribute("style", ...)` ຫຼື `.style.cssText = ...`, ສອດຄ່ອງກັບ `check:html-sinks` / `NS3`).
3. **ການແຍກ Pure Core ແລະ Private DOM (`NQ6`):**
   - `packages/core/src/index.ts` ຕ້ອງຄອມໄພລ໌ໄດ້ຢ່າງສະອາດພາຍໃຕ້ `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, ຍົກເວັ້ນ `src/dom` ແລະ `src/attach`).
   - `packages/core/package.json` `"exports"` ເປີດເຜີຍ `.`, `./attach`, ແລະ `./package.json`; `src/dom/` ບໍ່ເຄີຍຖືກ export ຫຼື ລະບຸໄວ້ໃນ `files`.
   - ອະແດັບເຕີບໍ່ເຄີຍສ້າງ `aria-live` region ແບບກຳນົດເອງ (`NQ2`) ຫຼື registry `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

ທັງ `ProgressBar` ແລະ `ProgressCircle` ໃຊ້ເຄື່ອງຈັກປັບຄ່າມາດຕະຖານ, ການສືບຫາສະຖານະ, ແລະ ການປະກາດ milestone ແບບກຳນົດໄດ້ແນ່ນອນອັນດຽວກັນ.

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

**ກົດການປັບຄ່າມາດຕະຖານແບບກຳນົດໄດ້ແນ່ນອນ:**

1. **ການກວດສອບຊ່ວງຄ່າ (`resolveRange`):**
   - ຄ່າເລີ່ມຕົ້ນຂອງ `min` ແມ່ນ `0`; ຄ່າເລີ່ມຕົ້ນຂອງ `max` ແມ່ນ `100`.
   - ຖ້າ `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, ໃຫ້ throw `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **ການກວດສອບ Indeterminate:**
   - ຖ້າ `indeterminate === true || value === null || value === undefined`, ໃຫ້ສົ່ງຄືນ `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **ການປ້ອງກັນ `value` ທີ່ບໍ່ແມ່ນຄ່າຈຳກັດ:**
   - ຖ້າ `Number.isNaN(value)`: ສົ່ງ `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) ແລະ ສົ່ງຄືນ snapshot ແບບ indeterminate ເພື່ອບໍ່ໃຫ້ `aria-valuenow` ຫຼື `--progress-percentage` ສົ່ງຄ່າ `NaN` ອອກມາ.
   - ຖ້າ `value === Infinity`: ສົ່ງ `devWarn` ແລະ ຈຳກັດຄ່າໄວ້ທີ່ `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - ຖ້າ `value === -Infinity`: ສົ່ງ `devWarn` ແລະ ຈຳກັດຄ່າໄວ້ທີ່ `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **ການຈຳກັດຄ່າຈຳກັດ ແລະ ຄວາມລະອຽດ:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (ຕົວຢ່າງ: `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (ຕົວຢ່າງ: `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - ໝາຍເຫດ: `value === 0` (ຫຼື `value === min`) ຈະແກ້ໄຂຢ່າງເຂັ້ມງວດເປັນ `state: "loading"`, `ratio: 0`, `percentage: 0` (ບໍ່ເຄີຍເປັນ `"indeterminate"`).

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

ການປະກາດສຳລັບ screen-reader ແມ່ນ**ແບບເລືອກເປີດ (opt-in)** ແລະ ສົ່ງຜ່ານ `announce(message, { politeness })` ຈາກ `@zealakit/ui-engine` ເທົ່ານັ້ນ:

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

- ເມື່ອ `announce` ເປັນ `true` ຫຼື ເປັນອັອບເຈັກ, ຕົວຄວບຄຸມຈະຕິດຕາມ `announcedMilestones: Set<number>`:
  - ທຸກຄັ້ງທີ່ `percentage` ຂ້າມຜ່ານ ຫຼື ເທົ່າກັບ milestone `m` ທີ່ຕັ້ງຄ່າໄວ້ເຊິ່ງຍັງບໍ່ຢູ່ໃນ `announcedMilestones`, ໃຫ້ໝາຍ milestone ທັງໝົດທີ່ຂ້າມຜ່ານ `<= percentage` ແລະ ເອີ້ນ `announce(...)` ຄັ້ງດຽວສຳລັບ milestone ສູງສຸດທີ່ຂ້າມຜ່ານ (ປ້ອງກັນຄິວລົ້ນເມື່ອຄ່າກະໂດດຂ້າມຫຼາຍ).
  - ຖ້າ `value` ຫຼຸດກັບໄປທີ່ `min` (ຫຼື ເມື່ອ `RESET` ເຮັດວຽກ, ຫຼື `state` ປ່ຽນເປັນ `"indeterminate"`), ໃຫ້ລ້າງ `announcedMilestones` ເພື່ອໃຫ້ການອັບໂຫຼດທີ່ເລີ່ມໃໝ່ປະກາດໄດ້ຢ່າງສະອາດ.
  - ບໍ່ເຄີຍສ້າງອົງປະກອບ `aria-live` ພາຍໃນ (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** ອົງປະກອບຫຼັກ `<div role="progressbar">` ທີ່ເປັນເຈົ້າຂອງ ARIA progress attributes, `data-*` state attributes, ແລະ root `--progress-*` custom properties.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** `<div aria-hidden="true">` ໂຄງສ້າງທາງເລືອກທີ່ຫໍ່ຫຸ້ມແຖບ indicator.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** `<div aria-hidden="true">` ສ່ວນເຕີມເຕັມທາງເລືອກທີ່ສະທ້ອນ `data-state` ແລະ `--progress-percentage` / `--progress-ratio` ປັດຈຸບັນ.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** `<span>` / `<label>` ທາງເລືອກທີ່ມີ `id` ທີ່ສ້າງຂຶ້ນໂດຍອັດຕະໂນມັດເຊື່ອມຕໍ່ກັບ `aria-labelledby` ຂອງອົງປະກອບຫຼັກ.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** `<span aria-hidden="true">` ທາງເລືອກທີ່ສະແດງຂໍ້ຄວາມທີ່ຈັດຮູບແບບແລ້ວ (`getValueText(snapshot)` ຫຼື `"<percentage>%"`, ຫວ່າງ/ລະເວັ້ນ ຫຼື ກຳນົດເອງເມື່ອເປັນ indeterminate) ໂດຍບໍ່ຊ້ຳຊ້ອນກັບ `aria-valuetext` ຂອງອົງປະກອບຫຼັກ.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` ມອບໝາຍການຈຳກັດຄ່າ/ຊ່ວງໃຫ້ `resolveProgressSnapshot()` ແລະ ຄຳນວນ `didComplete` (`prev.state !== "complete" && next.state === "complete"`) ແລະ `didStateChange` (`prev.state !== next.state`).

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

> **ໝາຍເຫດກ່ຽວກັບ Controlled ທຽບກັບ Uncontrolled:** ແຕກຕ່າງຈາກສະວິດແບບ boolean, `ProgressBar` ແລະ `ProgressCircle` ມັກຈະໄດ້ຮັບ `value={null}` ໂດຍເຈດຕະນາເພື່ອສະແດງເຖິງ **controlled indeterminate loading**. ດັ່ງນັ້ນ:
> - `value !== undefined` ເລືອກໂໝດ **controlled** (ລວມທັງ `value={null}`).
> - `value === undefined` ເລືອກໂໝດ **uncontrolled**, ເລີ່ມຕົ້ນຈາກ `defaultValue ?? (indeterminate ? null : min)`.
> - ການປ່ຽນ `value` ລະຫວ່າງ `undefined` ແລະ ຄ່າທີ່ກຳນົດ (`number | null`) ຫຼັງຈາກ mount ຈະສົ່ງ `devWarn` ຜ່ານ `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| ສ່ວນ | Attribute / CSS Var | ຄ່າ | ເງື່ອນໄຂ |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | ສະເໝີ |
| `ProgressBar` | `aria-valuemin` | `String(min)` | ສະເໝີ |
| `ProgressBar` | `aria-valuemax` | `String(max)` | ສະເໝີ |
| `ProgressBar` | `aria-valuenow` | `String(value)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (**ລະເວັ້ນ**ເມື່ອເປັນ indeterminate) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | ເມື່ອມີການສົ່ງ `getValueText`, ຫຼື ຄ່າເລີ່ມຕົ້ນ `"<percentage>%"` ເມື່ອມີຄ່າແນ່ນອນ |
| `ProgressBar` | `aria-labelledby` | `labelId` | ເມື່ອ `ProgressBarLabel` ຖືກ mount ຫຼື ມີການສົ່ງ `labelId` (ແລະ ບໍ່ມີ `aria-label` ທີ່ກຳນົດເອງ) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | ສະເໝີ |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | ສະເໝີ |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລະເວັ້ນເມື່ອເປັນ indeterminate) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | ສະເໝີ |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລະເວັ້ນເມື່ອເປັນ indeterminate) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | ເມື່ອ `isComplete === true` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | ເມື່ອ `isIndeterminate === true` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລຶບອອກເມື່ອເປັນ indeterminate) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | ສະເໝີ |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລຶບອອກເມື່ອເປັນ indeterminate) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (ຕົວຢ່າງ `"42.5%"`) | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລຶບອອກເມື່ອເປັນ indeterminate) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | ສະເໝີ |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | ສະເໝີ |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | ສະເໝີ |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | ສະເໝີ |

### 4.5 `ProgressBar` Edge Cases

1. **ຊ່ວງຄ່າກຳນົດເອງ / ຄ່າລົບ / ທົດສະນິຍົມ:** `min: -50, max: 50, value: 0` ແກ້ໄຂຢ່າງສະອາດເປັນ `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` ແກ້ໄຂເປັນ `ratio: 0.25`, `percentage: 25`.
2. **ຂອບເຂດບໍ່ຖືກຕ້ອງ (`min >= max` ຫຼື `min`/`max` ບໍ່ແມ່ນຄ່າຈຳກັດ):** throw `ProgressOptionsError` ແບບ synchronous ລະຫວ່າງການແກ້ໄຂຕົວເລືອກ (`code: "INVALID_RANGE"`).
3. **ຄ່າຈຳກັດທີ່ຢູ່ນອກຂອບເຂດ:** `value < min` ຈຳກັດໄວ້ທີ່ `min` (`0%`, `"loading"`); `value > max` ຈຳກັດໄວ້ທີ່ `max` (`100%`, `"complete"`).
4. **ສູນ ທຽບກັບ Indeterminate:** `value: 0` ພ້ອມຄ່າເລີ່ມຕົ້ນ `min: 0, max: 100` ແມ່ນ `"loading"` ແບບມີຄ່າແນ່ນອນ (`aria-valuenow="0"`, `data-state="loading"`), ບໍ່ເຄີຍເປັນ `"indeterminate"`.
5. **ການອັບເດດຊ້ຳທີ່ `max`:** ການເອີ້ນ `setValue(100)` ສອງຄັ້ງຕິດຕໍ່ກັນຈະເອີ້ນ `onComplete` ສະເພາະໃນການປ່ຽນເຂົ້າສູ່ `"complete"` ຄັ້ງທຳອິດເທົ່ານັ້ນ. ການຫຼຸດລົງຕ່ຳກວ່າ `max` (ຕົວຢ່າງ: `setValue(80)`) ຈະຕັ້ງຄ່າ `onComplete` ໃຫ້ພ້ອມເຮັດວຽກໃໝ່.
6. **ການຫົດຕົວຂອງ `max` ແບບໄດນາມິກ:** ຖ້າ `value` ແມ່ນ `60` ແລະ `max` ປ່ຽນຈາກ `100` ເປັນ `50`, `clamped` ຈະກາຍເປັນ `50`, `state` ຈະປ່ຽນເປັນ `"complete"`, ແລະ `onComplete` ຈະຖືກເອີ້ນຄັ້ງດຽວ.
7. **ການແຈ້ງເຕືອນຊື່ການເຂົ້າເຖິງ (Accessible Name):** ໃນໂໝດ DOM attach / dev, ໃຫ້ສົ່ງ `devWarn` ຖ້າ `[role="progressbar"]` ຂາດ `aria-label`, `aria-labelledby`, ແລະ `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** ອົງປະກອບຫຼັກ `<div role="progressbar">` ທີ່ເປັນເຈົ້າຂອງ ARIA ຄ່າ/ສະຖານະ ແລະ `data-*` attributes ຮ່ວມກັນ ບວກກັບຕົວແປ CSS ທັງ `--progress-*` ແລະ `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** `<svg aria-hidden="true" focusable="false">` ເພື່ອການຕົກແຕ່ງທີ່ມີ `viewBox` ທີ່ຄຳນວນແລ້ວ.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** `<circle>` ພື້ນຫຼັງ (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** `<circle>` ເສັ້ນໂຄ້ງດ້ານໜ້າ (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray`, ແລະ `stroke-dashoffset` ເມື່ອມີຄ່າແນ່ນອນ).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** `<span>` ທາງເລືອກທີ່ເຊື່ອມຕໍ່ກັບ `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** `<span aria-hidden="true">` ທາງເລືອກທີ່ສະແດງຂໍ້ຄວາມທີ່ຈັດຮູບແບບແລ້ວພາຍໃນ ຫຼື ຂ້າງວົງແຫວນ.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` ນຳໃຊ້ຄວາມໝາຍຂອງ `resolveProgressSnapshot()` ແລະ `progressBarReducer` ໂດຍກົງ, ໂດຍເພີ່ມຕົວຊ່ວຍເລຂາຄະນິດວົງມົນທີ່ບໍລິສຸດ ແລະ ປອດ DOM:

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

**ກົດການຄຳນວນເລຂາຄະນິດ:**

1. ຄ່າເລີ່ມຕົ້ນ: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. ການກວດສອບ: ຖ້າ `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, ໃຫ້ throw `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. ຄະນິດສາດບໍລິສຸດ (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` ຈັດຮູບແບບເປັນ `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` ໃຊ້ທຸກໆ `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate`, ແລະ `--progress-*` attribute ຮ່ວມກັບ `ProgressBar` (§4.4), ໂດຍປ່ຽນຄຳນຳໜ້າ `data-slot` ເປັນ `"progress-circle*"` ແລະ ເພີ່ມ:

| ສ່ວນ | Attribute / CSS Var | ຄ່າ | ເງື່ອນໄຂ |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | ສະເໝີ |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | ສະເໝີ |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | ສະເໝີ |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | ສະເໝີ |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | ສະເໝີ |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (ລຶບອອກເມື່ອເປັນ indeterminate) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | ສະເໝີ |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | ສະເໝີ |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | ສະເໝີ |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | ສະເໝີ |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | ສະເພາະເມື່ອມີຄ່າແນ່ນອນ (**ລະເວັ້ນ**ເມື່ອເປັນ indeterminate) |

> **ໝາຍເຫດ React SVG Attribute:** `packages/core/src/contract.ts` ລວມເອົາ `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray`, ແລະ `stroke-dashoffset -> strokeDashoffset` ໄວ້ໃນ `REACT_PROP_NAMES` ເພື່ອໃຫ້ `toReactProps()` ແປງຜົນລັບຂອງ DOM prop-getter ໄດ້ຢ່າງສະອາດໂດຍບໍ່ມີຄຳເຕືອນ React DOM attribute.

### 5.5 `ProgressCircle` Edge Cases

1. **ຂະໜາດບໍ່ຖືກຕ້ອງ:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (ເຊິ່ງຈະເຮັດໃຫ້ລັດສະໝີເປັນສູນ ຫຼື ຄ່າລົບ), ຫຼື ຂະໜາດທີ່ເປັນ `NaN`/`Infinity` ຈະ throw `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **ຂະໜາດກະທັດຮັດ:** `size: 16, strokeWidth: 2` ສ້າງ `center: 8`, `radius: 7`, `circumference: 43.9823` ຢ່າງສະອາດສຳລັບ spinner ໃນປຸ່ມ/ປ້າຍແບບ inline.
3. **ການຈັດການ Dash ແບບ Indeterminate:** ເນື່ອງຈາກ `stroke-dashoffset` ຖືກລະເວັ້ນໃນໂໝດ indeterminate, CSS animations ຂອງຜູ້ໃຊ້ສາມາດເຮັດອະນິເມຊັນ `stroke-dashoffset` ແລະ `transform: rotate(...)` ໄດ້ຢ່າງອິດສະຫຼະໂດຍບໍ່ຂັດແຍ້ງກັບ inline SVG attributes.
4. **ອັດຕາສ່ວນຂອບເຂດ:** `ratio = 0` ໃຫ້ຄ່າ `strokeDashoffset = circumference` (ເສັ້ນໂຄ້ງຫວ່າງ); `ratio = 1` ໃຫ້ຄ່າ `strokeDashoffset = 0` (ວົງແຫວນເຕັມ).
5. **ການອັບເດດຂະໜາດ / ຄວາມໜາແບບໄດນາມິກ:** ການປ່ຽນ `size` ຫຼື `strokeWidth` ລະຫວ່າງເຮັດວຽກຈະອັບເດດເລຂາຄະນິດ ແລະ ຕົວແປ CSS ທັນທີ ໃນຂະນະທີ່ຍັງຮັກສາຄ່າ progress ປັດຈຸບັນ, ສະຖານະຄວາມສຳເລັດ, ແລະ ສະຖານະ `onComplete`.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** ຄອນເທນເນີຫຼັກ `<div>` ທີ່ເປັນເຈົ້າຂອງສະຖານະຂັ້ນຕອນ, ທິດທາງ, ກົດ linear, ແລະ control callbacks.
- **`StepperList` (`data-slot="stepper-list"`):** ລາຍການຕາມລຳດັບແບບ semantic `<ol>` ທີ່ເປັນເຈົ້າຂອງການຈັດການແປ້ນພິມ `createRovingFocus`.
- **`StepperStep` (`data-slot="stepper-step"`):** ລາຍການ `<li>` ທີ່ແທນໜຶ່ງຂັ້ນຕອນ (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** `<button type="button">` ແບບໂຕ້ຕອບພາຍໃນ `StepperStep` (`aria-current="step"` ເມື່ອ active, `aria-invalid="true"` ເມື່ອມີ error, `disabled` ເມື່ອປິດໃຊ້ງານ, `aria-disabled="true"` ເມື່ອຖືກລັອກແບບ linear).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** ຕົວໝາຍຂັ້ນຕອນທາງສາຍຕາ `<span aria-hidden="true">` ທີ່ສະທ້ອນ `data-state` ແລະ `data-step-index` ຂອງຂັ້ນຕອນນັ້ນ.
- **`StepperTitle` (`data-slot="stepper-title"`):** ຫົວຂໍ້ຂັ້ນຕອນ `<span>` ເຊິ່ງ `id` ຂອງມັນຖືກສົ່ງໃຫ້ `aria-labelledby` ຂອງ `StepperContent`.
- **`StepperDescription` (`data-slot="stepper-description"`):** ຂໍ້ຄວາມຊ່ວຍເຫຼືອຮອງທາງເລືອກ `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`):** ຕົວເຊື່ອມຕໍ່ຕົກແຕ່ງ `<div aria-hidden="true">` ທີ່ວາງໄວ້ລະຫວ່າງຂັ້ນຕອນ `i` ແລະ ຂັ້ນຕອນ `i + 1` ທີ່ສະທ້ອນສະຖານະຄວາມຄືບໜ້າ.
- **`StepperContent` (`data-slot="stepper-content"`):** ແຜງທາງເລືອກ `<div role="region">` ທີ່ຈັບຄູ່ຜ່ານ `aria-labelledby` / `aria-controls` ສຳລັບຂັ້ນຕອນ `index`.
- **Control Triggers (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** ອົງປະກອບ `<button type="button">` ທາງເລືອກທີ່ເຊື່ອມຕໍ່ກັບ `next()`, `prev()`, ແລະ `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

ແຕ່ລະຂັ້ນຕອນຈະແກ້ໄຂເປັນ `StepStatus` ຫຼັກໜຶ່ງອັນ ແລະ boolean flags ທີ່ຕັ້ງສາກກັນ:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**ລຳດັບຄວາມສຳຄັນແບບກຳນົດໄດ້ແນ່ນອນ (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** ຖ້າ `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `step.error === true` -> `"error"`. *(ຖ້າ `index === activeStep`, `aria-current="step"` ແລະ `data-active=""` ຈະຍັງຄົງຢູ່ຄຽງຄູ່ກັບ `data-state="error"`, `data-error=""`, ແລະ `aria-invalid="true"` ເພື່ອໃຫ້ຜູ້ໃຊ້ສາມາດຈັດຮູບແບບຂັ້ນຕອນທີ່ກຳລັງ active ເຊິ່ງມີຂໍ້ຜິດພາດການກວດສອບໄດ້.)*
3. **Active:** ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `index === activeStep` -> `"active"`.
4. **Completed:** ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `step.completed === true` (ຫຼື `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** ໃນກໍລະນີອື່ນ -> `"upcoming"`.

**ການສືບຫາຕົວເຊື່ອມຕໍ່ (`resolveSeparatorStatus(index, stepStatuses)` ສຳລັບຕົວເຊື່ອມຕໍ່ຫຼັງຂັ້ນຕອນ `index`, `0 <= index < count - 1`):**

- ຖ້າ `stepStatuses[index] === "error"` -> `"error"`
- ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `stepStatuses[index] === "completed"` -> `"completed"`
- ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `stepStatuses[index] === "active"` -> `"active"`
- ຖ້າບໍ່ດັ່ງນັ້ນ ຖ້າ `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- ໃນກໍລະນີອື່ນ -> `"upcoming"`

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

**ອັນກໍຣິທຶມການປ່ຽນສະຖານະ:**

1. **`canGoTo(targetIndex)`:**
   - ຕ້ອງສອດຄ່ອງກັບ `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - ຕ້ອງສອດຄ່ອງກັບ `!state.disabled && !steps[targetIndex].disabled`.
   - ຖ້າ `linear === false`: ສົ່ງຄືນ `true` ສຳລັບທຸກຂັ້ນຕອນທີ່ບໍ່ໄດ້ປິດໃຊ້ງານ.
   - ຖ້າ `linear === true`:
     - ການເລື່ອນ**ຖອຍຫຼັງ** (`targetIndex <= activeStep`) ແມ່ນອະນຸຍາດ ຍົກເວັ້ນ `targetIndex` ຖືກປິດໃຊ້ງານ.
     - ການເລື່ອນ**ໄປໜ້າ** (`targetIndex > activeStep`) ຕ້ອງການໃຫ້ທຸກຂັ້ນຕອນກາງ `k` (`0 <= k < targetIndex`) ທີ່ `!steps[k].disabled && !steps[k].optional` ສອດຄ່ອງກັບ `isStepCompleted(k) && !steps[k].error`.
2. **`next()`:**
   - ບໍ່ເຮັດຫຍັງ (no-op) ຖ້າ `state.disabled`, `steps.length === 0`, ຫຼື `activeStep >= steps.length` (ສຳເລັດແລ້ວ).
   - ຖ້າ `linear === true && steps[activeStep]?.error === true`: ຖືກບລັອກ (no-op).
   - ເມື່ອ `completeOnNext !== false`, ໝາຍ `activeStep` ວ່າສຳເລັດແລ້ວ.
   - ສະແກນ `i = activeStep + 1 .. steps.length - 1` ເພື່ອຫາ `!steps[i].disabled` ທຳອິດ.
   - ຖ້າພົບ: ຕັ້ງ `activeStep = i` ແລະ ເອີ້ນ `onActiveStepChange(i, details)`.
   - ຖ້າບໍ່ພົບ (ຂັ້ນຕອນທີ່ເປີດໃຊ້ງານສຸດທ້າຍສຳເລັດແລ້ວ): ຕັ້ງ `activeStep = steps.length` (`isComplete = true`), ເອີ້ນ `onActiveStepChange(steps.length, details)`, ແລະ ເອີ້ນ `onComplete(details)`.
3. **`prev()`:**
   - ບໍ່ເຮັດຫຍັງ (no-op) ຖ້າ `state.disabled` ຫຼື `steps.length === 0`.
   - ສະແກນຖອຍຫຼັງຈາກ `Math.min(activeStep, steps.length) - 1` ລົງໄປຫາ `0` ເພື່ອຫາ `!steps[i].disabled` ທີ່ໃກ້ທີ່ສຸດ.
   - ຖ້າພົບ: ຕັ້ງ `activeStep = i` ແລະ ເອີ້ນ `onActiveStepChange(i, details)`.
   - ຖ້າບໍ່ມີ: ບໍ່ເຮັດຫຍັງ (`canPrev === false`).
4. **`goTo(index)`:**
   - ຖ້າ `!Number.isInteger(index) || index < 0 || index >= steps.length`: ສົ່ງ `devWarn` ແລະ ສົ່ງຄືນໂດຍບໍ່ປ່ຽນສະຖານະ.
   - ຖ້າ `!canGoTo(index)` (ປິດໃຊ້ງານ ຫຼື ຖືກລັອກແບບ linear): ສົ່ງຄືນໂດຍບໍ່ປ່ຽນສະຖານະ ຫຼື ເອີ້ນ `onActiveStepChange`.
   - ຖ້າບໍ່ດັ່ງນັ້ນ ອັບເດດ `activeStep = index` ແລະ ເອີ້ນ `onActiveStepChange(index, details)`.
5. **`reset()`:**
   - ຟື້ນຟູຄ່າ flags `completed`, `error`, ແລະ `disabled` ກັບໄປເປັນຄ່າເລີ່ມຕົ້ນຂອງ `steps` descriptor.
   - ແກ້ໄຂ `initialStep` ໄປເປັນດັດຊະນີທີ່ບໍ່ໄດ້ປິດໃຊ້ງານທຳອິດ `>= defaultActiveStep` (ຫຼື `-1` ຖ້າທັງໝົດຖືກປິດໃຊ້ງານ).
   - ເອີ້ນ `onActiveStepChange(initialStep, details)` ຖ້າ `activeStep !== initialStep`, ແລະ ເອີ້ນ `onReset?.()`.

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

`Stepper` ມອບໝາຍ roving focus ໃຫ້ກັບ `createRovingFocus` ຈາກ `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **ການຕັ້ງຄ່າທີ່ສົ່ງໃຫ້ `createRovingFocus`:**
  - `container`: ອົງປະກອບ `<ol>` ຂອງ `[data-slot="stepper-list"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: ສົ່ງຄືນອົງປະກອບ `<button>` ຂອງ `[data-slot="stepper-trigger"]` ທີ່ເຊື່ອມຕໍ່ຢູ່ ໂດຍຈັດລຽງຕາມລຳດັບການສະແດງຜົນ DOM (`compareDocumentPosition`, ສະທ້ອນ `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(ຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານຢ່າງຊັດເຈນໄດ້ຢ່າງສະອາດ ໃນຂະນະທີ່ຍັງໃຫ້ຂັ້ນຕອນຖັດໄປທີ່ຖືກລັອກແບບ linear ສາມາດເຂົ້າເຖິງໄດ້ ເພື່ອໃຫ້ຜູ້ໃຊ້ແປ້ນພິມ/screen-reader ສາມາດກວດສອບປ້າຍຊື່ຂັ້ນຕອນຖັດໄປ ແລະ ໄດ້ຍິນ `aria-disabled="true"`.)*

| ປຸ່ມ | ທິດທາງ | ພຶດຕິກຳ |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | ທັງສອງ | ເຂົ້າ/ອອກຈາກລາຍການຂັ້ນຕອນຜ່ານ trigger ດຽວທີ່ມີ `tabindex="0"` (ໃຫ້ຄວາມສຳຄັນກັບ active trigger ຖ້າເປີດໃຊ້ງານ; ຖ້າບໍ່ດັ່ງນັ້ນແມ່ນ trigger ທຳອິດທີ່ເປີດໃຊ້ງານ). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | ຍ້າຍໂຟກັສໄປຍັງ trigger ຖັດໄປ/ກ່ອນໜ້າທີ່ບໍ່ໄດ້ປິດໃຊ້ງານ (ປີ້ນທິດອັດຕະໂນມັດເມື່ອ `dir` ເປັນ `"rtl"` ຫຼື ຄ່າ CSS `direction === "rtl"`). **ບໍ່ປ່ຽນ `activeStep` ໂດຍອັດຕະໂນມັດ** (ການເປີດໃຊ້ງານດ້ວຍຕົນເອງ). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | ຍ້າຍໂຟກັສໄປຍັງ trigger ຖັດໄປ/ກ່ອນໜ້າທີ່ບໍ່ໄດ້ປິດໃຊ້ງານ, ໂດຍຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານ. ເຄົາລົບຄ່າ `wrap`. |
| `Home` / `End` | ທັງສອງ | ກະໂດດໂຟກັສໄປຍັງ trigger ທຳອິດ / ສຸດທ້າຍທີ່ບໍ່ໄດ້ປິດໃຊ້ງານ. |
| `Enter` / `Space` | ທັງສອງ | ເປີດໃຊ້ງານ `goTo(index)` ສຳລັບ trigger ທີ່ມີໂຟກັສ (ເຄົາລົບ `linear`, `disabled`, `!event.repeat`, ແລະ `!isImeComposing(event)`). ປ້ອງກັນການເລື່ອນໜ້າເລີ່ມຕົ້ນໃນປຸ່ມ `Space` ແລະ ການສັງເຄາະຄລິກ `<button>` ຊ້ຳຊ້ອນໃນ `Enter`/`Space`. |
| ປຸ່ມລູກສອນໃດໆ / `Home` / `End` | Stepper ທີ່ຊ້ອນກັນ | `Stepper` ລະເລີຍອີເວັນທີ່ເປົ້າໝາຍຂຶ້ນກັບ `[data-slot="stepper"]` ລູກຫຼານທີ່ຊ້ອນຢູ່ພາຍໃນ (ແລະ ເອີ້ນ `stopPropagation()` ເມື່ອຈັດການແລ້ວ), ປ້ອງກັນບໍ່ໃຫ້ stepper ດ້ານນອກຂັດຂວາງການນຳທາງດ້ານໃນ. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| ອົງປະກອບ | Attribute | ຄ່າ | ເງື່ອນໄຂ |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | ສະເໝີ |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | ສະເໝີ |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | ປາກົດເມື່ອເປັນ `true` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | ສະເໝີ (ສະແດງຜົນໃນ `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | ສະເໝີ (ສະແດງຜົນໃນ `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | ສະເໝີ |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | ສະເໝີ |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | ປາກົດເມື່ອເງື່ອນໄຂທີ່ກ່ຽວຂ້ອງເປັນ `true` |
| `StepperTrigger` | `type` | `"button"` | ສະເໝີ |
| `StepperTrigger` | `aria-current` | `"step"` | ເມື່ອ `index === activeStep && !step.disabled` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `StepperTrigger` | `aria-invalid` | `"true"` | ເມື່ອ `step.error === true` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `StepperTrigger` | `disabled` | `true` / `""` | ເມື່ອ `stepper.disabled \|\| step.disabled` (ລະເວັ້ນໃນກໍລະນີອື່ນ) |
| `StepperTrigger` | `aria-disabled` | `"true"` | ເມື່ອຖືກລັອກແບບ linear (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | ຈັດການໂດຍ `createRovingFocus` ເມື່ອ `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / ແກນ | ສະເໝີ |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | ການວາງເມົາສ໌ແບບບໍ່ແມ່ນສຳຜັດ / ການກົດຄ້າງ / ໂໝດໂຟກັສແປ້ນພິມຊົ່ວຄາວ |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | ສະເໝີ |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / ແກນ | ສະເໝີ (ສຳລັບ `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | ສະເໝີ; `hidden` / `data-active` ຄວບຄຸມໂດຍ `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | ສະເໝີ |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | ສະເໝີ |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | ສະເໝີ |

### 6.7 `Stepper` Edge Cases

1. **ຂັ້ນຕອນຫວ່າງເປົ່າ (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` ເປັນ no-ops ທີ່ປອດໄພໂດຍບໍ່ throw error.
2. **ທຸກຂັ້ນຕອນຖືກປິດໃຊ້ງານ:** `activeStep = -1`, `createRovingFocus` ສົ່ງຄືນ `activeIndex = -1` ແລະ ຕັ້ງ `tabindex="-1"` ໃຫ້ທຸກ triggers ຢ່າງສະອາດໂດຍບໍ່ throw error.
3. **`defaultActiveStep` ເລີ່ມຕົ້ນຊີ້ໄປຍັງຂັ້ນຕອນທີ່ປິດໃຊ້ງານ:** ການເລີ່ມຕົ້ນແບບ uncontrolled ຈະສົ່ງ `devWarn` ແລະ ເລືອກຂັ້ນຕອນທຳອິດທີ່ບໍ່ໄດ້ປິດໃຊ້ງານ `>= defaultActiveStep` (ວົນກັບໄປຂັ້ນຕອນທີ່ເປີດໃຊ້ງານທຳອິດຖ້າບໍ່ມີຕາມຫຼັງ).
4. **ຂັ້ນຕອນ Active ຖືກປິດໃຊ້ງານແບບໄດນາມິກ:** `resolveStepStatus` ສົ່ງຄືນ `"disabled"`; `next()`/`prev()` ສະແກນອອກໄປຈາກ `activeStep` ຫາຂັ້ນຕອນທີ່ເປີດໃຊ້ງານໃກ້ທີ່ສຸດ, ແລະ `rovingFocus.refresh()` ຍ້າຍ `tabindex="0"` ໄປຍັງ trigger ທີ່ເປີດໃຊ້ງານຖັດໄປ.
5. **ການຫຼຸດຈຳນວນຂັ້ນຕອນແບບໄດນາມິກ:** ເມື່ອ `steps.length` ຫຼຸດລົງຈົນ `activeStep >= steps.length`, ໂໝດ uncontrolled ຈະຈຳກັດໄວ້ທີ່ຂັ້ນຕອນທີ່ເປີດໃຊ້ງານສຸດທ້າຍ (ຫຼື `-1` ຖ້າຫວ່າງ), ໃນຂະນະທີ່ໂໝດ controlled ຈະສົ່ງ `devWarn` ຖ້າ `activeStep > nextLength`.
6. **ຂັ້ນຕອນທາງເລືອກໃນໂໝດ Linear:** ຂັ້ນຕອນທີ່ມີ `optional: true` ຈະບໍ່ບລັອກ `canGoTo(laterIndex)` ໃນໂໝດ `linear: true` ເຖິງແມ່ນວ່າ `completed === false`.
7. **ຂໍ້ຜິດພາດໃນຂັ້ນຕອນ Active ໃນໂໝດ Linear:** `next()` ຈະຖືກບລັອກໃນຂະນະທີ່ `steps[activeStep].error === true`, ໃນຂະນະທີ່ `prev()` ຍັງຄົງເປີດໃຊ້ງານເພື່ອໃຫ້ຜູ້ໃຊ້ສາມາດກັບໄປແກ້ໄຂຂໍ້ມູນກ່ອນໜ້າໄດ້.
8. **ການປະຕິເສດແບບ Controlled:** ຖ້າ `activeStep` ແບບ controlled ຍັງຄົງຄ່າເດີມເມື່ອ `onActiveStepChange` ເຮັດວຽກ, ສະຖານະຂອງ controller ຈະສະທ້ອນ prop `activeStep` ແບບ controlled ຢ່າງເຂັ້ມງວດ.
9. **ການປ້ອງກັນການສະຫຼັບຊ້ຳ / ເລື່ອນໜ້າຊ້ຳ:** `Enter` `keydown` ແລະ `Space` `keyup` ເອີ້ນ `event.preventDefault()` ໃນ trigger `<button type="button">` ເພື່ອບໍ່ໃຫ້ບຣາວເຊີສ້າງ `click` ສັງເຄາະຄັ້ງທີສອງ.

---

## 7. Cross-Framework Adapter API Surface

ອະແດັບເຕີທັງໝົດຫໍ່ຫຸ້ມ `@zealakit/progress` ແລະ ເປີດເຜີຍຮູບແບບທີ່ເປັນທຳມະຊາດເຊິ່ງກົງກັບ `disclosure`, `pattern-input`, ແລະ `omniselect`:

| ແພັກເກັດ | ການສົ່ງອອກສາທາລະນະ | ການຜູກມັດ State / Model |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, ທຸກໆ `get*Props()` getters, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | Observable `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | ເມທອດແບບຄຳສັ່ງ + ມາກອັບແບບປະກາດ `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | React controlled/uncontrolled props (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context keys | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + `*Change` emits (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context helpers | Svelte 5 runes ພ້ອມ `$bindable()` props (`bind:value`, `bind:activeStep`) + `on*Change` callbacks |

---

## 8. Master `data-*` & CSS Custom Property Contract

ທຸກໆຄ່າຄົງທີ່ດ້ານລຸ່ມນີ້ຖືກກຳນົດຄັ້ງດຽວໃນ `packages/core/src/attributes/names.ts` (ສະທ້ອນ `notice/packages/core/src/attributes/names.ts`):

| Attribute / ຕົວແປ | ຄ່າ | ອົງປະກອບ | ຈຸດປະສົງ |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | ທຸກພາກສ່ວນ | ຕົວເລືອກສຳລັບການຈັດຮູບແບບ ແລະ ການທົດສອບ E2E ທີ່ໝັ້ນຄົງ |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, track, indicator, step, trigger, separator, content | ຕົວເລືອກສະຖານະທາງສາຍຕາຫຼັກ |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | ຕົວຊ່ວຍແກນໂຄງຮ່າງ ແລະ ແປ້ນພິມ |
| `data-complete` | `""` (ປາກົດເມື່ອເປັນ `true`, ລະເວັ້ນໃນກໍລະນີອື່ນ) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | ຕົວຊ່ວຍຈັດຮູບແບບຄວາມສຳເລັດ |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | ຕົວຊ່ວຍຈັດຮູບແບບ indeterminate |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | ຕົວເລືອກສະຖານະຂັ້ນຕອນແບບຕັ້ງສາກ |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | ການວາງເມົາສ໌ແບບບໍ່ແມ່ນສຳຜັດ, ການກົດຄ້າງ, ແລະ ວົງໂຟກັສຕາມໂໝດຂອງ `@zealakit/ui-engine` |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | ສະຕຣິງຕົວເລກ / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | ການຄຳນວນຄວາມກວ້າງ/ຂະໜາດ/ປ້າຍຊື່ CSS ແບບ headless |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / ສະຕຣິງຕົວເລກ | `ProgressCircle`, `ProgressCircleIndicator` | ການກຳນົດຂະໜາດວົງແຫວນ SVG ແບບ headless ແລະ ອະນິເມຊັນ dash |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (subclass ຂອງ `Error` ທີ່ມີປະເພດກຳນົດໃນ `packages/core/src/shared/errors.ts` ພ້ອມ `readonly code: ProgressErrorCode`, ສະທ້ອນ `pattern-input`):
   - `"INVALID_RANGE"`: `min` ຫຼື `max` ບໍ່ແມ່ນຄ່າຈຳກັດ, ຫຼື `min >= max`.
   - `"INVALID_DIMENSION"`: `ProgressCircle` `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size`, ຫຼື ບໍ່ແມ່ນຄ່າຈຳກັດ.
   - `"INVALID_ORIENTATION"`: `Stepper` `orientation` ບໍ່ແມ່ນ `"horizontal"`, `"vertical"`, ຫຼື `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` ຫຼື `defaultActiveStep` ເປັນຄ່າລົບ ຫຼື ບໍ່ແມ່ນຈຳນວນເຕັມ.
   - `"INVALID_LINEAR_CONFIG"`: `linear`, `wrap`, ຫຼື `completeOnNext` ບໍ່ແມ່ນ boolean.
2. **ຄຳເຕືອນໃນໂໝດພັດທະນາທີ່ບໍ່ຮ້າຍແຮງ (`devWarn`, ຄວບຄຸມດ້ວຍ `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` ໄດ້ຮັບຄ່າ `NaN` ຫຼື `±Infinity`.
   - ການສະຫຼັບລະຫວ່າງ props ແບບ controlled (`!== undefined`) ແລະ uncontrolled (`undefined`) ກາງວົງຈອນຊີວິດ (`createControllable`).
   - ການເອີ້ນ `stepper.goTo(index)` ດ້ວຍດັດຊະນີທີ່ຢູ່ນອກຂອບເຂດ ຫຼື ບໍ່ແມ່ນຈຳນວນເຕັມ.
   - ການເລີ່ມຕົ້ນ `Stepper` ດ້ວຍ `defaultActiveStep` ທີ່ຊີ້ໄປຍັງຂັ້ນຕອນທີ່ປິດໃຊ້ງານ.
   - ຄ່າ `id` ຊ້ຳກັນໃນລາຍການ `StepDescriptor`.
   - ຂາດຊື່ການເຂົ້າເຖິງ (`!aria-label && !aria-labelledby && !title`) ໃນ `[role="progressbar"]` ຫຼື ປ້າຍຊື່ຫວ່າງໃນ `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| ຊັ້ນ | ຕົວແລ່ນ ແລະ ສະພາບແວດລ້ອມ | ຂອບເຂດ |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (ບໍ່ມີ DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/clamping, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, reducers, prop getters, `ProgressOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (ການເຊື່ອມຕໍ່ `createRovingFocus`, ລູກສອນ RTL, ການຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານ, ຕົວປ້ອງກັນ IME composition, `data-focus-visible`, `style.setProperty()` ທີ່ປອດໄພ). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` ທຽບກັບ `dist/` ທີ່ build ແລ້ວ | Testing Library React, `@vue/test-utils`, ການທົດສອບ Svelte 5 mount/bind, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (ຄອບຄຸມ 100% ໃນທັງ 4 ອະແດັບເຕີ), `hydration-matrix.json` (SSR HTML -> client hydrate ໂດຍບໍ່ມີຄວາມບໍ່ກົງກັນ), `nesting-matrix.json` (ການແຍກຕົວຂອງ `Stepper` ທີ່ຊ້ອນກັນ). |
| **Accessibility Audit** | `axe-core` ພາຍໃນການທົດສອບອະແດັບເຕີ + Playwright E2E | 0 ການລະເມີດໃນທຸກສະຖານະ (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | ກວດສອບການປະກາດ `role="progressbar"` (ການລະເວັ້ນ `aria-valuenow` ເມື່ອເປັນ indeterminate, ການຈຳກັດອັດຕາ milestone), `aria-current="step"`, `aria-invalid`, ແລະ ການຍ້າຍໂຟກັສລູກສອນຂອງ `Stepper` ໂດຍບໍ່ປ່ຽນຂັ້ນຕອນໂດຍບັງເອີນ. |

### 10.2 Repository Gate Commands (`pnpm check`)

ສະທ້ອນ `disclosure/package.json` ແລະ `ui-engine/package.json`:

1. `pnpm build` (`tsc` ສຳລັບ core/vanilla/react/vue; `svelte-package` ສຳລັບ svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: `@zealakit/ui-engine` ແບບ peer-only, ບໍ່ມີ live regions ຊ້ຳຊ້ອນ ຫຼື global registries)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` ບໍ່ມີຢູ່ໃນ `exports` ແລະ `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` ແລະ `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| ຫົວຂໍ້ | ການອ້າງອີງພື້ນຖານຈາກແພັກເກັດພີ່ນ້ອງ |
| --- | --- |
| 5-package monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, ປະຕູກວດສອບ `pnpm check` | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| ສັນຍາ peer ຂອງ `@zealakit/ui-engine` (`^1.0.0-beta.2`, ສະເພາະຈຸດເຂົ້າສາທາລະນະ) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.lo-LA.md) |
| Roving focus, IME guard, primary pointer, announcer, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Pure core + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| ແຫຼ່ງຄວາມຈິງດຽວຂອງ `data-*` / CSS variable ແລະ ຕົວຊ່ວຍ `boolAttr` / `round` | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| ມາດຕະຖານອະແດັບເຕີ (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **ການເຜີຍແຜ່ Core Package ທຽບກັບການ Vendoring:** ຂໍ້ກຳນົດນີ້ຮັກສາໃຫ້ `@zealakit/progress` ຖືກເຜີຍແຜ່ (`"private": false`) ແລະ ອ້າງອີງຜ່ານ `peerDependencies: { "@zealakit/progress": "workspace:^" }`, ກົງກັບ `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json`, ແລະ `chrono/packages/core/package.json`. ຖ້າຕ້ອງການການ vendoring ສ່ວນຕົວເຂົ້າໃນ `dist/vendor/core` (ຕາມທີ່ອະທິບາຍໃນ `disclosure/.agents/AGENTS.md`), ໃຫ້ອັບເດດ `packages/core/package.json` `"private": true` ແລະ ເພີ່ມ `scripts/vendor-core.mjs` ກ່ອນ Phase 3.
2. **ຊື່ຕົວເລືອກຂອງ `ProgressCircle`:** `strokeWidth` (ຄ່າເລີ່ມຕົ້ນ `4`) ຖືກກຳນົດໃຫ້ກົງກັບ SVG `stroke-width` ແລະ `--progress-circle-stroke-width`; ຢືນຢັນວ່າຄວນຮອງຮັບ alias `thickness` ນຳຫຼືບໍ່.
3. **ຄ່າ Sentinel ຄວາມສຳເລັດຂອງ `Stepper` (`activeStep === stepCount`):** ຢືນຢັນວ່າການເຮັດຂັ້ນຕອນທີ່ເປີດໃຊ້ງານສຸດທ້າຍສຳເລັດຜ່ານ `next()` ຄວນເລື່ອນ `activeStep` ໄປເປັນ `stepCount` (ພ້ອມ `isComplete = true`) ຫຼື ຈຳກັດ `activeStep` ໄວ້ທີ່ `stepCount - 1` ພ້ອມ flag ສະຖານະ `completed` ແຍກຕ່າງຫາກ.
4. **ຄ່າເລີ່ມຕົ້ນ `wrap` ແລະ ຄວາມສາມາດໃນການໂຟກັສເມື່ອຖືກລັອກແບບ Linear ຂອງ `Stepper`:** ຢືນຢັນຄ່າເລີ່ມຕົ້ນ `wrap: false` ສຳລັບ workflow ຕາມລຳດັບ ແລະ ການຮັກສາ triggers ຖັດໄປທີ່ຖືກລັອກແບບ linear ໃຫ້ສາມາດໂຟກັສໄດ້ພ້ອມ `aria-disabled="true"` (ຂ້າມສະເພາະ triggers ທີ່ຖືກ `disabled` ຢ່າງຊັດເຈນໃນ `createRovingFocus`).
