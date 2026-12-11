# Technical & Behavioral Specification — `@zealakit/progress`

Đặc tả này định nghĩa kiến trúc, hợp đồng dependency, toán học chuẩn hóa giá trị, helper hình học radial, state machine, API prop/sự kiện, quy tắc trợ năng, hợp đồng `data-*` và biến CSS, các trường hợp biên và kế hoạch kiểm thử cho monorepo Zealakit `progress` (`@zealakit/progress` cùng các adapter Vanilla, React, Vue và Svelte).

Mọi quy ước thư mục, quy tắc TypeScript, định dạng thuộc tính và tích hợp `@zealakit/ui-engine` đều bám sát các package cùng hệ sinh thái trong workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Tuân theo bố cục 5 gói dùng chung trên `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` và `toggle`:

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

Mọi tên tệp và thư mục tuân thủ nghiêm ngặt `kebab-case` (`X30`, kiểm tra bởi `check-file-names.mjs`). Tệp component Svelte cũng dùng `kebab-case.svelte` (khớp với `disclosure/packages/svelte/src/`).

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
Tương tự `disclosure/packages/vue/src/`: **hoàn toàn là tệp TypeScript (`defineComponent` + `h()`), không dùng tệp `.vue`**.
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
Tương tự `disclosure/packages/svelte/src/`: dùng Svelte 5 runes (``$props``, ``$bindable``, ``$state``, ``$derived``) biên dịch qua `svelte-package -i src -o dist`.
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

Mọi gói đều đặt `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, và khai báo `@zealakit/ui-engine` (`^1.0.0-beta.3`) cùng `happy-dom` (`^21.0.4`) trong `devDependencies` để build và chạy test.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` **chỉ** import từ các public entry points của `@zealakit/ui-engine` (đã đối chiếu với `ui-engine/package.json` và `ui-engine/src/`). Không **bao giờ** dùng `@zealakit/ui-engine/internal`, giúp giữ dải peer `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adapter Vanilla / bộ gắn DOM | Sinh ID duy nhất toàn trang (`"zealakit-progress-<n>"`) cho `aria-labelledby`, `aria-controls` và ghép cặp `StepperTrigger`/`StepperContent` khi không có `useId()` hoặc `id` truyền vào |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Phát thông báo mốc/hoàn thành/trạng thái bước qua live region duy nhất toàn trang (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Di chuyển focus an toàn khi cập nhật focus bước theo lệnh |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Theo dõi modality `"keyboard"` hay `"pointer"` để điều khiển `data-focus-visible` trên `StepperTrigger` và các nút điều khiển |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Quản lý phím mũi tên, đảo chiều RTL `dir`, `Home`/`End`, `wrap`, bỏ qua bước vô hiệu hóa và `tabindex="0"` duy nhất |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adapters | Ngăn xử lý `Enter`/`Space`/mũi tên khi đang gõ bộ gõ IME |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adapters | Lọc bỏ nút chuột phụ (`event.button !== 0`) và con trỏ phụ ở sự kiện `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Zero Visual Styles (`BR-ARC-04`):** Cả `@zealakit/progress` lẫn các adapter đều không kèm tệp `.css`, token giao diện, quy tắc màu sắc, icon SVG hay `@keyframes`. Mọi giao diện được tạo bên ngoài qua `data-slot`, `data-state`, `data-orientation`, thuộc tính boolean `data-*` và biến CSS `--progress-*` / `--progress-circle-*`.
2. **Safe CSS Custom Property Propagation (Zero `NS3` Sinks):**
   - Các adapter framework (React, Vue, Svelte) trả về object `style` có kiểu chỉ chứa `--progress-*` / `--progress-circle-*` và gộp `style` của người dùng sau biến engine để phần ghi đè của người dùng luôn thắng.
   - Vanilla / DOM attach ghi biến CSS hoàn toàn qua `element.style.setProperty(name, value)` và xóa qua `element.style.removeProperty(name)` (không bao giờ dùng `setAttribute("style", ...)` hay `.style.cssText = ...`, đạt `check:html-sinks` / `NS3`).
3. **Pure Core & Private DOM Isolation (`NQ6`):**
   - `packages/core/src/index.ts` phải biên dịch sạch dưới `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, loại trừ `src/dom` và `src/attach`).
   - `packages/core/package.json` `"exports"` chỉ mở `.`, `./attach` và `./package.json`; `src/dom/` không bao giờ được export hay liệt kê trong `files`.
   - Adapter không bao giờ tự tạo `aria-live` (`NQ2`) hay registry `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

Cả `ProgressBar` và `ProgressCircle` dùng chung một engine chuẩn hóa giá trị, suy xuất trạng thái và thông báo mốc xác định.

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

**Quy tắc chuẩn hóa xác định:**

1. **Kiểm tra dải giá trị (`resolveRange`):**
   - `min` mặc định `0`; `max` mặc định `100`.
   - Nếu `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, ném `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **Kiểm tra không xác định:**
   - Nếu `indeterminate === true || value === null || value === undefined`, trả về `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **Gia cố `value` không hữu hạn:**
   - Nếu `Number.isNaN(value)`: phát `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) và trả về snapshot không xác định để `aria-valuenow` và `--progress-percentage` không bao giờ ra `NaN`.
   - Nếu `value === Infinity`: phát `devWarn` và kẹp về `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - Nếu `value === -Infinity`: phát `devWarn` và kẹp về `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Kẹp hữu hạn & độ chính xác:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (ví dụ `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (ví dụ `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Lưu ý: `value === 0` (hoặc `value === min`) luôn phân giải thành `state: "loading"`, `ratio: 0`, `percentage: 0` (không bao giờ là `"indeterminate"`).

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

Thông báo trình đọc màn hình là **tùy chọn (opt-in)** và đi hoàn toàn qua `announce(message, { politeness })` của `@zealakit/ui-engine`:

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

- Khi `announce` là `true` hoặc object, controller theo dõi `announcedMilestones: Set<number>`:
  - Mỗi lần `percentage` vượt qua hoặc bằng mốc `m` chưa có trong `announcedMilestones`, đánh dấu mọi mốc `<= percentage` đã vượt và gọi `announce(...)` một lần cho mốc cao nhất vừa vượt (tránh ngập hàng đợi khi nhảy bước lớn).
  - Nếu `value` quay về `min` (hoặc chạy `RESET`, hoặc `state` chuyển sang `"indeterminate"`), xóa `announcedMilestones` để lượt tải lại thông báo sạch sẽ.
  - Không bao giờ tạo phần tử `aria-live` cục bộ (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** Gốc `<div role="progressbar">` giữ thuộc tính ARIA progress, thuộc tính trạng thái `data-*` và biến CSS `--progress-*` ở gốc.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** `<div aria-hidden="true">` tùy chọn bọc thanh chỉ báo.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** `<div aria-hidden="true">` phần tô phản ánh `data-state` và `--progress-percentage` / `--progress-ratio`.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** `<span>` / `<label>` tùy chọn có `id` tự sinh nối vào `aria-labelledby` ở gốc.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** `<span aria-hidden="true">` tùy chọn hiển thị chữ đã định dạng (`getValueText(snapshot)` hoặc `"<percentage>%"`, rỗng/bỏ qua hoặc tùy chỉnh khi không xác định) mà không lặp lại `aria-valuetext` ở gốc.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` ủy quyền kẹp giá trị/dải cho `resolveProgressSnapshot()` và tính `didComplete` (`prev.state !== "complete" && next.state === "complete"`) cùng `didStateChange` (`prev.state !== next.state`).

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

> **Lưu ý Controlled vs. Uncontrolled:** Khác với nút gạt boolean, `ProgressBar` và `ProgressCircle` thường nhận `value={null}` để biểu thị **tải không xác định dạng controlled**. Do đó:
> - `value !== undefined` chọn chế độ **controlled** (bao gồm `value={null}`).
> - `value === undefined` chọn chế độ **uncontrolled**, khởi tạo từ `defaultValue ?? (indeterminate ? null : min)`.
> - Chuyển `value` qua lại giữa `undefined` và giá trị xác định (`number | null`) sau khi mount sẽ phát `devWarn` qua `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Phần | Thuộc tính / Biến CSS | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Luôn có |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Luôn có |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Luôn có |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Chỉ khi xác định (**bỏ qua** khi không xác định) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | Khi có `getValueText`, hoặc mặc định `"<percentage>%"` khi xác định |
| `ProgressBar` | `aria-labelledby` | `labelId` | Khi gắn `ProgressBarLabel` hoặc truyền `labelId` (và không có `aria-label`) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Luôn có |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Luôn có |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Chỉ khi xác định (bỏ qua khi không xác định) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Luôn có |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Chỉ khi xác định (bỏ qua khi không xác định) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | Khi `isComplete === true` (bỏ qua nếu khác) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | Khi `isIndeterminate === true` (bỏ qua nếu khác) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Chỉ khi xác định (xóa khi không xác định) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Luôn có |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Chỉ khi xác định (xóa khi không xác định) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (ví dụ `"42.5%"`) | Chỉ khi xác định (xóa khi không xác định) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Luôn có |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Luôn có |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Luôn có |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Luôn có |

### 4.5 `ProgressBar` Edge Cases

1. **Dải tùy chỉnh / âm / thập phân:** `min: -50, max: 50, value: 0` phân giải thành `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` phân giải thành `ratio: 0.25`, `percentage: 25`.
2. **Cận không hợp lệ (`min >= max` hoặc `min`/`max` vô hạn):** Ném `ProgressOptionsError` đồng bộ khi phân giải tùy chọn (`code: "INVALID_RANGE"`).
3. **Giá trị hữu hạn ngoài biên:** `value < min` kẹp về `min` (`0%`, `"loading"`); `value > max` kẹp về `max` (`100%`, `"complete"`).
4. **Số 0 và Không xác định:** `value: 0` với mặc định `min: 0, max: 100` là `"loading"` xác định (`aria-valuenow="0"`, `data-state="loading"`), không bao giờ là `"indeterminate"`.
5. **Cập nhật lặp tại `max`:** Gọi `setValue(100)` hai lần liên tiếp chỉ kích hoạt `onComplete` ở lần chuyển đầu tiên vào `"complete"`. Giảm xuống dưới `max` (ví dụ `setValue(80)`) sẽ nạp lại `onComplete`.
6. **Thu hẹp `max` động:** Nếu `value` là `60` và `max` đổi từ `100` thành `50`, `clamped` thành `50`, `state` chuyển sang `"complete"`, và `onComplete` chạy một lần.
7. **Cảnh báo thiếu tên truy cập:** Ở DOM attach / dev mode, phát `devWarn` nếu `[role="progressbar"]` thiếu `aria-label`, `aria-labelledby` và `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** Gốc `<div role="progressbar">` giữ thuộc tính ARIA, `data-*` dùng chung và cả hai nhóm biến CSS `--progress-*` và `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** `<svg aria-hidden="true" focusable="false">` trang trí mang `viewBox` đã tính toán.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** Vòng nền `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** Cung tiền cảnh `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray` và `stroke-dashoffset` khi xác định).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** `<span>` tùy chọn nối vào `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** `<span aria-hidden="true">` tùy chọn hiển thị chữ bên trong hoặc cạnh vòng tròn.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` tái sử dụng trực tiếp ngữ nghĩa `resolveProgressSnapshot()` và `progressBarReducer`, bổ sung helper hình học radial thuần túy không DOM:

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

**Quy tắc tính hình học:**

1. Mặc định: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Kiểm tra: nếu `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, ném `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. Toán học thuần túy (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` định dạng `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` dùng chung toàn bộ thuộc tính `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate` và `--progress-*` với `ProgressBar` (§4.4), đổi tiền tố `data-slot` sang `"progress-circle*"` và bổ sung:

| Phần | Thuộc tính / Biến CSS | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Luôn có |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Luôn có |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Luôn có |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Luôn có |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Luôn có |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Chỉ khi xác định (xóa khi không xác định) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Luôn có |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Luôn có |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Luôn có |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Luôn có |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Chỉ khi xác định (**bỏ qua** khi không xác định) |

> **Lưu ý thuộc tính SVG trong React:** `packages/core/src/contract.ts` ánh xạ `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray` và `stroke-dashoffset -> strokeDashoffset` trong `REACT_PROP_NAMES` để `toReactProps()` chuyển đổi sạch mà không gây cảnh báo React DOM.

### 5.5 `ProgressCircle` Edge Cases

1. **Kích thước không hợp lệ:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (tạo bán kính bằng 0 hoặc âm) hoặc `NaN`/`Infinity` sẽ ném `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Kích thước nhỏ gọn:** `size: 16, strokeWidth: 2` cho `center: 8`, `radius: 7`, `circumference: 43.9823` phù hợp làm spinner trong nút/huy hiệu.
3. **Xử lý nét đứt khi không xác định:** Vì `stroke-dashoffset` được bỏ qua ở chế độ không xác định, CSS của người dùng có thể tạo hoạt ảnh `stroke-dashoffset` và `transform: rotate(...)` mà không bị thuộc tính SVG nội tuyến ghi đè.
4. **Tỉ lệ biên:** `ratio = 0` cho `strokeDashoffset = circumference` (cung rỗng); `ratio = 1` cho `strokeDashoffset = 0` (vòng đầy).
5. **Cập nhật `size` / độ dày động:** Thay đổi `size` hoặc `strokeWidth` giữa chừng cập nhật hình học và biến CSS ngay lập tức trong khi vẫn giữ nguyên giá trị tiến trình, trạng thái hoàn thành và `onComplete`.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** Container gốc `<div>` giữ trạng thái bước, hướng, quy tắc tuyến tính và callback điều khiển.
- **`StepperList` (`data-slot="stepper-list"`):** Danh sách có thứ tự `<ol>` quản lý điều hướng bàn phím `createRovingFocus`.
- **`StepperStep` (`data-slot="stepper-step"`):** Mục `<li>` đại diện một bước (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** `<button type="button">` tương tác bên trong `StepperStep` (`aria-current="step"` khi active, `aria-invalid="true"` khi lỗi, `disabled` khi vô hiệu hóa, `aria-disabled="true"` khi bị khóa tuyến tính).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** Dấu chỉ bước trực quan `<span aria-hidden="true">` phản ánh `data-state` và `data-step-index`.
- **`StepperTitle` (`data-slot="stepper-title"`):** Tiêu đề bước `<span>` có `id` nối vào `aria-labelledby` của `StepperContent`.
- **`StepperDescription` (`data-slot="stepper-description"`):** Văn bản phụ mô tả bước `<span>` (tùy chọn).
- **`StepperSeparator` (`data-slot="stepper-separator"`):** Đường nối trang trí `<div aria-hidden="true">` giữa bước `i` và `i + 1` phản ánh trạng thái tiến trình.
- **`StepperContent` (`data-slot="stepper-content"`):** Vùng nội dung tùy chọn `<div role="region">` ghép cặp qua `aria-labelledby` / `aria-controls` cho bước `index`.
- **Control Triggers (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** Các nút `<button type="button">` tùy chọn nối với `next()`, `prev()` và `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Mỗi bước phân giải về một `StepStatus` chính và các cờ boolean trực giao:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Thứ tự ưu tiên xác định (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** Nếu `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** Ngược lại nếu `step.error === true` -> `"error"`. *(Nếu `index === activeStep`, `aria-current="step"` và `data-active=""` vẫn giữ nguyên song song với `data-state="error"`, `data-error=""` và `aria-invalid="true"` để tạo kiểu bước đang hoạt động bị lỗi.)*
3. **Active:** Ngược lại nếu `index === activeStep` -> `"active"`.
4. **Completed:** Ngược lại nếu `step.completed === true` (hoặc `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** Trường hợp còn lại -> `"upcoming"`.

**Suy xuất đường nối (`resolveSeparatorStatus(index, stepStatuses)` cho đường nối sau bước `index`, `0 <= index < count - 1`):**

- Nếu `stepStatuses[index] === "error"` -> `"error"`
- Ngược lại nếu `stepStatuses[index] === "completed"` -> `"completed"`
- Ngược lại nếu `stepStatuses[index] === "active"` -> `"active"`
- Ngược lại nếu `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- Trường hợp còn lại -> `"upcoming"`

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

**Thuật toán chuyển trạng thái:**

1. **`canGoTo(targetIndex)`:**
   - Phải thỏa `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - Phải thỏa `!state.disabled && !steps[targetIndex].disabled`.
   - Nếu `linear === false`: trả về `true` cho mọi bước không bị vô hiệu hóa.
   - Nếu `linear === true`:
     - Đi **lùi** (`targetIndex <= activeStep`) luôn được phép trừ khi `targetIndex` bị vô hiệu hóa.
     - Đi **tiến** (`targetIndex > activeStep`) yêu cầu mọi bước trung gian `k` (`0 <= k < targetIndex`) có `!steps[k].disabled && !steps[k].optional` phải thỏa `isStepCompleted(k) && !steps[k].error`.
2. **`next()`:**
   - Không làm gì nếu `state.disabled`, `steps.length === 0`, hoặc `activeStep >= steps.length` (đã hoàn thành).
   - Nếu `linear === true && steps[activeStep]?.error === true`: bị chặn (không đổi trạng thái).
   - Khi `completeOnNext !== false`, đánh dấu `activeStep` đã hoàn thành.
   - Quét `i = activeStep + 1 .. steps.length - 1` tìm bước đầu tiên có `!steps[i].disabled`.
   - Nếu tìm thấy: đặt `activeStep = i` và gọi `onActiveStepChange(i, details)`.
   - Nếu không thấy (đã xong bước khả dụng cuối): đặt `activeStep = steps.length` (`isComplete = true`), gọi `onActiveStepChange(steps.length, details)` và gọi `onComplete(details)`.
3. **`prev()`:**
   - Không làm gì nếu `state.disabled` hoặc `steps.length === 0`.
   - Quét ngược từ `Math.min(activeStep, steps.length) - 1` về `0` tìm bước gần nhất có `!steps[i].disabled`.
   - Nếu tìm thấy: đặt `activeStep = i` và gọi `onActiveStepChange(i, details)`.
   - Nếu không có: không làm gì (`canPrev === false`).
4. **`goTo(index)`:**
   - Nếu `!Number.isInteger(index) || index < 0 || index >= steps.length`: phát `devWarn` và trả về giữ nguyên trạng thái.
   - Nếu `!canGoTo(index)` (vô hiệu hóa hoặc khóa tuyến tính): trả về không đổi trạng thái và không gọi `onActiveStepChange`.
   - Ngược lại cập nhật `activeStep = index` và gọi `onActiveStepChange(index, details)`.
5. **`reset()`:**
   - Khôi phục cờ `completed`, `error` và `disabled` về giá trị `steps` ban đầu.
   - Đặt `initialStep` về chỉ số khả dụng đầu tiên `>= defaultActiveStep` (hoặc `-1` nếu tất cả đều bị vô hiệu hóa).
   - Gọi `onActiveStepChange(initialStep, details)` nếu `activeStep !== initialStep`, và gọi `onReset?.()`.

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

`Stepper` ủy quyền roving focus cho `createRovingFocus` từ `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Cấu hình truyền vào `createRovingFocus`:**
  - `container`: phần tử `<ol>` `[data-slot="stepper-list"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: trả về các phần tử `<button>` `[data-slot="stepper-trigger"]` đang kết nối sắp xếp theo thứ tự DOM (`compareDocumentPosition`, tương tự `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Bỏ qua sạch các bước bị vô hiệu hóa tường minh trong khi vẫn cho focus tới các bước bị khóa tuyến tính để người dùng trình đọc màn hình nghe được tiêu đề và `aria-disabled="true"`.)*

| Phím | Hướng | Hành vi |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Cả hai | Vào/ra danh sách bước qua một trigger duy nhất có `tabindex="0"` (ưu tiên trigger đang active nếu khả dụng; nếu không thì trigger khả dụng đầu tiên). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Di chuyển focus tới trigger kế tiếp/trước đó không bị vô hiệu hóa (tự đảo chiều khi `dir` là `"rtl"` hoặc CSS `direction === "rtl"`). **KHÔNG tự đổi `activeStep`** (kích hoạt thủ công). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Di chuyển focus tới trigger kế tiếp/trước đó không bị vô hiệu hóa, bỏ qua bước vô hiệu hóa. Tuân thủ `wrap`. |
| `Home` / `End` | Cả hai | Nhảy focus tới trigger đầu / cuối không bị vô hiệu hóa. |
| `Enter` / `Space` | Cả hai | Kích hoạt `goTo(index)` cho trigger đang focus (tuân thủ `linear`, `disabled`, `!event.repeat` và `!isImeComposing(event)`). Chặn cuộn trang mặc định ở `Space` và chặn click tổng hợp trùng ở `Enter`/`Space`. (`<button>`) |
| Mọi phím mũi tên / `Home` / `End` | Stepper lồng nhau | `Stepper` bỏ qua sự kiện có target thuộc `[data-slot="stepper"]` con lồng bên trong (và gọi `stopPropagation()` khi đã xử lý), ngăn stepper ngoài can thiệp điều hướng bên trong. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Phần tử | Thuộc tính | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Luôn có |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Luôn có |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | Có mặt khi `true` (bỏ qua nếu khác) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Luôn có (render trên `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Luôn có (render trên `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Luôn có |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Luôn có |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | Có mặt khi điều kiện tương ứng là `true` |
| `StepperTrigger` | `type` | `"button"` | Luôn có |
| `StepperTrigger` | `aria-current` | `"step"` | Khi `index === activeStep && !step.disabled` (bỏ qua nếu khác) |
| `StepperTrigger` | `aria-invalid` | `"true"` | Khi `step.error === true` (bỏ qua nếu khác) |
| `StepperTrigger` | `disabled` | `true` / `""` | Khi `stepper.disabled \|\| step.disabled` (bỏ qua nếu khác) |
| `StepperTrigger` | `aria-disabled` | `"true"` | Khi bị khóa tuyến tính (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Quản lý bởi `createRovingFocus` khi `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / axis | Luôn có |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Hover không cảm ứng / nhấn giữ / focus bằng bàn phím |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Luôn có |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / axis | Luôn có (với `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | Luôn có; `hidden` / `data-active` theo `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Luôn có |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Luôn có |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Luôn có |

### 6.7 `Stepper` Edge Cases

1. **Danh sách bước rỗng (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` là no-op an toàn không ném lỗi.
2. **Tất cả bước bị vô hiệu hóa:** `activeStep = -1`, `createRovingFocus` trả về `activeIndex = -1` và đặt `tabindex="-1"` cho mọi trigger mà không ném lỗi.
3. **`defaultActiveStep` ban đầu trỏ tới bước bị vô hiệu hóa:** Khởi tạo uncontrolled phát `devWarn` và chọn bước khả dụng đầu tiên `>= defaultActiveStep` (quay vòng về bước khả dụng đầu tiên nếu phía sau không còn).
4. **Bước đang active bị vô hiệu hóa động:** `resolveStepStatus` trả về `"disabled"`; `next()`/`prev()` quét ra ngoài từ `activeStep` tới bước khả dụng gần nhất, và `rovingFocus.refresh()` chuyển `tabindex="0"` sang trigger khả dụng kế tiếp.
5. **Số lượng bước thu hẹp động:** Khi `steps.length` giảm khiến `activeStep >= steps.length`, chế độ uncontrolled kẹp về bước khả dụng cuối (hoặc `-1` nếu rỗng), còn chế độ controlled phát `devWarn` nếu `activeStep > nextLength`.
6. **Bước tùy chọn trong chế độ tuyến tính:** Các bước có `optional: true` không chặn `canGoTo(laterIndex)` ở chế độ `linear: true` ngay cả khi `completed === false`.
7. **Lỗi trên bước đang active ở chế độ tuyến tính:** `next()` bị chặn khi `steps[activeStep].error === true`, trong khi `prev()` vẫn hoạt động để người dùng quay lại sửa.
8. **Từ chối ở chế độ controlled:** Nếu prop `activeStep` không đổi khi `onActiveStepChange` chạy, trạng thái controller luôn phản ánh đúng prop `activeStep`.
9. **Chống kích hoạt đúp:** `Enter` `keydown` và `Space` `keyup` gọi `event.preventDefault()` trên `<button type="button">` để trình duyệt không phát thêm sự kiện `click` tổng hợp.

---

## 7. Cross-Framework Adapter API Surface

Mọi adapter đều bọc `@zealakit/progress` và tuân theo các mẫu quen thuộc của `disclosure`, `pattern-input` và `omniselect`:

| Gói | Exports công khai | Ràng buộc State / Model |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, các hàm `get*Props()`, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | `Store<S>` quan sát được + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Phương thức mệnh lệnh + markup khai báo `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | Props controlled/uncontrolled React (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context keys | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + emits `*Change` (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, context helpers | Svelte 5 runes với props `$bindable()` (`bind:value`, `bind:activeStep`) + callbacks `on*Change` |

---

## 8. Master `data-*` & CSS Custom Property Contract

Mọi hằng số dưới đây được định nghĩa duy nhất một lần trong `packages/core/src/attributes/names.ts` (tương tự `notice/packages/core/src/attributes/names.ts`):

| Thuộc tính / Biến | Giá trị | Phần tử | Mục đích |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | Mọi phần | Hook bộ chọn ổn định cho styling & E2E |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, track, indicator, step, trigger, separator, content | Bộ chọn trạng thái trực quan chính |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Hook bố cục & trục bàn phím |
| `data-complete` | `""` (có mặt khi `true`, bỏ qua nếu khác) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Hook tạo kiểu trạng thái hoàn thành |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Hook tạo kiểu trạng thái không xác định |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Bộ chọn trạng thái bước trực giao |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Hover không cảm ứng, nhấn giữ và vòng focus theo modality từ `@zealakit/ui-engine` |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Chuỗi số / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Tính toán chiều rộng/tỉ lệ/nhãn bằng CSS |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / chuỗi số | `ProgressCircle`, `ProgressCircleIndicator` | Kích thước vòng SVG & hoạt ảnh nét đứt |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (lớp con `Error` có kiểu trong `packages/core/src/shared/errors.ts` với `readonly code: ProgressErrorCode`, tương tự `pattern-input`):
   - `"INVALID_RANGE"`: `min` hoặc `max` không hữu hạn, hoặc `min >= max`.
   - `"INVALID_DIMENSION"`: `ProgressCircle` có `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` hoặc không hữu hạn.
   - `"INVALID_ORIENTATION"`: `Stepper` `orientation` không phải `"horizontal"`, `"vertical"` hay `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` hoặc `defaultActiveStep` âm hoặc không phải số nguyên.
   - `"INVALID_LINEAR_CONFIG"`: `linear`, `wrap` hoặc `completeOnNext` không phải boolean.
2. **Cảnh báo dev không gây dừng (`devWarn`, bật khi `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` nhận `NaN` hoặc `±Infinity`.
   - Chuyển đổi giữa controlled (`!== undefined`) và uncontrolled (`undefined`) giữa vòng đời (`createControllable`).
   - Gọi `stepper.goTo(index)` với chỉ số ngoài biên hoặc không phải số nguyên.
   - Khởi tạo `Stepper` với `defaultActiveStep` trỏ tới bước bị vô hiệu hóa.
   - Trùng giá trị `id` giữa các phần tử `StepDescriptor`.
   - Thiếu tên truy cập (`!aria-label && !aria-labelledby && !title`) trên `[role="progressbar"]` hoặc nhãn rỗng trên `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Lớp | Trình chạy & Môi trường | Phạm vi |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (không DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/clamping, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, reducers, prop getters, `ProgressOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (tích hợp `createRovingFocus`, mũi tên RTL, bỏ qua bước vô hiệu hóa, bảo vệ IME, `data-focus-visible`, `style.setProperty()` an toàn). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` trên `dist/` đã build | Testing Library React, `@vue/test-utils`, Svelte 5 mount/bind tests, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% covered trên 4 adapter), `hydration-matrix.json` (SSR HTML -> client hydrate không lệch), `nesting-matrix.json` (cô lập `Stepper` lồng nhau). |
| **Accessibility Audit** | `axe-core` trong test adapter + Playwright E2E | 0 vi phạm trên mọi trạng thái (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Kiểm tra thông báo `role="progressbar"` (bỏ qua `aria-valuenow` khi indeterminate, tiết chế theo mốc), `aria-current="step"`, `aria-invalid` và điều hướng mũi tên `Stepper` không đổi bước ngoài ý muốn. |

### 10.2 Repository Gate Commands (`pnpm check`)

Tương tự `disclosure/package.json` và `ui-engine/package.json`:

1. `pnpm build` (`tsc` cho core/vanilla/react/vue; `svelte-package` cho svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: `@zealakit/ui-engine` chỉ là peer, không tạo live region hay global registry trùng)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` vắng mặt trong `exports` và `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Chủ đề | Tham chiếu anh em |
| --- | --- |
| Monorepo 5 gói, `oxlint`/`oxfmt`, `tsconfig.base.json`, cổng `pnpm check` | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| Hợp đồng peer `@zealakit/ui-engine` (`^1.0.0-beta.3`, chỉ public entries) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.vi-VN.md) |
| Roving focus, bảo vệ IME, primary pointer, announcer, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Core thuần + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| Nguồn chân lý `data-*` / biến CSS & helper `boolAttr` / `round` | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Quy ước adapter (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Xuất bản Core Package hay Vendoring:** Đặc tả này giữ `@zealakit/progress` ở dạng xuất bản công khai (`"private": false`) và khai báo qua `peerDependencies: { "@zealakit/progress": "workspace:^" }`, khớp với `disclosure`, `notice`, `overlay`, `pattern-input` và `chrono`. Nếu ưu tiên đóng gói nội bộ vào `dist/vendor/core` (như mô tả trong `disclosure/.agents/AGENTS.md`), cập nhật `packages/core/package.json` `"private": true` và thêm `scripts/vendor-core.mjs` trước Phase 3.
2. **Tên tùy chọn `ProgressCircle`:** `strokeWidth` (mặc định `4`) khớp trực tiếp với SVG `stroke-width` và `--progress-circle-stroke-width`; xác nhận xem có cần hỗ trợ alias `thickness` hay không.
3. **Giá trị đánh dấu hoàn thành `Stepper` (`activeStep === stepCount`):** Xác nhận việc hoàn thành bước khả dụng cuối qua `next()` sẽ tăng `activeStep` lên `stepCount` (với `isComplete = true`) hay kẹp `activeStep` tại `stepCount - 1` kèm cờ `completed` riêng.
4. **Mặc định `wrap` của `Stepper` & khả năng focus bước bị khóa tuyến tính:** Xác nhận `wrap: false` mặc định cho quy trình tuần tự và giữ các trigger sắp tới bị khóa tuyến tính có thể focus với `aria-disabled="true"` (chỉ bỏ qua các trigger `disabled` tường minh trong `createRovingFocus`).
