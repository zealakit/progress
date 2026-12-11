# Technical & Behavioral Specification — `@zealakit/progress`

本仕様書は、Zealakit `progress` モノレポ（`@zealakit/progress` およびその Vanilla、React、Vue、Svelte アダプター）のアーキテクチャ、依存関係コントラクト、値正規化計算、円形ジオメトリヘルパー、ステートマシン、props/イベント API、アクセシビリティルール、`data-*` および CSS カスタムプロパティのコントラクト、エッジケース、検証計画を定義します。

すべてのディレクトリ規約、TypeScript ルール、属性フォーマット、および `@zealakit/ui-engine` 統合は、ワークスペース内の既存の兄弟パッケージに基づいています。

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`toggle` で使用されている 5 パッケージレイアウトを踏襲します：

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

すべてのファイル名およびフォルダ名は厳格に `kebab-case` に従います（`X30`、`check-file-names.mjs` により検証）。Svelte コンポーネントファイルも `kebab-case.svelte` を使用します（`disclosure/packages/svelte/src/` と一致）。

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
`disclosure/packages/vue/src/` を踏襲します：**厳格に TypeScript ファイルのみ（`defineComponent` + `h()`）、`.vue` SFC はゼロ**。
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
`disclosure/packages/svelte/src/` を踏襲します：Svelte 5 ルーン（``$props``、``$bindable``、``$state``、``$derived``）を使用し、`svelte-package -i src -o dist` でコンパイルします。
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

| パッケージ | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

すべてのパッケージは `"type": "module"`、`"engines": { "node": ">=20" }`、`"publishConfig": { "access": "public" }` を設定し、ビルドおよびテスト用に `devDependencies` に `@zealakit/ui-engine`（`^1.0.0-beta.3`）と `happy-dom`（`^21.0.4`）を宣言します。

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` は `@zealakit/ui-engine` の公開エントリーポイントからのみインポートします（`ui-engine/package.json` および `ui-engine/src/` に対して検証済み）。`@zealakit/ui-engine/internal` は**決して**使用せず、ピア範囲を `^1.0.0-beta.3`（`X23`）に維持します。

| エントリーポイント | インポートシンボル | 使用元 | 目的 |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla アダプター / DOM バインダー | フレームワークの `useId()` または利用者指定の `id` が提供されない場合、`aria-labelledby`、`aria-controls`、および `StepperTrigger`/`StepperContent` の紐付け用にページ一意の ID（`"zealakit-progress-<n>"`）を生成 |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | ページ全体で単一のライブリージョン（`D10`）を通じてオプトインのマイルストーン・完了・ステップ状態更新を通知 |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | プログラム的または命令的なステップフォーカス更新が要求された際にフォーカスを安全に移動 |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | `"keyboard"` 対 `"pointer"` のモダリティを追跡し、`StepperTrigger` およびコントロールトリガー全体で一貫して `data-focus-visible` を駆動 |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | 矢印キーナビゲーション、RTL `dir` 反転、`Home`/`End`、`wrap`、無効ステップのスキップ、および単一 `tabindex="0"` ロービングタブストップを担当 |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, アダプター | IME 変換セッション中は `Enter`/`Space`/矢印キーの処理を防止 |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, アダプター | `pointerdown` 時に非プライマリマウスボタン（`event.button !== 0`）およびセカンダリポインターを除外 |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **ゼロビジュアルスタイル（`BR-ARC-04`）：** `@zealakit/progress` もいずれのアダプターも `.css` ファイル、テーマトークン、カラールール、SVG アイコン、`@keyframes` アニメーションを同梱しません。すべての視覚表現は `data-slot`、`data-state`、`data-orientation`、真偽値 `data-*` 属性、および `--progress-*` / `--progress-circle-*` CSS カスタムプロパティを通じて外部から駆動されます。
2. **安全な CSS カスタムプロパティ伝播（`NS3` シンクゼロ）：**
   - フレームワークアダプター（React、Vue、Svelte）は `--progress-*` / `--progress-circle-*` カスタムプロパティのみを含む型付き `style` オブジェクトを返し、利用者提供の `style` をエンジン変数の後にマージして利用者の上書きが常に優先されるようにします。
   - Vanilla / プライベート DOM アタッチヘルパーは `element.style.setProperty(name, value)` のみを使用して CSS 変数を書き込み、`element.style.removeProperty(name)` で削除します（`setAttribute("style", ...)` や `.style.cssText = ...` は決して使用せず、`check:html-sinks` / `NS3` を満たします）。
3. **純粋コアとプライベート DOM の分離（`NQ6`）：**
   - `packages/core/src/index.ts` は `tsconfig.pure.json`（`"lib": ["ES2022"]`、`"types": []`、`src/dom` と `src/attach` を除外）の下でエラーなくコンパイルできなければなりません。
   - `packages/core/package.json` の `"exports"` は `.`、`./attach`、および `./package.json` を公開します；`src/dom/` は決してエクスポートされず、`files` にも列挙されません。
   - アダプターは独自の `aria-live` リージョン（`NQ2`）や `Symbol.for("@zealakit/...")` レジストリ（`NQ2`）を決して作成しません。

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

`ProgressBar` と `ProgressCircle` は、単一の決定論的な値正規化、状態導出、およびマイルストーン通知エンジンを共有します。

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

**決定論的正規化ルール：**

1. **範囲検証（`resolveRange`）：**
   - `min` のデフォルトは `0`、`max` のデフォルトは `100` です。
   - `!Number.isFinite(min) || !Number.isFinite(max) || min >= max` の場合、`ProgressOptionsError("INVALID_RANGE", ...)` をスローします。
2. **Indeterminate 判定：**
   - `indeterminate === true || value === null || value === undefined` の場合、`{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }` を返します。
3. **非有限 `value` の堅牢化：**
   - `Number.isNaN(value)` の場合、`devWarn`（`"Progress received NaN value; falling back to indeterminate."`）を出力し、`aria-valuenow` や `--progress-percentage` が決して `NaN` を出力しないよう indeterminate スナップショットを返します。
   - `value === Infinity` の場合、`devWarn` を出力し、`max` にクランプします（`ratio: 1`、`percentage: 100`、`state: "complete"`）。
   - `value === -Infinity` の場合、`devWarn` を出力し、`min` にクランプします（`ratio: 0`、`percentage: 0`、`state: "loading"`）。
4. **有限クランプと精度：**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)`（例：`0.3333`）
   - `percentage = round(rawRatio * 100, 2)`（例：`33.33`）
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - 注：`value === 0`（または `value === min`）は厳格に `state: "loading"`、`ratio: 0`、`percentage: 0` に解決されます（決して `"indeterminate"` にはなりません）。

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

スクリーンリーダー通知は**オプトイン**であり、`@zealakit/ui-engine` の `announce(message, { politeness })` のみを経由します：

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

- `announce` が `true` またはオブジェクトの場合、コントローラーは `announcedMilestones: Set<number>` を追跡します：
  - `percentage` が `announcedMilestones` に未登録の設定済みマイルストーン `m` 以上になるたびに、`<= percentage` のすべての超過マイルストーンを登録し、最大の超過マイルストーンに対して 1 回だけ `announce(...)` を呼び出します（大幅なジャンプ時のキュー溢れを防止）。
  - `value` が `min` に戻るか（または `RESET` 実行時、あるいは `state` が `"indeterminate"` に遷移した際）、`announcedMilestones` をクリアして再開始されたアップロードがクリーンに通知されるようにします。
  - ローカルの `aria-live` 要素は決して作成しません（`NQ2`）。

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** ARIA プログレス属性、`data-*` 状態属性、およびルート `--progress-*` カスタムプロパティを所有するルート `<div role="progressbar">`。
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** インジケーターバーを包む任意の構造用 `<div aria-hidden="true">`。
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** 現在の `data-state` および `--progress-percentage` / `--progress-ratio` を反映する任意の塗りつぶし `<div aria-hidden="true">`。
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** 生成された `id` を持ち、ルートの `aria-labelledby` に自動接続される任意の `<span>` / `<label>`。
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** ルートの `aria-valuetext` を重複させずにフォーマット済みテキスト（`getValueText(snapshot)` または `"<percentage>%"`、indeterminate 時は空・省略またはカスタム）を表示する任意の `<span aria-hidden="true">`。

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` は値および範囲のクランプを `resolveProgressSnapshot()` に委譲し、`didComplete`（`prev.state !== "complete" && next.state === "complete"`）および `didStateChange`（`prev.state !== next.state`）を算出します。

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

> **制御 vs. 非制御に関する注記：** 真偽値スイッチとは異なり、`ProgressBar` および `ProgressCircle` は**制御された indeterminate ローディング**を表現するために意図的に `value={null}` を受け取ることがよくあります。したがって：
> - `value !== undefined` は**制御**モードを選択します（`value={null}` を含む）。
> - `value === undefined` は**非制御**モードを選択し、`defaultValue ?? (indeterminate ? null : min)` で初期化されます。
> - マウント後に `value` を `undefined` と定義済み値（`number | null`）の間で切り替えると、`createControllable` を介して `devWarn` が出力されます。

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| パート | 属性 / CSS 変数 | 値 | 条件 |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | 常時 |
| `ProgressBar` | `aria-valuemin` | `String(min)` | 常時 |
| `ProgressBar` | `aria-valuemax` | `String(max)` | 常時 |
| `ProgressBar` | `aria-valuenow` | `String(value)` | 確定値のみ（indeterminate 時は**省略**） |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | `getValueText` 指定時、または確定値時のデフォルト `"<percentage>%"` |
| `ProgressBar` | `aria-labelledby` | `labelId` | `ProgressBarLabel` がマウントされているか `labelId` が指定されている場合（かつ明示的な `aria-label` がない場合） |
| `ProgressBar` | `data-slot` | `"progress-bar"` | 常時 |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | 常時 |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | 確定値のみ（indeterminate 時は省略） |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | 常時 |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | 確定値のみ（indeterminate 時は省略） |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | `isComplete === true` の場合（それ以外は省略） |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | `isIndeterminate === true` の場合（それ以外は省略） |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | 確定値のみ（indeterminate 時は削除） |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | 常時 |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | 確定値のみ（indeterminate 時は削除） |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"`（例：`"42.5%"`） | 確定値のみ（indeterminate 時は削除） |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | 常時 |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | 常時 |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | 常時 |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | 常時 |

### 4.5 `ProgressBar` Edge Cases

1. **カスタム・負・小数の範囲：** `min: -50, max: 50, value: 0` は `ratio: 0.5`、`percentage: 50`、`state: "loading"` にクリーンに解決されます。`min: 0, max: 1, value: 0.25` は `ratio: 0.25`、`percentage: 25` に解決されます。
2. **無効な境界値（`min >= max` または非有限 `min`/`max`）：** オプション解決時に同期的に `ProgressOptionsError`（`code: "INVALID_RANGE"`）をスローします。
3. **範囲外の有限値：** `value < min` は `min`（`0%`、`"loading"`）にクランプされ、`value > max` は `max`（`100%`、`"complete"`）にクランプされます。
4. **ゼロ対 Indeterminate：** デフォルト `min: 0, max: 100` での `value: 0` は確定値の `"loading"`（`aria-valuenow="0"`、`data-state="loading"`）であり、決して `"indeterminate"` にはなりません。
5. **`max` での冗長更新：** `setValue(100)` を連続して 2 回呼び出しても、`onComplete` は最初の `"complete"` への遷移時にのみ発火します。`max` 未満に下がる（例：`setValue(80)`）と `onComplete` が再アームされます。
6. **動的な `max` の縮小：** `value` が `60` の状態で `max` が `100` から `50` に変更されると、`clamped` は `50` になり、`state` が `"complete"` に遷移して `onComplete` が 1 回発火します。
7. **アクセシブル名の警告：** DOM アタッチおよび開発モードにおいて、`[role="progressbar"]` に `aria-label`、`aria-labelledby`、`title` のいずれも欠けている場合は `devWarn` を出力します。

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** 共通の値・状態 ARIA 属性、`data-*` 属性、さらに `--progress-*` と `--progress-circle-*` の両方の CSS 変数を所有するルート `<div role="progressbar">`。
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** 算出された `viewBox` を持つ装飾用 `<svg aria-hidden="true" focusable="false">`。
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** 背景 `<circle>`（`cx`、`cy`、`r`、`stroke-width`、`fill="none"`）。
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** 前景アーク `<circle>`（`cx`、`cy`、`r`、`stroke-width`、`fill="none"`、`stroke-dasharray`、および確定値時の `stroke-dashoffset`）。
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** `aria-labelledby` に接続される任意の `<span>`。
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** リングの内側または横にフォーマット済みテキストを描画する任意の `<span aria-hidden="true">`。

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` は `resolveProgressSnapshot()` および `progressBarReducer` のセマンティクスを直接再利用し、純粋で DOM 非依存の円形ジオメトリヘルパーを追加します：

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

**ジオメトリ計算ルール：**

1. デフォルト：`size = input.size ?? 48`、`strokeWidth = input.strokeWidth ?? 4`。
2. 検証：`!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size` の場合、`ProgressOptionsError("INVALID_DIMENSION", ...)` をスローします。
3. 純粋計算（`round(..., 4)`）：
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` は `"0 0 ${round(size, 4)} ${round(size, 4)}"` としてフォーマット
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

`ProgressCircle` は `role="progressbar"`、`aria-value*`、`data-state`、`data-complete`、`data-indeterminate`、および `--progress-*` 属性をすべて `ProgressBar`（§4.4）と共有し、`data-slot` プレフィックスを `"progress-circle*"` に変更した上で以下を追加します：

| パート | 属性 / CSS 変数 | 値 | 条件 |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | 常時 |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | 常時 |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | 常時 |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | 常時 |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | 常時 |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | 確定値のみ（indeterminate 時は削除） |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | 常時 |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | 常時 |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | 常時 |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | 常時 |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | 確定値のみ（indeterminate 時は**省略**） |

> **React SVG 属性に関する注記：** `packages/core/src/contract.ts` は `REACT_PROP_NAMES` に `viewbox -> viewBox`、`stroke-width -> strokeWidth`、`stroke-dasharray -> strokeDasharray`、および `stroke-dashoffset -> strokeDashoffset` を含めているため、`toReactProps()` は React DOM 属性警告なしに DOM prop ゲッターの出力をクリーンに変換します。

### 5.5 `ProgressCircle` Edge Cases

1. **無効な寸法：** `size <= 0`、`strokeWidth <= 0`、`strokeWidth >= size`（半径がゼロまたは負になるケース）、または `NaN`/`Infinity` の寸法は `ProgressOptionsError`（`code: "INVALID_DIMENSION"`）をスローします。
2. **コンパクトサイズ：** `size: 16, strokeWidth: 2` はインラインのボタンやバッジ用スピナー向けに `center: 8`、`radius: 7`、`circumference: 43.9823` をクリーンに生成します。
3. **Indeterminate ダッシュ処理：** indeterminate モードでは `stroke-dashoffset` が省略されるため、利用者の CSS アニメーションはインライン SVG 属性と競合することなく `stroke-dashoffset` および `transform: rotate(...)` を自由にアニメーションできます。
4. **境界比率：** `ratio = 0` は `strokeDashoffset = circumference`（空のアーク）となり、`ratio = 1` は `strokeDashoffset = 0`（完全なリング）となります。
5. **動的なサイズ / 太さ更新：** 実行中に `size` または `strokeWidth` を変更すると、現在の進捗値、完了ステータス、および `onComplete` 状態を保持したままジオメトリと CSS 変数が即座に更新されます。

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** ステップ状態、方向、リニアルール、および制御コールバックを所有するルートコンテナ `<div>`。
- **`StepperList` (`data-slot="stepper-list"`):** `createRovingFocus` キーボード管理を所有するセマンティック順序付きリスト `<ol>`。
- **`StepperStep` (`data-slot="stepper-step"`):** 1 つのステップを表すリストアイテム `<li>`（`data-step-index`、`data-state`、`data-orientation`）。
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** `StepperStep` 内のインタラクティブ `<button type="button">`（アクティブ時は `aria-current="step"`、エラー時は `aria-invalid="true"`、無効時は `disabled`、リニアロック時は `aria-disabled="true"`）。
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** 該当ステップの `data-state` および `data-step-index` を反映する視覚ステップマーカー `<span aria-hidden="true">`。
- **`StepperTitle` (`data-slot="stepper-title"`):** その `id` が `StepperContent` の `aria-labelledby` に供給されるステップ見出し `<span>`。
- **`StepperDescription` (`data-slot="stepper-description"`):** 任意の補足説明テキスト `<span>`。
- **`StepperSeparator` (`data-slot="stepper-separator"`):** ステップ `i` とステップ `i + 1` の間に配置され、進行ステータスを反映する装飾用コネクター `<div aria-hidden="true">`。
- **`StepperContent` (`data-slot="stepper-content"`):** ステップ `index` 用に `aria-labelledby` / `aria-controls` で紐付けられる任意のパネル `<div role="region">`。
- **コントロールトリガー（`StepperNextTrigger`、`StepperPrevTrigger`、`StepperResetTrigger`）：** `next()`、`prev()`、`reset()` に接続される任意の `<button type="button">` 要素。

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

各ステップは 1 つの主要 `StepStatus` と直交する真偽値フラグに解決されます：

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**決定論的優先順位（`resolveStepStatus(index, snapshot)`）：**

1. **Disabled：** `stepperDisabled || step.disabled === true` の場合 -> `"disabled"`。
2. **Error：** それ以外で `step.error === true` の場合 -> `"error"`。*（`index === activeStep` の場合、`data-state="error"`、`data-error=""`、`aria-invalid="true"` と並んで `aria-current="step"` および `data-active=""` が直交的に維持されるため、利用者は現在バリデーションエラーを持つアクティブステップをスタイリングできます。）*
3. **Active：** それ以外で `index === activeStep` の場合 -> `"active"`。
4. **Completed：** それ以外で `step.completed === true`（または `linear === true && index < activeStep && !step.optional`）の場合 -> `"completed"`。
5. **Upcoming：** それ以外の場合 -> `"upcoming"`。

**コネクター導出（ステップ `index` の後のコネクター `resolveSeparatorStatus(index, stepStatuses)`、`0 <= index < count - 1`）：**

- `stepStatuses[index] === "error"` の場合 -> `"error"`
- それ以外で `stepStatuses[index] === "completed"` の場合 -> `"completed"`
- それ以外で `stepStatuses[index] === "active"` の場合 -> `"active"`
- それ以外で `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` の場合 -> `"disabled"`
- それ以外の場合 -> `"upcoming"`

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

**遷移アルゴリズム：**

1. **`canGoTo(targetIndex)`：**
   - `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length` を満たす必要があります。
   - `!state.disabled && !steps[targetIndex].disabled` を満たす必要があります。
   - `linear === false` の場合：無効化されていないすべてのステップに対して `true` を返します。
   - `linear === true` の場合：
     - **後方移動**（`targetIndex <= activeStep`）は `targetIndex` が無効でない限り許可されます。
     - **前方移動**（`targetIndex > activeStep`）は、`!steps[k].disabled && !steps[k].optional` であるすべての中間ステップ `k`（`0 <= k < targetIndex`）が `isStepCompleted(k) && !steps[k].error` を満たす必要があります。
2. **`next()`：**
   - `state.disabled`、`steps.length === 0`、または `activeStep >= steps.length`（すでに完了済み）の場合は何もしません。
   - `linear === true && steps[activeStep]?.error === true` の場合：ブロックされます（何もしません）。
   - `completeOnNext !== false` の場合、`activeStep` を完了としてマークします。
   - `i = activeStep + 1 .. steps.length - 1` を走査して最初の `!steps[i].disabled` を探します。
   - 見つかった場合：`activeStep = i` に設定し、`onActiveStepChange(i, details)` を発火します。
   - 見つからない場合（最後の有効ステップが完了）：`activeStep = steps.length`（`isComplete = true`）に設定し、`onActiveStepChange(steps.length, details)` および `onComplete(details)` を発火します。
3. **`prev()`：**
   - `state.disabled` または `steps.length === 0` の場合は何もしません。
   - `Math.min(activeStep, steps.length) - 1` から `0` へ後方走査し、最も近い `!steps[i].disabled` を探します。
   - 見つかった場合：`activeStep = i` に設定し、`onActiveStepChange(i, details)` を発火します。
   - 存在しない場合：何もしません（`canPrev === false`）。
4. **`goTo(index)`：**
   - `!Number.isInteger(index) || index < 0 || index >= steps.length` の場合：`devWarn` を出力し、状態を変更せずに戻ります。
   - `!canGoTo(index)`（無効またはリニアロック）の場合：状態を変更せず、`onActiveStepChange` も呼び出さずに戻ります。
   - それ以外の場合は `activeStep = index` を更新し、`onActiveStepChange(index, details)` を呼び出します。
5. **`reset()`：**
   - `completed`、`error`、および `disabled` フラグを初期の `steps` ディスクリプター値に復元します。
   - `initialStep` を `>= defaultActiveStep` の最初の有効インデックス（すべて無効の場合は `-1`）に解決します。
   - `activeStep !== initialStep` の場合は `onActiveStepChange(initialStep, details)` を呼び出し、`onReset?.()` を実行します。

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

`Stepper` はロービングフォーカスを `@zealakit/ui-engine/keyboard` の `createRovingFocus`（`ui-engine/src/keyboard/roving-focus.ts`）に委譲します：

- **`createRovingFocus` に渡す設定：**
  - `container`：`[data-slot="stepper-list"]` の `<ol>` 要素
  - `orientation`：`options.orientation ?? "horizontal"`
  - `wrap`：`options.wrap ?? false`
  - `dir`：`options.dir ?? "auto"`
  - `homeEnd`：`true`
  - `items`：DOM 視覚順序（`compareDocumentPosition`、`omniselect/packages/core/src/dom-order.ts` と同じ）でソートされた接続済み `[data-slot="stepper-trigger"]` `<button>` 要素を返却
  - `isDisabled`：`(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *（明示的に無効化されたステップをクリーンにスキップしつつ、キーボードやスクリーンリーダー利用者が今後のステップラベルを確認して `aria-disabled="true"` を聞き取れるよう、リニアロックされた今後のステップはフォーカス可能に維持します。）*

| キー | 方向 | 動作 |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | 両方 | 単一の `tabindex="0"` トリガー経由でステップリストに出入りします（アクティブトリガーが有効ならそれを優先、そうでなければ最初の有効トリガー）。 |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | 次または前の有効なトリガーにフォーカスを移動します（`dir` が `"rtl"` または算出 CSS `direction === "rtl"` の場合は自動的に反転）。**`activeStep` は自動遷移しません**（手動アクティベーション）。 |
| `ArrowDown` / `ArrowUp` | `"vertical"` | 無効ステップをスキップしながら次または前の有効なトリガーにフォーカスを移動します。`wrap` に従います。 |
| `Home` / `End` | 両方 | 最初または最後の有効なトリガーにフォーカスをジャンプします。 |
| `Enter` / `Space` | 両方 | フォーカス中のトリガーに対して `goTo(index)` を実行します（`linear`、`disabled`、`!event.repeat`、および `!isImeComposing(event)` を尊重）。`Space` での既定スクロールおよび `Enter`/`Space` での重複ネイティブ `<button>` クリック合成を防止します。 |
| 任意の矢印 / `Home` / `End` | ネストされたステッパー | `Stepper` はターゲットがネストされた子孫 `[data-slot="stepper"]` に属するイベントを無視し（処理時には `stopPropagation()` を呼び出す）、外側のステッパーが内側のナビゲーションを横取りするのを防ぎます。 |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| 要素 | 属性 | 値 | 条件 |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | 常時 |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | 常時 |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | `true` の場合に存在（それ以外は省略） |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | 常時（`<ol>` に描画） |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | 常時（`<li>` に描画） |
| `StepperStep` | `data-step-index` | `String(index)` | 常時 |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | 常時 |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | 各条件が `true` の場合に存在 |
| `StepperTrigger` | `type` | `"button"` | 常時 |
| `StepperTrigger` | `aria-current` | `"step"` | `index === activeStep && !step.disabled` の場合（それ以外は省略） |
| `StepperTrigger` | `aria-invalid` | `"true"` | `step.error === true` の場合（それ以外は省略） |
| `StepperTrigger` | `disabled` | `true` / `""` | `stepper.disabled \|\| step.disabled` の場合（それ以外は省略） |
| `StepperTrigger` | `aria-disabled` | `"true"` | リニアロック時（`!disabled && !canGoTo(index)`） |
| `StepperTrigger` | `tabindex` | `0 \| -1` | `rovingFocus !== false` の場合 `createRovingFocus` により管理 |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / 軸 | 常時 |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | 一時的な非タッチホバー / アクティブ押下 / キーボードフォーカスモダリティ |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | 常時 |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / 軸 | 常時（`0 <= index < count - 1` の範囲） |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | 常時；`hidden` / `data-active` は `index === activeStep` で制御 |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | 常時 |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | 常時 |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | 常時 |

### 6.7 `Stepper` Edge Cases

1. **空のステップ（`steps.length === 0`）：** `activeStep = -1`、`canNext = false`、`canPrev = false`、`isComplete = false` となり、`next()`/`prev()`/`goTo()` は例外をスローせず安全なノーオペレーションになります。
2. **全ステップ無効：** `activeStep = -1` となり、`createRovingFocus` は `activeIndex = -1` を返し、例外をスローすることなくすべてのトリガーに `tabindex="-1"` をクリーンに設定します。
3. **初期 `defaultActiveStep` が無効ステップを指す場合：** 非制御初期化は `devWarn` を出力し、`>= defaultActiveStep` の最初の有効ステップを選択します（後続がなければ最初の有効ステップに折り返し）。
4. **アクティブステップが動的に無効化された場合：** `resolveStepStatus` は `"disabled"` を返し、`next()`/`prev()` は `activeStep` から外側へ走査して最も近い有効ステップを探し、`rovingFocus.refresh()` は次の有効トリガーへ `tabindex="0"` を移動します。
5. **動的なステップ数の縮小：** `steps.length` が縮小して `activeStep >= steps.length` になった場合、非制御モードは最後の有効ステップ（空なら `-1`）にクランプし、制御モードは `activeStep > nextLength` の場合に `devWarn` を出力します。
6. **リニアモードにおける任意ステップ：** `optional: true` を持つステップは、`completed === false` であっても `linear: true` モードで `canGoTo(laterIndex)` をブロックしません。
7. **リニアモードにおけるアクティブステップのエラー：** `steps[activeStep].error === true` の間は `next()` がブロックされますが、利用者が前の入力を修正するために戻れるよう `prev()` は有効のまま維持されます。
8. **制御モードでの拒否：** `onActiveStepChange` が発火しても制御された `activeStep` が固定のままの場合、コントローラー状態は制御された `activeStep` prop を厳格に反映します。
9. **二重トグル・二重進行の防止：** `Enter` の `keydown` および `Space` の `keyup` は `<button type="button">` トリガー上で `event.preventDefault()` を呼び出し、ブラウザーが 2 回目の合成 `click` を発火するのを防ぎます。

---

## 7. Cross-Framework Adapter API Surface

すべてのアダプターは `@zealakit/progress` をラップし、`disclosure`、`pattern-input`、`omniselect` と一致する慣用的なパターンを公開します：

| パッケージ | 公開エクスポート | 状態 / モデルバインディング |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, すべての `get*Props()` ゲッター, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | オブザーバブル `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | 命令的メソッド + 宣言的マークアップ `[data-progress-bar]`、`[data-progress-circle]`、`[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | React 制御・非制御 props（`value`/`defaultValue`/`onValueChange`、`activeStep`/`defaultActiveStep`/`onActiveStepChange`） |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, コンテキストキー | Vue `v-model:value`（`update:value`）、`v-model:activeStep`（`update:activeStep`）+ `*Change` emits（TS `defineComponent` + `h()`） |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, コンテキストヘルパー | `$bindable()` props（`bind:value`、`bind:activeStep`）+ `on*Change` コールバックを備えた Svelte 5 ルーン |

---

## 8. Master `data-*` & CSS Custom Property Contract

以下のすべての定数は `packages/core/src/attributes/names.ts` で 1 回だけ定義されます（`notice/packages/core/src/attributes/names.ts` と一致）：

| 属性 / 変数 | 値 | 要素 | 目的 |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | すべてのパート | 安定したスタイリングおよび E2E セレクターフック |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | ルート、トラック、インジケーター、ステップ、トリガー、セパレーター、コンテンツ | 主要な視覚状態セレクター |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | レイアウトおよびキーボード軸フック |
| `data-complete` | `""`（`true` の場合に存在、それ以外は省略） | `ProgressBar*`, `ProgressCircle*`, `Stepper` | 完了スタイリングフック |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | indeterminate スタイリングフック |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | 直交ステップ状態セレクター |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | 非タッチホバー、アクティブ押下、および `@zealakit/ui-engine` モダリティフォーカスリング |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | 数値文字列 / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | ヘッドレス CSS 幅・スケール・ラベル計算 |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / 数値文字列 | `ProgressCircle`, `ProgressCircleIndicator` | ヘッドレス SVG リングサイズ調整およびダッシュアニメーションフック |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`**（`packages/core/src/shared/errors.ts` 内の `readonly code: ProgressErrorCode` を持つ型付き `Error` サブクラス、`pattern-input` を踏襲）：
   - `"INVALID_RANGE"`：`min` または `max` が非有限、あるいは `min >= max`。
   - `"INVALID_DIMENSION"`：`ProgressCircle` の `size <= 0`、`strokeWidth <= 0`、`strokeWidth >= size`、または非有限。
   - `"INVALID_ORIENTATION"`：`Stepper` の `orientation` が `"horizontal"`、`"vertical"`、`undefined` のいずれでもない。
   - `"INVALID_STEP_COUNT"`：`stepCount` または `defaultActiveStep` が負または非整数。
   - `"INVALID_LINEAR_CONFIG"`：`linear`、`wrap`、または `completeOnNext` が真偽値ではない。
2. **非致命的な開発警告（`devWarn`、`process.env.NODE_ENV !== "production"` でゲート）：**
   - `ProgressBar` / `ProgressCircle` が `NaN` または `±Infinity` 値を受け取った場合。
   - ライフサイクル途中で制御（`!== undefined`）と非制御（`undefined`）の props を切り替えた場合（`createControllable`）。
   - 範囲外または非整数のインデックスで `stepper.goTo(index)` を呼び出した場合。
   - 無効なステップを指す `defaultActiveStep` で `Stepper` を初期化した場合。
   - `StepDescriptor` エントリー間で `id` 値が重複している場合。
   - `[role="progressbar"]` にアクセシブル名（`!aria-label && !aria-labelledby && !title`）が欠けている場合、または `StepperTrigger` のラベルが空の場合。

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| レイヤー | ランナーおよび環境 | 範囲 |
| --- | --- | --- |
| **純粋コアユニットテスト** | `node --test packages/core/tests/*.test.ts`（DOM なし）+ `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`、`NaN`/`±Infinity`/クランプ、`computeCircleGeometry`、`resolveStepStatus`、`resolveSeparatorStatus`、`canGoToStep`、リデューサー、prop ゲッター、`ProgressOptionsError`。 |
| **コア DOM アタッチテスト** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`、`attach-progress-circle`、`attach-stepper`（`createRovingFocus` 統合、RTL 矢印、無効スキップ、IME 変換ガード、`data-focus-visible`、安全な `style.setProperty()`）。 |
| **アダプターパリティテスト** | ビルド済み `dist/` に対する `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` | Testing Library React、`@vue/test-utils`、Svelte 5 マウント・バインドテスト、Vanilla `createProgress` の `refresh()`/`destroy()`。 |
| **共通準拠マトリクス（`tests/step-1b/`）** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json`（全 4 アダプターで 100% カバー）、`hydration-matrix.json`（SSR HTML -> クライアントハイドレーションで不一致ゼロ）、`nesting-matrix.json`（ネスト `Stepper` の分離）。 |
| **アクセシビリティ監査** | アダプターテスト内の `axe-core` + Playwright E2E | 全状態（`loading`、`complete`、`indeterminate`、`completed`、`active`、`upcoming`、`error`、`disabled`、`horizontal`/`vertical`）で違反 0 件。 |
| **手動支援技術マトリクス** | VoiceOver（macOS Safari）+ NVDA（Windows Firefox/Chrome） | `role="progressbar"` の読み上げ（indeterminate 時の `aria-valuenow` 省略、マイルストーンスロットリング）、`aria-current="step"`、`aria-invalid`、および誤ったステップ変更なしでの `Stepper` 矢印フォーカス移動を検証。 |

### 10.2 Repository Gate Commands (`pnpm check`)

`disclosure/package.json` および `ui-engine/package.json` を踏襲します：

1. `pnpm build`（core/vanilla/react/vue は `tsc`、svelte は `svelte-package`）
2. `pnpm typecheck`（`tsconfig.json`、`tests/tsconfig.json`、`packages/core/tsconfig.pure.json`、`svelte-check`）
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint`（`oxlint`）+ `pnpm format:check`（`oxfmt --check`）
5. `pnpm check:engine-usage`（`G1`：peer 専用 `@zealakit/ui-engine`、重複ライブリージョンおよびグローバルレジストリなし）
6. `pnpm check:dom-private`（`G4`：`packages/core/src/dom` が `exports` および `files` に含まれないこと）
7. `pnpm check:html-sinks`（`NS3`）、`pnpm check:internal-leak`、`pnpm check:file-names`（`X30`）、`pnpm check:isolation`（`X36`）、`pnpm check:size-regression`（`X31`）
8. `pnpm readme:check` および `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| トピック | 兄弟パッケージ根拠参照 |
| --- | --- |
| 5 パッケージモノレポ、`oxlint`/`oxfmt`、`tsconfig.base.json`、`pnpm check` ゲート | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| `@zealakit/ui-engine` ピアコントラクト（`^1.0.0-beta.3`、公開エントリーのみ） | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.ja-JP.md) |
| ロービングフォーカス、IME ガード、プライマリポインター、アナウンサー、ID | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| 純粋コア + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| `data-*` / CSS 変数の単一信頼源および `boolAttr` / `round` ヘルパー | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| アダプター規約（React 複合、Vue TS 専用 `defineComponent` + `h()`、Svelte 5 ルーン、Vanilla `create*`） | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **コアパッケージの公開対ベンダリング：** 本仕様書では、`disclosure/packages/core/package.json`、`notice/packages/core/package.json`、`overlay/packages/core/package.json`、`pattern-input/packages/core/package.json`、`chrono/packages/core/package.json` に合わせ、`@zealakit/progress` を公開（`"private": false`）とし、`peerDependencies: { "@zealakit/progress": "workspace:^" }` 経由で参照します。（`disclosure/.agents/AGENTS.md` に記載のような）`dist/vendor/core` へのプライベートベンダリングを優先する場合は、Phase 3 の前に `packages/core/package.json` の `"private": true` を更新し、`scripts/vendor-core.mjs` を追加します。
2. **`ProgressCircle` オプション名：** SVG の `stroke-width` および `--progress-circle-stroke-width` に合わせて `strokeWidth`（デフォルト `4`）を指定しています；`thickness` エイリアスもサポートすべきか確認が必要です。
3. **`Stepper` 完了センチネル（`activeStep === stepCount`）：** `next()` により最後の有効ステップを完了した際、`activeStep` を `stepCount`（`isComplete = true`）に進めるべきか、それとも別個の `completed` 状態フラグを用いて `activeStep` を `stepCount - 1` にクランプすべきか確認が必要です。
4. **`Stepper` デフォルト `wrap` およびリニアロック時のフォーカス可能性：** 順次ワークフロー向けのデフォルト `wrap: false` と、リニアロックされた今後のトリガーを `aria-disabled="true"` 付きでフォーカス可能に維持する設計（`createRovingFocus` では明示的に `disabled` のトリガーのみをスキップ）を確認する必要があります。
