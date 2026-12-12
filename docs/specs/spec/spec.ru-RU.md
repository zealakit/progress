# Technical & Behavioral Specification — `@zealakit/progress`

Эта спецификация определяет архитектуру, контракты зависимостей, математику нормализации значений, хелперы радиальной геометрии, конечные автоматы, API пропсов/событий, правила доступности, контракты `data-*` и CSS-переменных, граничные случаи и план верификации для монорепозитория Zealakit `progress` (`@zealakit/progress` и его адаптеров Vanilla, React, Vue и Svelte).

Все соглашения по каталогам, правила TypeScript, формат атрибутов и интеграция с `@zealakit/ui-engine` основаны на существующих родственных пакетах в workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Повторяет 5-пакетную структуру, используемую в `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` и `toggle`:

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

Все имена файлов и папок строго используют `kebab-case` (`X30`, проверяется `check-file-names.mjs`). Файлы компонентов Svelte также используют `kebab-case.svelte` (как в `disclosure/packages/svelte/src/`).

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
Повторяет `disclosure/packages/vue/src/`: **строго TypeScript-файлы (`defineComponent` + `h()`), ноль `.vue` SFC**.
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
Повторяет `disclosure/packages/svelte/src/`: руны Svelte 5 (``$props``, ``$bindable``, ``$state``, ``$derived``), собираемые через `svelte-package -i src -o dist`.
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

| Пакет | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Все пакеты задают `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }` и объявляют `@zealakit/ui-engine` (`^1.0.0-beta.3`) и `happy-dom` (`^21.0.4`) в `devDependencies` для сборки и тестирования.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` импортирует **только** из публичных точек входа `@zealakit/ui-engine` (проверено по `ui-engine/package.json` и `ui-engine/src/`). `@zealakit/ui-engine/internal` **никогда** не используется, что сохраняет peer-диапазон `^1.0.0-beta.3` (`X23`).

| Точка входа | Импортируемые символы | Используется в | Назначение |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla-адаптер / DOM-биндеры | Генерирует уникальные на странице ID (`"zealakit-progress-<n>"`) для `aria-labelledby`, `aria-controls` и связывания `StepperTrigger`/`StepperContent`, если не передан `useId()` или пользовательский `id` |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Отправляет опциональные объявления вех/завершения/статуса шага через единый live region страницы (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Безопасно перемещает фокус при программном обновлении фокуса шага |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Отслеживает модальность `"keyboard"` vs. `"pointer"` для управления `data-focus-visible` на `StepperTrigger` и кнопках управления |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Управляет стрелочной навигацией, RTL `dir`, `Home`/`End`, `wrap`, пропуском отключённых шагов и единственным `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adapters | Предотвращает срабатывание `Enter`/`Space`/стрелок во время IME-композиции |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adapters | Отфильтровывает неглавные кнопки мыши (`event.button !== 0`) и вторичные указатели при `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Ноль визуальных стилей (`BR-ARC-04`):** Ни `@zealakit/progress`, ни адаптеры не поставляют `.css`-файлы, токены тем, цвета, SVG-иконки или `@keyframes`. Всё визуальное оформление задаётся извне через `data-slot`, `data-state`, `data-orientation`, булевы `data-*` и CSS-переменные `--progress-*` / `--progress-circle-*`.
2. **Безопасная передача CSS-переменных (ноль `NS3`-синков):**
   - Адаптеры фреймворков (React, Vue, Svelte) возвращают типизированный объект `style` только с `--progress-*` / `--progress-circle-*` и объединяют пользовательский `style` поверх переменных движка.
   - Vanilla / приватные DOM-хелперы записывают CSS-переменные исключительно через `element.style.setProperty(name, value)` и удаляют через `element.style.removeProperty(name)` (никогда `setAttribute("style", ...)` или `.style.cssText = ...`, что удовлетворяет `check:html-sinks` / `NS3`).
3. **Чистое ядро и изоляция приватного DOM (`NQ6`):**
   - `packages/core/src/index.ts` должен чисто компилироваться с `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, исключая `src/dom` и `src/attach`).
   - `packages/core/package.json` `"exports"` открывает только `.`, `./attach` и `./package.json`; `src/dom/` никогда не экспортируется и не включается в `files`.
   - Адаптеры никогда не создают локальные `aria-live` области (`NQ2`) или реестры `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

`ProgressBar` и `ProgressCircle` используют единый детерминированный движок нормализации значений, вычисления состояния и объявления вех.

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

**Детерминированные правила нормализации:**

1. **Проверка диапазона (`resolveRange`):**
   - `min` по умолчанию `0`; `max` по умолчанию `100`.
   - Если `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, выбрасывается `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **Проверка неопределённости:**
   - Если `indeterminate === true || value === null || value === undefined`, возвращается `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **Обработка неконечных `value`:**
   - Если `Number.isNaN(value)`: выдаётся `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) и возвращается неопределённый снимок, чтобы `aria-valuenow` и `--progress-percentage` никогда не содержали `NaN`.
   - Если `value === Infinity`: выдаётся `devWarn` и значение ограничивается `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - Если `value === -Infinity`: выдаётся `devWarn` и значение ограничивается `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Конечное ограничение и точность:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (например, `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (например, `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Примечание: `value === 0` (или `value === min`) строго разрешается в `state: "loading"`, `ratio: 0`, `percentage: 0` (никогда не `"indeterminate"`).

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

Объявления для скринридеров **опциональны (opt-in)** и маршрутизируются исключительно через `announce(message, { politeness })` из `@zealakit/ui-engine`:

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

- Когда `announce` равен `true` или объекту, контроллер отслеживает `announcedMilestones: Set<number>`:
  - Каждый раз, когда `percentage` пересекает или достигает вехи `m`, отсутствующей в `announcedMilestones`, все вехи `<= percentage` помечаются и вызывается `announce(...)` один раз для наивысшей преодолённой вехи (предотвращая переполнение очереди при больших скачках).
  - Если `value` возвращается к `min` (или выполняется `RESET`, или `state` переходит в `"indeterminate"`), `announcedMilestones` очищается для чистого повторного запуска.
  - Локальный элемент `aria-live` никогда не создаётся (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** Корневой `<div role="progressbar">`, содержащий ARIA-атрибуты прогресса, `data-*` и корневые CSS-переменные `--progress-*`.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** Опциональный структурный `<div aria-hidden="true">`, оборачивающий индикатор.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** Опциональное заполнение `<div aria-hidden="true">`, отражающее `data-state` и `--progress-percentage` / `--progress-ratio`.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** Опциональный `<span>` / `<label>` с автоматически сгенерированным `id`, привязанным к `aria-labelledby` корня.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** Опциональный `<span aria-hidden="true">`, отображающий отформатированный текст (`getValueText(snapshot)` или `"<percentage>%"`, пустой/пропущенный или кастомный при неопределённом состоянии) без дублирования корневого `aria-valuetext`.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` делегирует ограничение значений/диапазона функции `resolveProgressSnapshot()` и вычисляет `didComplete` (`prev.state !== "complete" && next.state === "complete"`) и `didStateChange` (`prev.state !== next.state`).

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

> **Примечание о Controlled vs. Uncontrolled:** В отличие от булевых переключателей, `ProgressBar` и `ProgressCircle` часто получают `value={null}` намеренно для выражения **управляемой неопределённой загрузки**. Поэтому:
> - `value !== undefined` выбирает **controlled** режим (включая `value={null}`).
> - `value === undefined` выбирает **uncontrolled** режим, инициализируемый из `defaultValue ?? (indeterminate ? null : min)`.
> - Переключение `value` между `undefined` и определённым значением (`number | null`) после монтирования вызывает `devWarn` через `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Часть | Атрибут / CSS-переменная | Значение | Условие |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Всегда |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Всегда |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Всегда |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Только определённый режим (**отсутствует** при неопределённом) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | Когда передан `getValueText`, или `"<percentage>%"` по умолчанию в определённом режиме |
| `ProgressBar` | `aria-labelledby` | `labelId` | Когда смонтирован `ProgressBarLabel` или передан `labelId` (и нет явного `aria-label`) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Всегда |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Всегда |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Только определённый режим (отсутствует при неопределённом) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Всегда |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Только определённый режим (отсутствует при неопределённом) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | Когда `isComplete === true` (иначе отсутствует) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | Когда `isIndeterminate === true` (иначе отсутствует) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Только определённый режим (удаляется при неопределённом) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Всегда |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Только определённый режим (удаляется при неопределённом) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (напр. `"42.5%"`) | Только определённый режим (удаляется при неопределённом) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Всегда |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Всегда |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Всегда |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Всегда |

### 4.5 `ProgressBar` Edge Cases

1. **Пользовательские / отрицательные / дробные диапазоны:** `min: -50, max: 50, value: 0` даёт `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` даёт `ratio: 0.25`, `percentage: 25`.
2. **Недопустимые границы (`min >= max` или бесконечные `min`/`max`):** Синхронно выбрасывает `ProgressOptionsError` (`code: "INVALID_RANGE"`).
3. **Конечные значения вне границ:** `value < min` ограничивается `min` (`0%`, `"loading"`); `value > max` ограничивается `max` (`100%`, `"complete"`).
4. **Ноль и неопределённость:** `value: 0` при `min: 0, max: 100` — это определённый `"loading"` (`aria-valuenow="0"`, `data-state="loading"`), никогда не `"indeterminate"`.
5. **Повторные обновления на `max`:** Повторный вызов `setValue(100)` вызывает `onComplete` только при первом переходе в `"complete"`. Снижение ниже `max` (напр. `setValue(80)`) заново взводит `onComplete`.
6. **Динамическое уменьшение `max`:** Если `value` равно `60` и `max` меняется со `100` на `50`, `clamped` становится `50`, `state` переходит в `"complete"`, и `onComplete` вызывается один раз.
7. **Предупреждение об отсутствии доступного имени:** В DOM attach / dev-режиме выдаётся `devWarn`, если у `[role="progressbar"]` нет `aria-label`, `aria-labelledby` и `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** Корневой `<div role="progressbar">` с общими ARIA/`data-*` атрибутами и CSS-переменными `--progress-*` и `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** Декоративный `<svg aria-hidden="true" focusable="false">` с вычисленным `viewBox`.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** Фоновый `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** Дуга прогресса `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray` и `stroke-dashoffset` в определённом режиме).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** Опциональный `<span>`, привязанный к `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** Опциональный `<span aria-hidden="true">`, отображающий отформатированный текст внутри или рядом с кольцом.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` напрямую переиспользует `resolveProgressSnapshot()` и семантику `progressBarReducer`, добавляя чистый без-DOM хелпер радиальной геометрии:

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

**Правила расчёта геометрии:**

1. Значения по умолчанию: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Валидация: если `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, выбрасывается `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. Чистая математика (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` в формате `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` разделяет все атрибуты `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate` и `--progress-*` с `ProgressBar` (§4.4), заменяя префикс `data-slot` на `"progress-circle*"` и добавляя:

| Часть | Атрибут / CSS-переменная | Значение | Условие |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Всегда |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Всегда |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Всегда |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Всегда |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Всегда |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Только определённый режим (удаляется при неопределённом) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Всегда |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Всегда |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Всегда |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Всегда |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Только определённый режим (**отсутствует** при неопределённом) |

> **Примечание по SVG-атрибутам в React:** `packages/core/src/contract.ts` включает `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray` и `stroke-dashoffset -> strokeDashoffset` в `REACT_PROP_NAMES`, чтобы `toReactProps()` чисто преобразовывал вывод prop-getter без предупреждений React DOM.

### 5.5 `ProgressCircle` Edge Cases

1. **Недопустимые размеры:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (нулевой или отрицательный радиус) или `NaN`/`Infinity` выбрасывают `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Компактные размеры:** `size: 16, strokeWidth: 2` даёт `center: 8`, `radius: 7`, `circumference: 43.9823` для спиннеров внутри кнопок/бейджей.
3. **Обработка штриха в неопределённом режиме:** Поскольку `stroke-dashoffset` отсутствует в неопределённом режиме, пользовательский CSS может свободно анимировать `stroke-dashoffset` и `transform: rotate(...)` без конфликта со встроенными атрибутами SVG.
4. **Граничные коэффициенты:** `ratio = 0` даёт `strokeDashoffset = circumference` (пустая дуга); `ratio = 1` даёт `strokeDashoffset = 0` (полное кольцо).
5. **Динамическое обновление размера / толщины:** Изменение `size` или `strokeWidth` немедленно обновляет геометрию и CSS-переменные с сохранением текущего прогресса, статуса завершения и состояния `onComplete`.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** Корневой контейнер `<div>`, управляющий состоянием шагов, ориентацией, линейностью и колбэками.
- **`StepperList` (`data-slot="stepper-list"`):** Семантический упорядоченный список `<ol>`, владеющий `createRovingFocus`.
- **`StepperStep` (`data-slot="stepper-step"`):** Элемент списка `<li>` для одного шага (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** Интерактивная кнопка `<button type="button">` внутри `StepperStep` (`aria-current="step"`, `aria-invalid="true"`, `disabled`, `aria-disabled="true"`).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** Визуальный маркер `<span aria-hidden="true">`, отражающий `data-state` и `data-step-index` шага.
- **`StepperTitle` (`data-slot="stepper-title"`):** Заголовок шага `<span>`, чей `id` передаётся в `aria-labelledby` компонента `StepperContent`.
- **`StepperDescription` (`data-slot="stepper-description"`):** Опциональный вспомогательный текст `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`):** Декоративный соединитель `<div aria-hidden="true">` между шагом `i` и `i + 1`.
- **`StepperContent` (`data-slot="stepper-content"`):** Опциональная панель `<div role="region">`, связанная через `aria-labelledby` / `aria-controls` с шагом `index`.
- **Control Triggers (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** Опциональные `<button type="button">`, привязанные к `next()`, `prev()` и `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Каждый шаг разрешается в один основной `StepStatus` и ортогональные булевы флаги:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Детерминированный приоритет (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** Если `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** Иначе если `step.error === true` -> `"error"`. *(Если `index === activeStep`, `aria-current="step"` и `data-active=""` сохраняются ортогонально наряду с `data-state="error"`, `data-error=""` и `aria-invalid="true"`.)*
3. **Active:** Иначе если `index === activeStep` -> `"active"`.
4. **Completed:** Иначе если `step.completed === true` (или `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** Иначе -> `"upcoming"`.

**Вычисление соединителя (`resolveSeparatorStatus(index, stepStatuses)` после шага `index`, `0 <= index < count - 1`):**

- Если `stepStatuses[index] === "error"` -> `"error"`
- Иначе если `stepStatuses[index] === "completed"` -> `"completed"`
- Иначе если `stepStatuses[index] === "active"` -> `"active"`
- Иначе если `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- Иначе -> `"upcoming"`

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

**Алгоритмы переходов:**

1. **`canGoTo(targetIndex)`:**
   - Должно выполняться `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - Должно выполняться `!state.disabled && !steps[targetIndex].disabled`.
   - Если `linear === false`: возвращает `true` для любого не отключённого шага.
   - Если `linear === true`:
     - Движение **назад** (`targetIndex <= activeStep`) разрешено, если `targetIndex` не отключён.
     - Движение **вперёд** (`targetIndex > activeStep`) требует, чтобы каждый промежуточный шаг `k` (`0 <= k < targetIndex`), где `!steps[k].disabled && !steps[k].optional`, удовлетворял `isStepCompleted(k) && !steps[k].error`.
2. **`next()`:**
   - No-op при `state.disabled`, `steps.length === 0` или `activeStep >= steps.length`.
   - Если `linear === true && steps[activeStep]?.error === true`: заблокировано (no-op).
   - При `completeOnNext !== false` помечает `activeStep` как завершённый.
   - Ищет первый `i = activeStep + 1 .. steps.length - 1` с `!steps[i].disabled`.
   - Если найден: ставит `activeStep = i` и вызывает `onActiveStepChange(i, details)`.
   - Если не найден (последний доступный шаг завершён): ставит `activeStep = steps.length` (`isComplete = true`), вызывает `onActiveStepChange(steps.length, details)` и `onComplete(details)`.
3. **`prev()`:**
   - No-op при `state.disabled` или `steps.length === 0`.
   - Ищет назад от `Math.min(activeStep, steps.length) - 1` до `0` ближайший `!steps[i].disabled`.
   - Если найден: ставит `activeStep = i` и вызывает `onActiveStepChange(i, details)`.
   - Если нет: no-op (`canPrev === false`).
4. **`goTo(index)`:**
   - Если `!Number.isInteger(index) || index < 0 || index >= steps.length`: выдаёт `devWarn` и возвращает управление без изменения состояния.
   - Если `!canGoTo(index)` (отключён или заблокирован линейно): возвращает управление без изменения состояния и без вызова `onActiveStepChange`.
   - Иначе обновляет `activeStep = index` и вызывает `onActiveStepChange(index, details)`.
5. **`reset()`:**
   - Восстанавливает флаги `completed`, `error` и `disabled` к начальным значениям дескрипторов `steps`.
   - Устанавливает `initialStep` на первый доступный индекс `>= defaultActiveStep` (или `-1`, если все отключены).
   - Вызывает `onActiveStepChange(initialStep, details)`, если `activeStep !== initialStep`, и `onReset?.()`.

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

`Stepper` делегирует roving focus функции `createRovingFocus` из `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Конфигурация для `createRovingFocus`:**
  - `container`: элемент `<ol>` `[data-slot="stepper-list"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: возвращает подключённые `<button>` `[data-slot="stepper-trigger"]`, отсортированные в визуальном порядке DOM (`compareDocumentPosition`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Чисто пропускает явно отключённые шаги, оставляя линейно заблокированные будущие шаги доступными для фокуса с `aria-disabled="true"`.)*

| Клавиша | Ориентация | Поведение |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Обе | Вход/выход из списка шагов через единственный триггер с `tabindex="0"` (предпочитает активный триггер, если он доступен; иначе первый доступный). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Перемещает фокус к следующему/предыдущему доступному триггеру (инвертируется при dir="rtl" или вычисленном `direction === "rtl"`). **НЕ меняет `activeStep`** (ручная активация). (`dir`, `"rtl"`) |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Перемещает фокус к следующему/предыдущему доступному триггеру, пропуская отключённые шаги. Учитывает `wrap`. |
| `Home` / `End` | Обе | Переводит фокус на первый / последний доступный триггер. |
| `Enter` / `Space` | Обе | Вызывает `goTo(index)` для сфокусированного триггера (с учётом `linear`, `disabled`, `!event.repeat` и `!isImeComposing(event)`). Предотвращает прокрутку по `Space` и дублирующийся синтетический click. (`Space`, `<button>`, `Enter`) |
| Любая стрелка / `Home` / `End` | Вложенный stepper | `Stepper` игнорирует события, чей target принадлежит вложенному `[data-slot="stepper"]` (и вызывает `stopPropagation()` при обработке). |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Элемент | Атрибут | Значение | Условие |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Всегда |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Всегда |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | При `true` (иначе отсутствует) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Всегда (на `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Всегда (на `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Всегда |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Всегда |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | При выполнении соответствующего условия (`true`) |
| `StepperTrigger` | `type` | `"button"` | Всегда |
| `StepperTrigger` | `aria-current` | `"step"` | Когда `index === activeStep && !step.disabled` (иначе отсутствует) |
| `StepperTrigger` | `aria-invalid` | `"true"` | Когда `step.error === true` (иначе отсутствует) |
| `StepperTrigger` | `disabled` | `true` / `""` | Когда `stepper.disabled \|\| step.disabled` (иначе отсутствует) |
| `StepperTrigger` | `aria-disabled` | `"true"` | При линейной блокировке (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Управляется `createRovingFocus` при `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / axis | Всегда |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Несенсорное наведение / нажатие / клавиатурный фокус |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Всегда |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / axis | Всегда (для `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | Всегда; `hidden` / `data-active` зависят от `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Всегда |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Всегда |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Всегда |

### 6.7 `Stepper` Edge Cases

1. **Пустой список шагов (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` — безопасные no-op.
2. **Все шаги отключены:** `activeStep = -1`, `createRovingFocus` возвращает `activeIndex = -1` и ставит `tabindex="-1"` на все триггеры.
3. **Начальный `defaultActiveStep` указывает на отключённый шаг:** Uncontrolled-инициализация выдаёт `devWarn` и выбирает первый доступный шаг `>= defaultActiveStep` (с переходом к первому доступному, если далее нет).
4. **Активный шаг динамически отключается:** `resolveStepStatus` возвращает `"disabled"`; `next()`/`prev()` ищут ближайший доступный шаг от `activeStep`, а `rovingFocus.refresh()` переносит `tabindex="0"` на следующий доступный триггер.
5. **Динамическое уменьшение числа шагов:** Если `steps.length` уменьшается так, что `activeStep >= steps.length`, uncontrolled ограничивает к последнему доступному шагу (`-1` если пусто), а controlled выдаёт `devWarn` при `activeStep > nextLength`.
6. **Опциональные шаги в линейном режиме:** Шаги с `optional: true` не блокируют `canGoTo(laterIndex)` при `linear: true`, даже если `completed === false`.
7. **Ошибка на активном шаге в линейном режиме:** `next()` заблокирован при `steps[activeStep].error === true`, тогда как `prev()` остаётся доступным.
8. **Отклонение в controlled-режиме:** Если контролируемый `activeStep` не меняется после `onActiveStepChange`, состояние контроллера строго отражает проп `activeStep`.
9. **Предотвращение двойного срабатывания:** `Enter` `keydown` и `Space` `keyup` вызывают `event.preventDefault()` на `<button type="button">`, предотвращая второй синтетический `click`.

---

## 7. Cross-Framework Adapter API Surface

Все адаптеры оборачивают `@zealakit/progress` и предоставляют идиоматический API в стиле `disclosure`, `pattern-input` и `omniselect`:

| Пакет | Публичные экспорты | Привязка состояния / модели |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, all `get*Props()` getters, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | Наблюдаемый `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Императивные методы + декларативная разметка `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | Controlled/uncontrolled пропсы React (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context keys | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + события `*Change` (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context helpers | Руны Svelte 5 с `$bindable()` пропсами (`bind:value`, `bind:activeStep`) + колбэки `on*Change` |

---

## 8. Master `data-*` & CSS Custom Property Contract

Все константы ниже определены единожды в `packages/core/src/attributes/names.ts` (по образцу `notice/packages/core/src/attributes/names.ts`):

| Атрибут / Переменная | Значения | Элементы | Назначение |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | Все части | Стабильный хук для стилей и E2E-селекторов |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, track, indicator, step, trigger, separator, content | Основной селектор визуального состояния |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Хук раскладки и оси клавиатуры |
| `data-complete` | `""` (присутствует при `true`, иначе отсутствует) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Хук стилизации завершения |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Хук стилизации неопределённого состояния |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Ортогональные селекторы состояния шага |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Несенсорное наведение, нажатие и кольцо фокуса `@zealakit/ui-engine` |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Числовые строки / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Расчёты ширины/масштаба/меток в CSS |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / числовые строки | `ProgressCircle`, `ProgressCircleIndicator` | Размеры SVG-кольца и анимация штриха |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (типизированный подкласс `Error` в `packages/core/src/shared/errors.ts` с `readonly code: ProgressErrorCode`, по образцу `pattern-input`):
   - `"INVALID_RANGE"`: `min` или `max` не конечны, либо `min >= max`.
   - `"INVALID_DIMENSION"`: у `ProgressCircle` `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` или неконечное значение.
   - `"INVALID_ORIENTATION"`: `orientation` у `Stepper` не `"horizontal"`, не `"vertical"` и не `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` или `defaultActiveStep` отрицательный или не целый.
   - `"INVALID_LINEAR_CONFIG"`: `linear`, `wrap` или `completeOnNext` не булевы.
2. **Нефатальные dev-предупреждения (`devWarn`, при `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` получил `NaN` или `±Infinity`.
   - Переключение между controlled (`!== undefined`) и uncontrolled (`undefined`) пропсами в ходе жизненного цикла (`createControllable`).
   - Вызов `stepper.goTo(index)` с внедиапазонным или нецелым индексом.
   - Инициализация `Stepper` с `defaultActiveStep`, указывающим на отключённый шаг.
   - Дублирующиеся `id` среди записей `StepDescriptor`.
   - Отсутствие доступного имени (`!aria-label && !aria-labelledby && !title`) на `[role="progressbar"]` или пустая метка на `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Уровень | Раннер и окружение | Область |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (без DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/clamping, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, редьюсеры, prop getters, `ProgressOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (`createRovingFocus`, RTL-стрелки, пропуск отключённых, IME-защита, `data-focus-visible`, безопасный `style.setProperty()`). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` по собранному `dist/` | Testing Library React, `@vue/test-utils`, Svelte 5 mount/bind тесты, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% покрытие по 4 адаптерам), `hydration-matrix.json` (SSR HTML -> клиентская гидратация без расхождений), `nesting-matrix.json` (изоляция вложенных `Stepper`). |
| **Accessibility Audit** | `axe-core` в тестах адаптеров + Playwright E2E | 0 нарушений во всех состояниях (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Проверка объявлений `role="progressbar"` (отсутствие `aria-valuenow` при неопределённости, вехи), `aria-current="step"`, `aria-invalid` и навигации стрелками `Stepper` без случайного переключения шагов. |

### 10.2 Repository Gate Commands (`pnpm check`)

Повторяет `disclosure/package.json` и `ui-engine/package.json`:

1. `pnpm build` (`tsc` для core/vanilla/react/vue; `svelte-package` для svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: peer-only `@zealakit/ui-engine`, без дублирующих live region и глобальных реестров)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` отсутствует в `exports` и `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Тема | Эталонная ссылка |
| --- | --- |
| 5-пакетный monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, гейты `pnpm check` | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| Peer-контракт `@zealakit/ui-engine` (`^1.0.0-beta.3`, только публичные входы) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.ru-RU.md) |
| Roving focus, IME-защита, primary pointer, announcer, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Чистое ядро + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| Единый источник `data-*` / CSS-переменных и хелперы `boolAttr` / `round` | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Соглашения адаптеров (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Публикация Core-пакета vs. вендоринг:** Спецификация сохраняет `@zealakit/progress` публикуемым (`"private": false`) через `peerDependencies: { "@zealakit/progress": "workspace:^" }`. Если предпочтителен приватный вендоринг в `dist/vendor/core`, обновите `packages/core/package.json` на `"private": true` и добавьте `scripts/vendor-core.mjs` до Phase 3.
2. **Имя опции `ProgressCircle`:** Указан `strokeWidth` (по умолчанию `4`), соответствующий SVG `stroke-width` и `--progress-circle-stroke-width`; подтвердите, нужен ли псевдоним `thickness`.
3. **Сентинел завершения `Stepper` (`activeStep === stepCount`):** Подтвердите, должен ли `next()` после последнего доступного шага переводить `activeStep` в `stepCount` (`isComplete = true`) или фиксировать на `stepCount - 1` с отдельным флагом `completed`.
4. **`wrap` по умолчанию и фокусируемость линейно заблокированных шагов:** Подтвердите `wrap: false` по умолчанию и сохранение фокусируемости заблокированных шагов с `aria-disabled="true"` (пропуская только явно `disabled` в `createRovingFocus`).
