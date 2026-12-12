# Technical & Behavioral Specification — `@zealakit/progress`

本规范定义了 Zealakit `progress` monorepo（`@zealakit/progress` 及其 Vanilla、React、Vue 与 Svelte 适配器）的架构、依赖契约、数值归一化数学、径向几何辅助函数、状态机、prop/事件 API、无障碍规则、`data-*` 与 CSS 自定义属性契约、边界情况以及验证计划。

所有目录约定、TypeScript 规则、属性格式和 `@zealakit/ui-engine` 集成方式均立足于工作区内的现有兄弟包。

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

遵循 `disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input` 与 `toggle` 通用的 5 包布局：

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

所有文件名和文件夹严格遵循 `kebab-case`（`X30`，由 `check-file-names.mjs` 验证）。Svelte 组件文件同样使用 `kebab-case.svelte`（与 `disclosure/packages/svelte/src/` 一致）。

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
与 `disclosure/packages/vue/src/` 一致：**严格使用 TypeScript 文件（`defineComponent` + `h()`），零 `.vue` 单文件组件**。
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
与 `disclosure/packages/svelte/src/` 一致：使用 Svelte 5 runes（``$props``、``$bindable``、``$state``、``$derived``），通过 `svelte-package -i src -o dist` 编译。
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

| 包名 | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

所有包均设置 `"type": "module"`、`"engines": { "node": ">=20" }`、`"publishConfig": { "access": "public" }`，并在 `devDependencies` 中声明 `@zealakit/ui-engine`（`^1.0.0-beta.3`）与 `happy-dom`（`^21.0.4`）用于构建与测试。

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` **仅**从 `@zealakit/ui-engine` 的公共入口导入（已对照 `ui-engine/package.json` 与 `ui-engine/src/` 验证）。**绝不**使用 `@zealakit/ui-engine/internal`，从而保持 `^1.0.0-beta.3` 的 peer 范围（`X23`）。

| 入口点 | 导入符号 | 使用方 | 用途 |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla 适配器 / DOM 绑定器 | 当未提供框架 `useId()` 或用户 `id` 时，生成页面唯一 ID（`"zealakit-progress-<n>"`）用于 `aria-labelledby`、`aria-controls` 及 `StepperTrigger`/`StepperContent` 配对 |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | 通过页面唯一的 live region 发出可选的里程碑/完成/步骤状态播报（`D10`） |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | 在需要程序化或命令式更新步骤焦点时安全移动焦点 |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | 追踪 `"keyboard"` 与 `"pointer"` 模态，在 `StepperTrigger` 与控制按钮上统一驱动 `data-focus-visible` |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | 负责方向键导航、RTL `dir` 反转、`Home`/`End`、`wrap`、跳过禁用步骤及单一 `tabindex="0"` roving tab 停靠点 |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adapters | 在 IME 输入法组合会话期间阻止 `Enter`/`Space`/方向键触发 |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adapters | 在 `pointerdown` 时过滤非主鼠标按键（`event.button !== 0`）和次要指针 |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **零视觉样式（`BR-ARC-04`）：** `@zealakit/progress` 与所有适配器均不附带 `.css` 文件、主题 token、颜色规则、SVG 图标或 `@keyframes` 动画。所有视觉呈现均由外部通过 `data-slot`、`data-state`、`data-orientation`、布尔 `data-*` 属性及 `--progress-*` / `--progress-circle-*` CSS 自定义属性驱动。
2. **安全的 CSS 自定义属性传播（零 `NS3` Sinks）：**
   - 框架适配器（React、Vue、Svelte）返回仅包含 `--progress-*` / `--progress-circle-*` 自定义属性的类型化 `style` 对象，并在引擎变量之后合并用户传入的 `style`，确保用户覆盖始终生效。
   - Vanilla / 私有 DOM attach 辅助函数仅通过 `element.style.setProperty(name, value)` 写入 CSS 变量并通过 `element.style.removeProperty(name)` 清除（绝不使用 `setAttribute("style", ...)` 或 `.style.cssText = ...`，满足 `check:html-sinks` / `NS3`）。
3. **纯核心与私有 DOM 隔离（`NQ6`）：**
   - `packages/core/src/index.ts` 必须在 `tsconfig.pure.json`（`"lib": ["ES2022"]`、`"types": []`，排除 `src/dom` 与 `src/attach`）下干净编译。
   - `packages/core/package.json` `"exports"` 仅暴露 `.`、`./attach` 和 `./package.json`；`src/dom/` 永不导出或列入 `files`。
   - 适配器绝不创建局部 `aria-live` 区域（`NQ2`）或 `Symbol.for("@zealakit/...")` 注册表（`NQ2`）。

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

`ProgressBar` 与 `ProgressCircle` 共用同一个确定性的数值归一化、状态推导与里程碑播报引擎。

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

**确定性归一化规则：**

1. **范围校验（`resolveRange`）：**
   - `min` 默认为 `0`；`max` 默认为 `100`。
   - 若 `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`，抛出 `ProgressOptionsError("INVALID_RANGE", ...)`。
2. **不确定态检查：**
   - 若 `indeterminate === true || value === null || value === undefined`，返回 `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`。
3. **非有限 `value` 加固：**
   - 若 `Number.isNaN(value)`：发出 `devWarn`（`"Progress received NaN value; falling back to indeterminate."`）并返回不确定态快照，确保 `aria-valuenow` 与 `--progress-percentage` 绝不输出 `NaN`。
   - 若 `value === Infinity`：发出 `devWarn` 并钳制为 `max`（`ratio: 1`、`percentage: 100`、`state: "complete"`）。
   - 若 `value === -Infinity`：发出 `devWarn` 并钳制为 `min`（`ratio: 0`、`percentage: 0`、`state: "loading"`）。
4. **有限值钳制与精度：**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)`（例如 `0.3333`）
   - `percentage = round(rawRatio * 100, 2)`（例如 `33.33`）
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - 注意：`value === 0`（或 `value === min`）严格解析为 `state: "loading"`、`ratio: 0`、`percentage: 0`（绝非 `"indeterminate"`）。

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

屏幕阅读器播报为**可选启用（opt-in）**，并仅通过 `@zealakit/ui-engine` 的 `announce(message, { politeness })` 路由：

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

- 当 `announce` 为 `true` 或对象时，控制器维护 `announcedMilestones: Set<number>`：
  - 每次 `percentage` 跨越或等于尚未在 `announcedMilestones` 中的里程碑 `m` 时，将所有 `<= percentage` 的里程碑标记为已播报，并仅对跨越的最高里程碑调用一次 `announce(...)`（防止大跨度跳变时队列刷屏）。
  - 若 `value` 回落到 `min`（或执行 `RESET`，或 `state` 切换为 `"indeterminate"`），清空 `announcedMilestones` 以便重新开始的上传能够清晰播报。
  - 绝不创建局部 `aria-live` 元素（`NQ2`）。

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar`（`data-slot="progress-bar"`）：** 根 `<div role="progressbar">`，持有进度 ARIA 属性、`data-*` 状态属性与根级 `--progress-*` 自定义属性。
- **`ProgressBarTrack`（`data-slot="progress-bar-track"`）：** 可选结构化 `<div aria-hidden="true">`，包裹指示条。
- **`ProgressBarIndicator`（`data-slot="progress-bar-indicator"`）：** 可选填充 `<div aria-hidden="true">`，反映当前 `data-state` 与 `--progress-percentage` / `--progress-ratio`。
- **`ProgressBarLabel`（`data-slot="progress-bar-label"`）：** 可选 `<span>` / `<label>`，自动生成 `id` 并关联至根元素 `aria-labelledby`。
- **`ProgressBarValueText`（`data-slot="progress-bar-value-text"`）：** 可选 `<span aria-hidden="true">`，显示格式化文本（`getValueText(snapshot)` 或 `"<percentage>%"`，不确定态时为空或自定义），不与根元素 `aria-valuetext` 重复。

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` 将值/范围钳制委托给 `resolveProgressSnapshot()`，并计算 `didComplete`（`prev.state !== "complete" && next.state === "complete"`）与 `didStateChange`（`prev.state !== next.state`）。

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

> **受控与非受控说明：** 与布尔开关不同，`ProgressBar` 和 `ProgressCircle` 常有意传入 `value={null}` 来表达**受控不确定态加载**。因此：
> - `value !== undefined` 选择**受控**模式（包括 `value={null}`）。
> - `value === undefined` 选择**非受控**模式，由 `defaultValue ?? (indeterminate ? null : min)` 初始化。
> - 挂载后 `value` 在 `undefined` 与已定义值（`number | null`）之间切换会通过 `createControllable` 发出 `devWarn`。

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| 部分 | 属性 / CSS 变量 | 值 | 条件 |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | 始终 |
| `ProgressBar` | `aria-valuemin` | `String(min)` | 始终 |
| `ProgressBar` | `aria-valuemax` | `String(max)` | 始终 |
| `ProgressBar` | `aria-valuenow` | `String(value)` | 仅确定态（不确定态**省略**） |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | 提供 `getValueText` 时，或确定态默认 `"<percentage>%"` |
| `ProgressBar` | `aria-labelledby` | `labelId` | 挂载 `ProgressBarLabel` 或提供 `labelId`（且无显式 `aria-label`）时 |
| `ProgressBar` | `data-slot` | `"progress-bar"` | 始终 |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | 始终 |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | 仅确定态（不确定态省略） |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | 始终 |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | 仅确定态（不确定态省略） |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | `isComplete === true` 时（否则省略） |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | `isIndeterminate === true` 时（否则省略） |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | 仅确定态（不确定态移除） |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | 始终 |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | 仅确定态（不确定态移除） |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"`（如 `"42.5%"`） | 仅确定态（不确定态移除） |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | 始终 |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | 始终 |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | 始终 |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | 始终 |

### 4.5 `ProgressBar` Edge Cases

1. **自定义 / 负数 / 小数范围：** `min: -50, max: 50, value: 0` 解析为 `ratio: 0.5`、`percentage: 50`、`state: "loading"`。`min: 0, max: 1, value: 0.25` 解析为 `ratio: 0.25`、`percentage: 25`。
2. **非法边界（`min >= max` 或非有限 `min`/`max`）：** 在选项解析时同步抛出 `ProgressOptionsError`（`code: "INVALID_RANGE"`）。
3. **越界有限值：** `value < min` 钳制至 `min`（`0%`、`"loading"`）；`value > max` 钳制至 `max`（`100%`、`"complete"`）。
4. **零值与不确定态：** 默认 `min: 0, max: 100` 下的 `value: 0` 为确定态 `"loading"`（`aria-valuenow="0"`、`data-state="loading"`），绝非 `"indeterminate"`。
5. **在 `max` 处重复更新：** 连续两次调用 `setValue(100)` 仅在首次进入 `"complete"` 时触发 `onComplete`。跌落至 `max` 以下（如 `setValue(80)`）后重新就绪。
6. **动态缩小 `max`：** 若 `value` 为 `60` 且 `max` 从 `100` 变为 `50`，`clamped` 变为 `50`，`state` 转为 `"complete"`，并触发一次 `onComplete`。
7. **可访问名称警告：** 在 DOM attach / 开发模式下，若 `[role="progressbar"]` 缺少 `aria-label`、`aria-labelledby` 和 `title`，则发出 `devWarn`。

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle`（`data-slot="progress-circle"`）：** 根 `<div role="progressbar">`，持有共享值/状态 ARIA、`data-*` 属性以及 `--progress-*` 与 `--progress-circle-*` 两套 CSS 变量。
- **`ProgressCircleRing`（`data-slot="progress-circle-ring"`）：** 装饰性 `<svg aria-hidden="true" focusable="false">`，携带计算得到的 `viewBox`。
- **`ProgressCircleTrack`（`data-slot="progress-circle-track"`）：** 背景 `<circle>`（`cx`、`cy`、`r`、`stroke-width`、`fill="none"`）。
- **`ProgressCircleIndicator`（`data-slot="progress-circle-indicator"`）：** 前景弧 `<circle>`（`cx`、`cy`、`r`、`stroke-width`、`fill="none"`、`stroke-dasharray` 以及确定态 `stroke-dashoffset`）。
- **`ProgressCircleLabel`（`data-slot="progress-circle-label"`）：** 可选 `<span>`，关联至 `aria-labelledby`。
- **`ProgressCircleValueText`（`data-slot="progress-circle-value-text"`）：** 可选 `<span aria-hidden="true">`，在圆环内部或旁边渲染格式化文本。

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` 直接复用 `resolveProgressSnapshot()` 与 `progressBarReducer` 语义，并增加纯无 DOM 的径向几何辅助函数：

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

**几何计算规则：**

1. 默认值：`size = input.size ?? 48`，`strokeWidth = input.strokeWidth ?? 4`。
2. 校验：若 `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`，抛出 `ProgressOptionsError("INVALID_DIMENSION", ...)`。
3. 纯数学计算（`round(..., 4)`）：
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` 格式化为 `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` 与 `ProgressBar`（§4.4）共享全部 `role="progressbar"`、`aria-value*`、`data-state`、`data-complete`、`data-indeterminate` 及 `--progress-*` 属性，将 `data-slot` 前缀替换为 `"progress-circle*"` 并新增：

| 部分 | 属性 / CSS 变量 | 值 | 条件 |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | 始终 |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | 始终 |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | 始终 |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | 始终 |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | 始终 |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | 仅确定态（不确定态移除） |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | 始终 |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | 始终 |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | 始终 |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | 始终 |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | 仅确定态（不确定态**省略**） |

> **React SVG 属性说明：** `packages/core/src/contract.ts` 在 `REACT_PROP_NAMES` 中包含 `viewbox -> viewBox`、`stroke-width -> strokeWidth`、`stroke-dasharray -> strokeDasharray` 与 `stroke-dashoffset -> strokeDashoffset`，使 `toReactProps()` 能干净转换 DOM prop-getter 输出而无 React DOM 属性警告。

### 5.5 `ProgressCircle` Edge Cases

1. **非法尺寸：** `size <= 0`、`strokeWidth <= 0`、`strokeWidth >= size`（会导致零或负半径）或 `NaN`/`Infinity` 尺寸抛出 `ProgressOptionsError`（`code: "INVALID_DIMENSION"`）。
2. **紧凑尺寸：** `size: 16, strokeWidth: 2` 干净生成 `center: 8`、`radius: 7`、`circumference: 43.9823`，适用于按钮/徽章内联加载器。
3. **不确定态虚线处理：** 由于不确定态省略 `stroke-dashoffset`，消费端 CSS 动画可自由驱动 `stroke-dashoffset` 与 `transform: rotate(...)` 而不会与内联 SVG 属性冲突。
4. **边界比率：** `ratio = 0` 生成 `strokeDashoffset = circumference`（空弧）；`ratio = 1` 生成 `strokeDashoffset = 0`（满环）。
5. **动态尺寸/描边更新：** 中途更改 `size` 或 `strokeWidth` 会立即更新几何与 CSS 变量，同时保留当前进度值、完成状态与 `onComplete` 状态。

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper`（`data-slot="stepper"`）：** 根容器 `<div>`，持有步骤状态、方向、线性规则与控制回调。
- **`StepperList`（`data-slot="stepper-list"`）：** 语义化有序列表 `<ol>`，持有 `createRovingFocus` 键盘管理。
- **`StepperStep`（`data-slot="stepper-step"`）：** 列表项 `<li>`，代表单个步骤（`data-step-index`、`data-state`、`data-orientation`）。
- **`StepperTrigger`（`data-slot="stepper-trigger"`）：** `StepperStep` 内的交互式 `<button type="button">`（活动时 `aria-current="step"`、错误时 `aria-invalid="true"`、禁用时 `disabled`、线性锁定时 `aria-disabled="true"`）。
- **`StepperIndicator`（`data-slot="stepper-indicator"`）：** 视觉步骤标记 `<span aria-hidden="true">`，镜像所属步骤的 `data-state` 与 `data-step-index`。
- **`StepperTitle`（`data-slot="stepper-title"`）：** 步骤标题 `<span>`，其 `id` 关联至 `StepperContent` 的 `aria-labelledby`。
- **`StepperDescription`（`data-slot="stepper-description"`）：** 可选辅助说明文本 `<span>`。
- **`StepperSeparator`（`data-slot="stepper-separator"`）：** 置于步骤 `i` 与 `i + 1` 之间的装饰性连接器 `<div aria-hidden="true">`，反映进度状态。
- **`StepperContent`（`data-slot="stepper-content"`）：** 可选面板 `<div role="region">`，通过 `aria-labelledby` / `aria-controls` 与步骤 `index` 配对。
- **Control Triggers（`StepperNextTrigger`、`StepperPrevTrigger`、`StepperResetTrigger`）：** 可选 `<button type="button">` 元素，分别绑定 `next()`、`prev()` 与 `reset()`。

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

每个步骤解析为一个主 `StepStatus` 与正交布尔标志：

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**确定性优先级（`resolveStepStatus(index, snapshot)`）：**

1. **Disabled：** 若 `stepperDisabled || step.disabled === true` -> `"disabled"`。
2. **Error：** 否则若 `step.error === true` -> `"error"`。*（若 `index === activeStep`，`aria-current="step"` 与 `data-active=""` 仍正交保留，与 `data-state="error"`、`data-error=""` 和 `aria-invalid="true"` 并存，便于为当前存在校验错误的活动步骤定制样式。）*
3. **Active：** 否则若 `index === activeStep` -> `"active"`。
4. **Completed：** 否则若 `step.completed === true`（或 `linear === true && index < activeStep && !step.optional`）-> `"completed"`。
5. **Upcoming：** 其余情况 -> `"upcoming"`。

**连接器状态推导（`resolveSeparatorStatus(index, stepStatuses)`，用于步骤 `index` 之后的连接器，`0 <= index < count - 1`）：**

- 若 `stepStatuses[index] === "error"` -> `"error"`
- 否则若 `stepStatuses[index] === "completed"` -> `"completed"`
- 否则若 `stepStatuses[index] === "active"` -> `"active"`
- 否则若 `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- 其余情况 -> `"upcoming"`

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

**转换算法：**

1. **`canGoTo(targetIndex)`：**
   - 必须满足 `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`。
   - 必须满足 `!state.disabled && !steps[targetIndex].disabled`。
   - 若 `linear === false`：对所有非禁用步骤返回 `true`。
   - 若 `linear === true`：
     - **向后**移动（`targetIndex <= activeStep`）只要目标步骤未禁用即可。
     - **向前**移动（`targetIndex > activeStep`）要求所有中间步骤 `k`（`0 <= k < targetIndex` 且 `!steps[k].disabled && !steps[k].optional`）满足 `isStepCompleted(k) && !steps[k].error`。
2. **`next()`：**
   - 若 `state.disabled`、`steps.length === 0` 或 `activeStep >= steps.length`（已完成），则为空操作。
   - 若 `linear === true && steps[activeStep]?.error === true`：被阻止（空操作）。
   - 当 `completeOnNext !== false` 时，将 `activeStep` 标记为已完成。
   - 扫描 `i = activeStep + 1 .. steps.length - 1` 寻找首个 `!steps[i].disabled`。
   - 若找到：设置 `activeStep = i` 并触发 `onActiveStepChange(i, details)`。
   - 若未找到（最后一个可用步骤完成）：设置 `activeStep = steps.length`（`isComplete = true`），触发 `onActiveStepChange(steps.length, details)` 与 `onComplete(details)`。
3. **`prev()`：**
   - 若 `state.disabled` 或 `steps.length === 0`，则为空操作。
   - 从 `Math.min(activeStep, steps.length) - 1` 向下扫描至 `0` 寻找最近的 `!steps[i].disabled`。
   - 若找到：设置 `activeStep = i` 并触发 `onActiveStepChange(i, details)`。
   - 若不存在：空操作（`canPrev === false`）。
4. **`goTo(index)`：**
   - 若 `!Number.isInteger(index) || index < 0 || index >= steps.length`：发出 `devWarn` 并保持状态不变返回。
   - 若 `!canGoTo(index)`（禁用或线性锁定）：保持状态不变返回且不调用 `onActiveStepChange`。
   - 否则更新 `activeStep = index` 并调用 `onActiveStepChange(index, details)`。
5. **`reset()`：**
   - 将 `completed`、`error` 和 `disabled` 标志恢复为初始 `steps` 描述符值。
   - 将 `initialStep` 解析为首个 `>= defaultActiveStep` 的非禁用索引（若全部禁用则为 `-1`）。
   - 若 `activeStep !== initialStep` 则调用 `onActiveStepChange(initialStep, details)`，并调用 `onReset?.()`。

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

`Stepper` 将 roving focus 委托给 `@zealakit/ui-engine/keyboard` 中的 `createRovingFocus`（`ui-engine/src/keyboard/roving-focus.ts`）：

- **传递给 `createRovingFocus` 的配置：**
  - `container`：`[data-slot="stepper-list"]` `<ol>` 元素
  - `orientation`：`options.orientation ?? "horizontal"`
  - `wrap`：`options.wrap ?? false`
  - `dir`：`options.dir ?? "auto"`
  - `homeEnd`：`true`
  - `items`：返回按 DOM 视觉顺序（`compareDocumentPosition`，参照 `omniselect/packages/core/src/dom-order.ts`）排序的已连接 `[data-slot="stepper-trigger"]` `<button>` 元素
  - `isDisabled`：`(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *（干净跳过显式禁用的步骤，同时保持线性锁定的后续步骤可达，使键盘和屏幕阅读器用户可查看后续步骤标题并听到 `aria-disabled="true"`。）*

| 按键 | 方向 | 行为 |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | 双向 | 通过唯一的 `tabindex="0"` 触发器进入/离开步骤列表（优先选择可用状态的当前触发器；否则为首个可用触发器）。 |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | 将焦点移至下一个/上一个非禁用触发器（当 `dir` 为 `"rtl"` 或计算样式 `direction === "rtl"` 时自动反转）。**不会自动改变 `activeStep`**（手动激活）。 |
| `ArrowDown` / `ArrowUp` | `"vertical"` | 将焦点移至下一个/上一个非禁用触发器，跳过禁用步骤。遵守 `wrap`。 |
| `Home` / `End` | 双向 | 将焦点跳转至首个/最后一个非禁用触发器。 |
| `Enter` / `Space` | 双向 | 为当前聚焦触发器激活 `goTo(index)`（遵守 `linear`、`disabled`、`!event.repeat` 与 `!isImeComposing(event)`）。阻止 `Space` 默认滚动以及 `Enter`/`Space` 重复触发原生 `<button>` 合成点击。 |
| 任意方向键 / `Home` / `End` | 嵌套 stepper | `Stepper` 忽略目标属于嵌套子级 `[data-slot="stepper"]` 的事件（并在处理时调用 `stopPropagation()`），防止外层 stepper 拦截内层导航。 |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| 元素 | 属性 | 值 | 条件 |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | 始终 |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | 始终 |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | 为 `true` 时存在（否则省略） |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | 始终（渲染在 `<ol>` 上） |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | 始终（渲染在 `<li>` 上） |
| `StepperStep` | `data-step-index` | `String(index)` | 始终 |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | 始终 |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | 对应条件为 `true` 时存在 |
| `StepperTrigger` | `type` | `"button"` | 始终 |
| `StepperTrigger` | `aria-current` | `"step"` | `index === activeStep && !step.disabled` 时（否则省略） |
| `StepperTrigger` | `aria-invalid` | `"true"` | `step.error === true` 时（否则省略） |
| `StepperTrigger` | `disabled` | `true` / `""` | `stepper.disabled \|\| step.disabled` 时（否则省略） |
| `StepperTrigger` | `aria-disabled` | `"true"` | 线性锁定时（`!disabled && !canGoTo(index)`） |
| `StepperTrigger` | `tabindex` | `0 \| -1` | 当 `rovingFocus !== false` 时由 `createRovingFocus` 管理 |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / axis | 始终 |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | 非触控悬停 / 激活按压 / 键盘聚焦模态 |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | 始终 |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / axis | 始终（`0 <= index < count - 1`） |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | 始终；`hidden` / `data-active` 由 `index === activeStep` 控制 |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | 始终 |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | 始终 |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | 始终 |

### 6.7 `Stepper` Edge Cases

1. **空步骤列表（`steps.length === 0`）：** `activeStep = -1`、`canNext = false`、`canPrev = false`、`isComplete = false`；`next()`/`prev()`/`goTo()` 均为安全空操作且不抛错。
2. **全部步骤禁用：** `activeStep = -1`，`createRovingFocus` 返回 `activeIndex = -1` 并在所有触发器上安全设置 `tabindex="-1"`。
3. **初始 `defaultActiveStep` 指向禁用步骤：** 非受控初始化发出 `devWarn` 并选择首个 `>= defaultActiveStep` 的非禁用步骤（若后续无可用步骤则回绕至首个可用步骤）。
4. **当前活动步骤被动态禁用：** `resolveStepStatus` 返回 `"disabled"`；`next()`/`prev()` 从 `activeStep` 向外扫描至最近可用步骤，且 `rovingFocus.refresh()` 将 `tabindex="0"` 移至下一个可用触发器。
5. **步骤数量动态缩减：** 当 `steps.length` 缩减导致 `activeStep >= steps.length` 时，非受控模式钳制至最后一个可用步骤（若为空则为 `-1`），而受控模式在 `activeStep > nextLength` 时发出 `devWarn`。
6. **线性模式下的可选步骤：** 带有 `optional: true` 的步骤即使 `completed === false` 也不会在 `linear: true` 模式下阻塞 `canGoTo(laterIndex)`。
7. **线性模式下活动步骤出错：** 当 `steps[activeStep].error === true` 时 `next()` 被阻止，而 `prev()` 仍保持可用，以便用户回退修复前置输入。
8. **受控拒绝：** 若 `onActiveStepChange` 触发后受控 `activeStep` 保持不变，控制器状态严格反映受控 `activeStep` prop。
9. **防重复触发：** `Enter` `keydown` 与 `Space` `keyup` 在 `<button type="button">` 触发器上调用 `event.preventDefault()`，确保浏览器不会触发第二次合成 `click`。

---

## 7. Cross-Framework Adapter API Surface

所有适配器均封装 `@zealakit/progress` 并暴露与 `disclosure`、`pattern-input` 和 `omniselect` 一致的惯用模式：

| 包名 | 公共导出 | 状态 / 模型绑定 |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, all `get*Props()` getters, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | 可观察 `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | 命令式方法 + 声明式标记 `[data-progress-bar]`、`[data-progress-circle]`、`[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | React 受控/非受控 props（`value`/`defaultValue`/`onValueChange`、`activeStep`/`defaultActiveStep`/`onActiveStepChange`） |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context keys | Vue `v-model:value`（`update:value`）、`v-model:activeStep`（`update:activeStep`）+ `*Change` 事件（TS `defineComponent` + `h()`） |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context helpers | Svelte 5 runes 搭配 `$bindable()` props（`bind:value`、`bind:activeStep`）+ `on*Change` 回调 |

---

## 8. Master `data-*` & CSS Custom Property Contract

以下所有常量均在 `packages/core/src/attributes/names.ts` 中统一定义（参照 `notice/packages/core/src/attributes/names.ts`）：

| 属性 / 变量 | 值 | 元素 | 用途 |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | 所有部件 | 稳定的样式与 E2E 选择器钩子 |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, track, indicator, step, trigger, separator, content | 主要视觉状态选择器 |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | 布局与键盘轴向钩子 |
| `data-complete` | `""`（`true` 时存在，否则省略） | `ProgressBar*`, `ProgressCircle*`, `Stepper` | 完成状态样式钩子 |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | 不确定态样式钩子 |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | 正交步骤状态选择器 |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | 非触控悬停、按压与 `@zealakit/ui-engine` 模态焦点环 |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | 数字字符串 / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | 无样式 CSS 宽度/比例/标签计算 |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / 数字字符串 | `ProgressCircle`, `ProgressCircleIndicator` | 无样式 SVG 圆环尺寸与虚线动画钩子 |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`**（位于 `packages/core/src/shared/errors.ts` 的类型化 `Error` 子类，含 `readonly code: ProgressErrorCode`，参照 `pattern-input`）：
   - `"INVALID_RANGE"`：`min` 或 `max` 为非有限值，或 `min >= max`。
   - `"INVALID_DIMENSION"`：`ProgressCircle` 的 `size <= 0`、`strokeWidth <= 0`、`strokeWidth >= size` 或非有限值。
   - `"INVALID_ORIENTATION"`：`Stepper` 的 `orientation` 既不是 `"horizontal"`、`"vertical"`，也不是 `undefined`。
   - `"INVALID_STEP_COUNT"`：`stepCount` 或 `defaultActiveStep` 为负数或非整数。
   - `"INVALID_LINEAR_CONFIG"`：`linear`、`wrap` 或 `completeOnNext` 非布尔值。
2. **非致命开发警告（`devWarn`，受 `process.env.NODE_ENV !== "production"` 门控）：**
   - `ProgressBar` / `ProgressCircle` 接收到 `NaN` 或 `±Infinity` 值。
   - 生命周期中途在受控（`!== undefined`）与非受控（`undefined`）props 之间切换（`createControllable`）。
   - 使用越界或非整数索引调用 `stepper.goTo(index)`。
   - 初始化 `Stepper` 时 `defaultActiveStep` 指向禁用步骤。
   - `StepDescriptor` 条目间存在重复 `id`。
   - `[role="progressbar"]` 缺少可访问名称（`!aria-label && !aria-labelledby && !title`）或 `StepperTrigger` 标签为空。

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| 层级 | 运行器与环境 | 范围 |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts`（无 DOM）+ `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`、`NaN`/`±Infinity`/钳制、`computeCircleGeometry`、`resolveStepStatus`、`resolveSeparatorStatus`、`canGoToStep`、reducers、prop getters、`ProgressOptionsError`。 |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`、`attach-progress-circle`、`attach-stepper`（`createRovingFocus` 集成、RTL 方向键、跳过禁用项、IME 组合保护、`data-focus-visible`、安全 `style.setProperty()`）。 |
| **Adapter Parity Tests** | 基于构建产物 `dist/` 运行 `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` | Testing Library React、`@vue/test-utils`、Svelte 5 挂载/绑定测试、Vanilla `createProgress` `refresh()`/`destroy()`。 |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json`（4 个适配器 100% 覆盖）、`hydration-matrix.json`（SSR HTML -> 客户端水合零不匹配）、`nesting-matrix.json`（嵌套 `Stepper` 隔离）。 |
| **Accessibility Audit** | 适配器测试内置 `axe-core` + Playwright E2E | 所有状态（`loading`、`complete`、`indeterminate`、`completed`、`active`、`upcoming`、`error`、`disabled`、`horizontal`/`vertical`）均 0 违规。 |
| **Manual Assistive Tech Matrix** | VoiceOver（macOS Safari）+ NVDA（Windows Firefox/Chrome） | 验证 `role="progressbar"` 播报（不确定态省略 `aria-valuenow`、里程碑节流）、`aria-current="step"`、`aria-invalid` 以及 `Stepper` 方向键焦点移动不误触步骤切换。 |

### 10.2 Repository Gate Commands (`pnpm check`)

参照 `disclosure/package.json` 与 `ui-engine/package.json`：

1. `pnpm build`（core/vanilla/react/vue 使用 `tsc`；svelte 使用 `svelte-package`）
2. `pnpm typecheck`（`tsconfig.json`、`tests/tsconfig.json`、`packages/core/tsconfig.pure.json`、`svelte-check`）
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint`（`oxlint`）+ `pnpm format:check`（`oxfmt --check`）
5. `pnpm check:engine-usage`（`G1`：仅 peer 依赖 `@zealakit/ui-engine`，无重复 live region 或全局注册表）
6. `pnpm check:dom-private`（`G4`：`packages/core/src/dom` 不得出现在 `exports` 与 `files` 中）
7. `pnpm check:html-sinks`（`NS3`）、`pnpm check:internal-leak`、`pnpm check:file-names`（`X30`）、`pnpm check:isolation`（`X36`）、`pnpm check:size-regression`（`X31`）
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| 主题 | 兄弟仓库基准引用 |
| --- | --- |
| 5 包 monorepo、`oxlint`/`oxfmt`、`tsconfig.base.json`、`pnpm check` 门禁 | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| `@zealakit/ui-engine` peer 契约（`^1.0.0-beta.3`，仅公共入口） | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.zh-CN.md) |
| Roving focus、IME 保护、主指针、播报器、ID | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| 纯核心 + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| `data-*` / CSS 变量单一事实来源与 `boolAttr` / `round` 辅助函数 | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| 适配器约定（React compound、Vue 纯 TS `defineComponent` + `h()`、Svelte 5 runes、Vanilla `create*`） | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Core 包发布与内联 Vendoring：** 本规范保持 `@zealakit/progress` 公开发布（`"private": false`）并通过 `peerDependencies: { "@zealakit/progress": "workspace:^" }` 引用，与 `disclosure`、`notice`、`overlay`、`pattern-input` 及 `chrono` 一致。若优先选择内联至 `dist/vendor/core`（如 `disclosure/.agents/AGENTS.md` 所述），请在 Phase 3 前更新 `packages/core/package.json` `"private": true` 并添加 `scripts/vendor-core.mjs`。
2. **`ProgressCircle` 选项名称：** 指定 `strokeWidth`（默认 `4`）以匹配 SVG `stroke-width` 与 `--progress-circle-stroke-width`；确认是否还需支持 `thickness` 别名。
3. **`Stepper` 完成哨兵（`activeStep === stepCount`）：** 确认通过 `next()` 完成最后一个可用步骤时应将 `activeStep` 推进至 `stepCount`（且 `isComplete = true`），还是将 `activeStep` 固定在 `stepCount - 1` 并配合独立的 `completed` 状态标志。
4. **`Stepper` 默认 `wrap` 与线性锁定可聚焦性：** 确认顺序工作流默认 `wrap: false`，并保持线性锁定的后续触发器可通过 `aria-disabled="true"` 聚焦（在 `createRovingFocus` 中仅跳过显式 `disabled` 触发器）。
