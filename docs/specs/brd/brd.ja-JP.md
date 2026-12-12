# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| 項目 | 値 |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | 5 パッケージ構成 pnpm monorepo（`packages/core`、`packages/vanilla`、`packages/react`、`packages/vue`、`packages/svelte`） |
| **Core Package** | `@zealakit/progress`（`packages/core`、`"private": false`、フレームワーク非依存の値計算、放射ジオメトリ、ステッパー状態機械、prop getters） |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine`（`^1.0.0-beta.3`、公開エントリーポイントのみ、`/internal` インポート禁止） |
| **Runtime & Tooling Baseline** | Node `>=20`、`pnpm@12.18.0`、ESM のみ（`"type": "module"`）、TypeScript `^6.0.3`、`"sideEffects": false`（Svelte: `["**/*.svelte"]`）、MIT ライセンス |
| **Lint / Format / Test Baseline** | `oxlint`、`oxfmt`、`node --test` + `happy-dom`（ビルド済み `dist/` に対して）、`axe-core` |
| **Document Status** | ドラフト v1.0 — アーキテクチャおよび要件ベースライン |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress**（`progress`）は、Zealakit エコシステムにおける**タスク完了状況**、**容量・クォータ状態**、および**順次マルチステップ進行**を伝えるためのヘッドレス UI フィードバック・ワークフローモジュールです。単一のフレームワーク非依存コア（`@zealakit/progress`）上に構築された 3 つのプリミティブ（**Progress Bar**、**Progress Circle**、**Stepper**）を、Vanilla JS/HTML、React、Vue 3、Svelte 5 向けのイディオマティックなアダプター経由で提供します。

Zealakit の兄弟パッケージ（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`chrono`、`toggle`）と同様に、`progress` は値の正規化、放射ジオメトリ計算、ステップ遷移ルール、キーボード操作、WAI-ARIA セマンティクスを視覚スタイルから分離し、`@zealakit/ui-engine` を厳密に `peerDependency` として利用します。

### 2.2 Problem Statement

進捗インジケーターやマルチステップワークフローを独自実装する際、チームやデザインシステム保守者は以下の問題に直面しがちです：

1. **値正規化の不整合と境界エッジケースの破綻：**
   - `min` が 0 以外や負数の場合、または値が `max` 超過、`min` 未満、`NaN` / `±Infinity` の場合に破綻しやすい。
   - 厳密なクランプと不確定状態の判別がないと、`NaN%` 幅や不正な `aria-valuenow` を出力したり、`0%` 確定状態と不確定ローディングを混同したりします。
2. **線形と円形ロジックの重複：**
   - 割合計算や SVG 円周・`stroke-dashoffset` 計算を個別実装することで、ボタンやカード間で仕様の乖離が生じます。
3. **スクリーンリーダーのノイズとアクセシビリティ欠如：**
   - `<div role="progressbar">` に必須のアクセシブルネームが欠落したり、不確定状態で `aria-valuenow` が残ったり（WAI-ARIA 1.2 違反）、1% 刻みで過剰通知したりします。
4. **脆いマルチステップ状態とキーボード操作：**
   - `linear` 制御、`error` と `disabled` の優先順位、コネクター状態、RTL 矢印反転、無効ステップのスキップがフレームワーク間で不統一になりがちです。

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

`progress` リポジトリは [`ui-engine/package.json`](../../../../ui-engine/package.json)、[`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts)、[`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.ja-JP.md)、および兄弟モノレポ（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`chrono`）のアーキテクチャ契約に準拠します：

- **厳格な Layer-0 Peer 契約（`NS1`、`X23`）：** 公開パッケージはすべて `peerDependencies`（およびローカル開発用 `devDependencies`）に `@zealakit/ui-engine`（`^1.0.0-beta.3`）を宣言し、`"dependencies": {}` を維持します。公開エントリー（`.`、`./keyboard`、`./pointer`）のみを使用し `/internal` をインポートしないため、グローバル ID、モダリティ追跡、roving focus、ライブリージョン通知を安全に共有できます。
- **コンポーネント分離（`X36`）：** 他の兄弟 `@zealakit/*` UI パッケージを一切インポート・参照しません（`check:isolation` で検証）。
- **5 パッケージ構成とプライベート DOM 境界（`NQ6`、`G4`）：** `packages/{core,vanilla,react,vue,svelte}` 構成を採用。純粋ロジックは `packages/core` で `tsconfig.pure.json` により DOM 非依存を保証し、DOM アタッチ補助は `packages/core/src/dom/` に隔離します（`check:dom-private` で検証）。
- **命名・TypeScript・静的安全性（`X30`、`NS3`）：** すべてのファイル・ディレクトリは `kebab-case`（`.svelte` は `X30` により除外）。TypeScript は `type` エイリアス（`interface` 禁止）、`import type`、明示的 `.js` ESM 指定子、HTML/CSS 注入シンクゼロ（`NS3`）を徹底します。

### 3.2 Value Proposition Across the Ecosystem

1. **予測可能なエンジニアリング：** 5 パッケージ構成、`createStore` / `createControllable`、`data-slot` / `data-state` 契約、`pnpm check` ゲートが兄弟リポジトリと統一されています。
2. **完全なヘッドレス設計：** 視覚 CSS、テーマ、色、アイコン、アニメーションは一切含みません。Tailwind や CSS Modules、`[data-slot]`、`--progress-*` で自由にスタイルできます。
3. **デフォルトでアクセシブル：** WAI-ARIA 1.2 / APG セマンティクス、`data-focus-visible`、IME 入力保護、マイルストーン通知、無効ステップをスキップする roving-tabindex を標準搭載します。

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| ペルソナ | ニーズと目標 |
| --- | --- |
| **Design System Architects** | React、Vue、Svelte、Vanilla JS 間で統一された `data-*` / CSS カスタムプロパティ契約と決定論的な値クランプ・SVG ジオメトリ・ステッパー状態ルールを備えた依存ゼロのコア。 |
| **Product Frontend Engineers** | 強力な TypeScript 型推論、controlled/uncontrolled 両対応、エッジケースに強いアクセシブルな Progress Bar / Progress Circle / Stepper プリミティブ。 |
| **AI Coding Agents** | 明確な prop 契約、型付きエラーコード、決定論的状態機械、自動検証ゲート（`check:engine-usage`、`check:dom-private`、`check:html-sinks`、`check:isolation`、`check:file-names`）。 |

### 4.2 Primary Use Cases

1. **線形タスク追跡とリソースクォータ（`ProgressBar`）：**
   - ファイルアップロード、メディア書き出し、バッチ処理の確定進捗（`0%`–`100%`）と完了コールバック。
   - 任意の `min`/`max` 範囲を用いたストレージ使用量や API レート制限のメーター。
   - 総サイズや所要時間が不明な初期状態での不確定ローディングバーと確定状態への移行。
2. **コンパクトな放射メトリクスとインラインローダー（`ProgressCircle`）：**
   - ダッシュボードの KPI リング、スコアゲージ、ボタンやアバター内の円形アップロード表示。
   - `size` と `strokeWidth` による柔軟なサイズ設定（SVG 周長計算不要）。
   - `ProgressBar` と同じ ARIA・状態セマンティクスを持つ不確定スピナーリング。
3. **順次およびマルチステップワークフロー（`Stepper`）：**
   - **線形ワークフロー：** アカウント登録、チェックアウト、設定ウィザードなど、先行必須ステップの完了が必要なフロー。
   - **非線形ワークフロー：** 設定画面やドキュメントレビューなど、無効でない任意のステップへ自由に移動できるフロー。
   - **レスポンシブ・アクセシブル操作：** 横向き・縦向きレイアウト、状態連動コネクター、無効ステップを飛ばすキーボード操作、`next`/`prev`/`goTo`/`reset` 制御。

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | 要件 | 優先度 |
| --- | --- | --- |
| `BR-PB-01` | 有限境界 `min`（デフォルト `0`）と `max`（デフォルト `100`、`max > min`）での確定進捗追跡、クランプ、および `ratio`（`0..1`）/`percentage`（`0..100`）への正規化。 (`[min, max]`) | P0 |
| `BR-PB-02` | `indeterminate: true`、`value === null`、`value === undefined`、`Number.isNaN(value)` 時の不確定モード。`value === 0`（または min）は確定 `"loading"`（`0%`）として区別。 (`value === min`) | P0 |
| `BR-PB-03` | DOM 属性とコントローラーでの明示的 3 状態モデル：`"loading"`、`"complete"`、`"indeterminate"`。 (`clampedValue < max`, `clampedValue >= max`) | P0 |
| `BR-PB-04` | WAI-ARIA 1.2 `role="progressbar"`、`aria-valuemin`、`aria-valuemax`、`aria-valuenow`（不確定時は省略）、`getValueText` 対応 `aria-valuetext`、およびアクセシブルネーム。 (`aria-label`, `aria-labelledby`, `ProgressBarLabel`) | P0 |
| `BR-PB-05` | `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` と `data-slot` / `data-state` / boolean `data-*` の出力（CSS 非同梱・`NS3` 準拠）。 | P0 |
| `BR-PB-06` | controlled（`value`）/ uncontrolled（`defaultValue`）両対応と `onValueChange`、`onStateChange`、エッジトリガーの `onComplete`。 (`"complete"`) | P0 |
| `BR-PB-07` | `@zealakit/ui-engine` `announce()` を介したオプトインのマイルストーン/完了通知（ローカル live region 作成禁止 `NQ2`）。 | P1 |
| `BR-PB-08` | 決定論的境界チェック（`min >= max` や非有限値で `ProgressOptionsError`）と `NaN` / `±Infinity` の安全処理・`devWarn`。 | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | 要件 | 優先度 |
| --- | --- | --- |
| `BR-PC-01` | `ProgressBar` と同一の値正規化、クランプ、完了判定、3 状態機械、ARIA セマンティクス、通知モデルを共有。 (`"loading" \| "complete" \| "indeterminate"`) | P0 |
| `BR-PC-02` | DOM 非依存の放射ジオメトリヘルパー（`computeCircleGeometry`）により `size`（`48`）と `strokeWidth`（`4`）から `center`、`radius`、`circumference`、`viewBox`、`strokeDasharray`、`strokeDashoffset` を算出。 | P0 |
| `BR-PC-03` | 寸法オプション検証（`size > 0`、`strokeWidth > 0`、`strokeWidth < size`、有限値）、不正時は `ProgressOptionsError`。 | P0 |
| `BR-PC-04` | `getRingProps`、`getTrackProps`、`getIndicatorProps` により装飾 SVG に `aria-hidden="true"` と `focusable="false"` を付与し、`ProgressCircle` ルートに `role="progressbar"` を維持。 | P0 |
| `BR-PC-05` | 不確定モードでは `stroke-dashoffset` を省略し `data-indeterminate=""` を付与して CSS アニメーションを可能にする。 | P0 |
| `BR-PC-06` | `--progress-circle-size`、`--progress-circle-stroke-width`、`--progress-circle-radius`、`--progress-circle-circumference`、`--progress-circle-dashoffset` を `--progress-*` と共に提供。 | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | 要件 | 優先度 |
| --- | --- | --- |
| `BR-ST-01` | 各ステップのライフサイクルを 5 つの標準状態（`completed`、`active`、`upcoming`、`error`、`disabled`）と決定論的優先順位・直交 `data-*` セレクターで管理。 | P0 |
| `BR-ST-02` | **線形**（`linear: true`、デフォルト）および**非線形**（`linear: false`）フローの両方をサポート。 | P0 |
| `BR-ST-03` | controlled（`activeStep` + `onActiveStepChange`）と uncontrolled（`defaultActiveStep`）、完了状態（`activeStep === stepCount`）、`onComplete` をサポート。 | P0 |
| `BR-ST-04` | `next()`、`prev()`、`goTo(index)`、`reset()`、`complete()`、setStepCompleted、setStepError、setStepDisabled、`canNext` / `canPrev` / `isComplete`、`getNextTriggerProps` / `getPrevTriggerProps` / `getResetTriggerProps` を提供。 (`setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`) | P0 |
| `BR-ST-05` | 隣接ステップ間に `aria-hidden="true"` と進行状況に応じた `data-state` を持つ `StepperSeparator` を配置。 (`completed`, `active`, `upcoming`, `error`, `disabled`) | P0 |
| `BR-ST-06` | `orientation="horizontal"`（デフォルト）と `orientation="vertical"` をサポートし、`data-orientation` を一貫して付与。 | P0 |
| `BR-ST-07` | `@zealakit/ui-engine/keyboard`（`createRovingFocus`）による roving `tabindex`：単一 `Tab` ストップ、RTL 対応 `ArrowLeft`/`ArrowRight`、`ArrowUp`/`ArrowDown`、`Home`/`End`、`wrap`（デフォルト `false`）、`disabled` スキップ、`Enter`/`Space` 手動有効化（`isImeComposing` および `!event.repeat` 遵守）。 (`dir`) | P0 |
| `BR-ST-08` | `<ol>` / `<li>` / `<button type="button">`、アクティブ時の `aria-current="step"`、エラー時の `aria-invalid="true"`、無効時の `disabled`、線形ロック時の `aria-disabled="true"`、`StepperContent`（`role="region"`、`aria-labelledby`、`aria-controls`）を提供。 (`StepperList`, `StepperStep`, `StepperTrigger`) | P0 |
| `BR-ST-09` | ステップ変更・エラー・完了時のオプトイン polite/assertive 音声通知（`announce()`）。 (`@zealakit/ui-engine`) | P1 |
| `BR-ST-10` | ネストされたステッパーのキーボード操作を分離し、親ステッパーへの干渉を防止。 | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | 要件 | 優先度 |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress`（`packages/core`）にすべての計算・幾何・状態機械・バリデーション・prop getters を集約し、純粋エントリーで DOM 非依存（`tsconfig.pure.json`）を維持。 | P0 |
| `BR-ARC-02` | 各フレームワークアダプター（`vanilla`、`react`、`vue`、`svelte`）は `@zealakit/progress` に基づくイディオマティックな API を提供。 | P0 |
| `BR-ARC-03` | 全アダプターで同一の `data-*`、`--progress-*`、ARIA、キーボード操作、エッジケースを実装し、`tests/step-1b/` マトリクスで検証。 | P0 |
| `BR-ARC-04` | CSS ファイル・テーマ・アイコン非同梱。CSS 変数は型付き style オブジェクトまたは `style.setProperty()` / `removeProperty()` のみで設定。 (`NS3`) | P0 |

---

## 6. Non-Functional Requirements

| カテゴリ | 基準 / 制約 |
| --- | --- |
| **Accessibility** | WAI-ARIA 1.2 および APG 準拠；全コンポーネント・状態の自動 `axe-core` テストで **違反 0 件**。 (`progressbar`, `aria-current="step"`, `aria-invalid`) |
| **SSR & Hydration** | モジュール評価時・初回レンダー時に `window` / `document` / `navigator` / `matchMedia` へアクセスしない；React 18/19、Vue 3、Svelte 5、Next.js でハイドレーション不一致ゼロ。 |
| **Bundle Size** | `size-baseline.json`（`X31`）を遵守：目標は `@zealakit/progress` および各アダプターで gzip `<= 4.5 KB`。 (`<= 4.5 KB`) |
| **Runtime Dependencies** | 全 5 パッケージで `dependencies: {}`；`@zealakit/ui-engine`（`^1.0.0-beta.3`）とフレームワークは `peerDependencies` のみ。 |
| **Security & Static Safety** | `check:html-sinks`（`NS3`）、`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names` をパス。 (`innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`) |
| **Browser & Runtime Support** | SSR/テストは Node `>=20`；DOM 操作は最新の Chromium、Firefox、Safari（デスクトップ＆モバイル）をサポート。 |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| 領域 | スコープ内 (v1) | スコープ外 (v1 / 非対象) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText)、`ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText)、`Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next/Prev/Reset triggers)。 | マルチセグメント・スタックバー、操作可能スライダー（`role="slider"`）、`role="progressbar"` を持たないスピナー、スケルトン。 |
| **Styling & UI** | スタイルなし DOM プリミティブ、`data-slot` / `data-state` / boolean `data-*`、`--progress-*` / `--progress-circle-*`。 | 組み込みテーマ、CSS スタイルシート、Tailwind プリセット、SVG アイコン、`@keyframes`。 |
| **Workflow & Data** | 決定論的線形・非線形ステッパー状態、ステップフラグ（`completed`、`error`、`disabled`、`optional`）、制御フック。 (`onBeforeStepChange`) | ルーター統合、スキーマ検証ライブラリ（Zod/Valibot）、非同期フォーム永続化。 |
| **Navigation & Layout** | `@zealakit/ui-engine/keyboard` による 1D `horizontal` / `vertical` roving focus、RTL `dir`、`wrap`、無効ステップスキップ。 (`Stepper`) | 2D グリッド移動、ドラッグ並び替え、仮想化ステップリスト。 (`count`, `getItemAt`) |
| **Frameworks** | Core（`@zealakit/progress`）、Vanilla、React (18/19)、Vue (3.5+)、Svelte (5.20+)。 | Angular、SolidJS、Qwik、Web Components アダプター。 |

---

## 8. Release Strategy & Phasing

| フェーズ | 成果物 | 完了ゲート |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | 5 パッケージ構成、コア・Vanilla 実装、コンプライアンススクリプト（`check:*`）。 (`@zealakit/progress`, `progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/`, `@zealakit/progress-vanilla`) | `pnpm build`、`pnpm typecheck`、`tsconfig.pure.json`、テスト、全 `check:*` がパス。 |
| **Phase 2: Framework Adapters & Parity** | React、Vue（`defineComponent` + `h()`）、Svelte（Svelte 5 runes）アダプター実装；`tests/step-1b/` マトリクス・`axe-core` スイート。 (`@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte`) | APG マトリクス 100% `covered`、`axe-core` 違反 0、ハイドレーション・ネストテスト合格。 |
| **Phase 3: Examples, Docs & Beta Release** | `examples/{vanilla,react,vue,svelte,nextjs}`、9 言語ドキュメント・ユーザー向け `skills/`、`size-baseline.json`、パッキング検証。 | `pnpm check`、`pnpm readme:check`、`pnpm release:check`、サンプルビルド合格；`v1.0.0-beta.1` を npm 公開。 |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **全ゲート通過（`pnpm check`）：** ビルド、TypeScript 型チェック、全 5 パッケージのテスト、`oxlint`、`oxfmt --check`、各種 `check:*` がすべて終了コード `0`。
2. **ドキュメント・パッケージ検証（`pnpm readme:check` & `pnpm release:check`）：** 9 言語ドキュメントの整合性確認、tarball への `src/dom/` や `workspace:` リークなし。
3. **動作・アクセシビリティのパリティ：**
   - `tests/step-1b/apg-matrix.json` 全行が `"covered"`。
   - 値クランプ、`NaN`/`±Infinity`、放射ジオメトリ、ステップ遷移、無効ステップスキップが全テストで合格。
   - 全状態で `axe-core` 違反 0 件。
4. **依存ゼロ・分離証明：** 全 5 マニフェストが `"dependencies": {}` を宣言し `check:isolation`（`X36`）をパス。

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.ja-JP.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.ja-JP.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Core パッケージ公開モデル（Published Peer vs. Vendored Private Core）：**
   - *確認された差異：* `disclosure`、`notice`、`overlay`、`pattern-input`、`chrono` の `packages/core/package.json` は `"private": false` と `peerDependencies`（`"workspace:^"`）を設定しており、`disclosure/.agents/AGENTS.md` のみ `dist/vendor/core` へのベンダリングを記述。
   - *本 BRD の前提：* `@zealakit/progress` は `"private": false` とし、アダプターの `peerDependencies` で宣言します。
2. **属性命名（`data-slot` vs. `data-part`、boolean 属性値）：**
   - *本 BRD の前提：* `disclosure` および `toggle` に合わせて `data-slot` と空文字 `""`（`boolAttr`）に統一します。
3. **`ProgressCircle` 線幅オプション名（`strokeWidth` vs. `thickness`）：**
   - *前提：* SVG `stroke-width` と `--progress-circle-stroke-width` に合わせて `strokeWidth`（デフォルト `4`）を使用します。
4. **`Stepper` 完了センチネル（`activeStep === stepCount` vs. 別フラグ）：**
   - *前提：* 最終有効ステップで `next()` を呼ぶと `activeStep = stepCount`（`isComplete === true`）となり、`prev()` で最終有効ステップへ戻れます。
5. **`Stepper` デフォルト `wrap` と線形ロックステップのフォーカス可否：**
   - *前提：* `wrap` のデフォルトは `false` とし、明示的な `disabled` ステップは `createRovingFocus` でスキップ、線形ロックされた後続ステップは `aria-disabled="true"` 付きでフォーカス可能とします。
