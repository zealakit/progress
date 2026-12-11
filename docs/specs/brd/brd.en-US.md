# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | 5-package pnpm monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, framework-free value math, radial geometry, stepper state machine, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, public entry points only; zero `/internal` imports) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, ESM-only (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), MIT license |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (against built `dist/`), `axe-core` |
| **Document Status** | Draft v1.0 — Architecture & Requirements Baseline |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) is the headless UI feedback and multi-step workflow module in the Zealakit ecosystem dedicated to communicating **task completion**, **capacity/quota status**, and **sequential multi-stage progression**. It provides three cohesive primitives—**Progress Bar**, **Progress Circle**, and **Stepper**—built on a single framework-free core (`@zealakit/progress`) and exposed through idiomatic adapters for Vanilla JS/HTML, React, Vue 3, and Svelte 5.

Consistent with sibling packages across the Zealakit ecosystem (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` keeps value normalization, radial geometry math, step-transition rules, keyboard navigation, and WAI-ARIA semantics decoupled from visual styling, and consumes `@zealakit/ui-engine` strictly as a `peerDependency`.

### 2.2 Problem Statement

Application teams and design system maintainers repeatedly encounter subtle correctness, accessibility, and maintainability failures when building progress indicators and multi-step workflows from scratch or via ad-hoc wrappers:

1. **Inconsistent Value Normalization & Edge-Case Corruption:**
   - Custom progress bars often fail when `min` is non-zero or negative (e.g., quota deltas or temperature/offset baselines), or when incoming values exceed `max`, go below `min`, or arrive as `NaN` / `±Infinity`.
   - Without strict boundary clamping and explicit indeterminate detection, components emit `NaN%` widths, broken `aria-valuenow` values, or conflate `0%` determinate progress with indeterminate loading.
2. **Duplicated Linear vs. Radial Logic:**
   - Teams frequently implement separate percentage math, completion thresholds, and SVG circumference/`stroke-dashoffset` calculations for linear bars and circular gauges, causing visual/semantic drift across buttons, cards, and dashboard metrics.
3. **Screen-Reader Noise & Accessibility Gaps:**
   - Native or custom `<div role="progressbar">` elements commonly omit required accessible names, leave `aria-valuenow` populated during indeterminate loading (violating WAI-ARIA 1.2), or spam assistive technology by announcing every 1% increment instead of meaningful milestones or completion transitions through a shared live region.
4. **Brittle Multi-Step Workflow State & Keyboard Navigation:**
   - Multi-step wizards and forms often entangle `linear` gating, `error` vs. `disabled` precedence, connector status calculation, RTL arrow-key inversion, and disabled-step skipping across frameworks, producing inconsistent focus behavior and fragmented adapter implementations.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

The `progress` repository conforms to the architectural contracts established in [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.en-US.md), and sibling component monorepos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`):

- **Strict Layer-0 Peer Contract (`NS1`, `X23`):** Every published package in `progress` declares `@zealakit/ui-engine` (`^1.0.0-beta.2`) in `peerDependencies` (and `devDependencies` for local build/test) and keeps `"dependencies": {}`. Because `progress` imports only public `@zealakit/ui-engine` entry points (`.`, `./keyboard`, `./pointer`) and never imports `@zealakit/ui-engine/internal`, it avoids exact beta pinning (`X23`) and shares page-global IDs, modality tracking, roving focus, and live-region announcements cleanly.
- **Component Isolation (`X36`):** `progress` never imports, bundles, or references any sibling `@zealakit/*` UI component package in manifests, source code, tests, examples, or scripts (enforced by `check:isolation`).
- **Five-Package Layout & Private DOM Boundary (`NQ6`, `G4`):** Follows the canonical `packages/{core,vanilla,react,vue,svelte}` workspace layout. Pure value normalization, radial geometry, stepper reducers, and prop getters live in `@zealakit/progress` (`packages/core`), verified DOM-free via `tsconfig.pure.json`, while imperative DOM attachment helpers remain private under `packages/core/src/dom/` (never exposed in `exports` or `files`, enforced by `check:dom-private`).
- **Naming, TypeScript & Static Safety (`X30`, `NS3`):** All source files and folders use `kebab-case` (`.svelte` component filenames exempted per `X30`); TypeScript uses `type` aliases (no `interface`), `import type`, explicit `.js` ESM specifiers, and zero HTML/CSS injection sinks (`NS3` — notably never `setAttribute("style", ...)` or `.style.cssText = ...`).

### 3.2 Value Proposition Across the Ecosystem

1. **Predictable Engineering:** Developers and AI coding agents moving between `disclosure`, `notice`, `omniselect`, `pattern-input`, `toggle`, and `progress` encounter the same 5-package layout, `createStore` / `createControllable` state conventions, `data-slot` / `data-state` attribute contracts, and automated `pnpm check` verification gates.
2. **Visual Freedom (100% Headless):** `progress` ships zero visual CSS, themes, colors, icons, or animation keyframes. Consumers style every bar, ring, and step indicator with any CSS approach (Tailwind, CSS Modules, vanilla CSS selectors targeting `[data-slot]` and `[data-state]`, or `--progress-*` custom properties).
3. **Accessible by Default:** Every indicator and stepper encodes WAI-ARIA 1.2 / APG semantics, modality-aware `data-focus-visible`, IME composition safety, milestone-throttled live announcements via `@zealakit/ui-engine`, and roving-tabindex keyboard navigation that skips disabled steps.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Design System Architects** | A zero-dependency, framework-agnostic core with deterministic value clamping, radial SVG geometry, stepper state rules, and a strict `data-*` / CSS custom property contract shared across React, Vue, Svelte, and Vanilla JS. |
| **Product Frontend Engineers** | Drop-in accessible Progress Bar, Progress Circle, and Stepper primitives with strong TypeScript inference, controlled/uncontrolled ergonomics, and predictable edge-case handling. |
| **AI Coding Agents** | Unambiguous prop contracts, explicit typed error codes, deterministic state machines, and automated compliance gates (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Linear Task Tracking & Resource Quotas (`ProgressBar`):**
   - File uploads, media exports, batch imports, and multi-stage background jobs with determinate percentages (`0%`–`100%`) and completion callbacks.
   - Resource utilization and quota meters (storage used, API rate limits, profile completeness) over custom `min`/`max` ranges.
   - Indeterminate horizontal loading bars when total payload size or duration is initially unknown, transitioning smoothly to determinate tracking once progress metadata arrives.
2. **Compact Radial Metrics & Inline Loaders (`ProgressCircle`):**
   - Dashboard KPI rings, skill/score gauges, and compact circular upload indicators inside cards, avatars, or action buttons.
   - Custom diameter (`size`) and ring thickness (`strokeWidth`) configurations without rewriting SVG circumference or `stroke-dashoffset` math.
   - Indeterminate compact spinner/ring loading states sharing the same ARIA and state semantics as `ProgressBar`.
3. **Sequential & Multi-Stage Workflows (`Stepper`):**
   - **Linear workflows:** Account onboarding, e-commerce checkout, cloud/workspace setup wizards, and multi-step forms where earlier required steps must complete without errors before advancing forward.
   - **Non-linear workflows:** Settings sections, document review flows, or profile editors where users can jump freely between any non-disabled step.
   - **Responsive & accessible navigation:** Horizontal desktop step headers and vertical mobile/sidebar steppers with connector lines reflecting step status, keyboard navigation skipping disabled steps, and step-by-step `next`/`prev`/`goTo`/`reset` controls.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-PB-01` | Support determinate progress tracking over configurable finite bounds `min` (default `0`) and `max` (default `100`, strictly `max > min`), clamping finite values into `[min, max]` and normalizing cleanly into `ratio` (`0..1`) and `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Support indeterminate loading mode when `indeterminate: true`, `value === null`, `value === undefined`, or `Number.isNaN(value)`. Distinguish `value === 0` (or `value === min`) clearly as determinate `"loading"` at `0%`, never indeterminate. | P0 |
| `BR-PB-03` | Expose an explicit 3-state model across DOM attributes and controller state: `"loading"` (determinate, `clampedValue < max`), `"complete"` (determinate, `clampedValue >= max`), and `"indeterminate"`. | P0 |
| `BR-PB-04` | Expose WAI-ARIA 1.2 `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (strictly omitted when indeterminate), customizable `aria-valuetext` via `getValueText`, and accessible naming (`aria-label` or `aria-labelledby` paired with `ProgressBarLabel`). | P0 |
| `BR-PB-05` | Expose headless CSS custom properties (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) and `data-slot` / `data-state` / boolean `data-*` attributes without shipping visual CSS or using banned style sinks (`NS3`). | P0 |
| `BR-PB-06` | Support controlled (`value`) and uncontrolled (`defaultValue`) modes alongside `onValueChange`, `onStateChange`, and edge-triggered `onComplete` (firing once per transition into `"complete"`). | P0 |
| `BR-PB-07` | Support opt-in milestone/completion screen-reader announcements via `@zealakit/ui-engine` `announce()` without flooding assistive technologies on every increment or creating per-component live regions (`NQ2`). | P1 |
| `BR-PB-08` | Validate bounds deterministically (`ProgressOptionsError` when `min >= max` or non-finite bounds) and handle `NaN` / `±Infinity` input values safely with dev-mode diagnostics (`devWarn`). | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-PC-01` | Share the exact same core value normalization, clamping, completion threshold, 3-state machine (`"loading" \| "complete" \| "indeterminate"`), ARIA semantics, and milestone announcement model as `ProgressBar`. | P0 |
| `BR-PC-02` | Provide a pure, DOM-free radial geometry helper (`computeCircleGeometry`) deriving `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray`, and `strokeDashoffset` from configurable `size` (default `48`) and `strokeWidth` (default `4`). | P0 |
| `BR-PC-03` | Validate radial geometry options (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, all finite), throwing `ProgressOptionsError` on invalid dimensions. | P0 |
| `BR-PC-04` | Expose semantic ring prop getters (`getRingProps`, `getTrackProps`, `getIndicatorProps`) marking the decorative SVG with `aria-hidden="true"` and `focusable="false"` while preserving `role="progressbar"` on the `ProgressCircle` root element. | P0 |
| `BR-PC-05` | Support indeterminate radial mode cleanly by omitting `stroke-dashoffset` on the indicator circle and setting `data-indeterminate=""` so consumers can drive rotation/dash animations via CSS. | P0 |
| `BR-PC-06` | Expose radial CSS custom properties (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) alongside shared `--progress-*` custom properties. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ST-01` | Track each step's lifecycle across 5 canonical states—`completed`, `active`, `upcoming`, `error`, and `disabled`—with deterministic status precedence and orthogonal `data-*` state selectors. | P0 |
| `BR-ST-02` | Support both **linear** flows (`linear: true`, default—requiring preceding non-disabled, non-optional steps to be completed and error-free before advancing forward, while permitting backward navigation) and **non-linear** flows (`linear: false`—allowing direct navigation to any non-disabled step). | P0 |
| `BR-ST-03` | Support controlled (`activeStep` + `onActiveStepChange`) and uncontrolled (`defaultActiveStep`, defaulting to first enabled step) active step tracking, workflow completion state (`activeStep === stepCount` upon completing the final step), and `onComplete`. | P0 |
| `BR-ST-04` | Provide imperative and declarative workflow controls: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, derived `canNext` / `canPrev` / `isComplete` flags, and control trigger prop getters (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | Render connecting `StepperSeparator` parts between adjacent steps with `aria-hidden="true"` and `data-state` reflecting progression (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | Support `orientation="horizontal"` (default) and `orientation="vertical"`, exposing `data-orientation` consistently across the stepper root, list, steps, triggers, and separators. | P0 |
| `BR-ST-07` | Implement roving `tabindex` keyboard navigation backed by `@zealakit/ui-engine/keyboard` (`createRovingFocus`): single `Tab` stop for the step list, `ArrowLeft`/`ArrowRight` (with RTL `dir` support) for horizontal, `ArrowUp`/`ArrowDown` for vertical, `Home`/`End`, configurable `wrap` (default `false`), skipping `disabled` steps, and manual activation via `Enter`/`Space` (respecting `isImeComposing` and `!event.repeat`). | P0 |
| `BR-ST-08` | Expose accessible semantics: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) with `aria-current="step"` on the active step, `aria-invalid="true"` on error steps, native `disabled` on disabled steps, `aria-disabled="true"` on linear-locked upcoming steps, and `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Support optional polite/assertive screen-reader announcements on step change, validation error, and workflow completion via `@zealakit/ui-engine` `announce()`. | P1 |
| `BR-ST-10` | Isolate nested steppers so inner keyboard navigation never triggers outer stepper focus movement or activation. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) contains all value math, radial geometry, stepper state machines, option validators, and prop getters with zero framework imports and a DOM-free core entry (`tsconfig.pure.json` clean). | P0 |
| `BR-ARC-02` | Each framework adapter (`vanilla`, `react`, `vue`, `svelte`) exposes idiomatic components, hooks, or declarative DOM binders backed by `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Every adapter implements identical `data-*` attribute contracts, `--progress-*` custom properties, ARIA attributes, keyboard navigation, and edge-case behaviors verified by a shared matrix (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Zero visual CSS files, theme tokens, keyframes, or icon assets are shipped. CSS custom properties are written solely via typed style objects (framework adapters) or `style.setProperty()` / `removeProperty()` (Vanilla/DOM attach), never via banned `NS3` sinks. | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Accessibility** | Compliant with WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) and WAI-ARIA APG keyboard conventions; **0 violations** in automated `axe-core` tests across all components and states. |
| **SSR & Hydration** | Zero access to `window`, `document`, `navigator`, or `matchMedia` during module evaluation or initial component render; deterministic SSR HTML markup with zero hydration mismatch warnings across React 18/19, Vue 3, Svelte 5, and Next.js. |
| **Bundle Size** | Respect `size-baseline.json` regression checks (`X31`): target `<= 4.5 KB` gzipped for `@zealakit/progress` and `<= 4.5 KB` gzipped per adapter entry. |
| **Runtime Dependencies** | `dependencies: {}` across all 5 packages; `@zealakit/ui-engine` (`^1.0.0-beta.2`) and framework runtimes declared strictly in `peerDependencies`. |
| **Security & Static Safety** | Pass `check:html-sinks` (`NS3`: zero `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` for SSR/tests; evergreen Chromium, Firefox, and Safari (desktop & mobile touch) for DOM/pointer/keyboard behavior. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next/Prev/Reset triggers). | Multi-segment / stacked progress bars, interactive slider/scrubber controls (`role="slider"`), spinner-only loaders lacking `role="progressbar"` semantics, skeleton placeholders. |
| **Styling & UI** | Unstyled semantic DOM primitives, `data-slot` / `data-state` / boolean `data-*` attributes, and `--progress-*` / `--progress-circle-*` CSS custom properties. | Built-in themes, CSS stylesheets, Tailwind presets, check/error SVG icons, or CSS `@keyframes` animations. |
| **Workflow & Data** | Deterministic linear & non-linear stepper state, step status flags (`completed`, `error`, `disabled`, `optional`), and `onBeforeStepChange` / programmatic control hooks. | Built-in router integration (Next/React Router/Vue Router), schema validation libraries (Zod/Valibot), or async form-persistence orchestration. |
| **Navigation & Layout** | 1D `horizontal` / `vertical` roving focus for `Stepper` via `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, disabled-step skipping. | 2D grid step navigation, drag-to-reorder steps, virtualized step lists (`count` + `getItemAt` index mode). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Angular, SolidJS, Qwik, or Web Components adapters. |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Scaffold 5-package monorepo; implement `@zealakit/progress` (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, private `dom/`) and `@zealakit/progress-vanilla`; establish repo compliance scripts (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, core + vanilla unit/DOM tests, and all `check:*` scripts pass. |
| **Phase 2: Framework Adapters & Parity** | Implement `@zealakit/progress-react`, `@zealakit/progress-vue` (TS `defineComponent` + `h()`), and `@zealakit/progress-svelte` (Svelte 5 runes); author shared `tests/step-1b/` APG, hydration, and nesting matrices plus `axe-core` suites. | 100% APG matrix rows `covered`, 0 `axe-core` violations, hydration & nesting tests pass across all 4 adapters. |
| **Phase 3: Examples, Docs & Beta Release** | Add runnable `examples/{vanilla,react,vue,svelte,nextjs}`; author 9-locale overviews, package docs, and consumer `skills/`; record `size-baseline.json`; run pack/publish dry-run. | `pnpm check`, `pnpm readme:check`, `pnpm release:check`, and example builds pass; publish `v1.0.0-beta.1` to npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Full Compliance Gate Pass (`pnpm check`):** Build, TypeScript typechecks (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`), unit & DOM tests across all 5 packages, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation`, and `check:size-regression` all exit `0`.
2. **Documentation & Packaging Gate Pass (`pnpm readme:check` & `pnpm release:check`):** 9-locale documentation parity verified; tarballs pack cleanly without leaked `src/dom/` paths (`NQ6`) or `workspace:` protocol leaks.
3. **Behavioral & Accessibility Parity:**
   - 100% of `tests/step-1b/apg-matrix.json` rows have status `"covered"` with mapped tests in Vanilla, React, Vue, and Svelte.
   - 100% of value clamping, `NaN`/`±Infinity` fallback, radial geometry bounds, linear/non-linear stepper transitions, and disabled-step keyboard skipping scenarios pass in unit/DOM and cross-adapter tests.
   - Zero `axe-core` accessibility violations across every loading, complete, indeterminate, active, completed, upcoming, error, disabled, horizontal, and vertical state.
4. **Zero-Dependency & Isolation Proof:** All 5 published manifests declare `"dependencies": {}` and pass `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.en-US.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.en-US.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Core Package Publication Model (Published Peer vs. Vendored Private Core):**
   - *Observed variation:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json`, and `chrono/packages/core/package.json` all set `"private": false` and appear in adapter `peerDependencies` (`"workspace:^"`), whereas `disclosure/.agents/AGENTS.md` describes vendoring private core into `dist/vendor/core`.
   - *Assumption in this BRD:* `@zealakit/progress` is `"private": false` and declared in adapter `peerDependencies` (matching all inspected `packages/core/package.json` manifests). Confirm before Phase 3 packaging if private vendoring is preferred instead.
2. **Attribute Naming (`data-slot` vs. `data-part`, Boolean Attribute Values):**
   - *Observed variation:* `disclosure` uses `data-slot="..."` and `""` (empty string) for boolean attributes, whereas `notice/packages/core/src/attributes/names.ts` uses `data-notice-part` alongside `boolAttr(v) => v ? "" : undefined`.
   - *Assumption in this BRD:* Standardize on `data-slot` (`progress-bar`, `progress-circle`, `stepper`, etc.) and empty string `""` (`boolAttr`) matching `disclosure` and `toggle`.
3. **`ProgressCircle` Stroke Option Name (`strokeWidth` vs. `thickness`):**
   - *Assumption:* Use `strokeWidth` (default `4`) to align directly with SVG `stroke-width` and `--progress-circle-stroke-width`. Confirm whether a `thickness` alias is desired before v1.0.
4. **`Stepper` Workflow Completion Sentinel (`activeStep === stepCount` vs. Separate Flag):**
   - *Assumption:* Advancing past the final enabled step via `next()` sets `activeStep = stepCount` (so every step `0..stepCount-1` transitions to `"completed"` and `isComplete === true`), while still allowing `prev()` to step back to the last enabled step. Confirm before Phase 1 core freeze.
5. **`Stepper` Default `wrap` & Linear-Locked Step Focusability:**
   - *Assumption:* `Stepper` defaults `wrap` to `false` (unlike `ToggleGroup`'s `true`) because sequential wizards have clear start/end boundaries; explicit `disabled` steps are skipped by `createRovingFocus`, while linear-locked upcoming steps remain focusable with `aria-disabled="true"` so screen-reader users can inspect upcoming step titles. Confirm during Phase 1 APG review.
