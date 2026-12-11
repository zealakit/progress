# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| 字段 | 值 |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | 5 包 pnpm monorepo（`packages/core`、`packages/vanilla`、`packages/react`、`packages/vue`、`packages/svelte`） |
| **Core Package** | `@zealakit/progress`（`packages/core`，`"private": false`，无框架依赖的数值计算、径向几何、步骤条状态机、prop getters） |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine`（`^1.0.0-beta.3`，仅使用公共入口，禁止 `/internal` 导入） |
| **Runtime & Tooling Baseline** | Node `>=20`，`pnpm@12.18.0`，仅 ESM（`"type": "module"`），TypeScript `^6.0.3`，`"sideEffects": false`（Svelte：`["**/*.svelte"]`），MIT 许可证 |
| **Lint / Format / Test Baseline** | `oxlint`、`oxfmt`、`node --test` + `happy-dom`（针对已构建的 `dist/`）、`axe-core` |
| **Document Status** | 草案 v1.0 — 架构与需求基线 |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress**（`progress`）是 Zealakit 生态中用于表达**任务完成度**、**容量/配额状态**以及**顺序多阶段流程**的无样式（headless）UI 反馈与工作流模块。它提供三个内聚原语——**Progress Bar**、**Progress Circle** 与 **Stepper**——构建于统一的框架无关核心（`@zealakit/progress`）之上，并通过符合各自惯例的适配器支持 Vanilla JS/HTML、React、Vue 3 与 Svelte 5。

与 Zealakit 生态的兄弟仓库（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`chrono`、`toggle`）保持一致，`progress` 将数值归一化、径向几何计算、步骤流转规则、键盘导航与 WAI-ARIA 语义与视觉样式解耦，并严格以 `peerDependency` 方式消费 `@zealakit/ui-engine`。

### 2.2 Problem Statement

应用团队与设计系统维护者在从零构建或通过临时封装实现进度指示器与多步骤流程时，常遇到以下隐蔽的正确性、无障碍与维护问题：

1. **数值归一化不一致与边界损坏：**
   - 当 `min` 非零或为负数（如配额差值或偏移基线），或传入值超过 `max`、低于 `min`、为 `NaN` / `±Infinity` 时，自定义进度条往往出错。
   - 若缺乏严格边界钳制与显式不确定态检测，组件会输出 `NaN%` 宽度、错误的 `aria-valuenow`，或将 `0%` 确定态进度混淆为不确定态加载。
2. **线性与环形逻辑重复：**
   - 团队常为线性进度条和环形仪表分别实现百分比计算、完成阈值及 SVG 周长/`stroke-dashoffset` 计算，导致按钮、卡片与仪表盘指标之间出现视觉与语义偏差。
3. **屏幕阅读器噪音与无障碍缺失：**
   - 原生或自定义 `<div role="progressbar">` 元素常缺少必需的可访问名称、在不确定态保留 `aria-valuenow`（违反 WAI-ARIA 1.2），或在每次 1% 变化时刷屏播报，而未通过共享 live region 播报关键里程碑或完成状态。
4. **脆弱的多步骤状态与键盘导航：**
   - 多步骤向导与表单常将 `linear` 门控、`error` 与 `disabled` 优先级、连接线状态计算、RTL 方向键反转及跳过禁用步骤的逻辑耦合在一起，导致各框架焦点行为不一致且适配器实现碎片化。

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

`progress` 仓库遵循 [`ui-engine/package.json`](../../../../ui-engine/package.json)、[`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts)、[`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.zh-CN.md) 以及兄弟组件 monorepo（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`chrono`）确立的架构契约：

- **严格的 Layer-0 Peer 契约（`NS1`、`X23`）：** `progress` 中每个发布包均在 `peerDependencies`（及用于本地构建/测试的 `devDependencies`）中声明 `@zealakit/ui-engine`（`^1.0.0-beta.3`），并保持 `"dependencies": {}`。由于仅从 `@zealakit/ui-engine` 公共入口（`.`、`./keyboard`、`./pointer`）导入而从不导入 `@zealakit/ui-engine/internal`，从而避免精确锁定 beta 版本（`X23`）并共享全局 ID、交互模态跟踪、roving focus 与 live-region 播报。
- **组件隔离（`X36`）：** `progress` 在清单、源码、测试、示例或脚本中绝不导入、打包或引用任何兄弟 `@zealakit/*` UI 组件包（由 `check:isolation` 强制检查）。
- **五包布局与私有 DOM 边界（`NQ6`、`G4`）：** 遵循标准 `packages/{core,vanilla,react,vue,svelte}` 工作区布局。纯数值归一化、径向几何、stepper reducer 与 prop getters 位于 `@zealakit/progress`（`packages/core`），通过 `tsconfig.pure.json` 验证无 DOM 依赖；命令式 DOM 挂载辅助函数保留在私有目录 `packages/core/src/dom/` 下（永不暴露于 `exports` 或 `files`，由 `check:dom-private` 检查）。
- **命名、TypeScript 与静态安全（`X30`、`NS3`）：** 所有源码文件与目录使用 `kebab-case`（`.svelte` 组件文件名按 `X30` 豁免）；TypeScript 使用 `type` 别名（禁止 `interface`）、`import type`、显式 `.js` ESM 说明符，且零 HTML/CSS 注入风险（`NS3` — 严禁 `setAttribute("style", ...)` 或 `.style.cssText = ...`）。

### 3.2 Value Proposition Across the Ecosystem

1. **可预测的工程体验：** 开发者与 AI 编程助手在 `disclosure`、`notice`、`omniselect`、`pattern-input`、`toggle` 与 `progress` 之间切换时，遵循相同的五包布局、`createStore` / `createControllable` 状态约定、`data-slot` / `data-state` 属性契约及自动化 `pnpm check` 门禁。
2. **视觉自由（100% Headless）：** `progress` 不包含任何视觉 CSS、主题、颜色、图标或动画关键帧。使用者可通过 Tailwind、CSS Modules、针对 `[data-slot]` 与 `[data-state]` 的原生 CSS 选择器或 `--progress-*` 自定义属性自由定制样式。
3. **默认无障碍：** 每个指示器与步骤条均内置 WAI-ARIA 1.2 / APG 语义、模态感知的 `data-focus-visible`、IME 输入法组合保护、基于 `@zealakit/ui-engine` 的里程碑节流播报以及跳过禁用步骤的 roving-tabindex 键盘导航。

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| 角色 | 需求与目标 |
| --- | --- |
| **Design System Architects** | 无依赖、框架无关的核心，提供确定性数值钳制、径向 SVG 几何、步骤条状态规则，以及在 React、Vue、Svelte 与 Vanilla JS 间共享的严格 `data-*` / CSS 自定义属性契约。 |
| **Product Frontend Engineers** | 开箱即用的无障碍 Progress Bar、Progress Circle 与 Stepper 原语，具备强 TypeScript 类型推导、受控/非受控人体工学设计与可预测的边界处理。 |
| **AI Coding Agents** | 清晰的 prop 契约、显式类型化错误码、确定性状态机以及自动化合规门禁（`check:engine-usage`、`check:dom-private`、`check:html-sinks`、`check:isolation`、`check:file-names`）。 |

### 4.2 Primary Use Cases

1. **线性任务追踪与资源配额（`ProgressBar`）：**
   - 文件上传、媒体导出、批量导入与多阶段后台任务，支持确定百分比（`0%`–`100%`）及完成回调。
   - 自定义 `min`/`max` 范围的资源利用率与配额仪表（存储用量、API 速率限制、资料完整度）。
   - 初始总大小或耗时未知时的不确定态水平加载条，并在获得进度元数据后平滑过渡到确定态追踪。
2. **紧凑环形指标与内联加载器（`ProgressCircle`）：**
   - 仪表盘 KPI 环、评分仪表以及卡片、头像或操作按钮内的紧凑圆形上传指示器。
   - 可配置直径（`size`）与描边宽度（`strokeWidth`），无需重写 SVG 周长或 `stroke-dashoffset` 计算。
   - 与 `ProgressBar` 共享相同 ARIA 与状态语义的不确定态环形加载指示器。
3. **顺序与多阶段工作流（`Stepper`）：**
   - **线性工作流：** 账号引导、电商结账、云/工作区配置向导及多步骤表单，要求前置必需步骤无错误完成后方可前进。
   - **非线性工作流：** 设置分区、文档审阅流或资料编辑器，允许用户在任意非禁用步骤间自由跳转。
   - **响应式与无障碍导航：** 桌面端水平步骤栏与移动端/侧边栏垂直步骤条，连接线反映步骤状态，键盘导航自动跳过禁用步骤，并提供 `next`/`prev`/`goTo`/`reset` 控制。

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | 需求描述 | 优先级 |
| --- | --- | --- |
| `BR-PB-01` | 支持基于可配置有限边界 `min`（默认 `0`）和 `max`（默认 `100`，严格满足 `max > min`）的确定态进度追踪，将有限值钳制到 `[min, max]` 并归一化为 `ratio`（`0..1`）和 `percentage`（`0..100`）。 | P0 |
| `BR-PB-02` | 当 `indeterminate: true`、`value === null`、`value === undefined` 或 `Number.isNaN(value)` 时支持不确定态加载。明确区分 `value === 0`（或 `value === min`）为 `0%` 的确定态 `"loading"`，绝不视为不确定态。 | P0 |
| `BR-PB-03` | 在 DOM 属性与控制器状态中暴露显式三态模型：`"loading"`（确定态，`clampedValue < max`）、`"complete"`（确定态，`clampedValue >= max`）与 `"indeterminate"`。 | P0 |
| `BR-PB-04` | 暴露 WAI-ARIA 1.2 `role="progressbar"`，包含 `aria-valuemin`、`aria-valuemax`、`aria-valuenow`（不确定态严格省略）、通过 `getValueText` 自定义的 `aria-valuetext`，以及可访问名称（`aria-label` 或与 `ProgressBarLabel` 关联的 `aria-labelledby`）。 | P0 |
| `BR-PB-05` | 暴露无样式 CSS 自定义属性（`--progress-value`、`--progress-min`、`--progress-max`、`--progress-ratio`、`--progress-percentage`）与 `data-slot` / `data-state` / 布尔 `data-*` 属性，不附带视觉 CSS 且不使用禁用样式 sink（`NS3`）。 | P0 |
| `BR-PB-06` | 支持受控（`value`）与非受控（`defaultValue`）模式，并提供 `onValueChange`、`onStateChange` 及边沿触发的 `onComplete`（每次进入 `"complete"` 时触发一次）。 | P0 |
| `BR-PB-07` | 支持通过 `@zealakit/ui-engine` `announce()` 进行可选的里程碑/完成屏幕阅读器播报，避免每次增量刷屏或创建组件级 live region（`NQ2`）。 | P1 |
| `BR-PB-08` | 确定性校验边界（当 `min >= max` 或非有限边界时抛出 `ProgressOptionsError`），并配合开发期诊断（`devWarn`）安全处理 `NaN` / `±Infinity` 输入值。 | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | 需求描述 | 优先级 |
| --- | --- | --- |
| `BR-PC-01` | 与 `ProgressBar` 共享完全一致的核心数值归一化、钳制、完成阈值、三态机（`"loading" \| "complete" \| "indeterminate"`）、ARIA 语义及里程碑播报模型。 | P0 |
| `BR-PC-02` | 提供纯无 DOM 的径向几何辅助函数（`computeCircleGeometry`），根据可配置的 `size`（默认 `48`）与 `strokeWidth`（默认 `4`）计算 `center`、`radius`、`circumference`、`viewBox`、`strokeDasharray` 与 `strokeDashoffset`。 | P0 |
| `BR-PC-03` | 校验径向几何选项（`size > 0`、`strokeWidth > 0`、`strokeWidth < size` 且均为有限值），尺寸非法时抛出 `ProgressOptionsError`。 | P0 |
| `BR-PC-04` | 暴露语义化圆环 prop getters（`getRingProps`、`getTrackProps`、`getIndicatorProps`），为装饰性 SVG 标记 `aria-hidden="true"` 与 `focusable="false"`，同时在 `ProgressCircle` 根元素保留 `role="progressbar"`。 | P0 |
| `BR-PC-05` | 在不确定态径向模式下省略指示圆的 `stroke-dashoffset` 并设置 `data-indeterminate=""`，使使用者可通过 CSS 驱动旋转与虚线动画。 | P0 |
| `BR-PC-06` | 在共享 `--progress-*` 自定义属性之外，额外暴露径向 CSS 自定义属性（`--progress-circle-size`、`--progress-circle-stroke-width`、`--progress-circle-radius`、`--progress-circle-circumference`、`--progress-circle-dashoffset`）。 | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | 需求描述 | 优先级 |
| --- | --- | --- |
| `BR-ST-01` | 通过 5 种标准状态——`completed`、`active`、`upcoming`、`error` 与 `disabled`——追踪每个步骤的生命周期，具备确定性状态优先级与正交 `data-*` 状态选择器。 | P0 |
| `BR-ST-02` | 同时支持**线性**流程（`linear: true`，默认——要求前置非禁用且非可选步骤均已完成且无错误才可向前推进，同时允许向后返回）与**非线性**流程（`linear: false`——允许直接跳转到任意非禁用步骤）。 | P0 |
| `BR-ST-03` | 支持受控（`activeStep` + `onActiveStepChange`）与非受控（`defaultActiveStep`，默认首个可用步骤）活动步骤追踪、工作流完成状态（完成最后一步时 `activeStep === stepCount`）与 `onComplete`。 | P0 |
| `BR-ST-04` | 提供命令式与声明式工作流控制：`next()`、`prev()`、`goTo(index)`、`reset()`、`complete()`、`setStepCompleted(index, completed)`、`setStepError(index, error)`、`setStepDisabled(index, disabled)`、派生标志 `canNext` / `canPrev` / `isComplete` 以及控制触发器 prop getters（`getNextTriggerProps`、`getPrevTriggerProps`、`getResetTriggerProps`）。 | P0 |
| `BR-ST-05` | 在相邻步骤间渲染带 `aria-hidden="true"` 的连接器 `StepperSeparator`，其 `data-state` 反映当前进度（`completed`、`active`、`upcoming`、`error`、`disabled`）。 | P0 |
| `BR-ST-06` | 支持 `orientation="horizontal"`（默认）与 `orientation="vertical"`，在 stepper 根元素、列表、步骤、触发器与分隔符上一致暴露 `data-orientation`。 | P0 |
| `BR-ST-07` | 基于 `@zealakit/ui-engine/keyboard`（`createRovingFocus`）实现 roving `tabindex` 键盘导航：步骤列表单一 `Tab` 停靠点、水平 `ArrowLeft`/`ArrowRight`（支持 RTL `dir`）、垂直 `ArrowUp`/`ArrowDown`、`Home`/`End`、可配置 `wrap`（默认 `false`）、跳过 `disabled` 步骤，以及通过 `Enter`/`Space` 手动激活（遵守 `isImeComposing` 与 `!event.repeat`）。 | P0 |
| `BR-ST-08` | 暴露无障碍语义：`<ol>`（`StepperList`）+ `<li>`（`StepperStep`）、`<button type="button">`（`StepperTrigger`）在当前步骤设置 `aria-current="step"`、错误步骤设置 `aria-invalid="true"`、禁用步骤设置原生 `disabled`、线性锁定步骤设置 `aria-disabled="true"`，以及 `StepperContent`（`role="region"`、`aria-labelledby`、`aria-controls`）。 | P0 |
| `BR-ST-09` | 支持通过 `@zealakit/ui-engine` `announce()` 在步骤切换、校验错误与工作流完成时进行可选的 polite/assertive 屏幕阅读器播报。 | P1 |
| `BR-ST-10` | 隔离嵌套 stepper，确保内部键盘导航不会触发外部 stepper 的焦点移动或激活。 | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | 需求描述 | 优先级 |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress`（`packages/core`）包含全部数值计算、径向几何、步骤条状态机、选项校验与 prop getters，零框架导入且核心入口无 DOM 依赖（通过 `tsconfig.pure.json`）。 | P0 |
| `BR-ARC-02` | 每个框架适配器（`vanilla`、`react`、`vue`、`svelte`）提供基于 `@zealakit/progress` 的符合框架习惯的组件、Hook 或声明式 DOM 绑定器。 | P0 |
| `BR-ARC-03` | 所有适配器实现一致的 `data-*` 属性契约、`--progress-*` 自定义属性、ARIA 属性、键盘导航与边界行为，并通过共享矩阵（`tests/step-1b/`）验证。 | P0 |
| `BR-ARC-04` | 不发布任何视觉 CSS 文件、主题 token、关键帧或图标资源。CSS 自定义属性仅通过类型化 style 对象（框架适配器）或 `style.setProperty()` / `removeProperty()`（Vanilla/DOM attach）写入，绝不使用禁用 `NS3` sink。 | P0 |

---

## 6. Non-Functional Requirements

| 类别 | 基准 / 约束 |
| --- | --- |
| **Accessibility** | 符合 WAI-ARIA 1.2（`progressbar`、`aria-current="step"`、`aria-invalid`）与 WAI-ARIA APG 键盘规范；在所有组件与状态的自动化 `axe-core` 测试中保持 **0 违规**。 |
| **SSR & Hydration** | 模块求值或组件首次渲染期间零访问 `window`、`document`、`navigator` 或 `matchMedia`；在 React 18/19、Vue 3、Svelte 5 与 Next.js 中生成确定性 SSR HTML，零水合不匹配警告。 |
| **Bundle Size** | 遵守 `size-baseline.json` 回归检查（`X31`）：目标为 `@zealakit/progress` gzip `<= 4.5 KB`，每个适配器入口 gzip `<= 4.5 KB`。 |
| **Runtime Dependencies** | 所有 5 个包均保持 `dependencies: {}`；`@zealakit/ui-engine`（`^1.0.0-beta.3`）与框架运行时严格声明在 `peerDependencies`。 |
| **Security & Static Safety** | 通过 `check:html-sinks`（`NS3`：禁止 `innerHTML`、`dangerouslySetInnerHTML`、`v-html`、`{@html`、`setAttribute("style")`、`style.cssText`、`eval`）、`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names`。 |
| **Browser & Runtime Support** | SSR/测试支持 Node `>=20`；DOM/指针/键盘行为支持常青版 Chromium、Firefox 与 Safari（桌面端及移动触控）。 |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| 领域 | 范围内（v1） | 范围外（v1 / 非目标） |
| --- | --- | --- |
| **Components** | `ProgressBar`（+ Track、Indicator、Label、ValueText）、`ProgressCircle`（+ Svg、Track、Indicator、Label、ValueText）、`Stepper`（+ List、Step、Trigger、Indicator、Title、Description、Separator、Content、Next/Prev/Reset triggers）。 | 多段/堆叠进度条、交互式滑块控件（`role="slider"`）、缺少 `role="progressbar"` 语义的纯旋转加载器、骨架屏占位符。 |
| **Styling & UI** | 无样式语义化 DOM 原语、`data-slot` / `data-state` / 布尔 `data-*` 属性，以及 `--progress-*` / `--progress-circle-*` CSS 自定义属性。 | 内置主题、CSS 样式表、Tailwind 预设、勾选/错误 SVG 图标或 CSS `@keyframes` 动画。 |
| **Workflow & Data** | 确定性线性与非线性 stepper 状态、步骤状态标志（`completed`、`error`、`disabled`、`optional`）及 `onBeforeStepChange` / 编程控制钩子。 | 内置路由集成（Next/React Router/Vue Router）、Schema 校验库（Zod/Valibot）或异步表单持久化编排。 |
| **Navigation & Layout** | 基于 `@zealakit/ui-engine/keyboard` 的一维 `horizontal` / `vertical` `Stepper` roving focus、RTL `dir`、`wrap`、跳过禁用步骤。 | 二维网格步骤导航、拖拽重排步骤、虚拟化步骤列表（`count` + `getItemAt` 索引模式）。 |
| **Frameworks** | Core（`@zealakit/progress`）、Vanilla、React（18/19）、Vue（3.5+）、Svelte（5.20+）。 | Angular、SolidJS、Qwik 或 Web Components 适配器。 |

---

## 8. Release Strategy & Phasing

| 阶段 | 交付物 | 退出门禁 |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | 搭建 5 包 monorepo；实现 `@zealakit/progress`（`progress-value`、`progress-bar`、`progress-circle`、`stepper`、`attributes`、`store`、`contract`、私有 `dom/`）与 `@zealakit/progress-vanilla`；建立仓库合规脚本（`check:*`）。 | `pnpm build`、`pnpm typecheck`、`tsconfig.pure.json`、core + vanilla 单元/DOM 测试及所有 `check:*` 脚本全部通过。 |
| **Phase 2: Framework Adapters & Parity** | 实现 `@zealakit/progress-react`、`@zealakit/progress-vue`（TS `defineComponent` + `h()`）与 `@zealakit/progress-svelte`（Svelte 5 runes）；编写共享 `tests/step-1b/` APG、水合、嵌套矩阵及 `axe-core` 测试套件。 | APG 矩阵 100% 行为 `covered`、0 `axe-core` 违规、4 个适配器的水合与嵌套测试全部通过。 |
| **Phase 3: Examples, Docs & Beta Release** | 添加可运行的 `examples/{vanilla,react,vue,svelte,nextjs}`；编写 9 语言总览、包文档及用户侧 `skills/`；记录 `size-baseline.json`；执行打包/发布演练。 | `pnpm check`、`pnpm readme:check`、`pnpm release:check` 与示例构建全部通过；向 npm 发布 `v1.0.0-beta.1`。 |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **完整合规门禁通过（`pnpm check`）：** 构建、TypeScript 类型检查（`tsconfig.json`、`tests/tsconfig.json`、`packages/core/tsconfig.pure.json`）、5 个包的单元与 DOM 测试、`oxlint`、`oxfmt --check`、`check:engine-usage`、`check:dom-private`、`check:html-sinks`、`check:internal-leak`、`check:file-names`、`check:isolation` 与 `check:size-regression` 均以 `0` 退出。
2. **文档与打包门禁通过（`pnpm readme:check` & `pnpm release:check`）：** 9 语言文档一致性验证通过；tarball 打包干净，无 `src/dom/` 路径泄露（`NQ6`）或 `workspace:` 协议泄露。
3. **行为与无障碍一致性：**
   - `tests/step-1b/apg-matrix.json` 100% 的行状态为 `"covered"`，并在 Vanilla、React、Vue 与 Svelte 中均有对应测试。
   - 100% 的数值钳制、`NaN`/`±Infinity` 回退、径向几何边界、线性/非线性 stepper 转换及禁用步骤键盘跳过场景在单元/DOM 与跨适配器测试中通过。
   - 在所有 loading、complete、indeterminate、active、completed、upcoming、error、disabled、horizontal 与 vertical 状态下保持零 `axe-core` 无障碍违规。
4. **零依赖与隔离证明：** 所有 5 个发布清单均声明 `"dependencies": {}` 并通过 `check:isolation`（`X36`）。

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.zh-CN.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.zh-CN.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Core 包发布模式（Published Peer vs. Vendored Private Core）：**
   - *观察到的差异：* `disclosure/packages/core/package.json`、`notice/packages/core/package.json`、`overlay/packages/core/package.json`、`pattern-input/packages/core/package.json` 与 `chrono/packages/core/package.json` 均设置 `"private": false` 并出现在适配器 `peerDependencies`（`"workspace:^"`）中，而 `disclosure/.agents/AGENTS.md` 描述了将私有 core 内联打包至 `dist/vendor/core`。
   - *本 BRD 假设：* `@zealakit/progress` 设为 `"private": false` 并声明在适配器 `peerDependencies` 中（与所有已检查的 `packages/core/package.json` 清单一致）。如在 Phase 3 打包前决定采用私有 vendoring，请予以确认。
2. **属性命名（`data-slot` vs. `data-part`、布尔属性值）：**
   - *观察到的差异：* `disclosure` 使用 `data-slot="..."` 及 `""`（空字符串）表示布尔属性，而 `notice/packages/core/src/attributes/names.ts` 使用 `data-notice-part` 与 `boolAttr(v) => v ? "" : undefined`。
   - *本 BRD 假设：* 统一采用 `data-slot`（`progress-bar`、`progress-circle`、`stepper` 等）与空字符串 `""`（`boolAttr`），与 `disclosure` 和 `toggle` 保持一致。
3. **`ProgressCircle` 描边选项名称（`strokeWidth` vs. `thickness`）：**
   - *假设：* 使用 `strokeWidth`（默认 `4`），与 SVG `stroke-width` 及 `--progress-circle-stroke-width` 直接对应。请在 v1.0 前确认是否需要 `thickness` 别名。
4. **`Stepper` 工作流完成哨兵值（`activeStep === stepCount` vs. 独立标志）：**
   - *假设：* 通过 `next()` 越过最后一个可用步骤时将 `activeStep` 设为 `stepCount`（使所有步骤 `0..stepCount-1` 转为 `"completed"` 且 `isComplete === true`），同时仍允许通过 `prev()` 返回最后一个可用步骤。请在 Phase 1 核心冻结前确认。
5. **`Stepper` 默认 `wrap` 与线性锁定步骤的可聚焦性：**
   - *假设：* `Stepper` 将 `wrap` 默认设为 `false`（不同于 `ToggleGroup` 的 `true`），因为顺序向导具有明确的起止边界；显式 `disabled` 的步骤会被 `createRovingFocus` 跳过，而线性锁定的后续步骤仍保持可聚焦并带有 `aria-disabled="true"`，以便屏幕阅读器用户查看后续步骤标题。请在 Phase 1 APG 评审期间确认。
