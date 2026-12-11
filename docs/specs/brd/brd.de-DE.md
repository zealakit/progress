# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Feld | Wert |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | 5-Paket-pnpm-Monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, framework-freie Wertberechnung, radiale Geometrie, Stepper-Zustandsmaschine, Prop-Getter) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, nur öffentliche Entry-Points; null `/internal`-Imports) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, nur ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), MIT-Lizenz |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (gegen gebautes `dist/`), `axe-core` |
| **Document Status** | Entwurf v1.0 — Architektur- und Anforderungsbasis |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) ist das Headless-UI-Modul für Rückmeldungen und mehrstufige Workflows im Zealakit-Ökosystem zur Darstellung von **Aufgabenfortschritt**, **Kapazitäts-/Kontingentstatus** und **sequenziellen Mehrstufenabläufen**. Es bietet drei kohäsive Primitiven — **Progress Bar**, **Progress Circle** und **Stepper** — auf Basis eines einzigen framework-freien Kerns (`@zealakit/progress`), bereitgestellt über idiomatische Adapter für Vanilla JS/HTML, React, Vue 3 und Svelte 5.

Im Einklang mit Schwesterpaketen im Zealakit-Ökosystem (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`) entkoppelt `progress` Wertnormalisierung, radiale Geometriemathematik, Schrittübergangsregeln, Tastaturnavigation und WAI-ARIA-Semantik vollständig vom visuellen Styling und konsumiert `@zealakit/ui-engine` strikt als `peerDependency`.

### 2.2 Problem Statement

Anwendungsteams und Design-System-Betreuer stoßen beim Eigenbau oder bei Ad-hoc-Wrappern für Fortschrittsanzeigen und mehrstufige Workflows immer wieder auf subtile Korrektheits-, Barrierefreiheits- und Wartungsprobleme:

1. **Inkonsistente Wertnormalisierung und Randfallfehler:**
   - Eigene Fortschrittsbalken scheitern häufig, wenn `min` ungleich null oder negativ ist (z. B. Kontingentdifferenzen oder Temperatur-/Offset-Basiswerte), oder wenn eingehende Werte `max` überschreiten, `min` unterschreiten oder als `NaN` / `±Infinity` ankommen.
   - Ohne striktes Begrenzen und explizite Indeterminate-Erkennung erzeugen Komponenten `NaN%`-Breiten, fehlerhafte `aria-valuenow`-Werte oder verwechseln determinierten `0%`-Fortschritt mit unbestimmtem Laden.
2. **Duplizierte lineare vs. radiale Logik:**
   - Teams implementieren Prozentrechnung, Abschlussgrenzen und SVG-Umfangs-/`stroke-dashoffset`-Berechnungen oft getrennt für lineare Balken und runde Anzeigen, was zu visueller und semantischer Drift zwischen Buttons, Karten und Dashboard-Kennzahlen führt.
3. **Screenreader-Rauschen und Barrierefreiheitslücken:**
   - Native oder eigene `<div role="progressbar">`-Elemente lassen oft erforderliche barrierefreie Namen weg, behalten `aria-valuenow` im unbestimmten Ladezustand bei (Verstoß gegen WAI-ARIA 1.2) oder überfluten Hilfstechnologien mit Ansagen bei jedem 1%-Schritt statt sinnvoller Meilensteine oder Abschlussübergänge über eine gemeinsame Live-Region.
4. **Fragiler mehrstufiger Workflow-Zustand und Tastaturnavigation:**
   - Mehrstufige Assistenten und Formulare vermischen oft `linear`-Sperren, Vorrang von `error` vs. `disabled`, Berechnung des Verbindungsstatus, RTL-Pfeiltastenumkehr und Überspringen deaktivierter Schritte über Frameworks hinweg, was zu inkonsistentem Fokusverhalten und fragmentierten Adapter-Implementierungen führt.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Das `progress`-Repository hält die Architekturverträge ein, die in [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.de-DE.md) und den Schwester-Komponenten-Monorepos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`) festgelegt sind:

- **Strikter Layer-0-Peer-Vertrag (`NS1`, `X23`):** Jedes veröffentlichte Paket in `progress` deklariert `@zealakit/ui-engine` (`^1.0.0-beta.3`) in `peerDependencies` (und `devDependencies` für lokale Builds/Tests) und hält `"dependencies": {}`. Da `progress` nur öffentliche `@zealakit/ui-engine`-Entry-Points (`.`, `./keyboard`, `./pointer`) und niemals `@zealakit/ui-engine/internal` importiert, vermeidet es exaktes Beta-Pinning (`X23`) und teilt seitenweite IDs, Modalitätserfassung, Roving Focus und Live-Region-Ansagen sauber.
- **Komponentenisolation (`X36`):** `progress` importiert, bündelt oder referenziert niemals ein Schwesterpaket `@zealakit/*` in Manifesten, Quellcode, Tests, Beispielen oder Skripten (erzwungen durch `check:isolation`).
- **Fünf-Paket-Layout und private DOM-Grenze (`NQ6`, `G4`):** Folgt dem kanonischen Workspace-Layout `packages/{core,vanilla,react,vue,svelte}`. Reine Wertnormalisierung, radiale Geometrie, Stepper-Reducer und Prop-Getter liegen in `@zealakit/progress` (`packages/core`), DOM-frei verifiziert durch `tsconfig.pure.json`, während imperative DOM-Attach-Helfer privat unter `packages/core/src/dom/` bleiben (niemals in `exports` oder `files` exponiert, erzwungen durch `check:dom-private`).
- **Namensgebung, TypeScript und statische Sicherheit (`X30`, `NS3`):** Alle Quelldateien und Ordner verwenden `kebab-case` (`.svelte`-Komponentendateinamen ausgenommen gemäß `X30`); TypeScript nutzt `type`-Aliase (kein `interface`), `import type`, explizite `.js`-ESM-Spezifizierer und null HTML/CSS-Injection-Sinks (`NS3` — insbesondere niemals `setAttribute("style", ...)` oder `.style.cssText = ...`).

### 3.2 Value Proposition Across the Ecosystem

1. **Vorhersehbares Engineering:** Entwickler und KI-Coding-Agenten, die zwischen `disclosure`, `notice`, `omniselect`, `pattern-input`, `toggle` und `progress` wechseln, treffen auf dasselbe 5-Paket-Layout, die Zustandskonventionen `createStore` / `createControllable`, die Attributverträge `data-slot` / `data-state` und die automatisierten `pnpm check`-Prüfungen.
2. **Visuelle Freiheit (100% Headless):** `progress` liefert null visuelles CSS, keine Themes, Farben, Icons oder Animations-Keyframes. Konsumenten gestalten jeden Balken, Ring und Schrittindikator mit jedem beliebigen CSS-Ansatz (Tailwind, CSS Modules, Vanilla-CSS-Selektoren auf `[data-slot]` und `[data-state]` oder `--progress-*`-Custom-Properties).
3. **Standardmäßig barrierefrei:** Jeder Indikator und Stepper kodiert WAI-ARIA-1.2-/APG-Semantik, modalitätsbewusstes `data-focus-visible`, IME-Kompositionssicherheit, meilensteingedrosselte Live-Ansagen über `@zealakit/ui-engine` sowie Roving-Tabindex-Tastaturnavigation mit Überspringen deaktivierter Schritte.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Bedürfnisse und Ziele |
| --- | --- |
| **Design System Architects** | Ein abhängigkeitsfreier, framework-agnostischer Kern mit deterministischem Wert-Clamping, radialer SVG-Geometrie, Stepper-Zustandsregeln und einem strikten `data-*`- / CSS-Custom-Property-Vertrag über React, Vue, Svelte und Vanilla JS hinweg. |
| **Product Frontend Engineers** | Sofort einsetzbare, barrierefreie Progress-Bar-, Progress-Circle- und Stepper-Primitiven mit starker TypeScript-Inferenz, Controlled-/Uncontrolled-Ergonomie und vorhersehbarer Randfallbehandlung. |
| **AI Coding Agents** | Eindeutige Prop-Verträge, explizite typisierte Fehlercodes, deterministische Zustandsmaschinen und automatisierte Compliance-Gates (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Lineare Aufgabenverfolgung und Ressourcenkontingente (`ProgressBar`):**
   - Datei-Uploads, Medienexporte, Stapelimporte und mehrstufige Hintergrundjobs mit determinierten Prozentsätzen (`0%`–`100%`) und Abschluss-Callbacks.
   - Ressourcenauslastungs- und Kontingentanzeigen (belegter Speicher, API-Ratenlimits, Profilvollständigkeit) über benutzerdefinierte `min`/`max`-Bereiche.
   - Unbestimmte horizontale Ladebalken, wenn Gesamtgröße oder Dauer anfangs unbekannt sind, mit nahtlosem Übergang zur determinierten Verfolgung, sobald Fortschrittsmetadaten eintreffen.
2. **Kompakte radiale Kennzahlen und Inline-Loader (`ProgressCircle`):**
   - Dashboard-KPI-Ringe, Kompetenz-/Punkteanzeigen und kompakte runde Upload-Indikatoren in Karten, Avataren oder Aktions-Buttons.
   - Konfigurierbare Durchmesser (`size`) und Ringstärken (`strokeWidth`), ohne SVG-Umfangs- oder `stroke-dashoffset`-Mathematik neu zu schreiben.
   - Unbestimmte kompakte Spinner-/Ring-Ladezustände mit derselben ARIA- und Zustandssemantik wie `ProgressBar`.
3. **Sequenzielle und mehrstufige Workflows (`Stepper`):**
   - **Lineare Workflows:** Konto-Onboarding, E-Commerce-Checkout, Cloud-/Workspace-Einrichtungsassistenten und mehrstufige Formulare, bei denen vorherige Pflichtschritte fehlerfrei abgeschlossen sein müssen, bevor fortgefahren werden kann.
   - **Nicht-lineare Workflows:** Einstellungsbereiche, Dokumentenprüfungsabläufe oder Profileditoren, in denen Nutzer frei zwischen beliebigen nicht deaktivierten Schritten springen können.
   - **Responsive und barrierefreie Navigation:** Horizontale Desktop-Schrittköpfe und vertikale Mobil-/Sidebar-Stepper mit Verbindungslinien entsprechend dem Schrittstatus, Tastaturnavigation mit Überspringen deaktivierter Schritte sowie schrittweiser Steuerung über `next`/`prev`/`goTo`/`reset`.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-PB-01` | Determinierte Fortschrittsverfolgung über konfigurierbare endliche Grenzen `min` (Standard `0`) und `max` (Standard `100`, strikt `max > min`), Clamping endlicher Werte in `[min, max]` und saubere Normalisierung in `ratio` (`0..1`) und `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Unbestimmten Lademodus unterstützen bei `indeterminate: true`, `value === null`, `value === undefined` oder `Number.isNaN(value)`. `value === 0` (oder `value === min`) klar als determiniertes `"loading"` bei `0%` unterscheiden, niemals als unbestimmt. | P0 |
| `BR-PB-03` | Explizites 3-Zustands-Modell über DOM-Attribute und Controller-Zustand bereitstellen: `"loading"` (determiniert, `clampedValue < max`), `"complete"` (determiniert, `clampedValue >= max`) und `"indeterminate"`. | P0 |
| `BR-PB-04` | WAI-ARIA 1.2 `role="progressbar"` mit `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (im unbestimmten Modus strikt ausgelassen), anpassbarem `aria-valuetext` über `getValueText` und barrierefreier Benennung (`aria-label` oder `aria-labelledby` mit `ProgressBarLabel`) bereitstellen. | P0 |
| `BR-PB-05` | Headless-CSS-Custom-Properties (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) sowie `data-slot`-, `data-state`- und boolesche `data-*`-Attribute bereitstellen, ohne visuelles CSS auszuliefern oder verbotene Style-Sinks (`NS3`) zu nutzen. | P0 |
| `BR-PB-06` | Controlled- (`value`) und Uncontrolled-Modus (`defaultValue`) zusammen mit `onValueChange`, `onStateChange` und flankengesteuertem `onComplete` (feuert einmal pro Übergang in `"complete"`) unterstützen. | P0 |
| `BR-PB-07` | Optionale Meilenstein-/Abschluss-Screenreader-Ansagen über `@zealakit/ui-engine` `announce()` unterstützen, ohne Hilfstechnologien bei jedem Inkrement zu überfluten oder komponentenlokale Live-Regionen anzulegen (`NQ2`). | P1 |
| `BR-PB-08` | Grenzen deterministisch validieren (`ProgressOptionsError` bei `min >= max` oder nicht-endlichen Grenzen) und `NaN`-/`±Infinity`-Eingabewerte sicher mit Entwicklungsdiagnosen (`devWarn`) behandeln. | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-PC-01` | Exakt dieselbe Kern-Wertnormalisierung, Begrenzung, Abschlussgrenze, 3-Zustands-Maschine (`"loading" \| "complete" \| "indeterminate"`), ARIA-Semantik und dasselbe Meilenstein-Ansagemodell wie `ProgressBar` teilen. | P0 |
| `BR-PC-02` | Einen reinen, DOM-freien radialen Geometriehelfer (`computeCircleGeometry`) bereitstellen, der `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray` und `strokeDashoffset` aus konfigurierbarem `size` (Standard `48`) und `strokeWidth` (Standard `4`) ableitet. | P0 |
| `BR-PC-03` | Radiale Geometrieoptionen validieren (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, alle endlich) und bei ungültigen Abmessungen `ProgressOptionsError` werfen. | P0 |
| `BR-PC-04` | Semantische Ring-Prop-Getter (`getRingProps`, `getTrackProps`, `getIndicatorProps`) bereitstellen, die das dekorative SVG mit `aria-hidden="true"` und `focusable="false"` markieren, während `role="progressbar"` auf dem `ProgressCircle`-Wurzelelement erhalten bleibt. | P0 |
| `BR-PC-05` | Unbestimmten radialen Modus sauber unterstützen, indem `stroke-dashoffset` am Indikatorkreis ausgelassen und `data-indeterminate=""` gesetzt wird, sodass Konsumenten Dreh-/Strichanimationen per CSS steuern können. | P0 |
| `BR-PC-06` | Radiale CSS-Custom-Properties (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) neben den gemeinsamen `--progress-*`-Custom-Properties bereitstellen. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-ST-01` | Lebenszyklus jedes Schritts über 5 kanonische Zustände — `completed`, `active`, `upcoming`, `error` und `disabled` — mit deterministischer Statuspriorität und orthogonalen `data-*`-Zustandsselektoren verfolgen. | P0 |
| `BR-ST-02` | Sowohl **lineare** Abläufe (`linear: true`, Standard — erfordert fehlerfreien Abschluss vorheriger nicht deaktivierter, nicht optionaler Schritte vor dem Vorwärtsschreiten bei erlaubter Rückwärtsnavigation) als auch **nicht-lineare** Abläufe (`linear: false` — direkter Sprung zu jedem nicht deaktivierten Schritt) unterstützen. | P0 |
| `BR-ST-03` | Controlled- (`activeStep` + `onActiveStepChange`) und Uncontrolled-Verfolgung (`defaultActiveStep`, standardmäßig erster aktivierter Schritt) des aktiven Schritts, Workflow-Abschlusszustand (`activeStep === stepCount` nach Abschluss des letzten Schritts) und `onComplete` unterstützen. | P0 |
| `BR-ST-04` | Imperative und deklarative Workflow-Steuerung bereitstellen: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, abgeleitete Flags `canNext` / `canPrev` / `isComplete` sowie Trigger-Prop-Getter (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | Verbindende `StepperSeparator`-Teile zwischen benachbarten Schritten mit `aria-hidden="true"` und `data-state` entsprechend dem Fortschritt (`completed`, `active`, `upcoming`, `error`, `disabled`) rendern. | P0 |
| `BR-ST-06` | `orientation="horizontal"` (Standard) und `orientation="vertical"` unterstützen und `data-orientation` konsistent auf Stepper-Wurzel, Liste, Schritten, Triggern und Separatoren setzen. | P0 |
| `BR-ST-07` | Roving-`tabindex`-Tastaturnavigation auf Basis von `@zealakit/ui-engine/keyboard` (`createRovingFocus`) umsetzen: ein einzelner `Tab`-Stopp für die Schrittliste, `ArrowLeft`/`ArrowRight` (mit RTL-`dir`-Unterstützung) horizontal, `ArrowUp`/`ArrowDown` vertikal, `Home`/`End`, konfigurierbares `wrap` (Standard `false`), Überspringen von `disabled`-Schritten und manuelle Aktivierung über `Enter`/`Space` (unter Beachtung von `isImeComposing` und `!event.repeat`). | P0 |
| `BR-ST-08` | Barrierefreie Semantik bereitstellen: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) mit `aria-current="step"` beim aktiven Schritt, `aria-invalid="true"` bei Fehlerschritten, nativem `disabled` bei deaktivierten Schritten, `aria-disabled="true"` bei linear gesperrten kommenden Schritten und `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Optionale polite/assertive Screenreader-Ansagen bei Schrittwechsel, Validierungsfehler und Workflow-Abschluss über `@zealakit/ui-engine` `announce()` unterstützen. | P1 |
| `BR-ST-10` | Verschachtelte Stepper isolieren, sodass innere Tastaturnavigation niemals Fokusbewegung oder Aktivierung eines äußeren Steppers auslöst. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) enthält die gesamte Wertmathematik, radiale Geometrie, Stepper-Zustandsmaschinen, Optionsvalidatoren und Prop-Getter ohne Framework-Imports und mit DOM-freiem Core-Entry (`tsconfig.pure.json` sauber). | P0 |
| `BR-ARC-02` | Jeder Framework-Adapter (`vanilla`, `react`, `vue`, `svelte`) bietet idiomatische Komponenten, Hooks oder deklarative DOM-Binder auf Basis von `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Jeder Adapter implementiert identische `data-*`-Attributverträge, `--progress-*`-Custom-Properties, ARIA-Attribute, Tastaturnavigation und Randfallverhalten, verifiziert durch eine gemeinsame Matrix (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Es werden keine visuellen CSS-Dateien, Theme-Tokens, Keyframes oder Icon-Assets ausgeliefert. CSS-Custom-Properties werden ausschließlich über typisierte Style-Objekte (Framework-Adapter) oder `style.setProperty()` / `removeProperty()` (Vanilla/DOM-Attach) geschrieben, niemals über verbotene `NS3`-Sinks. | P0 |

---

## 6. Non-Functional Requirements

| Kategorie | Benchmark / Einschränkung |
| --- | --- |
| **Accessibility** | Konform mit WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) und WAI-ARIA-APG-Tastaturkonventionen; **0 Verstöße** in automatisierten `axe-core`-Tests über alle Komponenten und Zustände. |
| **SSR & Hydration** | Null Zugriffe auf `window`, `document`, `navigator` oder `matchMedia` während Modulauswertung oder initialem Komponenten-Render; deterministisches SSR-HTML ohne Hydration-Mismatch-Warnungen in React 18/19, Vue 3, Svelte 5 und Next.js. |
| **Bundle Size** | Einhalten der Regressionsprüfungen in `size-baseline.json` (`X31`): Ziel `<= 4.5 KB` gzipped für `@zealakit/progress` und `<= 4.5 KB` gzipped je Adapter-Entry. |
| **Runtime Dependencies** | `dependencies: {}` in allen 5 Paketen; `@zealakit/ui-engine` (`^1.0.0-beta.3`) und Framework-Runtimes strikt in `peerDependencies` deklariert. |
| **Security & Static Safety** | Bestehen von `check:html-sinks` (`NS3`: null `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` für SSR/Tests; aktuelle Versionen von Chromium, Firefox und Safari (Desktop & Mobile Touch) für DOM-/Pointer-/Tastaturverhalten. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Bereich | Im Umfang (v1) | Außerhalb des Umfangs (v1 / Nicht-Ziele) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next-/Prev-/Reset-Trigger). | Mehrsegment-/gestapelte Fortschrittsbalken, interaktive Slider-/Scrubber-Steuerelemente (`role="slider"`), reine Spinner-Loader ohne `role="progressbar"`-Semantik, Skeleton-Platzhalter. |
| **Styling & UI** | Ungestylte semantische DOM-Primitiven, `data-slot`- / `data-state`- / boolesche `data-*`-Attribute sowie `--progress-*`- / `--progress-circle-*`-CSS-Custom-Properties. | Eingebaute Themes, CSS-Stylesheets, Tailwind-Presets, Haken-/Fehler-SVG-Icons oder CSS-`@keyframes`-Animationen. |
| **Workflow & Data** | Deterministischer linearer und nicht-linearer Stepper-Zustand, Schrittstatus-Flags (`completed`, `error`, `disabled`, `optional`) sowie `onBeforeStepChange` / programmatische Steuerungs-Hooks. | Eingebaute Router-Integration (Next/React Router/Vue Router), Schema-Validierungsbibliotheken (Zod/Valibot) oder asynchrone Formularpersistenz-Orchestrierung. |
| **Navigation & Layout** | 1D-`horizontal`/`vertical`-Roving-Focus für `Stepper` über `@zealakit/ui-engine/keyboard`, RTL-`dir`, `wrap`, Überspringen deaktivierter Schritte. | 2D-Grid-Schrittnavigation, Drag-to-Reorder von Schritten, virtualisierte Schrittlisten (`count` + `getItemAt`-Indexmodus). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adapter für Angular, SolidJS, Qwik oder Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Liefergegenstände | Exit-Gate |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | 5-Paket-Monorepo aufsetzen; `@zealakit/progress` (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, privates `dom/`) und `@zealakit/progress-vanilla` implementieren; Repository-Compliance-Skripte (`check:*`) einrichten. | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, Core-+Vanilla-Unit-/DOM-Tests und alle `check:*`-Skripte bestehen. |
| **Phase 2: Framework Adapters & Parity** | `@zealakit/progress-react`, `@zealakit/progress-vue` (TS `defineComponent` + `h()`) und `@zealakit/progress-svelte` (Svelte-5-Runes) implementieren; gemeinsame `tests/step-1b/`-APG-, Hydration- und Nesting-Matrizen sowie `axe-core`-Suites erstellen. | 100% der APG-Matrixzeilen `covered`, 0 `axe-core`-Verstöße, Hydration- und Nesting-Tests bestehen in allen 4 Adaptern. |
| **Phase 3: Examples, Docs & Beta Release** | Ausführbare `examples/{vanilla,react,vue,svelte,nextjs}` hinzufügen; 9-Sprachen-Übersichten, Paketdokumentation und Consumer-`skills/` verfassen; `size-baseline.json` erfassen; Pack-/Publish-Dry-Run ausführen. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` und Beispiel-Builds bestehen; `v1.0.0-beta.1` auf npm veröffentlichen. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Vollständiges Bestehen des Compliance-Gates (`pnpm check`):** Build, TypeScript-Typprüfungen (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`), Unit- und DOM-Tests über alle 5 Pakete, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` und `check:size-regression` enden sämtlich mit Exit-Code `0`.
2. **Bestehen der Dokumentations- und Paketierungs-Gates (`pnpm readme:check` & `pnpm release:check`):** 9-Sprachen-Dokumentationsparität verifiziert; Tarballs werden sauber ohne geleakte `src/dom/`-Pfade (`NQ6`) oder `workspace:`-Protokolllecks gepackt.
3. **Verhaltens- und Barrierefreiheitsparität:**
   - 100% der Zeilen in `tests/step-1b/apg-matrix.json` besitzen den Status `"covered"` mit zugeordneten Tests in Vanilla, React, Vue und Svelte.
   - 100% der Szenarien zu Wert-Clamping, `NaN`/`±Infinity`-Fallback, radialen Geometriegrenzen, linearen/nicht-linearen Stepper-Übergängen und Tastatur-Überspringen deaktivierter Schritte bestehen in Unit-/DOM- und adapterübergreifenden Tests.
   - Null `axe-core`-Barrierefreiheitsverstöße in jedem Zustand: loading, complete, indeterminate, active, completed, upcoming, error, disabled, horizontal und vertical.
4. **Zero-Dependency- und Isolationsnachweis:** Alle 5 veröffentlichten Manifeste deklarieren `"dependencies": {}` und bestehen `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.de-DE.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.de-DE.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Veröffentlichungsmodell des Core-Pakets (Veröffentlichtes Peer vs. gevendorter privater Core):**
   - *Beobachtete Abweichung:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` und `chrono/packages/core/package.json` setzen alle `"private": false` und erscheinen in den Adapter-`peerDependencies` (`"workspace:^"`), während `disclosure/.agents/AGENTS.md` das Vendoring eines privaten Core nach `dist/vendor/core` beschreibt.
   - *Annahme in diesem BRD:* `@zealakit/progress` hat `"private": false` und ist in den Adapter-`peerDependencies` deklariert (entsprechend allen geprüften `packages/core/package.json`-Manifesten). Vor der Phase-3-Paketierung bestätigen, falls privates Vendoring bevorzugt wird.
2. **Attributbenennung (`data-slot` vs. `data-part`, boolesche Attributwerte):**
   - *Beobachtete Abweichung:* `disclosure` nutzt `data-slot="..."` und `""` (leere Zeichenkette) für boolesche Attribute, während `notice/packages/core/src/attributes/names.ts` `data-notice-part` zusammen mit `boolAttr(v) => v ? "" : undefined` verwendet.
   - *Annahme in diesem BRD:* Vereinheitlichung auf `data-slot` (`progress-bar`, `progress-circle`, `stepper` usw.) und leere Zeichenkette `""` (`boolAttr`), passend zu `disclosure` und `toggle`.
3. **Optionsname für die Strichstärke von `ProgressCircle` (`strokeWidth` vs. `thickness`):**
   - *Annahme:* `strokeWidth` (Standard `4`) verwenden, um direkt an SVG `stroke-width` und `--progress-circle-stroke-width` anzuknüpfen. Vor v1.0 bestätigen, ob ein Alias `thickness` gewünscht ist.
4. **Abschluss-Sentinel des `Stepper`-Workflows (`activeStep === stepCount` vs. separates Flag):**
   - *Annahme:* Das Weiterschreiten über den letzten aktivierten Schritt hinaus per `next()` setzt `activeStep = stepCount` (sodass alle Schritte `0..stepCount-1` in `"completed"` übergehen und `isComplete === true` gilt), während `prev()` weiterhin zum letzten aktivierten Schritt zurückkehren kann. Vor dem Phase-1-Core-Freeze bestätigen.
5. **Standard-`wrap` des `Stepper` und Fokussierbarkeit linear gesperrter Schritte:**
   - *Annahme:* `Stepper` setzt `wrap` standardmäßig auf `false` (im Gegensatz zu `true` bei `ToggleGroup`), da sequenzielle Assistenten klare Start-/Endgrenzen haben; explizit mit `disabled` markierte Schritte werden von `createRovingFocus` übersprungen, während linear gesperrte kommende Schritte mit `aria-disabled="true"` fokussierbar bleiben, damit Screenreader-Nutzer kommende Schritttitel prüfen können. Im Rahmen des Phase-1-APG-Reviews bestätigen.
