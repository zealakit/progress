# Technical & Behavioral Specification — `@zealakit/progress`

Esta especificación define la arquitectura, los contratos de dependencias, las matemáticas de normalización de valores, los helpers de geometría radial, las máquinas de estados, las APIs de props/eventos, las reglas de accesibilidad, los contratos `data-*` y de propiedades personalizadas CSS, los casos límite y el plan de verificación para el monorepo Zealakit `progress` (`@zealakit/progress` y sus adaptadores Vanilla, React, Vue y Svelte).

Cada convención de directorio, regla de TypeScript, formato de atributo e integración con `@zealakit/ui-engine` se basa en los paquetes hermanos existentes en el espacio de trabajo.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Refleja la estructura de 5 paquetes utilizada en `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` y `toggle`:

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

Todos los nombres de archivo y carpetas siguen estrictamente `kebab-case` (`X30`, verificado por `check-file-names.mjs`). Los archivos de componentes Svelte también usan `kebab-case.svelte` (coincidiendo con `disclosure/packages/svelte/src/`).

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
Refleja `disclosure/packages/vue/src/`: **estrictamente archivos TypeScript (`defineComponent` + `h()`), cero SFC `.vue`**.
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
Refleja `disclosure/packages/svelte/src/`: runas de Svelte 5 (``$props``, ``$bindable``, ``$state``, ``$derived``) compiladas mediante `svelte-package -i src -o dist`.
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

| Paquete | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Todos los paquetes establecen `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, y declaran `@zealakit/ui-engine` (`^1.0.0-beta.2`) y `happy-dom` (`^21.0.4`) en `devDependencies` para compilación y pruebas.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` importa **únicamente** desde puntos de entrada públicos de `@zealakit/ui-engine` (verificado contra `ui-engine/package.json` y `ui-engine/src/`). Nunca se utiliza `@zealakit/ui-engine/internal`, manteniendo el rango peer `^1.0.0-beta.2` (`X23`).

| Punto de entrada | Símbolos importados | Usado por | Propósito |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adaptador Vanilla / DOM binders | Genera IDs únicos por página (`"zealakit-progress-<n>"`) para `aria-labelledby`, `aria-controls` y el emparejamiento `StepperTrigger`/`StepperContent` cuando no se suministra `useId()` del framework ni `id` del consumidor |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Emite actualizaciones opcionales de hitos/finalización/estado de pasos a través de la única live region global de la página (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Mueve el foco de forma segura cuando se solicitan actualizaciones programáticas o imperativas del foco de paso |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Rastrea la modalidad `"keyboard"` frente a `"pointer"` para controlar `data-focus-visible` de forma consistente en `StepperTrigger` y los disparadores de control |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Gestiona la navegación con teclas de flecha, inversión RTL `dir`, `Home`/`End`, `wrap`, omisión de pasos deshabilitados y una única parada de tabulación roving `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adaptadores | Evita procesar `Enter`/`Space`/flechas mientras hay una sesión activa de composición IME |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adaptadores | Filtra botones de ratón no primarios (`event.button !== 0`) y punteros secundarios en `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Cero estilos visuales (`BR-ARC-04`):** Ni `@zealakit/progress` ni ningún adaptador incluye archivos `.css`, tokens de tema, reglas de color, iconos SVG ni animaciones `@keyframes`. Todo el renderizado visual se controla externamente mediante `data-slot`, `data-state`, `data-orientation`, atributos booleanos `data-*` y propiedades personalizadas CSS `--progress-*` / `--progress-circle-*`.
2. **Propagación segura de propiedades personalizadas CSS (cero sinks `NS3`):**
   - Los adaptadores de framework (React, Vue, Svelte) devuelven un objeto `style` tipado que contiene solo propiedades personalizadas `--progress-*` / `--progress-circle-*` y combinan el `style` proporcionado por el consumidor después de las variables del motor para que las sobreescrituras del consumidor siempre prevalezcan.
   - Los helpers privados de Vanilla / DOM attach escriben variables CSS exclusivamente mediante `element.style.setProperty(name, value)` y las eliminan mediante `element.style.removeProperty(name)` (nunca `setAttribute("style", ...)` ni `.style.cssText = ...`, cumpliendo `check:html-sinks` / `NS3`).
3. **Núcleo puro y aislamiento DOM privado (`NQ6`):**
   - `packages/core/src/index.ts` debe compilar limpiamente bajo `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, excluyendo `src/dom` y `src/attach`).
   - `"exports"` de `packages/core/package.json` expone `.`, `./attach` y `./package.json`; `src/dom/` nunca se exporta ni se incluye en `files`.
   - Los adaptadores nunca crean regiones `aria-live` propias (`NQ2`) ni registros `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

Tanto `ProgressBar` como `ProgressCircle` comparten un único motor determinista de normalización de valores, derivación de estado y anuncios de hitos.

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

**Reglas deterministas de normalización:**

1. **Validación de rango (`resolveRange`):**
   - `min` tiene como valor predeterminado `0`; `max` tiene como valor predeterminado `100`.
   - Si `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, lanza `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **Comprobación de estado indeterminado:**
   - Si `indeterminate === true || value === null || value === undefined`, devuelve `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **Endurecimiento ante `value` no finito:**
   - Si `Number.isNaN(value)`: emite `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) y devuelve la instantánea indeterminada para que ni `aria-valuenow` ni `--progress-percentage` emitan nunca `NaN`.
   - Si `value === Infinity`: emite `devWarn` y acota a `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - Si `value === -Infinity`: emite `devWarn` y acota a `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Acotación finita y precisión:**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (p. ej., `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (p. ej., `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Nota: `value === 0` (o `value === min`) se resuelve estrictamente como `state: "loading"`, `ratio: 0`, `percentage: 0` (nunca `"indeterminate"`).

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

Los anuncios para lectores de pantalla son **opcionales** y se enrutan únicamente a través de `announce(message, { politeness })` de `@zealakit/ui-engine`:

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

- Cuando `announce` es `true` o un objeto, el controlador mantiene `announcedMilestones: Set<number>`:
  - Cada vez que `percentage` alcanza o supera un hito configurado `m` que aún no está en `announcedMilestones`, marca todos los hitos cruzados `<= percentage` y llama a `announce(...)` una sola vez para el hito más alto alcanzado (evitando saturar la cola en saltos grandes).
  - Si `value` vuelve a `min` (o se ejecuta `RESET`, o `state` pasa a `"indeterminate"`), limpia `announcedMilestones` para que una carga reiniciada anuncie limpiamente.
  - Nunca crea un elemento `aria-live` local (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`):** Elemento raíz `<div role="progressbar">` que posee los atributos ARIA de progreso, los atributos de estado `data-*` y las propiedades personalizadas `--progress-*` raíz.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`):** Contenedor estructural opcional `<div aria-hidden="true">` que envuelve la barra indicadora.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`):** Relleno opcional `<div aria-hidden="true">` que refleja el `data-state` actual y `--progress-percentage` / `--progress-ratio`.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`):** `<span>` / `<label>` opcional con `id` generado conectado automáticamente al `aria-labelledby` de la raíz.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`):** `<span aria-hidden="true">` opcional que muestra el texto formateado (`getValueText(snapshot)` o `"<percentage>%"`, vacío/omitido o personalizado cuando es indeterminado) sin duplicar el `aria-valuetext` raíz.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` delega la acotación de valor/rango en `resolveProgressSnapshot()` y calcula `didComplete` (`prev.state !== "complete" && next.state === "complete"`) y `didStateChange` (`prev.state !== next.state`).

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

> **Nota sobre Controlled vs. Uncontrolled:** A diferencia de los interruptores booleanos, `ProgressBar` y `ProgressCircle` suelen recibir `value={null}` intencionadamente para expresar **carga indeterminada controlada**. Por lo tanto:
> - `value !== undefined` selecciona el modo **controlado** (incluido `value={null}`).
> - `value === undefined` selecciona el modo **no controlado**, inicializado desde `defaultValue ?? (indeterminate ? null : min)`.
> - Cambiar `value` entre `undefined` y un valor definido (`number | null`) tras el montaje emite un `devWarn` mediante `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Parte | Atributo / Variable CSS | Valor | Condición |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Siempre |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Siempre |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Siempre |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Solo determinado (**omitido** cuando es indeterminado) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | Cuando se suministra `getValueText`, o `"<percentage>%"` por defecto cuando es determinado |
| `ProgressBar` | `aria-labelledby` | `labelId` | Cuando `ProgressBarLabel` está montado o se suministra `labelId` (y sin `aria-label` explícito) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Siempre |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Siempre |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Solo determinado (omitido cuando es indeterminado) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Siempre |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Solo determinado (omitido cuando es indeterminado) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | Cuando `isComplete === true` (omitido en caso contrario) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | Cuando `isIndeterminate === true` (omitido en caso contrario) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Solo determinado (eliminado cuando es indeterminado) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Siempre |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Solo determinado (eliminado cuando es indeterminado) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (p. ej. `"42.5%"`) | Solo determinado (eliminado cuando es indeterminado) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Siempre |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Siempre |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Siempre |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Siempre |

### 4.5 `ProgressBar` Edge Cases

1. **Rangos personalizados / negativos / fraccionarios:** `min: -50, max: 50, value: 0` se resuelve limpiamente como `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` se resuelve como `ratio: 0.25`, `percentage: 25`.
2. **Límites inválidos (`min >= max` o `min`/`max` no finitos):** Lanza `ProgressOptionsError` sincrónicamente durante la resolución de opciones (`code: "INVALID_RANGE"`).
3. **Valores finitos fuera de rango:** `value < min` se acota a `min` (`0%`, `"loading"`); `value > max` se acota a `max` (`100%`, `"complete"`).
4. **Cero frente a indeterminado:** `value: 0` con los valores por defecto `min: 0, max: 100` es `"loading"` determinado (`aria-valuenow="0"`, `data-state="loading"`), nunca `"indeterminate"`.
5. **Actualizaciones redundantes en `max`:** Llamar a `setValue(100)` dos veces seguidas dispara `onComplete` solo en la transición inicial hacia `"complete"`. Bajar por debajo de `max` (p. ej., `setValue(80)`) vuelve a armar `onComplete`.
6. **Reducción dinámica de `max`:** Si `value` es `60` y `max` cambia de `100` a `50`, `clamped` pasa a `50`, `state` pasa a `"complete"` y `onComplete` se dispara una sola vez.
7. **Advertencia de nombre accesible:** En DOM attach / modo desarrollo, emite `devWarn` si `[role="progressbar"]` carece de `aria-label`, `aria-labelledby` y `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`):** Elemento raíz `<div role="progressbar">` que posee los atributos ARIA y `data-*` compartidos de valor/estado más las variables CSS `--progress-*` y `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`):** `<svg aria-hidden="true" focusable="false">` decorativo con el `viewBox` calculado.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`):** `<circle>` de fondo (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`):** `<circle>` de arco frontal (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray` y `stroke-dashoffset` en modo determinado).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`):** `<span>` opcional conectado a `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`):** `<span aria-hidden="true">` opcional que muestra texto formateado dentro o junto al anillo.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` reutiliza directamente `resolveProgressSnapshot()` y la semántica de `progressBarReducer`, añadiendo un helper puro y sin DOM de geometría radial:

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

**Reglas de cálculo geométrico:**

1. Valores predeterminados: `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Validación: si `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, lanza `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. Matemática pura (`round(..., 4)`):
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` formateado como `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` comparte todos los atributos `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate` y `--progress-*` con `ProgressBar` (§4.4), cambiando los prefijos `data-slot` a `"progress-circle*"` y añadiendo:

| Parte | Atributo / Variable CSS | Valor | Condición |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Siempre |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Siempre |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Siempre |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Siempre |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Siempre |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Solo determinado (eliminado cuando es indeterminado) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Siempre |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Siempre |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Siempre |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Siempre |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Solo determinado (**omitido** cuando es indeterminado) |

> **Nota sobre atributos SVG en React:** `packages/core/src/contract.ts` incluye `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray` y `stroke-dashoffset -> strokeDashoffset` en `REACT_PROP_NAMES` para que `toReactProps()` convierta limpiamente la salida de los prop getters DOM sin advertencias de atributos DOM de React.

### 5.5 `ProgressCircle` Edge Cases

1. **Dimensiones inválidas:** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (lo que produciría un radio nulo o negativo), o dimensiones `NaN`/`Infinity` lanzan `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Tamaños compactos:** `size: 16, strokeWidth: 2` produce limpiamente `center: 8`, `radius: 7`, `circumference: 43.9823` para spinners integrados en botones o insignias.
3. **Gestión de trazo indeterminado:** Como `stroke-dashoffset` se omite en modo indeterminado, las animaciones CSS del consumidor pueden animar libremente `stroke-dashoffset` y `transform: rotate(...)` sin entrar en conflicto con atributos SVG en línea.
4. **Ratios límite:** `ratio = 0` produce `strokeDashoffset = circumference` (arco vacío); `ratio = 1` produce `strokeDashoffset = 0` (anillo completo).
5. **Actualización dinámica de tamaño / grosor:** Cambiar `size` o `strokeWidth` en marcha actualiza inmediatamente la geometría y las variables CSS preservando el valor de progreso actual, el estado de finalización y el estado de `onComplete`.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`):** Contenedor raíz `<div>` que posee el estado de pasos, la orientación, las reglas lineales y los callbacks de control.
- **`StepperList` (`data-slot="stepper-list"`):** Lista ordenada semántica `<ol>` que aloja la gestión de teclado `createRovingFocus`.
- **`StepperStep` (`data-slot="stepper-step"`):** Elemento de lista `<li>` que representa un paso (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`):** `<button type="button">` interactivo dentro de `StepperStep` (`aria-current="step"` cuando está activo, `aria-invalid="true"` en error, `disabled` cuando está deshabilitado, `aria-disabled="true"` cuando está bloqueado linealmente).
- **`StepperIndicator` (`data-slot="stepper-indicator"`):** Marcador visual de paso `<span aria-hidden="true">` que refleja `data-state` y `data-step-index` de su paso.
- **`StepperTitle` (`data-slot="stepper-title"`):** Encabezado de paso `<span>` cuyo `id` alimenta `aria-labelledby` de `StepperContent`.
- **`StepperDescription` (`data-slot="stepper-description"`):** Texto auxiliar secundario opcional `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`):** Conector decorativo `<div aria-hidden="true">` colocado entre el paso `i` y el paso `i + 1` que refleja el estado de progresión.
- **`StepperContent` (`data-slot="stepper-content"`):** Panel opcional `<div role="region">` emparejado mediante `aria-labelledby` / `aria-controls` para el paso `index`.
- **Control Triggers (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`):** Elementos `<button type="button">` opcionales conectados a `next()`, `prev()` y `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Cada paso se resuelve en un `StepStatus` primario y banderas booleanas ortogonales:

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Precedencia determinista (`resolveStepStatus(index, snapshot)`):**

1. **Disabled:** Si `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error:** Si no, si `step.error === true` -> `"error"`. *(Si `index === activeStep`, `aria-current="step"` y `data-active=""` permanecen ortogonalmente presentes junto a `data-state="error"`, `data-error=""` y `aria-invalid="true"` para que los consumidores puedan estilizar un paso activo que actualmente tiene errores de validación.)*
3. **Active:** Si no, si `index === activeStep` -> `"active"`.
4. **Completed:** Si no, si `step.completed === true` (o `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming:** En caso contrario -> `"upcoming"`.

**Derivación del conector (`resolveSeparatorStatus(index, stepStatuses)` para el conector tras el paso `index`, `0 <= index < count - 1`):**

- Si `stepStatuses[index] === "error"` -> `"error"`
- Si no, si `stepStatuses[index] === "completed"` -> `"completed"`
- Si no, si `stepStatuses[index] === "active"` -> `"active"`
- Si no, si `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- En caso contrario -> `"upcoming"`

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

**Algoritmos de transición:**

1. **`canGoTo(targetIndex)`:**
   - Debe cumplir `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - Debe cumplir `!state.disabled && !steps[targetIndex].disabled`.
   - Si `linear === false`: devuelve `true` para todo paso no deshabilitado.
   - Si `linear === true`:
     - Retroceder (`targetIndex <= activeStep`) está permitido salvo que `targetIndex` esté deshabilitado.
     - Avanzar (`targetIndex > activeStep`) exige que cada paso intermedio `k` (`0 <= k < targetIndex`) con `!steps[k].disabled && !steps[k].optional` cumpla `isStepCompleted(k) && !steps[k].error`.
2. **`next()`:**
   - No-op si `state.disabled`, `steps.length === 0` o `activeStep >= steps.length` (ya completado).
   - Si `linear === true && steps[activeStep]?.error === true`: bloqueado (no-op).
   - Cuando `completeOnNext !== false`, marca `activeStep` como completado.
   - Recorre `i = activeStep + 1 .. steps.length - 1` buscando el primer `!steps[i].disabled`.
   - Si lo encuentra: establece `activeStep = i` y dispara `onActiveStepChange(i, details)`.
   - Si no lo encuentra (último paso habilitado finalizado): establece `activeStep = steps.length` (`isComplete = true`), dispara `onActiveStepChange(steps.length, details)` y dispara `onComplete(details)`.
3. **`prev()`:**
   - No-op si `state.disabled` o `steps.length === 0`.
   - Recorre hacia atrás desde `Math.min(activeStep, steps.length) - 1` hasta `0` buscando el `!steps[i].disabled` más cercano.
   - Si lo encuentra: establece `activeStep = i` y dispara `onActiveStepChange(i, details)`.
   - Si no existe ninguno: no-op (`canPrev === false`).
4. **`goTo(index)`:**
   - Si `!Number.isInteger(index) || index < 0 || index >= steps.length`: emite `devWarn` y retorna sin modificar el estado.
   - Si `!canGoTo(index)` (deshabilitado o bloqueado linealmente): retorna sin modificar el estado ni llamar a `onActiveStepChange`.
   - En caso contrario actualiza `activeStep = index` y llama a `onActiveStepChange(index, details)`.
5. **`reset()`:**
   - Restaura las banderas `completed`, `error` y `disabled` a los valores iniciales de los descriptores `steps`.
   - Resuelve `initialStep` al primer índice no deshabilitado `>= defaultActiveStep` (o `-1` si todos están deshabilitados).
   - Llama a `onActiveStepChange(initialStep, details)` si `activeStep !== initialStep` e invoca `onReset?.()`.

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

`Stepper` delega el roving focus a `createRovingFocus` de `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Configuración pasada a `createRovingFocus`:**
  - `container`: el elemento `<ol>` `[data-slot="stepper-list"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? false`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: devuelve los elementos `<button>` `[data-slot="stepper-trigger"]` conectados ordenados por orden visual del DOM (`compareDocumentPosition`, reflejando `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Omite limpiamente los pasos explícitamente deshabilitados mientras mantiene alcanzables los pasos futuros bloqueados linealmente para que los usuarios de teclado/lector de pantalla puedan inspeccionar las etiquetas siguientes y escuchar `aria-disabled="true"`.)*

| Tecla | Orientación | Comportamiento |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Ambas | Entra/sale de la lista de pasos a través del único disparador con `tabindex="0"` (prefiere el disparador activo si está habilitado; de lo contrario, el primer disparador habilitado). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Mueve el foco al disparador no deshabilitado siguiente/anterior (invertido automáticamente cuando `dir` es `"rtl"` o el CSS calculado `direction === "rtl"`). **NO cambia automáticamente `activeStep`** (activación manual). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Mueve el foco al disparador no deshabilitado siguiente/anterior, omitiendo los pasos deshabilitados. Respeta `wrap`. |
| `Home` / `End` | Ambas | Salta el foco al primer / último disparador no deshabilitado. |
| `Enter` / `Space` | Ambas | Activa `goTo(index)` para el disparador enfocado (respetando `linear`, `disabled`, `!event.repeat` y `!isImeComposing(event)`). Evita el desplazamiento predeterminado con `Space` y la síntesis duplicada de clic nativo en `<button>` con `Enter`/`Space`. |
| Cualquier flecha / `Home` / `End` | Stepper anidado | `Stepper` ignora eventos cuyo destino pertenezca a un descendiente anidado `[data-slot="stepper"]` (y llama a `stopPropagation()` cuando los gestiona), evitando que los steppers externos intercepten la navegación interna. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Elemento | Atributo | Valor | Condición |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Siempre |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Siempre |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | Presente cuando es `true` (omitido en caso contrario) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Siempre (renderizado en `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Siempre (renderizado en `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Siempre |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Siempre |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | Presente cuando la condición respectiva es `true` |
| `StepperTrigger` | `type` | `"button"` | Siempre |
| `StepperTrigger` | `aria-current` | `"step"` | Cuando `index === activeStep && !step.disabled` (omitido en caso contrario) |
| `StepperTrigger` | `aria-invalid` | `"true"` | Cuando `step.error === true` (omitido en caso contrario) |
| `StepperTrigger` | `disabled` | `true` / `""` | Cuando `stepper.disabled \|\| step.disabled` (omitido en caso contrario) |
| `StepperTrigger` | `aria-disabled` | `"true"` | Cuando está bloqueado linealmente (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Gestionado por `createRovingFocus` cuando `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / eje | Siempre |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Hover transitorio no táctil / pulsación activa / modalidad de foco por teclado |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Siempre |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / eje | Siempre (para `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / id del título / `StepStatus` | Siempre; `hidden` / `data-active` controlados por `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Siempre |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Siempre |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Siempre |

### 6.7 `Stepper` Edge Cases

1. **Pasos vacíos (`steps.length === 0`):** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false`; `next()`/`prev()`/`goTo()` son operaciones nulas seguras sin lanzar excepciones.
2. **Todos los pasos deshabilitados:** `activeStep = -1`, `createRovingFocus` devuelve `activeIndex = -1` y establece `tabindex="-1"` en todos los disparadores limpiamente sin lanzar excepciones.
3. **`defaultActiveStep` inicial apunta a un paso deshabilitado:** La inicialización no controlada emite `devWarn` y selecciona el primer paso no deshabilitado `>= defaultActiveStep` (volviendo al primer paso habilitado si no hay ninguno posterior).
4. **El paso activo se deshabilita dinámicamente:** `resolveStepStatus` devuelve `"disabled"`; `next()`/`prev()` buscan hacia afuera desde `activeStep` el paso habilitado más cercano, y `rovingFocus.refresh()` mueve `tabindex="0"` al siguiente disparador habilitado.
5. **Reducción dinámica del número de pasos:** Cuando `steps.length` disminuye de modo que `activeStep >= steps.length`, el modo no controlado acota al último paso habilitado (o `-1` si está vacío), mientras que el modo controlado emite `devWarn` si `activeStep > nextLength`.
6. **Pasos opcionales en modo lineal:** Los pasos con `optional: true` no bloquean `canGoTo(laterIndex)` en modo `linear: true` aunque `completed === false`.
7. **Error en el paso activo en modo lineal:** `next()` queda bloqueado mientras `steps[activeStep].error === true`, mientras que `prev()` permanece habilitado para que los usuarios puedan retroceder y corregir datos anteriores.
8. **Rechazo en modo controlado:** Si la prop controlada `activeStep` permanece fija cuando se dispara `onActiveStepChange`, el estado del controlador refleja estrictamente la prop controlada `activeStep`.
9. **Prevención de doble conmutación / doble avance:** `keydown` de `Enter` y `keyup` de `Space` llaman a `event.preventDefault()` en disparadores `<button type="button">` para que los navegadores nunca disparen un segundo `click` sintético.

---

## 7. Cross-Framework Adapter API Surface

Todos los adaptadores envuelven `@zealakit/progress` y exponen patrones idiomáticos alineados con `disclosure`, `pattern-input` y `omniselect`:

| Paquete | Exportaciones públicas | Vinculación de estado / modelo |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, todos los getters `get*Props()`, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | `Store<S>` observable + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Métodos imperativos + marcado declarativo `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | Props controladas/no controladas de React (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, claves de contexto | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + eventos `*Change` (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, helpers de contexto | Runas de Svelte 5 con props `$bindable()` (`bind:value`, `bind:activeStep`) + callbacks `on*Change` |

---

## 8. Master `data-*` & CSS Custom Property Contract

Cada constante siguiente se define una única vez en `packages/core/src/attributes/names.ts` (reflejando `notice/packages/core/src/attributes/names.ts`):

| Atributo / Variable | Valores | Elementos | Propósito |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | Todas las partes | Selector estable de estilos y pruebas E2E |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle); `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Raíz, track, indicator, step, trigger, separator, content | Selector principal de estado visual |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Selector de eje de disposición y teclado |
| `data-complete` | `""` (presente cuando es `true`, omitido en caso contrario) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Selector de estilo de finalización |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Selector de estilo indeterminado |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Selectores ortogonales de estado de paso |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Hover no táctil, pulsación activa y anillo de foco por modalidad de `@zealakit/ui-engine` |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Cadenas numéricas / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Cálculos headless de anchura/escala/etiqueta en CSS |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / cadenas numéricas | `ProgressCircle`, `ProgressCircleIndicator` | Ganchos headless de dimensionado de anillo SVG y animación de trazo |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (subclase tipada de `Error` en `packages/core/src/shared/errors.ts` con `readonly code: ProgressErrorCode`, reflejando `pattern-input`):
   - `"INVALID_RANGE"`: `min` o `max` no es finito, o `min >= max`.
   - `"INVALID_DIMENSION"`: en `ProgressCircle`, `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` o no finito.
   - `"INVALID_ORIENTATION"`: `orientation` de `Stepper` no es `"horizontal"`, `"vertical"` ni `undefined`.
   - `"INVALID_STEP_COUNT"`: `stepCount` o `defaultActiveStep` es negativo o no entero.
   - `"INVALID_LINEAR_CONFIG"`: `linear`, `wrap` o `completeOnNext` no booleano.
2. **Advertencias no fatales en desarrollo (`devWarn`, condicionadas a `process.env.NODE_ENV !== "production"`):**
   - `ProgressBar` / `ProgressCircle` recibiendo valores `NaN` o `±Infinity`.
   - Cambio entre props controladas (`!== undefined`) y no controladas (`undefined`) a mitad del ciclo de vida (`createControllable`).
   - Llamada a `stepper.goTo(index)` con índice fuera de rango o no entero.
   - Inicialización de `Stepper` con `defaultActiveStep` apuntando a un paso deshabilitado.
   - Valores `id` duplicados entre entradas de `StepDescriptor`.
   - Ausencia de nombre accesible (`!aria-label && !aria-labelledby && !title`) en `[role="progressbar"]` o etiqueta vacía en `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Capa | Ejecutor y entorno | Alcance |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (sin DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/acotación, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, reducers, prop getters, `ProgressOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (integración `createRovingFocus`, flechas RTL, omisión de deshabilitados, protección IME, `data-focus-visible`, `style.setProperty()` seguro). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` contra `dist/` compilado | Testing Library React, `@vue/test-utils`, pruebas de montaje/enlace Svelte 5, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% cubierto en los 4 adaptadores), `hydration-matrix.json` (SSR HTML -> hidratación cliente sin discrepancias), `nesting-matrix.json` (aislamiento de `Stepper` anidados). |
| **Accessibility Audit** | `axe-core` dentro de las pruebas de adaptadores + Playwright E2E | 0 violaciones en todos los estados (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verificar anuncios de `role="progressbar"` (`aria-valuenow` omitido cuando es indeterminado, limitación por hitos), `aria-current="step"`, `aria-invalid` y movimiento de foco por flechas en `Stepper` sin cambios accidentales de paso. |

### 10.2 Repository Gate Commands (`pnpm check`)

Refleja `disclosure/package.json` y `ui-engine/package.json`:

1. `pnpm build` (`tsc` para core/vanilla/react/vue; `svelte-package` para svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: `@zealakit/ui-engine` solo peer, sin live regions duplicadas ni registros globales)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` ausente de `exports` y `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Tema | Referencia hermana fundamentada |
| --- | --- |
| Monorepo de 5 paquetes, `oxlint`/`oxfmt`, `tsconfig.base.json`, puertas `pnpm check` | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| Contrato peer de `@zealakit/ui-engine` (`^1.0.0-beta.2`, solo entradas públicas) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.es-ES.md) |
| Roving focus, protección IME, puntero primario, anunciador, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Núcleo puro + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| Fuente única de verdad para `data-*` / variables CSS y helpers `boolAttr` / `round` | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Convenciones de adaptadores (React compuesto, Vue solo TS `defineComponent` + `h()`, runas Svelte 5, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Publicación vs. vendoring del paquete Core:** Esta especificación mantiene `@zealakit/progress` publicado (`"private": false`) y referenciado mediante `peerDependencies: { "@zealakit/progress": "workspace:^" }`, coincidiendo con `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` y `chrono/packages/core/package.json`. Si se prefiere el vendoring privado en `dist/vendor/core` (como se describe en `disclosure/.agents/AGENTS.md`), actualice `packages/core/package.json` a `"private": true` y añada `scripts/vendor-core.mjs` antes de la Fase 3.
2. **Nombre de opción de `ProgressCircle`:** Se especifica `strokeWidth` (por defecto `4`) para coincidir con SVG `stroke-width` y `--progress-circle-stroke-width`; confirmar si también debe admitirse un alias `thickness`.
3. **Centinela de finalización de `Stepper` (`activeStep === stepCount`):** Confirmar si completar el último paso habilitado mediante `next()` debe avanzar `activeStep` hasta `stepCount` (con `isComplete = true`) o acotar `activeStep` en `stepCount - 1` con una bandera de estado `completed` independiente.
4. **`wrap` predeterminado de `Stepper` y focalizabilidad con bloqueo lineal:** Confirmar `wrap: false` por defecto para flujos secuenciales y mantener los disparadores futuros bloqueados linealmente focalizables con `aria-disabled="true"` (omitiendo solo disparadores explícitamente `disabled` en `createRovingFocus`).
