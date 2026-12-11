# Technical & Behavioral Specification — `@zealakit/progress`

Cette spécification définit l'architecture, les contrats de dépendances, les calculs de normalisation de valeur, les assistants de géométrie radiale, les machines à états, les API de props/événements, les règles d'accessibilité, les contrats `data-*` et de propriétés personnalisées CSS, les cas limites et le plan de vérification pour le monorepo Zealakit `progress` (`@zealakit/progress` ainsi que ses adaptateurs Vanilla, React, Vue et Svelte).

Chaque convention de répertoire, règle TypeScript, format d'attribut et intégration `@zealakit/ui-engine` repose sur les paquets frères existants dans l'espace de travail.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Reproduit l'organisation en 5 paquets utilisée dans `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` et `toggle` :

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

Tous les noms de fichiers et de dossiers respectent strictement le format `kebab-case` (`X30`, vérifié par `check-file-names.mjs`). Les fichiers de composants Svelte utilisent également `kebab-case.svelte` (conformément à `disclosure/packages/svelte/src/`).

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
Reproduit `disclosure/packages/vue/src/` : **strictement des fichiers TypeScript (`defineComponent` + `h()`), zéro SFC `.vue`**.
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
Reproduit `disclosure/packages/svelte/src/` : runes Svelte 5 (``$props``, ``$bindable``, ``$state``, ``$derived``) compilées via `svelte-package -i src -o dist`.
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

| Paquet | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/progress` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-vanilla` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/progress-react` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/progress-vue` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/progress-svelte` | `false` | `{}` | `@zealakit/progress`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Tous les paquets définissent `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, et déclarent `@zealakit/ui-engine` (`^1.0.0-beta.3`) et `happy-dom` (`^21.0.4`) dans `devDependencies` pour le build et les tests.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`progress` importe **uniquement** depuis les points d'entrée publics de `@zealakit/ui-engine` (vérifié par rapport à `ui-engine/package.json` et `ui-engine/src/`). `@zealakit/ui-engine/internal` n'est **jamais** utilisé, ce qui maintient la plage peer à `^1.0.0-beta.3` (`X23`).

| Point d'entrée | Symboles importés | Utilisé par | Objectif |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adaptateur Vanilla / lieurs DOM | Génère des identifiants uniques dans la page (`"zealakit-progress-<n>"`) pour `aria-labelledby`, `aria-controls` et l'appairage `StepperTrigger`/`StepperContent` lorsqu'aucun `useId()` de framework ni `id` consommateur n'est fourni |
| `@zealakit/ui-engine` | `announce`, `clearAnnouncements`, `type Politeness`, `type AnnounceOptions` | `ProgressBar`, `ProgressCircle`, `Stepper` | Émet des mises à jour optionnelles de jalon/achèvement/statut d'étape via l'unique région live à l'échelle de la page (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `dom/attach-stepper.ts` | Déplace le focus de manière sûre lorsque des mises à jour programmatiques ou impératives du focus d'étape sont demandées |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-stepper.ts` | Suit la modalité `"keyboard"` par rapport à `"pointer"` afin de piloter `data-focus-visible` de manière cohérente sur `StepperTrigger` et les déclencheurs de contrôle |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-stepper.ts` | Gère la navigation par touches fléchées, l'inversion RTL `dir`, `Home`/`End`, `wrap`, le saut des étapes désactivées et l'unique arrêt de tabulation itinérant `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-stepper.ts`, adaptateurs | Empêche le traitement de `Enter`/`Space`/flèches pendant qu'une session de composition IME est active |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-stepper.ts`, adaptateurs | Filtre les boutons de souris non principaux (`event.button !== 0`) et les pointeurs secondaires lors de `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Zéro style visuel (`BR-ARC-04`) :** Ni `@zealakit/progress` ni aucun adaptateur ne livre de fichiers `.css`, de jetons de thème, de règles de couleur, d'icônes SVG ou d'animations `@keyframes`. Tout le rendu visuel est piloté en externe via `data-slot`, `data-state`, `data-orientation`, des attributs booléens `data-*` et des propriétés personnalisées CSS `--progress-*` / `--progress-circle-*`.
2. **Propagation sûre des propriétés personnalisées CSS (zéro puits `NS3`) :**
   - Les adaptateurs de framework (React, Vue, Svelte) renvoient un objet `style` typé contenant uniquement les propriétés personnalisées `--progress-*` / `--progress-circle-*` et fusionnent le `style` fourni par le consommateur après les variables du moteur afin que les surcharges consommateur l'emportent toujours.
   - Les assistants Vanilla / d'attachement DOM privés écrivent les variables CSS exclusivement via `element.style.setProperty(name, value)` et les suppriment via `element.style.removeProperty(name)` (jamais `setAttribute("style", ...)` ni `.style.cssText = ...`, satisfaisant `check:html-sinks` / `NS3`).
3. **Isolation du noyau pur et du DOM privé (`NQ6`) :**
   - `packages/core/src/index.ts` doit compiler sans erreur sous `tsconfig.pure.json` (`"lib": ["ES2022"]`, `"types": []`, en excluant `src/dom` et `src/attach`).
   - `"exports"` dans `packages/core/package.json` expose `.`, `./attach` et `./package.json` ; `src/dom/` n'est jamais exporté ni listé dans `files`.
   - Les adaptateurs ne créent jamais de régions `aria-live` personnalisées (`NQ2`) ni de registres `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Shared Progress Value Model (`packages/core/src/shared/progress-value.ts`)

`ProgressBar` et `ProgressCircle` partagent un même moteur déterministe de normalisation de valeur, de dérivation d'état et d'annonce de jalons.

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

**Règles de normalisation déterministes :**

1. **Validation de plage (`resolveRange`) :**
   - `min` vaut `0` par défaut ; `max` vaut `100` par défaut.
   - Si `!Number.isFinite(min) || !Number.isFinite(max) || min >= max`, lever `ProgressOptionsError("INVALID_RANGE", ...)`.
2. **Vérification indéterminée :**
   - Si `indeterminate === true || value === null || value === undefined`, renvoyer `{ value: null, min, max, ratio: null, percentage: null, state: "indeterminate", isComplete: false, isIndeterminate: true }`.
3. **Durcissement des `value` non finies :**
   - Si `Number.isNaN(value)` : émettre `devWarn` (`"Progress received NaN value; falling back to indeterminate."`) et renvoyer l'instantané indéterminé afin que ni `aria-valuenow` ni `--progress-percentage` n'émette jamais `NaN`.
   - Si `value === Infinity` : émettre `devWarn` et borner à `max` (`ratio: 1`, `percentage: 100`, `state: "complete"`).
   - Si `value === -Infinity` : émettre `devWarn` et borner à `min` (`ratio: 0`, `percentage: 0`, `state: "loading"`).
4. **Bornage fini et précision :**
   - `clamped = Math.min(max, Math.max(min, value))`
   - `rawRatio = (clamped - min) / (max - min)`
   - `ratio = round(rawRatio, 4)` (ex. `0.3333`)
   - `percentage = round(rawRatio * 100, 2)` (ex. `33.33`)
   - `isComplete = clamped >= max`
   - `state = isComplete ? "complete" : "loading"`
   - Remarque : `value === 0` (ou `value === min`) se résout strictement en `state: "loading"`, `ratio: 0`, `percentage: 0` (jamais `"indeterminate"`).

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

Les annonces aux lecteurs d'écran sont **optionnelles (opt-in)** et routées uniquement via `announce(message, { politeness })` de `@zealakit/ui-engine` :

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

- Lorsque `announce` vaut `true` ou un objet, le contrôleur suit `announcedMilestones: Set<number>` :
  - Chaque fois que `percentage` franchit ou atteint un jalon configuré `m` pas encore présent dans `announcedMilestones`, marquer tous les jalons franchis `<= percentage` et appeler `announce(...)` une seule fois pour le plus haut jalon franchi (évitant la saturation de la file lors de grands sauts).
  - Si `value` redescend à `min` (ou si `RESET` s'exécute, ou si `state` passe à `"indeterminate"`), vider `announcedMilestones` afin qu'un téléversement redémarré annonce proprement.
  - Ne jamais créer d'élément `aria-live` local (`NQ2`).

---

## 4. Component Specification: `ProgressBar`

### 4.1 Anatomy & DOM Elements

- **`ProgressBar` (`data-slot="progress-bar"`) :** Élément racine `<div role="progressbar">` portant les attributs ARIA de progression, les attributs d'état `data-*` et les propriétés personnalisées racine `--progress-*`.
- **`ProgressBarTrack` (`data-slot="progress-bar-track"`) :** Conteneur structurel optionnel `<div aria-hidden="true">` enveloppant la barre d'indicateur.
- **`ProgressBarIndicator` (`data-slot="progress-bar-indicator"`) :** Remplissage optionnel `<div aria-hidden="true">` reflétant le `data-state` courant ainsi que `--progress-percentage` / `--progress-ratio`.
- **`ProgressBarLabel` (`data-slot="progress-bar-label"`) :** Élément optionnel `<span>` / `<label>` avec un `id` généré relié automatiquement à `aria-labelledby` sur la racine.
- **`ProgressBarValueText` (`data-slot="progress-bar-value-text"`) :** Élément optionnel `<span aria-hidden="true">` affichant le texte formaté (`getValueText(snapshot)` ou `"<percentage>%"`, vide/omis ou personnalisé en mode indéterminé) sans dupliquer `aria-valuetext` sur la racine.

### 4.2 State & Reducer

```ts
export type ProgressBarState = ProgressValueSnapshot;

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | { readonly type: "RESET"; readonly defaultValue: number | null | undefined };
```

`progressBarReducer` délègue le bornage de valeur/plage à `resolveProgressSnapshot()` et calcule `didComplete` (`prev.state !== "complete" && next.state === "complete"`) ainsi que `didStateChange` (`prev.state !== next.state`).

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

> **Note sur contrôlé vs non contrôlé :** Contrairement aux interrupteurs booléens, `ProgressBar` et `ProgressCircle` reçoivent souvent intentionnellement `value={null}` pour exprimer un **chargement indéterminé contrôlé**. Par conséquent :
> - `value !== undefined` sélectionne le mode **contrôlé** (y compris `value={null}`).
> - `value === undefined` sélectionne le mode **non contrôlé**, initialisé à partir de `defaultValue ?? (indeterminate ? null : min)`.
> - Faire passer `value` entre `undefined` et une valeur définie (`number | null`) après le montage émet un `devWarn` via `createControllable`.

### 4.4 `ProgressBar` ARIA, `data-*` & CSS Variable Contract

| Partie | Attribut / Variable CSS | Valeur | Condition |
| --- | --- | --- | --- |
| `ProgressBar` | `role` | `"progressbar"` | Toujours |
| `ProgressBar` | `aria-valuemin` | `String(min)` | Toujours |
| `ProgressBar` | `aria-valuemax` | `String(max)` | Toujours |
| `ProgressBar` | `aria-valuenow` | `String(value)` | Déterminé uniquement (**omis** en mode indeterminate) |
| `ProgressBar` | `aria-valuetext` | `getValueText(snapshot)` | Lorsque `getValueText` est fourni, ou par défaut `"<percentage>%"` en mode déterminé |
| `ProgressBar` | `aria-labelledby` | `labelId` | Lorsque `ProgressBarLabel` est monté ou `labelId` est fourni (et sans `aria-label` explicite) |
| `ProgressBar` | `data-slot` | `"progress-bar"` | Toujours |
| `ProgressBar`, Track, Indicator | `data-state` | `"loading" \| "complete" \| "indeterminate"` | Toujours |
| `ProgressBar`, Track, Indicator | `data-value` | `String(value)` | Déterminé uniquement (omis en mode indeterminate) |
| `ProgressBar` | `data-min` / `data-max` | `String(min)` / `String(max)` | Toujours |
| `ProgressBar`, Indicator | `data-percentage` | `String(percentage)` | Déterminé uniquement (omis en mode indeterminate) |
| `ProgressBar`, Track, Indicator | `data-complete` | `""` | Lorsque `isComplete === true` (omis sinon) |
| `ProgressBar`, Track, Indicator | `data-indeterminate` | `""` | Lorsque `isIndeterminate === true` (omis sinon) |
| `ProgressBar`, Indicator | `--progress-value` | `String(value)` | Déterminé uniquement (supprimé en mode indeterminate) |
| `ProgressBar`, Indicator | `--progress-min` / `--progress-max` | `String(min)` / `String(max)` | Toujours |
| `ProgressBar`, Indicator | `--progress-ratio` | `String(ratio)` (`"0"`..`"1"`) | Déterminé uniquement (supprimé en mode indeterminate) |
| `ProgressBar`, Indicator | `--progress-percentage` | `"<percentage>%"` (ex. `"42.5%"`) | Déterminé uniquement (supprimé en mode indeterminate) |
| `ProgressBarTrack` | `data-slot` / `aria-hidden` | `"progress-bar-track"` / `"true"` | Toujours |
| `ProgressBarIndicator` | `data-slot` / `aria-hidden` | `"progress-bar-indicator"` / `"true"` | Toujours |
| `ProgressBarLabel` | `data-slot` / `id` | `"progress-bar-label"` / `labelId` | Toujours |
| `ProgressBarValueText` | `data-slot` / `aria-hidden` | `"progress-bar-value-text"` / `"true"` | Toujours |

### 4.5 `ProgressBar` Edge Cases

1. **Plages personnalisées / négatives / fractionnaires :** `min: -50, max: 50, value: 0` se résout proprement en `ratio: 0.5`, `percentage: 50`, `state: "loading"`. `min: 0, max: 1, value: 0.25` se résout en `ratio: 0.25`, `percentage: 25`.
2. **Bornes invalides (`min >= max` ou `min`/`max` non finis) :** Lève `ProgressOptionsError` de manière synchrone lors de la résolution des options (`code: "INVALID_RANGE"`).
3. **Valeurs finies hors bornes :** `value < min` est borné à `min` (`0%`, `"loading"`) ; `value > max` est borné à `max` (`100%`, `"complete"`).
4. **Zéro vs indéterminé :** `value: 0` avec `min: 0, max: 100` par défaut est un état déterminé `"loading"` (`aria-valuenow="0"`, `data-state="loading"`), jamais `"indeterminate"`.
5. **Mises à jour redondantes à `max` :** Appeler `setValue(100)` deux fois de suite déclenche `onComplete` uniquement lors de la transition initiale vers `"complete"`. Redescendre sous `max` (ex. `setValue(80)`) réarme `onComplete`.
6. **Réduction dynamique de `max` :** Si `value` vaut `60` et que `max` passe de `100` à `50`, `clamped` devient `50`, `state` passe à `"complete"` et `onComplete` se déclenche une fois.
7. **Avertissement de nom accessible :** En mode d'attachement DOM / développement, émettre `devWarn` si `[role="progressbar"]` ne possède ni `aria-label`, ni `aria-labelledby`, ni `title`.

---

## 5. Component Specification: `ProgressCircle`

### 5.1 Anatomy & DOM Elements

- **`ProgressCircle` (`data-slot="progress-circle"`) :** Élément racine `<div role="progressbar">` portant les attributs ARIA et `data-*` de valeur/état partagés ainsi que les variables CSS `--progress-*` et `--progress-circle-*`.
- **`ProgressCircleRing` (`data-slot="progress-circle-ring"`) :** Élément décoratif `<svg aria-hidden="true" focusable="false">` portant le `viewBox` calculé.
- **`ProgressCircleTrack` (`data-slot="progress-circle-track"`) :** Cercle d'arrière-plan `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`).
- **`ProgressCircleIndicator` (`data-slot="progress-circle-indicator"`) :** Arc de premier plan `<circle>` (`cx`, `cy`, `r`, `stroke-width`, `fill="none"`, `stroke-dasharray`, et `stroke-dashoffset` en mode déterminé).
- **`ProgressCircleLabel` (`data-slot="progress-circle-label"`) :** Élément optionnel `<span>` relié à `aria-labelledby`.
- **`ProgressCircleValueText` (`data-slot="progress-circle-value-text"`) :** Élément optionnel `<span aria-hidden="true">` affichant le texte formaté à l'intérieur ou à côté de l'anneau.

### 5.2 Shared State Model & Radial Geometry Helper (`packages/core/src/progress-circle/geometry.ts`)

`ProgressCircle` réutilise directement la sémantique de `resolveProgressSnapshot()` et `progressBarReducer`, en ajoutant un assistant pur de géométrie radiale sans DOM :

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

**Règles de calcul géométrique :**

1. Valeurs par défaut : `size = input.size ?? 48`, `strokeWidth = input.strokeWidth ?? 4`.
2. Validation : si `!Number.isFinite(size) || !Number.isFinite(strokeWidth) || size <= 0 || strokeWidth <= 0 || strokeWidth >= size`, lever `ProgressOptionsError("INVALID_DIMENSION", ...)`.
3. Calcul pur (`round(..., 4)`) :
   - `center = round(size / 2, 4)`
   - `radius = round((size - strokeWidth) / 2, 4)`
   - `circumference = round(2 * Math.PI * radius, 4)`
   - `viewBox = "${size} ${size}"` formaté en `"0 0 ${round(size, 4)} ${round(size, 4)}"`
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

`ProgressCircle` partage tous les attributs `role="progressbar"`, `aria-value*`, `data-state`, `data-complete`, `data-indeterminate` et `--progress-*` avec `ProgressBar` (§4.4), en changeant les préfixes `data-slot` en `"progress-circle*"` et en ajoutant :

| Partie | Attribut / Variable CSS | Valeur | Condition |
| --- | --- | --- | --- |
| `ProgressCircle` | `data-slot` | `"progress-circle"` | Toujours |
| `ProgressCircle` | `--progress-circle-size` | `px(size)` | Toujours |
| `ProgressCircle` | `--progress-circle-stroke-width` | `px(strokeWidth)` | Toujours |
| `ProgressCircle` | `--progress-circle-radius` | `px(radius)` | Toujours |
| `ProgressCircle` | `--progress-circle-circumference` | `String(circumference)` | Toujours |
| `ProgressCircle` | `--progress-circle-dashoffset` | `String(strokeDashoffset)` | Déterminé uniquement (supprimé en mode indeterminate) |
| `ProgressCircleRing` | `data-slot` / `viewBox` / `aria-hidden` / `focusable` | `"progress-circle-ring"` / `"0 0 <size> <size>"` / `"true"` / `"false"` | Toujours |
| `ProgressCircleTrack` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-track"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Toujours |
| `ProgressCircleIndicator` | `data-slot` / `cx` / `cy` / `r` / `stroke-width` / `fill` | `"progress-circle-indicator"` / `center` / `center` / `radius` / `strokeWidth` / `"none"` | Toujours |
| `ProgressCircleIndicator` | `stroke-dasharray` | `String(circumference)` | Toujours |
| `ProgressCircleIndicator` | `stroke-dashoffset` | `String(strokeDashoffset)` | Déterminé uniquement (**omis** en mode indeterminate) |

> **Note sur les attributs SVG React :** `packages/core/src/contract.ts` inclut `viewbox -> viewBox`, `stroke-width -> strokeWidth`, `stroke-dasharray -> strokeDasharray` et `stroke-dashoffset -> strokeDashoffset` dans `REACT_PROP_NAMES` afin que `toReactProps()` convertisse proprement la sortie des prop-getters DOM sans avertissements d'attributs React DOM.

### 5.5 `ProgressCircle` Edge Cases

1. **Dimensions invalides :** `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size` (ce qui produirait un rayon nul ou négatif) ou des dimensions `NaN`/`Infinity` lèvent `ProgressOptionsError` (`code: "INVALID_DIMENSION"`).
2. **Tailles compactes :** `size: 16, strokeWidth: 2` produit proprement `center: 8`, `radius: 7`, `circumference: 43.9823` pour des indicateurs en ligne dans des boutons ou badges.
3. **Gestion du tiret en mode indéterminé :** Comme `stroke-dashoffset` est omis en mode indéterminé, les animations CSS du consommateur peuvent librement animer `stroke-dashoffset` et `transform: rotate(...)` sans entrer en conflit avec les attributs SVG en ligne.
4. **Ratios aux bornes :** `ratio = 0` donne `strokeDashoffset = circumference` (arc vide) ; `ratio = 1` donne `strokeDashoffset = 0` (anneau complet).
5. **Mise à jour dynamique de taille / épaisseur :** Modifier `size` ou `strokeWidth` en cours d'exécution met immédiatement à jour la géométrie et les variables CSS tout en préservant la valeur de progression courante, le statut d'achèvement et l'état de `onComplete`.

---

## 6. Component Specification: `Stepper`

### 6.1 Anatomy & DOM Elements

- **`Stepper` (`data-slot="stepper"`) :** Conteneur racine `<div>` gérant l'état des étapes, l'orientation, les règles linéaires et les callbacks de contrôle.
- **`StepperList` (`data-slot="stepper-list"`) :** Liste ordonnée sémantique `<ol>` gérant la navigation clavier `createRovingFocus`.
- **`StepperStep` (`data-slot="stepper-step"`) :** Élément de liste `<li>` représentant une étape (`data-step-index`, `data-state`, `data-orientation`).
- **`StepperTrigger` (`data-slot="stepper-trigger"`) :** Bouton interactif `<button type="button">` dans `StepperStep` (`aria-current="step"` lorsqu'actif, `aria-invalid="true"` en cas d'erreur, `disabled` lorsque désactivé, `aria-disabled="true"` lorsque verrouillé en mode linéaire).
- **`StepperIndicator` (`data-slot="stepper-indicator"`) :** Marqueur visuel d'étape `<span aria-hidden="true">` reflétant le `data-state` et le `data-step-index` de son étape.
- **`StepperTitle` (`data-slot="stepper-title"`) :** Titre d'étape `<span>` dont l'`id` alimente `aria-labelledby` de `StepperContent`.
- **`StepperDescription` (`data-slot="stepper-description"`) :** Texte d'aide secondaire optionnel `<span>`.
- **`StepperSeparator` (`data-slot="stepper-separator"`) :** Connecteur décoratif `<div aria-hidden="true">` placé entre l'étape `i` et l'étape `i + 1` reflétant le statut de progression.
- **`StepperContent` (`data-slot="stepper-content"`) :** Panneau optionnel `<div role="region">` appairé via `aria-labelledby` / `aria-controls` pour l'étape `index`.
- **Déclencheurs de contrôle (`StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`) :** Éléments `<button type="button">` optionnels reliés à `next()`, `prev()` et `reset()`.

### 6.2 Step Lifecycle Status, Precedence & Connector Derivation

Chaque étape se résout en un `StepStatus` principal et des drapeaux booléens orthogonaux :

```ts
export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;
```

**Priorité déterministe (`resolveStepStatus(index, snapshot)`) :**

1. **Disabled :** Si `stepperDisabled || step.disabled === true` -> `"disabled"`.
2. **Error :** Sinon si `step.error === true` -> `"error"`. *(Si `index === activeStep`, `aria-current="step"` et `data-active=""` restent présents de manière orthogonale aux côtés de `data-state="error"`, `data-error=""` et `aria-invalid="true"` afin que les consommateurs puissent styler une étape active présentant actuellement des erreurs de validation.)*
3. **Active :** Sinon si `index === activeStep` -> `"active"`.
4. **Completed :** Sinon si `step.completed === true` (ou `linear === true && index < activeStep && !step.optional`) -> `"completed"`.
5. **Upcoming :** Sinon -> `"upcoming"`.

**Dérivation du connecteur (`resolveSeparatorStatus(index, stepStatuses)` pour le connecteur après l'étape `index`, `0 <= index < count - 1`) :**

- Si `stepStatuses[index] === "error"` -> `"error"`
- Sinon si `stepStatuses[index] === "completed"` -> `"completed"`
- Sinon si `stepStatuses[index] === "active"` -> `"active"`
- Sinon si `stepStatuses[index] === "disabled" && stepStatuses[index + 1] === "disabled"` -> `"disabled"`
- Sinon -> `"upcoming"`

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

**Algorithmes de transition :**

1. **`canGoTo(targetIndex)` :**
   - Doit satisfaire `Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < steps.length`.
   - Doit satisfaire `!state.disabled && !steps[targetIndex].disabled`.
   - Si `linear === false` : renvoie `true` pour chaque étape non désactivée.
   - Si `linear === true` :
     - Le déplacement **en arrière** (`targetIndex <= activeStep`) est autorisé sauf si `targetIndex` est désactivée.
     - Le déplacement **en avant** (`targetIndex > activeStep`) exige que chaque étape intermédiaire `k` (`0 <= k < targetIndex`) telle que `!steps[k].disabled && !steps[k].optional` satisfasse `isStepCompleted(k) && !steps[k].error`.
2. **`next()` :**
   - Sans effet si `state.disabled`, `steps.length === 0` ou `activeStep >= steps.length` (déjà terminé).
   - Si `linear === true && steps[activeStep]?.error === true` : bloqué (sans effet).
   - Lorsque `completeOnNext !== false`, marque `activeStep` comme terminée.
   - Parcourt `i = activeStep + 1 .. steps.length - 1` pour trouver la première étape `!steps[i].disabled`.
   - Si trouvée : définit `activeStep = i` et déclenche `onActiveStepChange(i, details)`.
   - Sinon (dernière étape activée terminée) : définit `activeStep = steps.length` (`isComplete = true`), déclenche `onActiveStepChange(steps.length, details)` et déclenche `onComplete(details)`.
3. **`prev()` :**
   - Sans effet si `state.disabled` ou `steps.length === 0`.
   - Parcourt en arrière de `Math.min(activeStep, steps.length) - 1` jusqu'à `0` pour trouver la plus proche `!steps[i].disabled`.
   - Si trouvée : définit `activeStep = i` et déclenche `onActiveStepChange(i, details)`.
   - Si aucune n'existe : sans effet (`canPrev === false`).
4. **`goTo(index)` :**
   - Si `!Number.isInteger(index) || index < 0 || index >= steps.length` : émet `devWarn` et retourne sans modifier l'état.
   - Si `!canGoTo(index)` (désactivée ou verrouillée en mode linéaire) : retourne sans modifier l'état ni appeler `onActiveStepChange`.
   - Sinon met à jour `activeStep = index` et appelle `onActiveStepChange(index, details)`.
5. **`reset()` :**
   - Restaure les drapeaux `completed`, `error` et `disabled` aux valeurs initiales des descripteurs `steps`.
   - Résout `initialStep` sur le premier index non désactivé `>= defaultActiveStep` (ou `-1` si toutes sont désactivées).
   - Appelle `onActiveStepChange(initialStep, details)` si `activeStep !== initialStep`, et invoque `onReset?.()`.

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

`Stepper` délègue le focus itinérant à `createRovingFocus` depuis `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`) :

- **Configuration passée à `createRovingFocus` :**
  - `container` : l'élément `<ol>` `[data-slot="stepper-list"]`
  - `orientation` : `options.orientation ?? "horizontal"`
  - `wrap` : `options.wrap ?? false`
  - `dir` : `options.dir ?? "auto"`
  - `homeEnd` : `true`
  - `items` : renvoie les éléments `<button>` `[data-slot="stepper-trigger"]` connectés triés selon l'ordre visuel du DOM (`compareDocumentPosition`, sur le modèle de `omniselect/packages/core/src/dom-order.ts`)
  - `isDisabled` : `(item) => item.hasAttribute("disabled") || item.hasAttribute("data-disabled")` *(Saute proprement les étapes explicitement désactivées tout en gardant les étapes futures verrouillées en mode linéaire accessibles afin que les utilisateurs clavier/lecteur d'écran puissent inspecter leurs libellés et entendre `aria-disabled="true"`.)*

| Touche | Orientation | Comportement |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Les deux | Entre/sort de la liste d'étapes via l'unique déclencheur `tabindex="0"` (privilégie le déclencheur actif s'il est activé ; sinon le premier déclencheur activé). |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Déplace le focus vers le déclencheur non désactivé suivant/précédent (inversé automatiquement lorsque `dir` vaut `"rtl"` ou que la propriété CSS calculée `direction === "rtl"`). **Ne modifie PAS automatiquement `activeStep`** (activation manuelle). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Déplace le focus vers le déclencheur non désactivé suivant/précédent, en sautant les étapes désactivées. Respecte `wrap`. |
| `Home` / `End` | Les deux | Déplace le focus vers le premier / dernier déclencheur non désactivé. |
| `Enter` / `Space` | Les deux | Active `goTo(index)` pour le déclencheur focalisé (en respectant `linear`, `disabled`, `!event.repeat` et `!isImeComposing(event)`). Empêche le défilement par défaut sur `Space` et la synthèse d'un second clic natif `<button>` sur `Enter`/`Space`. |
| Toute flèche / `Home` / `End` | Stepper imbriqué | `Stepper` ignore les événements dont la cible appartient à un descendant imbriqué `[data-slot="stepper"]` (et appelle `stopPropagation()` lorsqu'il les traite), empêchant les steppers externes d'intercepter la navigation interne. |

### 6.6 `Stepper` ARIA & `data-*` Attribute Contract

| Élément | Attribut | Valeur | Condition |
| --- | --- | --- | --- |
| `Stepper` | `data-slot` | `"stepper"` | Toujours |
| `Stepper` | `data-orientation` | `"horizontal" \| "vertical"` | Toujours |
| `Stepper` | `data-linear` / `data-complete` / `data-disabled` | `""` | Présent lorsque `true` (omis sinon) |
| `StepperList` | `data-slot` / `data-orientation` | `"stepper-list"` / `"horizontal" \| "vertical"` | Toujours (rendu sur `<ol>`) |
| `StepperStep` | `data-slot` / `data-orientation` | `"stepper-step"` / `"horizontal" \| "vertical"` | Toujours (rendu sur `<li>`) |
| `StepperStep` | `data-step-index` | `String(index)` | Toujours |
| `StepperStep` | `data-state` | `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` | Toujours |
| `StepperStep` | `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | Présent lorsque la condition respective est `true` |
| `StepperTrigger` | `type` | `"button"` | Toujours |
| `StepperTrigger` | `aria-current` | `"step"` | Lorsque `index === activeStep && !step.disabled` (omis sinon) |
| `StepperTrigger` | `aria-invalid` | `"true"` | Lorsque `step.error === true` (omis sinon) |
| `StepperTrigger` | `disabled` | `true` / `""` | Lorsque `stepper.disabled \|\| step.disabled` (omis sinon) |
| `StepperTrigger` | `aria-disabled` | `"true"` | Lorsque verrouillé en mode linéaire (`!disabled && !canGoTo(index)`) |
| `StepperTrigger` | `tabindex` | `0 \| -1` | Géré par `createRovingFocus` lorsque `rovingFocus !== false` |
| `StepperTrigger` | `data-slot` / `data-state` / `data-orientation` | `"stepper-trigger"` / `StepStatus` / axe | Toujours |
| `StepperTrigger` | `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | Survol non tactile transitoire / pression active / modalité de focus clavier |
| `StepperIndicator` | `data-slot` / `aria-hidden` / `data-state` | `"stepper-indicator"` / `"true"` / `StepStatus` | Toujours |
| `StepperSeparator` | `data-slot` / `aria-hidden` / `data-state` / `data-orientation` | `"stepper-separator"` / `"true"` / `SeparatorStatus` / axe | Toujours (pour `0 <= index < count - 1`) |
| `StepperContent` | `data-slot` / `role` / `aria-labelledby` / `data-state` | `"stepper-content"` / `"region"` / title id / `StepStatus` | Toujours ; `hidden` / `data-active` contrôlés par `index === activeStep` |
| `StepperNextTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canNext` / `"stepper-next-trigger"` | Toujours |
| `StepperPrevTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `!canPrev` / `"stepper-prev-trigger"` | Toujours |
| `StepperResetTrigger` | `type` / `disabled` / `data-slot` | `"button"` / `stepper.disabled` / `"stepper-reset-trigger"` | Toujours |

### 6.7 `Stepper` Edge Cases

1. **Étapes vides (`steps.length === 0`) :** `activeStep = -1`, `canNext = false`, `canPrev = false`, `isComplete = false` ; `next()`/`prev()`/`goTo()` sont des opérations sans effet sûres sans lever d'erreur.
2. **Toutes les étapes désactivées :** `activeStep = -1`, `createRovingFocus` renvoie `activeIndex = -1` et définit proprement `tabindex="-1"` sur tous les déclencheurs sans lever d'erreur.
3. **`defaultActiveStep` initial pointant vers une étape désactivée :** L'initialisation non contrôlée émet `devWarn` et sélectionne la première étape non désactivée `>= defaultActiveStep` (en revenant à la première étape activée s'il n'y en a aucune après).
4. **Étape active désactivée dynamiquement :** `resolveStepStatus` renvoie `"disabled"` ; `next()`/`prev()` recherchent vers l'extérieur à partir de `activeStep` l'étape activée la plus proche, et `rovingFocus.refresh()` déplace `tabindex="0"` vers le prochain déclencheur activé.
5. **Réduction dynamique du nombre d'étapes :** Lorsque `steps.length` diminue de sorte que `activeStep >= steps.length`, le mode non contrôlé borne à la dernière étape activée (ou `-1` si vide), tandis que le mode contrôlé émet `devWarn` si `activeStep > nextLength`.
6. **Étapes optionnelles en mode linéaire :** Les étapes avec `optional: true` ne bloquent pas `canGoTo(laterIndex)` en mode `linear: true` même si `completed === false`.
7. **Erreur sur l'étape active en mode linéaire :** `next()` est bloqué tant que `steps[activeStep].error === true`, tandis que `prev()` reste activé afin que les utilisateurs puissent revenir en arrière pour corriger des saisies précédentes.
8. **Rejet en mode contrôlé :** Si la prop contrôlée `activeStep` reste fixe lorsque `onActiveStepChange` se déclenche, l'état du contrôleur reflète strictement la prop contrôlée `activeStep`.
9. **Prévention du double basculement / double avancée :** `keydown` sur `Enter` et `keyup` sur `Space` appellent `event.preventDefault()` sur les déclencheurs `<button type="button">` afin que les navigateurs ne déclenchent jamais un second `click` synthétique.

---

## 7. Cross-Framework Adapter API Surface

Tous les adaptateurs enveloppent `@zealakit/progress` et exposent des modèles idiomatiques conformes à `disclosure`, `pattern-input` et `omniselect` :

| Paquet | Exports publics | Liaison d'état / modèle |
| --- | --- | --- |
| **`@zealakit/progress`** | `resolveProgressSnapshot`, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, `createProgressBarController`, `createProgressCircleController`, `createStepperController`, `progressBarReducer`, `progressCircleReducer`, `stepperReducer`, tous les getters `get*Props()`, `ATTR_*`, `VAR_*`, `PROGRESS_SLOTS`, `boolAttr`, `toReactProps`, `ProgressOptionsError` | `Store<S>` observable + `createControllable<T>` |
| **`@zealakit/progress-vanilla`** | `createProgress(options?)` (`refresh()`, `destroy()`), `initProgressBar(root, options?)`, `initProgressCircle(root, options?)`, `initStepper(root, options?)` | Méthodes impératives + balisage déclaratif `[data-progress-bar]`, `[data-progress-circle]`, `[data-stepper]` |
| **`@zealakit/progress-react`** | `ProgressBar` (`Track`, `Indicator`, `Label`, `ValueText`), `ProgressCircle` (`Svg`, `Track`, `Indicator`, `Label`, `ValueText`), `Stepper` (`List`, `Step`, `Trigger`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `NextTrigger`, `PrevTrigger`, `ResetTrigger`), `useProgressBar`, `useProgressCircle`, `useStepper` | Props React contrôlées/non contrôlées (`value`/`defaultValue`/`onValueChange`, `activeStep`/`defaultActiveStep`/`onActiveStepChange`) |
| **`@zealakit/progress-vue`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, clés de contexte | Vue `v-model:value` (`update:value`), `v-model:activeStep` (`update:activeStep`) + émissions `*Change` (TS `defineComponent` + `h()`) |
| **`@zealakit/progress-svelte`** | `ProgressBar*`, `ProgressCircle*`, `Stepper*`, assistants de contexte | Runes Svelte 5 avec props `$bindable()` (`bind:value`, `bind:activeStep`) + callbacks `on*Change` |

---

## 8. Master `data-*` & CSS Custom Property Contract

Chaque constante ci-dessous est définie une seule fois dans `packages/core/src/attributes/names.ts` (sur le modèle de `notice/packages/core/src/attributes/names.ts`) :

| Attribut / Variable | Valeurs | Éléments | Objectif |
| --- | --- | --- | --- |
| `data-slot` | `"progress-bar"`, `"progress-bar-track"`, `"progress-bar-indicator"`, `"progress-bar-label"`, `"progress-bar-value-text"`, `"progress-circle"`, `"progress-circle-ring"`, `"progress-circle-track"`, `"progress-circle-indicator"`, `"progress-circle-label"`, `"progress-circle-value-text"`, `"stepper"`, `"stepper-list"`, `"stepper-step"`, `"stepper-trigger"`, `"stepper-indicator"`, `"stepper-title"`, `"stepper-description"`, `"stepper-separator"`, `"stepper-content"`, `"stepper-next-trigger"`, `"stepper-prev-trigger"`, `"stepper-reset-trigger"` | Toutes les parties | Crochet stable de stylage et de sélection E2E |
| `data-state` | `"loading" \| "complete" \| "indeterminate"` (ProgressBar/Circle) ; `"completed" \| "active" \| "upcoming" \| "error" \| "disabled"` (Stepper) | Racine, track, indicator, step, trigger, separator, content | Sélecteur d'état visuel principal |
| `data-orientation` | `"horizontal" \| "vertical"` | `Stepper`, List, Step, Trigger, Separator | Crochet d'axe de mise en page et clavier |
| `data-complete` | `""` (présent lorsque `true`, omis sinon) | `ProgressBar*`, `ProgressCircle*`, `Stepper` | Crochet de stylage d'achèvement |
| `data-indeterminate` | `""` | `ProgressBar*`, `ProgressCircle*` | Crochet de stylage indéterminé |
| `data-active` / `data-completed` / `data-error` / `data-disabled` / `data-optional` / `data-locked` | `""` | `StepperStep`, `StepperTrigger`, `StepperIndicator` | Sélecteurs orthogonaux d'état d'étape |
| `data-hovered` / `data-pressed` / `data-focus-visible` | `""` | `StepperTrigger`, `Stepper*Trigger` | Survol non tactile, pression active et anneau de focus de modalité `@zealakit/ui-engine` |
| `--progress-value` / `--progress-min` / `--progress-max` / `--progress-ratio` / `--progress-percentage` | Chaînes numériques / `"<pct>%"` | `ProgressBar`, `ProgressBarIndicator`, `ProgressCircle`, `ProgressCircleIndicator` | Calculs CSS headless de largeur/échelle/libellé |
| `--progress-circle-size` / `--progress-circle-stroke-width` / `--progress-circle-radius` / `--progress-circle-circumference` / `--progress-circle-dashoffset` | `px(...)` / chaînes numériques | `ProgressCircle`, `ProgressCircleIndicator` | Dimensionnement d'anneau SVG headless et crochets d'animation de tirets |

---

## 9. Error Handling & Dev Diagnostics

1. **`ProgressOptionsError`** (sous-classe typée de `Error` dans `packages/core/src/shared/errors.ts` avec `readonly code: ProgressErrorCode`, sur le modèle de `pattern-input`) :
   - `"INVALID_RANGE"` : `min` ou `max` n'est pas fini, ou `min >= max`.
   - `"INVALID_DIMENSION"` : `ProgressCircle` `size <= 0`, `strokeWidth <= 0`, `strokeWidth >= size`, ou non fini.
   - `"INVALID_ORIENTATION"` : `Stepper` `orientation` n'est ni `"horizontal"`, ni `"vertical"`, ni `undefined`.
   - `"INVALID_STEP_COUNT"` : `stepCount` ou `defaultActiveStep` est négatif ou non entier.
   - `"INVALID_LINEAR_CONFIG"` : `linear`, `wrap` ou `completeOnNext` non booléen.
2. **Avertissements de développement non fatals (`devWarn`, conditionnés par `process.env.NODE_ENV !== "production"`) :**
   - `ProgressBar` / `ProgressCircle` recevant des valeurs `NaN` ou `±Infinity`.
   - Basculement entre props contrôlées (`!== undefined`) et non contrôlées (`undefined`) en cours de cycle de vie (`createControllable`).
   - Appel de `stepper.goTo(index)` avec un index hors bornes ou non entier.
   - Initialisation de `Stepper` avec `defaultActiveStep` pointant vers une étape désactivée.
   - Valeurs `id` dupliquées parmi les entrées `StepDescriptor`.
   - Absence de nom accessible (`!aria-label && !aria-labelledby && !title`) sur `[role="progressbar"]` ou libellé vide sur `StepperTrigger`.

---

## 10. Verification & Test Plan

### 10.1 Layered Automated Test Suites

| Couche | Exécuteur et environnement | Portée |
| --- | --- | --- |
| **Tests unitaires du noyau pur** | `node --test packages/core/tests/*.test.ts` (sans DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | `resolveProgressSnapshot`, `NaN`/`±Infinity`/bornage, `computeCircleGeometry`, `resolveStepStatus`, `resolveSeparatorStatus`, `canGoToStep`, réducteurs, prop getters, `ProgressOptionsError`. |
| **Tests d'attachement DOM du noyau** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-progress-bar`, `attach-progress-circle`, `attach-stepper` (intégration `createRovingFocus`, flèches RTL, saut des désactivées, garde de composition IME, `data-focus-visible`, `style.setProperty()` sûr). |
| **Tests de parité des adaptateurs** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` sur le `dist/` compilé | Testing Library React, `@vue/test-utils`, tests de montage/liaison Svelte 5, Vanilla `createProgress` `refresh()`/`destroy()`. |
| **Matrices de conformité partagées (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100 % couvert sur les 4 adaptateurs), `hydration-matrix.json` (HTML SSR -> hydratation client sans aucune divergence), `nesting-matrix.json` (isolation des `Stepper` imbriqués). |
| **Audit d'accessibilité** | `axe-core` dans les tests d'adaptateurs + Playwright E2E | 0 violation dans tous les états (`loading`, `complete`, `indeterminate`, `completed`, `active`, `upcoming`, `error`, `disabled`, `horizontal`/`vertical`). |
| **Matrice manuelle des technologies d'assistance** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Vérifier les annonces `role="progressbar"` (omission de `aria-valuenow` en mode indéterminé, régulation des jalons), `aria-current="step"`, `aria-invalid`, et le déplacement du focus par flèches dans `Stepper` sans changement d'étape accidentel. |

### 10.2 Repository Gate Commands (`pnpm check`)

Reproduit `disclosure/package.json` et `ui-engine/package.json` :

1. `pnpm build` (`tsc` pour core/vanilla/react/vue ; `svelte-package` pour svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1` : `@zealakit/ui-engine` en peer uniquement, aucune région live dupliquée ni registre global)
6. `pnpm check:dom-private` (`G4` : `packages/core/src/dom` absent de `exports` et `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` et `pnpm release:check`

---

## 11. Grounded Sibling Reference Index & Open Design Decisions

| Sujet | Référence d'ancrage dans les paquets frères |
| --- | --- |
| Monorepo 5 paquets, `oxlint`/`oxfmt`, `tsconfig.base.json`, portes `pnpm check` | [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs) |
| Contrat peer `@zealakit/ui-engine` (`^1.0.0-beta.3`, entrées publiques uniquement) | [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.fr-FR.md) |
| Roving focus, garde IME, pointeur principal, annonceur, IDs | [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts) |
| Noyau pur + `tsconfig.pure.json` + `contract.ts` | [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts) |
| `Store<S>`, `createControllable<T>`, `compareDomOrder` | [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts) |
| Source unique de vérité `data-*` / variables CSS et assistants `boolAttr` / `round` | [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json) |
| Conventions d'adaptateurs (React composé, Vue TS uniquement `defineComponent` + `h()`, runes Svelte 5, Vanilla `create*`) | [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts) |

### Open Design Decisions to Confirm Before Implementation

1. **Publication du paquet core vs vendoring :** Cette spécification maintient `@zealakit/progress` publié (`"private": false`) et référencé via `peerDependencies: { "@zealakit/progress": "workspace:^" }`, conformément à `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` et `chrono/packages/core/package.json`. Si un vendoring privé dans `dist/vendor/core` (tel que décrit dans `disclosure/.agents/AGENTS.md`) est préféré, mettre à jour `"private": true` dans `packages/core/package.json` et ajouter `scripts/vendor-core.mjs` avant la Phase 3.
2. **Nom d'option de `ProgressCircle` :** `strokeWidth` (par défaut `4`) est spécifié pour correspondre à l'attribut SVG `stroke-width` et à `--progress-circle-stroke-width` ; confirmer si un alias `thickness` doit également être pris en charge.
3. **Sentinelle d'achèvement de `Stepper` (`activeStep === stepCount`) :** Confirmer si l'achèvement de la dernière étape activée via `next()` doit faire avancer `activeStep` à `stepCount` (avec `isComplete = true`) ou borner `activeStep` à `stepCount - 1` avec un drapeau d'état `completed` distinct.
4. **Valeur par défaut de `wrap` et focusabilité des étapes verrouillées en mode linéaire pour `Stepper` :** Confirmer `wrap: false` par défaut pour les flux séquentiels et le maintien de la focusabilité des déclencheurs futurs verrouillés en mode linéaire avec `aria-disabled="true"` (en ne sautant que les déclencheurs explicitement `disabled` dans `createRovingFocus`).
