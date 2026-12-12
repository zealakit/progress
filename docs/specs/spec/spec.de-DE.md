# Technical & Behavioral Specification — `@zealakit/progress`

Diese Spezifikation definiert Architektur, Abhängigkeitsverträge, Wertnormalisierungsmathematik, Helfer für radiale Geometrie, Zustandsautomaten, Prop-/Event-APIs, Barrierefreiheitsregeln, `data-*`- und CSS-Custom-Property-Verträge, Grenzfälle und den Verifizierungsplan für das Zealakit-`progress`-Monorepo (`@zealakit/progress` sowie dessen Vanilla-, React-, Vue- und Svelte-Adapter).

Jede Verzeichniskonvention, TypeScript-Regel, jedes Attributformat und jede `@zealakit/ui-engine`-Integration basiert auf bestehenden Schwesterpaketen im Workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Spiegelt das 5-Paket-Layout wider, das in `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` und `toggle` verwendet wird:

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

Alle Dateinamen und Ordner folgen strikt `kebab-case` (`X30`, geprüft durch `check-file-names.mjs`). Svelte-Komponentendateien verwenden ebenfalls `kebab-case.svelte` (entsprechend `disclosure/packages/svelte/src/`).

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
Spiegelt `disclosure/packages/vue/src/` wider: **strikt TypeScript-Dateien (`defineComponent` + `h()`), null `.vue`-SFCs**.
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
Spiegelt `disclosure/packages/svelte/src/` wider: Svelte-5-Runen (``$props``, ``$bindable``, ``$state``, ``$derived``), kompiliert via `svelte-package -i src -o dist`.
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

| Paket | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Alle Pakete setzen `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }` und deklarieren `@zealakit/ui-engine` (`^1.0.0-beta.3`) sowie `happy-dom` (`^21.0.4`) in `devDependencies` für Build und Tests.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` importiert **ausschließlich** aus öffentlichen Einstiegspunkten von `@zealakit/ui-engine` (verifiziert gegen `ui-engine/package.json` und `ui-engine/src/`). `@zealakit/ui-engine/internal` wird **niemals** verwendet, wodurch der Peer-Bereich bei `^1.0.0-beta.3` (`X23`) bleibt.

| Einstiegspunkt | Importierte Symbole | Verwendet von | Zweck |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla-Adapter / DOM-Binder | Erzeugt seiteneindeutige IDs (`"zealakit-progress-<n>"`) für `aria-labelledby`, `aria-controls` und die `StepperTrigger`/`StepperContent`-Zuordnung, wenn kein Framework-`useId()` oder Verbraucher-`id` angegeben ist |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Gibt optionale Meilenstein-, Abschluss- und Schrittstatus-Updates über die einzige seitenweite Live-Region (`D10`) aus |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Verschiebt den Fokus sicher, wenn programmatische oder imperative Schrittfokus-Aktualisierungen angefordert werden |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Verfolgt die Modalität `"keyboard"` vs. `"pointer"`, um `data-focus-visible` konsistent über `StepperTrigger` und Steuerungs-Trigger zu steuern |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Verantwortlich für Pfeiltasten-Navigation, RTL-`dir`-Umkehrung, `Home`/`End`, `wrap`, Überspringen deaktivierter Schritte und einzelnen Roving-Tab-Stop `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, Adapter | Verhindert die Verarbeitung von `Enter`/`Space`/Pfeiltasten während einer aktiven IME-Kompositionssitzung |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, Adapter | Filtert nicht-primäre Maustasten (`event.button !== 0`) und sekundäre Zeiger bei `pointerdown` heraus |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Null visuelle Styles (`BR-ARC-04`):** Weder `@zealakit/progress` noch irgendein Adapter liefert `.css`-Dateien, Theme-Tokens, Farbregeln, SVG-Icons oder `@keyframes`-Animationen aus. Die gesamte visuelle Darstellung wird extern über `data-slot`, `data-state`, `data-orientation`, boolesche `data-*`-Attribute und `--progress-*`- / `--progress-circle-*`-CSS-Custom-Properties gesteuert.
2. **Sichere CSS-Custom-Property-Weitergabe (null `NS3`-Sinks):**
   - Framework-Adapter (React, Vue, Svelte) geben ein typisiertes `style`-Objekt zurück, das nur `--progress-*`- / `--progress-circle-*`-Custom-Properties enthält, und führen vom Verbraucher übergebenes `style` nach den Engine-Variablen zusammen, sodass Verbraucher-Überschreibungen immer Vorrang haben.
   - Vanilla- / private DOM-Attach-Helfer schreiben CSS-Variablen ausschließlich über `element.style.setProperty(name, value)` und entfernen sie über `element.style.removeProperty(name)` (niemals `setAttribute("style", ...)` oder `.style.cssText = ...`, was `check:html-sinks` / `NS3` erfüllt).
3. **Isolation von reinem Core & privatem DOM (`NQ6`):**
   - `packages/core/src/index.ts` muss unter `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, ohne `src/dom` und `src/attach`) fehlerfrei kompilieren.
   - `packages/core/package.json` `"exports"` exponiert `.`, `./attach` und `./package.json`; `src/dom/` wird niemals exportiert oder in `files` aufgeführt.
   - Adapter erstellen niemals eigene `aria-live`-Regionen (`NQ2`) oder `Symbol.for("@zealakit/...")`-Register (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

`ProgressBar` und `ProgressCircle` teilen sich eine einzige deterministische Engine für Wertnormalisierung, Zustandsableitung und Meilenstein-Ansagen.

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

**Deterministische Normalisierungsregeln:**

1. **Bereichsvalidierung (`resolveRange`):**
   - `min` ist standardmäßig `0`; `max` ist standardmäßig `100`.
   - Wenn `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, wird `ProgressOptionsError("INVALID_RANGE", ...)` geworfen.
2. **Indeterminate-Prüfung:**
   - Wenn `indeterminate === true || value === null || value === undefined`, wird `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }` zurückgegeben.
3. **Absicherung nicht-endlicher `value`-Werte:**
   - Wenn `Number.isNaN(value)`: `devWarn` ausgeben (`"Progress received NaN value; falling back to indeterminate."`) und den Indeterminate-Snapshot zurückgeben, sodass weder `aria-valuenow` noch `--progress-percentage` jemals `NaN` ausgeben.
   - Wenn `value === Infinity`: `devWarn` ausgeben und auf `max` begrenzen (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - Wenn `value === -Infinity`: `devWarn` ausgeben und auf `min` begrenzen (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Endliches Clamping & Präzision:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (z. B. `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (z. B. `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Hinweis: `value === 0` (oder `value === min`) wird strikt zu `state: "loading"`, `ratio: 0`, `percentage: 0` aufgelöst (niemals `"indeterminate"`).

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

Screenreader-Ansagen sind **opt-in** und werden ausschließlich über `announce(message, { politeness })` aus `@zealakit/ui-engine` geleitet:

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

- Wenn `announce` gleich `true` oder ein Objekt ist, verfolgt der Controller `announcedMilestones: Set<number>`:
  - Jedes Mal, wenn `percentage` einen konfigurierten Meilenstein `m` erreicht oder überschreitet, der noch nicht in `announcedMilestones` enthalten ist, werden alle überschrittenen Meilensteine `<= percentage` markiert und `announce(...)` genau einmal für den höchsten überschrittenen Meilenstein aufgerufen (verhindert Warteschlangen-Überflutung bei großen Sprüngen).
  - Wenn `value` auf `min` zurückfällt (oder `RESET` ausgeführt wird oder `state` zu `"indeterminate"` wechselt), wird `announcedMilestones` geleert, sodass ein neu gestarteter Upload sauber ansagt.
  - Es wird niemals ein lokales `aria-live`-Element erzeugt (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** Root-`<div role="progressbar">` mit den ARIA-Fortschrittsattributen, `data-*`-Zustandsattributen und Root-`--progress-*`-Custom-Properties.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** Optionales strukturelles `<div aria-hidden="true">`, das den Indikatorbalken umschließt.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** Optionales Füll-`<div aria-hidden="true">`, das den aktuellen `data-state` sowie `--progress-percentage` / `--progress-ratio` widerspiegelt.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** Optionales `<span>` / `<label>` mit generierter `id`, automatisch mit dem Root-`aria-labelledby` verknüpft.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** Optionales `<span aria-hidden="true">`, das den formatierten Text (`getValueText(snapshot)` oder `"<percentage>%"`, leer/weggelassen oder benutzerdefiniert bei indeterminate) anzeigt, ohne das Root-`aria-valuetext` zu duplizieren.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` delegiert Wert-/Bereichs-Clamping an `resolveProgressSnapshot()` und berechnet `didComplete` (`prev.state !== "complete" && next.state === "complete"`) sowie `didStateChange` (`prev.state !== next.state`).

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

> **Hinweis zu kontrolliert vs. unkontrolliert:** Im Gegensatz zu booleschen Schaltern erhalten `ProgressBar` und `ProgressCircle` häufig absichtlich `value={null}`, um **kontrolliertes unbestimmtes Laden** auszudrücken. Daher gilt:
> - `value !== undefined` wählt den **kontrollierten** Modus (einschließlich `value={null}`).
> - `value === undefined` wählt den **unkontrollierten** Modus, initialisiert aus `defaultValue ?? (indeterminate ? null : min)`.
> - Ein Wechsel von `value` zwischen `undefined` und einem definierten Wert (`number | null`) nach dem Mounten gibt eine `devWarn` über `createControllable` aus.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Teil | Attribut / CSS-Var | Wert | Bedingung |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Immer |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Immer |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Immer |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Nur bestimmt (bei indeterminate **weggelassen**) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | Wenn `getValueText` angegeben ist, sonst standardmäßig `"<percentage>%"` im bestimmten Modus |
| `ProgressBar` | `aria-labelledby` | `labelId` | Wenn `ProgressBarLabel` gemountet oder `labelId` angegeben ist (und kein explizites `aria-label` vorliegt) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Immer |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Immer |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Nur bestimmt (bei indeterminate weggelassen) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Immer |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Nur bestimmt (bei indeterminate weggelassen) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | Wenn `isComplete === true` (sonst weggelassen) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | Wenn `isIndeterminate === true` (sonst weggelassen) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Nur bestimmt (bei indeterminate entfernt) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Immer |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Nur bestimmt (bei indeterminate entfernt) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (z. B. `"42.5%"`) | Nur bestimmt (bei indeterminate entfernt) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Immer |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Immer |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Immer |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Immer |

### 4.5 `ProgressBar` Edge Cases

1. **Benutzerdefinierte / negative / gebrochene Bereiche:** `min: -50, max: 50, value: 0` wird sauber zu `ratio: 0.5`, `percentage: 50`, `state: "loading"` aufgelöst. `min: 0, max: 1, value: 0.25` wird zu `ratio: 0.25`, `percentage: 25` aufgelöst.
2. **Ungültige Grenzen (`min >= max` oder nicht-endliches `min`/`max`):** Wirft synchron `ProgressOptionsError` während der Optionsauflösung (`code: "INVALID_RANGE"`).
3. **Endliche Werte außerhalb der Grenzen:** `value < min` wird auf `min` (`0%`, `"loading"`) begrenzt; `value > max` wird auf `max` (`100%`, `"complete"`) begrenzt.
4. **Null vs. Indeterminate:** `value: 0` mit Standard `min: 0, max: 100` ist bestimmt `"loading"` (`aria-valuenow="0"`, `data-state="loading"`), niemals `"indeterminate"`.
5. **Redundante Updates bei `max`:** Zweimaliges Aufrufen von `setValue(100)` hintereinander löst `onComplete` nur beim ersten Übergang in `"complete"` aus. Ein Absinken unter `max` (z. B. `setValue(80)`) schaltet `onComplete` wieder scharf.
6. **Dynamische `max`-Verkleinerung:** Wenn `value` gleich `60` ist und `max` von `100` auf `50` geändert wird, wird `clamped` zu `50`, `state` wechselt zu `"complete"` und `onComplete` feuert einmal.
7. **Warnung bei fehlendem barrierefreiem Namen:** Im DOM-Attach- / Dev-Modus wird `devWarn` ausgegeben, wenn `[role="progressbar"]` weder `aria-label`, `aria-labelledby` noch `title` besitzt.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** Root-`<div role="progressbar">` mit den gemeinsamen Wert-/Zustands-ARIA- und `data-*`-Attributen sowie den CSS-Variablen `--progress-*` und `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** Dekoratives `<svg aria-hidden="true" focusable="false">` mit berechnetem `viewBox`.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** Hintergrund-`<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** Vordergrundbogen-`<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray` und bestimmtes `stroke-dashoffset`).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** Optionales `<span>`, verknüpft mit `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** Optionales `<span aria-hidden="true">`, das formatierten Text innerhalb oder neben dem Ring rendert.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` nutzt die Semantik von `resolveProgressSnapshot()` und `progressBarReducer` direkt wieder und ergänzt einen reinen, DOM-freien Helfer für radiale Geometrie:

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

**Geometrie-Berechnungsregeln:**

1. Standardwerte: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Validierung: Wenn `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, wird `ProgressOptionsError("INVALID_DIMENSION", ...)` geworfen.
3. Reine Mathematik (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` formatiert als `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` teilt jedes `role="progressbar"`-, `aria-value*`-, `data-state`-, `data-complete`-, `data-indeterminate`- und `--progress-*`-Attribut mit `ProgressBar` (§4.4), ändert `data-slot`-Präfixe auf `"progress-circle*"` und ergänzt:

| Teil | Attribut / CSS-Var | Wert | Bedingung |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Immer |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Immer |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Immer |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Immer |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Immer |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Nur bestimmt (bei indeterminate entfernt) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Immer |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Immer |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Immer |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Immer |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Nur bestimmt (bei indeterminate **weggelassen**) |

> **Hinweis zu React-SVG-Attributen:** `packages/core/src/contract.ts` enthält `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray` und `stroke-dashoffset -> strokeDashoffset` in `REACT_PROP_NAMES`, sodass `toReactProps()` die Ausgabe der DOM-Prop-Getter sauber ohne React-DOM-Attributwarnungen konvertiert.

### 5.5 `ProgressCircle` Edge Cases

1. **Ungültige Dimensionen:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (was einen Radius von null oder negativ ergeben würde) oder `NaN`/`Infinity`-Dimensionen werfen `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Kompakte Größen:** `size: 16, strokeWidth: 2` ergibt sauber `center: 8`, `radius: 7`, `circumference: 43.9823` für Inline-Button-/Badge-Spinner.
3. **Indeterminate-Dash-Behandlung:** Da `stroke-dashoffset` im Indeterminate-Modus weggelassen wird, können CSS-Animationen des Verbrauchers `stroke-dashoffset` und `transform: rotate(...)` frei animieren, ohne mit Inline-SVG-Attributen zu kollidieren.
4. **Grenzverhältnisse:** `ratio = 0` ergibt `strokeDashoffset = circumference` (leerer Bogen); `ratio = 1` ergibt `strokeDashoffset = 0` (voller Ring).
5. **Dynamische Größen-/Stärkenaktualisierung:** Das Ändern von `size` oder `strokeWidth` im laufenden Betrieb aktualisiert Geometrie und CSS-Variablen sofort, während aktueller Fortschrittswert, Abschlussstatus und `onComplete`-Zustand erhalten bleiben.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** Root-Container `<div>` mit Schrittzustand, Ausrichtung, linearen Regeln und Steuerungs-Callbacks.
- **`StepperList` (`data-slot="stepper-list"`):** Semantische geordnete Liste `<ol>` mit `createRovingFocus`-Tastaturverwaltung.
- **`StepperStep` (`data-slot="stepper-step"`):** Listenelement `<li>`, das einen Schritt repräsentiert (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** Interaktiver `<button type="button">` in `StepperStep` (`aria-current="step"` wenn aktiv, `aria-invalid="true"` bei Fehler, `disabled` wenn deaktiviert, `aria-disabled="true"` wenn linear gesperrt).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** Visueller Schrittmarker `<span aria-hidden="true">`, der `data-state` und `data-step-index` seines Schritts widerspiegelt.
- **`StepperTitle` (`data-slot="stepper-title"`):** Schrittüberschrift `<span>`, deren `id` das `aria-labelledby` von `StepperContent` speist.
- **`StepperDescription` (`data-slot="stepper-description"`):** Optionaler sekundärer Hilfetext `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`):** Dekorativer Verbinder `<div aria-hidden="true">` zwischen Schritt `i` und Schritt `i + 1`, der den Fortschrittsstatus widerspiegelt.
- **`StepperContent` (`data-slot="stepper-content"`):** Optionales Panel `<div role="region">`, über `aria-labelledby` / `aria-controls` für Schritt `index` verknüpft.
- **Steuerungs-Trigger (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** Optionale `<button type="button">`-Elemente, verknüpft mit `next()`, `prev()` und `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Jeder Schritt wird zu einem primären `StepStatus` und orthogonalen booleschen Flags aufgelöst:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Deterministische Priorität (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** Wenn `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** Sonst wenn `step.error === true` -> `"error"`. *(Wenn `index === activeStep`, bleiben `aria-current="step"` und `data-active=""` orthogonal neben `data-state="error"`, `data-error=""` und `aria-invalid="true"` vorhanden, sodass Verbraucher einen aktiven Schritt mit aktuellen Validierungsfehlern gestalten können.)*
3. **Active:** Sonst wenn `index === activeStep` -> `"active"`.
4. **Completed:** Sonst wenn `step.completed === true` (oder `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** Andernfalls -> `"upcoming"`.

**Verbinderableitung (`resolveSeparatorStatus(index, stepStatuses)` für den Verbinder nach Schritt `index`, `0 <= index < count - 1`):**

- Wenn `stepStatuses[index] === "error"` -> `"error"`
- Sonst wenn `stepStatuses[index] === "completed"` -> `"completed"`
- Sonst wenn `stepStatuses[index] === "active"` -> `"active"`
- Sonst wenn `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- Andernfalls -> `"upcoming"`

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

**Übergangsalgorithmen:**

1. **`canGoTo(targetIndex)`:**
   - Muss `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length` erfüllen.
   - Muss `!state.disabled && !steps[targetIndex].disabled` erfüllen.
   - Wenn `linear === false`: gibt `true` für jeden nicht deaktivierten Schritt zurück.
   - Wenn `linear === true`:
     - **Rückwärtsnavigation** (`targetIndex <= activeStep`) ist erlaubt, sofern `targetIndex` nicht deaktiviert ist.
     - **Vorwärtsnavigation** (`targetIndex > activeStep`) erfordert, dass jeder Zwischenschritt `k` (`0 <= k < targetIndex`), der `!steps[k].disabled && !steps[k].optional` ist, `isStepCompleted(k) && !steps[k].error` erfüllt.
2. **`next()`:**
   - Keine Aktion bei `state.disabled`, `steps.length === 0` oder `activeStep >= steps.length` (bereits abgeschlossen).
   - Wenn `linear === true && steps[activeStep]?.error === true`: blockiert (keine Aktion).
   - Wenn `completeOnNext !== false`, wird `activeStep` als abgeschlossen markiert.
   - Durchsucht `i = activeStep + 1 .. steps.length - 1` nach dem ersten `!steps[i].disabled`.
   - Falls gefunden: setzt `activeStep = i` und löst `onActiveStepChange(i, details)` aus.
   - Falls nicht gefunden (letzter aktivierter Schritt abgeschlossen): setzt `activeStep = steps.length` (`isComplete = true`), löst `onActiveStepChange(steps.length, details)` aus und löst `onComplete(details)` aus.
3. **`prev()`:**
   - Keine Aktion bei `state.disabled` oder `steps.length === 0`.
   - Durchsucht rückwärts von `Math.min(activeStep, steps.length) - 1` bis `0` nach dem nächsten `!steps[i].disabled`.
   - Falls gefunden: setzt `activeStep = i` und löst `onActiveStepChange(i, details)` aus.
   - Falls keiner existiert: keine Aktion (`canPrev === false`).
4. **`goTo(index)`:**
   - Wenn `!Number.isInteger(index) || index < 0 || index >= steps.length`: gibt `devWarn` aus und kehrt ohne Zustandsänderung zurück.
   - Wenn `!canGoTo(index)` (deaktiviert oder linear gesperrt): kehrt ohne Zustandsänderung und ohne Aufruf von `onActiveStepChange` zurück.
   - Andernfalls wird `activeStep = index` aktualisiert und `onActiveStepChange(index, details)` aufgerufen.
5. **`reset()`:**
   - Stellt die Flags `completed`, `error` und `disabled` auf die ursprünglichen Werte der `steps`-Deskriptoren wieder her.
   - Löst `initialStep` auf den ersten nicht deaktivierten Index `>= defaultActiveStep` auf (oder `-1`, falls alle deaktiviert sind).
   - Ruft `onActiveStepChange(initialStep, details)` auf, wenn `activeStep !== initialStep`, und ruft `onReset?.()` auf.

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

`Stepper` delegiert Roving Focus an `createRovingFocus` aus `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **An `createRovingFocus` übergebene Konfiguration:**
  - `container`: das `<ol>`-Element `[data-slot="stepper-list"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: gibt verbundene `<button>`-Elemente `[data-slot="stepper-trigger"]` sortiert nach visueller DOM-Reihenfolge zurück (`compareDocumentPosition`, entsprechend `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Überspringt explizit deaktivierte Schritte sauber, während linear gesperrte kommende Schritte erreichbar bleiben, sodass Tastatur-/Screenreader-Nutzende kommende Schrittbeschriftungen prüfen und `aria-disabled="true"` hören können.)*

| Taste | Ausrichtung | Verhalten |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Beide | Betritt/verlässt die Schrittliste über den einzelnen `tabindex="0"`-Trigger (bevorzugt den aktiven Trigger, falls aktiviert; sonst den ersten aktivierten Trigger). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Verschiebt den Fokus zum nächsten/vorherigen nicht deaktivierten Trigger (automatisch umgekehrt, wenn `dir` gleich `"rtl"` oder berechnetes CSS `direction === "rtl"` ist). **Navigiert `activeStep` NICHT automatisch** (manuelle Aktivierung). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Verschiebt den Fokus zum nächsten/vorherigen nicht deaktivierten Trigger und überspringt deaktivierte Schritte. Respektiert `wrap`. |
| `Home` / `End` | Beide | Springt mit dem Fokus zum ersten / letzten nicht deaktivierten Trigger. |
| `Enter` / `Space` | Beide | Aktiviert `goTo(index)` für den fokussierten Trigger (unter Berücksichtigung von `linear`, `disabled`, `!event.repeat` und `!isImeComposing(event)`). Verhindert Standard-Scrollen bei `Space` und doppelte native `<button>`-Klicksynthese bei `Enter`/`Space`. |
| Beliebige Pfeiltaste / `Home` / `End` | Verschachtelter Stepper | `Stepper` ignoriert Events, deren Ziel zu einem verschachtelten Nachkommen `[data-slot="stepper"]` gehört (und ruft bei Verarbeitung `stopPropagation()` auf), wodurch äußere Stepper daran gehindert werden, innere Navigation abzufangen. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Element | Attribut | Wert | Bedingung |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Immer |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Immer |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | Vorhanden wenn `true` (sonst weggelassen) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Immer (gerendert auf `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Immer (gerendert auf `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Immer |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Immer |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | Vorhanden, wenn jeweilige Bedingung `true` ist |
| `StepperTrigger` | `type` | `"button"` | Immer |
| `StepperTrigger` | `aria-current` | `"step"` | Wenn `index === activeStep && !step.disabled` (sonst weggelassen) |
| `StepperTrigger` | `aria-invalid` | `"true"` | Wenn `step.error === true` (sonst weggelassen) |
| `StepperTrigger` | `disabled` | `true` / `""` | Wenn `stepper.disabled \|\| step.disabled` (sonst weggelassen) |
| `StepperTrigger` | `aria-disabled` | `"true"` | Wenn linear gesperrt (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Verwaltet durch `createRovingFocus`, wenn `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / Achse | Immer |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Vorübergehendes Nicht-Touch-Hover / aktiver Druck / Tastaturfokus-Modalität |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Immer |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / Achse | Immer (für `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | Immer; `hidden` / `data-active` gesteuert durch `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Immer |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Immer |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Immer |

### 6.7 `Stepper` Edge Cases

1. **Leere Schritte (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` sind sichere No-Ops ohne Fehlerauslösung.
2. **Alle Schritte deaktiviert:** `activeStep = -1`, `createRovingFocus` gibt `activeIndex = -1` zurück und setzt `tabindex="-1"` sauber auf alle Trigger ohne Fehlerauslösung.
3. **Anfänglicher `defaultActiveStep` zeigt auf deaktivierten Schritt:** Unkontrollierte Initialisierung gibt `devWarn` aus und wählt den ersten nicht deaktivierten Schritt `>= defaultActiveStep` (Umbruch zum ersten aktivierten Schritt, falls keiner folgt).
4. **Aktiver Schritt wird dynamisch deaktiviert:** `resolveStepStatus` gibt `"disabled"` zurück; `next()`/`prev()` suchen von `activeStep` aus nach außen zum nächsten aktivierten Schritt, und `rovingFocus.refresh()` verschiebt `tabindex="0"` zum nächsten aktivierten Trigger.
5. **Dynamische Verringerung der Schrittanzahl:** Wenn `steps.length` schrumpft, sodass `activeStep >= steps.length`, begrenzt der unkontrollierte Modus auf den letzten aktivierten Schritt (oder `-1` bei leerer Liste), während der kontrollierte Modus `devWarn` ausgibt, wenn `activeStep > nextLength`.
6. **Optionale Schritte im linearen Modus:** Schritte mit `optional: true` blockieren `canGoTo(laterIndex)` im Modus `linear: true` nicht, selbst wenn `completed === false`.
7. **Fehler auf aktivem Schritt im linearen Modus:** `next()` wird blockiert, solange `steps[activeStep].error === true`, während `prev()` aktiviert bleibt, sodass Nutzende rückwärts navigieren können, um frühere Eingaben zu korrigieren.
8. **Kontrollierte Ablehnung:** Wenn kontrolliertes `activeStep` unverändert bleibt, sobald `onActiveStepChange` ausgelöst wird, spiegelt der Controller-Zustand strikt die kontrollierte `activeStep`-Prop wider.
9. **Verhinderung von Doppel-Toggle / Doppel-Vorrücken:** `Enter`-`keydown` und `Space`-`keyup` rufen `event.preventDefault()` auf `<button type="button">`-Triggern auf, sodass Browser niemals einen zweiten synthetischen `click` auslösen.

---

## 7. Cross-Framework Adapter API Surface

Alle Adapter umschließen `@zealakit/progress` und bieten idiomatische Muster entsprechend `disclosure`, `pattern-input` und `omniselect`:

| Paket | Öffentliche Exports | Zustands- / Modellbindung |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, alle `get*Props()`-Getter, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | Beobachtbarer `Store<S>` + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Imperative Methoden + deklaratives Markup `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | Kontrollierte/unkontrollierte React-Props (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, Kontextschlüssel | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + `*Change`-Emits (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, Kontext-Helfer | Svelte-5-Runen mit `$bindable()`-Props (`bind:value`, `bind:activeStep`) + `on*Change`-Callbacks |

---

## 8. Master `data-*` & CSS Custom Property Contract

Jede Konstante unten ist einmalig in `packages/core/src/attributes/names.ts` definiert (entsprechend `notice/packages/core/src/attributes/names.ts`):

| Attribut / Variable | Werte | Elemente | Zweck |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | Alle Teile | Stabiler Styling- & E2E-Selektor-Hook |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Root, Track, Indicator, Step, Trigger, Separator, Content | Primärer visueller Zustandsselektor |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Layout- & Tastaturachsen-Hook |
| `data-complete` | `""` (vorhanden wenn `true`, sonst weggelassen) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Abschluss-Styling-Hook |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Indeterminate-Styling-Hook |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Orthogonale Schrittzustands-Selektoren |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Nicht-Touch-Hover, aktiver Druck und `@zealakit/ui-engine`-Modalitäts-Fokusring |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Numerische Strings / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Headless-CSS-Berechnungen für Breite/Skalierung/Label |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / numerische Strings | `ProgressCircle`, `ProgressCircleIndicator` | Headless-SVG-Ringgrößen- & Dash-Animations-Hooks |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (typisierte `Error`-Unterklasse in `packages/core/src/shared/errors.ts` mit `readonly code: ProgressErrorCode`, entsprechend `pattern-input`):
   - `"INVALID_RANGE"`: `min` oder `max` ist nicht endlich, oder `min >= max`.
   - `"INVALID_DIMENSION"`: `ProgressCircle` `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` oder nicht endlich.
   - `"INVALID_ORIENTATION"`: `Stepper` `orientation` ist weder `"horizontal"`, `"vertical"` noch `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` oder `defaultActiveStep` ist negativ oder keine ganze Zahl.
   - `"INVALID_LINEAR_CONFIG"`: Nicht-boolesches `linear`, `wrap` oder `completeOnNext`.
2. **Nicht-fatale Dev-Warnungen (`devWarn`, begrenzt auf `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` erhält `NaN`- oder `±Infinity`-Werte.
   - Wechsel zwischen kontrollierten (`!== undefined`) und unkontrollierten (`undefined`) Props mitten im Lebenszyklus (`createControllable`).
   - Aufruf von `stepper.goTo(index)` mit einem Index außerhalb der Grenzen oder keiner ganzen Zahl.
   - Initialisierung von `Stepper` mit `defaultActiveStep`, der auf einen deaktivierten Schritt zeigt.
   - Doppelte `id`-Werte über `StepDescriptor`-Einträge hinweg.
   - Fehlender barrierefreier Name (`!aria-label && !aria-labelledby && !title`) auf `[role="progressbar"]` oder leeres Label auf `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Schicht | Runner & Umgebung | Umfang |
| --- | --- | --- |
| **Pure-Core-Unit-Tests** | `node --test packages/core/tests/*.test.ts` (kein DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/Clamping, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, Reducer, Prop-Getter, `ProgressOptionsError`. |
| **Core-DOM-Attach-Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (`createRovingFocus`-Integration, RTL-Pfeile, Überspringen deaktivierter Schritte, IME-Kompositionsschutz, `data-focus-visible`, sicheres `style.setProperty()`). |
| **Adapter-Paritätstests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` gegen gebautes `dist/` | Testing Library React, `@vue/test-utils`, Svelte-5-Mount-/Bind-Tests, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Gemeinsame Konformitätsmatrizen (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100 % Abdeckung über 4 Adapter), `hydration-matrix.json` (SSR-HTML -> Client-Hydration ohne Abweichung), `nesting-matrix.json` (Isolation verschachtelter `Stepper`). |
| **Barrierefreiheits-Audit** | `axe-core` innerhalb der Adapter-Tests + Playwright E2E | 0 Verstöße in allen Zuständen (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manuelle Assistive-Tech-Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verifizierung von `role="progressbar"`-Ansagen (weggelassenes `aria-valuenow` bei indeterminate, Meilenstein-Drosselung), `aria-current="step"`, `aria-invalid` und `Stepper`-Pfeilfokusbewegung ohne versehentliche Schrittwechsel. |

### 10.2 Repository Gate Commands (`pnpm check`)

Spiegelt `disclosure/package.json` und `ui-engine/package.json` wider:

1. `pnpm build` (`tsc` für core/vanilla/react/vue; `svelte-package` für svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: Peer-only `@zealakit/ui-engine`, keine doppelten Live-Regionen oder globalen Register)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` abwesend in `exports` und `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Thema | Schwester-Referenz |
| --- | --- |
| 5-Paket-Monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, `pnpm check`-Gates | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| `@zealakit/ui-engine`-Peer-Vertrag (`^1.0.0-beta.3`, nur öffentliche Entries) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.de-DE.md) |
| Roving Focus, IME-Guard, Primary Pointer, Announcer, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Reiner Core + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| Einzige Wahrheitsquelle für `data-*` / CSS-Variablen & `boolAttr`- / `round`-Helfer | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Adapter-Konventionen (React Compound, Vue TS-only `defineComponent` + `h()`, Svelte-5-Runen, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Veröffentlichung des Core-Pakets vs. Vendoring:** Diese Spezifikation hält `@zealakit/progress` veröffentlicht (`"private": false`) und über `peerDependencies: { "@zealakit/progress": "workspace:^" }` referenziert, entsprechend `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` und `chrono/packages/core/package.json`. Falls privates Vendoring in `dist/vendor/core` (wie in `disclosure/.agents/AGENTS.md` beschrieben) bevorzugt wird, vor Phase 3 `"private": true` in `packages/core/package.json` setzen und `scripts/vendor-core.mjs` hinzufügen.
2. **Optionsname von `ProgressCircle`:** `strokeWidth` (Standard `4`) ist passend zu SVG `stroke-width` und `--progress-circle-stroke-width` spezifiziert; bestätigen, ob zusätzlich ein Alias `thickness` unterstützt werden soll.
3. **`Stepper`-Abschluss-Sentinel (`activeStep === stepCount`):** Bestätigen, ob der Abschluss des letzten aktivierten Schritts über `next()` `activeStep` auf `stepCount` vorrücken soll (mit `isComplete = true`) oder `activeStep` bei `stepCount - 1` mit einem separaten `completed`-Zustandsflag begrenzen soll.
4. **`Stepper`-Standard-`wrap` & Fokussierbarkeit bei linearer Sperre:** Standard `wrap: false` für sequenzielle Workflows sowie die Beibehaltung der Fokussierbarkeit linear gesperrter kommender Trigger mit `aria-disabled="true"` (nur explizit `disabled`-Trigger werden in `createRovingFocus` übersprungen) bestätigen.
