# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Champ | Valeur |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | Monorepo pnpm à 5 paquets (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, calcul de valeurs indépendant du framework, géométrie radiale, machine à états du stepper, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, points d'entrée publics uniquement ; aucun import `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, ESM uniquement (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte : `["**/*.svelte"]`), licence MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (sur le `dist/` compilé), `axe-core` |
| **Document Status** | Brouillon v1.0 — Base d'architecture et d'exigences |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) est le module d'interface utilisateur headless dédié au retour visuel et aux workflows multi-étapes dans l'écosystème Zealakit, conçu pour communiquer **l'avancement des tâches**, **l'état de capacité/quota** et **la progression séquentielle par étapes**. Il fournit trois primitives cohérentes — **Progress Bar**, **Progress Circle** et **Stepper** — bâties sur un noyau unique indépendant de tout framework (`@zealakit/progress`) et exposées via des adaptateurs idiomatiques pour Vanilla JS/HTML, React, Vue 3 et Svelte 5.

En cohérence avec les paquets frères de l'écosystème Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` découple la normalisation des valeurs, la géométrie radiale, les règles de transition d'étapes, la navigation clavier et la sémantique WAI-ARIA du style visuel, et consomme `@zealakit/ui-engine` strictement en tant que `peerDependency`.

### 2.2 Problem Statement

Les équipes applicatives et les mainteneurs de design systems rencontrent fréquemment des défauts subtils de justesse, d'accessibilité et de maintenabilité lorsqu'ils construisent des indicateurs de progression et des workflows multi-étapes de zéro ou via des wrappers ad hoc :

1. **Normalisation des valeurs incohérente et corruption des cas limites :**
   - Les barres de progression personnalisées échouent souvent lorsque `min` est non nul ou négatif (par ex. écarts de quota ou repères de température/décalage), ou lorsque les valeurs entrantes dépassent `max`, descendent sous `min`, ou arrivent sous forme de `NaN` / `±Infinity`.
   - Sans bornage strict ni détection explicite de l'état indéterminé, les composants émettent des largeurs `NaN%`, des attributs `aria-valuenow` cassés, ou confondent une progression déterminée à `0%` avec un chargement indéterminé.
2. **Duplication de la logique linéaire et radiale :**
   - Les équipes implémentent souvent séparément le calcul de pourcentage, les seuils d'achèvement et le calcul de circonférence/`stroke-dashoffset` SVG pour les barres linéaires et les jauges circulaires, provoquant des dérives visuelles et sémantiques entre boutons, cartes et métriques de tableau de bord.
3. **Bruit pour les lecteurs d'écran et lacunes d'accessibilité :**
   - Les éléments `<div role="progressbar">` natifs ou personnalisés omettent souvent le nom accessible requis, laissent `aria-valuenow` renseigné pendant un chargement indéterminé (en violation de WAI-ARIA 1.2), ou saturent les technologies d'assistance en annonçant chaque incrément de 1% au lieu des jalons significatifs ou des transitions d'achèvement via une live region partagée.
4. **État de workflow multi-étapes et navigation clavier fragiles :**
   - Les assistants et formulaires multi-étapes entremêlent souvent le verrouillage `linear`, la priorité entre `error` et `disabled`, le calcul de l'état des connecteurs, l'inversion des flèches en RTL et le saut des étapes désactivées entre frameworks, entraînant un comportement de focus incohérent et des adaptateurs fragmentés.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Le dépôt `progress` respecte les contrats architecturaux établis dans [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.fr-FR.md) et les monorepos composants frères (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`) :

- **Contrat Peer Layer-0 strict (`NS1`, `X23`) :** Chaque paquet publié dans `progress` déclare `@zealakit/ui-engine` (`^1.0.0-beta.3`) dans `peerDependencies` (et `devDependencies` pour la compilation/les tests locaux) et conserve `"dependencies": {}`. Comme `progress` n'importe que les points d'entrée publics de `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) et jamais `@zealakit/ui-engine/internal`, il évite le verrouillage exact de version bêta (`X23`) et partage proprement les identifiants globaux de page, le suivi de modalité, le roving focus et les annonces live-region.
- **Isolation des composants (`X36`) :** `progress` n'importe, n'embarque et ne référence jamais aucun paquet composant UI frère `@zealakit/*` dans les manifestes, le code source, les tests, les exemples ou les scripts (vérifié par `check:isolation`).
- **Structure à 5 paquets et frontière DOM privée (`NQ6`, `G4`) :** Suit l'organisation canonique `packages/{core,vanilla,react,vue,svelte}`. La normalisation pure des valeurs, la géométrie radiale, les reducers du stepper et les prop getters résident dans `@zealakit/progress` (`packages/core`), vérifiés sans DOM via `tsconfig.pure.json`, tandis que les helpers impératifs d'attachement DOM restent privés sous `packages/core/src/dom/` (jamais exposés dans `exports` ni `files`, vérifié par `check:dom-private`).
- **Nommage, TypeScript et sûreté statique (`X30`, `NS3`) :** Tous les fichiers sources et dossiers utilisent `kebab-case` (noms de composants `.svelte` exemptés selon `X30`) ; TypeScript utilise des alias `type` (aucun `interface`), `import type`, des spécificateurs ESM `.js` explicites et zéro sink d'injection HTML/CSS (`NS3` — notamment jamais `setAttribute("style", ...)` ni `.style.cssText = ...`).

### 3.2 Value Proposition Across the Ecosystem

1. **Ingénierie prévisible :** Les développeurs et les agents de codage IA passant entre `disclosure`, `notice`, `omniselect`, `pattern-input`, `toggle` et `progress` retrouvent la même structure à 5 paquets, les conventions d'état `createStore` / `createControllable`, les contrats d'attributs `data-slot` / `data-state` et les portes de vérification automatisées `pnpm check`.
2. **Liberté visuelle (100% Headless) :** `progress` ne livre aucun CSS visuel, thème, couleur, icône ni keyframe d'animation. Les consommateurs stylisent chaque barre, anneau et indicateur d'étape avec l'approche CSS de leur choix (Tailwind, CSS Modules, sélecteurs CSS natifs ciblant `[data-slot]` et `[data-state]`, ou propriétés personnalisées `--progress-*`).
3. **Accessible par défaut :** Chaque indicateur et stepper encode la sémantique WAI-ARIA 1.2 / APG, `data-focus-visible` sensible à la modalité, la sécurité de composition IME, les annonces en direct régulées par jalons via `@zealakit/ui-engine` et une navigation clavier à roving-tabindex qui saute les étapes désactivées.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Besoins et objectifs |
| --- | --- |
| **Design System Architects** | Un noyau sans dépendance et indépendant du framework doté d'un bornage de valeur déterministe, d'une géométrie SVG radiale, de règles d'état stepper et d'un contrat strict `data-*` / propriétés personnalisées CSS partagé entre React, Vue, Svelte et Vanilla JS. |
| **Product Frontend Engineers** | Des primitives Progress Bar, Progress Circle et Stepper accessibles prêtes à l'emploi avec une inférence TypeScript robuste, une ergonomie controlled/uncontrolled et une gestion prévisible des cas limites. |
| **AI Coding Agents** | Des contrats de props sans ambiguïté, des codes d'erreur typés explicites, des machines à états déterministes et des portes de conformité automatisées (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Suivi linéaire de tâches et quotas de ressources (`ProgressBar`) :**
   - Téléversements de fichiers, exports média, imports par lots et tâches d'arrière-plan multi-étapes avec pourcentages déterminés (`0%`–`100%`) et callbacks d'achèvement.
   - Jauges d'utilisation de ressources et de quotas (stockage consommé, limites de débit API, complétion de profil) sur des plages `min`/`max` personnalisées.
   - Barres de chargement horizontales indéterminées lorsque la taille totale ou la durée est initialement inconnue, basculant sans heurt vers un suivi déterminé dès l'arrivée des métadonnées de progression.
2. **Métriques radiales compactes et chargeurs en ligne (`ProgressCircle`) :**
   - Anneaux KPI de tableau de bord, jauges de compétence/score et indicateurs de téléversement circulaires compacts dans des cartes, avatars ou boutons d'action.
   - Configurations personnalisées de diamètre (`size`) et d'épaisseur d'anneau (`strokeWidth`) sans réécrire la géométrie SVG de circonférence ou `stroke-dashoffset`.
   - États de chargement indéterminés compacts en spinner/anneau partageant exactement la même sémantique ARIA et d'état que `ProgressBar`.
3. **Workflows séquentiels et multi-étapes (`Stepper`) :**
   - **Workflows linéaires :** Intégration de compte, tunnel de commande e-commerce, assistants de configuration cloud/workspace et formulaires multi-étapes où les étapes obligatoires précédentes doivent être terminées sans erreur avant d'avancer.
   - **Workflows non linéaires :** Sections de paramètres, flux de révision de documents ou éditeurs de profil où l'utilisateur peut sauter librement vers toute étape non désactivée.
   - **Navigation responsive et accessible :** En-têtes d'étapes horizontaux sur ordinateur et steppers verticaux sur mobile/barre latérale avec connecteurs reflétant l'état des étapes, navigation clavier sautant les étapes désactivées et contrôles `next`/`prev`/`goTo`/`reset`.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-PB-01` | Prendre en charge le suivi de progression déterminé sur des bornes finies configurables `min` (par défaut `0`) et `max` (par défaut `100`, strictement `max > min`), en bornant les valeurs finies dans `[min, max]` et en les normalisant proprement en `ratio` (`0..1`) et `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Prendre en charge le mode de chargement indéterminé lorsque `indeterminate: true`, `value === null`, `value === undefined` ou `Number.isNaN(value)`. Distinguer clairement `value === 0` (ou `value === min`) comme état déterminé `"loading"` à `0%`, jamais indéterminé. | P0 |
| `BR-PB-03` | Exposer un modèle explicite à 3 états dans les attributs DOM et l'état du contrôleur : `"loading"` (déterminé, `clampedValue < max`), `"complete"` (déterminé, `clampedValue >= max`) et `"indeterminate"`. | P0 |
| `BR-PB-04` | Exposer WAI-ARIA 1.2 `role="progressbar"` avec `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (strictement omis en mode indéterminé), `aria-valuetext` personnalisable via `getValueText`, et un nom accessible (`aria-label` ou `aria-labelledby` associé à `ProgressBarLabel`). | P0 |
| `BR-PB-05` | Exposer des propriétés personnalisées CSS headless (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) et des attributs `data-slot` / `data-state` / `data-*` booléens sans livrer de CSS visuel ni utiliser de sinks de style interdits (`NS3`). | P0 |
| `BR-PB-06` | Prendre en charge les modes controlled (`value`) et uncontrolled (`defaultValue`) avec `onValueChange`, `onStateChange` et `onComplete` déclenché sur front montant (une seule fois par transition vers `"complete"`). | P0 |
| `BR-PB-07` | Prendre en charge les annonces lecteur d'écran optionnelles sur jalons/achèvement via `announce()` de `@zealakit/ui-engine` sans saturer les technologies d'assistance à chaque incrément ni créer de live regions par composant (`NQ2`). | P1 |
| `BR-PB-08` | Valider les bornes de manière déterministe (`ProgressOptionsError` si `min >= max` ou bornes non finies) et gérer sans erreur les valeurs `NaN` / `±Infinity` avec diagnostics en mode développement (`devWarn`). | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-PC-01` | Partager exactement la même normalisation de valeurs, le bornage, le seuil d'achèvement, la machine à 3 états (`"loading" \| "complete" \| "indeterminate"`), la sémantique ARIA et le modèle d'annonces par jalons que `ProgressBar`. | P0 |
| `BR-PC-02` | Fournir un helper de géométrie radiale pur et sans DOM (`computeCircleGeometry`) dérivant `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray` et `strokeDashoffset` à partir de `size` (par défaut `48`) et `strokeWidth` (par défaut `4`) configurables. | P0 |
| `BR-PC-03` | Valider les options de géométrie radiale (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, tous finis), en levant `ProgressOptionsError` en cas de dimensions invalides. | P0 |
| `BR-PC-04` | Exposer des prop getters sémantiques d'anneau (`getRingProps`, `getTrackProps`, `getIndicatorProps`) marquant le SVG décoratif avec `aria-hidden="true"` et `focusable="false"` tout en conservant `role="progressbar"` sur l'élément racine `ProgressCircle`. | P0 |
| `BR-PC-05` | Prendre en charge proprement le mode radial indéterminé en omettant `stroke-dashoffset` sur le cercle indicateur et en définissant `data-indeterminate=""` afin que les consommateurs puissent piloter des animations CSS de rotation/tiret. | P0 |
| `BR-PC-06` | Exposer les propriétés personnalisées CSS radiales (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) aux côtés des propriétés partagées `--progress-*`. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-ST-01` | Suivre le cycle de vie de chaque étape à travers 5 états canoniques — `completed`, `active`, `upcoming`, `error` et `disabled` — avec une priorité d'état déterministe et des sélecteurs d'état `data-*` orthogonaux. | P0 |
| `BR-ST-02` | Prendre en charge les flux **linéaires** (`linear: true`, par défaut — exigeant que les étapes précédentes non désactivées et non optionnelles soient terminées sans erreur avant d'avancer, tout en autorisant le retour arrière) et **non linéaires** (`linear: false` — autorisant la navigation directe vers toute étape non désactivée). | P0 |
| `BR-ST-03` | Prendre en charge le suivi de l'étape active en mode controlled (`activeStep` + `onActiveStepChange`) et uncontrolled (`defaultActiveStep`, par défaut la première étape activée), l'état d'achèvement du workflow (`activeStep === stepCount` à la fin de la dernière étape) et `onComplete`. | P0 |
| `BR-ST-04` | Fournir des contrôles impératifs et déclaratifs du workflow : `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, les drapeaux dérivés `canNext` / `canPrev` / `isComplete`, et les prop getters de déclencheurs (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | Rendre des connecteurs `StepperSeparator` entre étapes adjacentes avec `aria-hidden="true"` et `data-state` reflétant la progression (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | Prendre en charge `orientation="horizontal"` (par défaut) et `orientation="vertical"`, en exposant `data-orientation` de manière cohérente sur la racine stepper, la liste, les étapes, les déclencheurs et les séparateurs. | P0 |
| `BR-ST-07` | Implémenter une navigation clavier roving `tabindex` adossée à `@zealakit/ui-engine/keyboard` (`createRovingFocus`) : un seul arrêt `Tab` pour la liste d'étapes, `ArrowLeft`/`ArrowRight` (avec prise en charge RTL `dir`) à l'horizontale, `ArrowUp`/`ArrowDown` à la verticale, `Home`/`End`, `wrap` configurable (par défaut `false`), saut des étapes `disabled` et activation manuelle via `Enter`/`Space` (respectant `isImeComposing` et `!event.repeat`). | P0 |
| `BR-ST-08` | Exposer une sémantique accessible : `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) avec `aria-current="step"` sur l'étape active, `aria-invalid="true"` sur les étapes en erreur, `disabled` natif sur les étapes désactivées, `aria-disabled="true"` sur les étapes à venir verrouillées en mode linéaire, et `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Prendre en charge des annonces lecteur d'écran optionnelles polite/assertive lors des changements d'étape, des erreurs de validation et de l'achèvement du workflow via `announce()` de `@zealakit/ui-engine`. | P1 |
| `BR-ST-10` | Isoler les steppers imbriqués afin que la navigation clavier interne ne déclenche jamais de déplacement de focus ni d'activation sur un stepper parent. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) contient toute la logique mathématique de valeurs, la géométrie radiale, les machines à états du stepper, les validateurs d'options et les prop getters sans aucun import de framework et avec une entrée core sans DOM (`tsconfig.pure.json` propre). | P0 |
| `BR-ARC-02` | Chaque adaptateur framework (`vanilla`, `react`, `vue`, `svelte`) expose des composants, hooks ou lieurs DOM déclaratifs idiomatiques adossés à `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Chaque adaptateur implémente des contrats d'attributs `data-*`, des propriétés personnalisées `--progress-*`, des attributs ARIA, une navigation clavier et des comportements de cas limites identiques, vérifiés par une matrice partagée (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Aucun fichier CSS visuel, token de thème, keyframe ni icône n'est livré. Les propriétés personnalisées CSS sont écrites uniquement via des objets style typés (adaptateurs framework) ou `style.setProperty()` / `removeProperty()` (attachement Vanilla/DOM), jamais via les sinks interdits `NS3`. | P0 |

---

## 6. Non-Functional Requirements

| Catégorie | Critère / Contrainte |
| --- | --- |
| **Accessibility** | Conforme à WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) et aux conventions clavier WAI-ARIA APG ; **0 violation** dans les tests automatisés `axe-core` sur tous les composants et états. |
| **SSR & Hydration** | Aucun accès à `window`, `document`, `navigator` ou `matchMedia` pendant l'évaluation de module ou le rendu initial ; balisage HTML SSR déterministe sans avertissement de discordance d'hydratation sous React 18/19, Vue 3, Svelte 5 et Next.js. |
| **Bundle Size** | Respecter les vérifications de régression `size-baseline.json` (`X31`) : cible `<= 4.5 KB` gzippé pour `@zealakit/progress` et `<= 4.5 KB` gzippé par entrée d'adaptateur. |
| **Runtime Dependencies** | `dependencies: {}` dans les 5 paquets ; `@zealakit/ui-engine` (`^1.0.0-beta.3`) et les runtimes de framework déclarés strictement dans `peerDependencies`. |
| **Security & Static Safety** | Passer `check:html-sinks` (`NS3` : zéro `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` pour SSR/tests ; navigateurs modernes Chromium, Firefox et Safari (bureau et tactile mobile) pour le comportement DOM/pointeur/clavier. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Domaine | Dans le périmètre (v1) | Hors périmètre (v1 / Non-objectifs) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, déclencheurs Next/Prev/Reset). | Barres de progression multi-segments / empilées, contrôles slider/scrubber interactifs (`role="slider"`), chargeurs spinner seuls sans sémantique `role="progressbar"`, squelettes de chargement. |
| **Styling & UI** | Primitives DOM sémantiques non stylisées, attributs `data-slot` / `data-state` / `data-*` booléens et propriétés personnalisées CSS `--progress-*` / `--progress-circle-*`. | Thèmes intégrés, feuilles de style CSS, presets Tailwind, icônes SVG coche/erreur ou animations CSS `@keyframes`. |
| **Workflow & Data** | État déterministe de stepper linéaire et non linéaire, drapeaux d'état d'étape (`completed`, `error`, `disabled`, `optional`) et `onBeforeStepChange` / hooks de contrôle programmatique. | Intégration routeur intégrée (Next/React Router/Vue Router), bibliothèques de validation de schéma (Zod/Valibot) ou orchestration de persistance asynchrone de formulaires. |
| **Navigation & Layout** | Roving focus 1D `horizontal` / `vertical` pour `Stepper` via `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, saut des étapes désactivées. | Navigation en grille 2D, réorganisation par glisser-déposer, listes d'étapes virtualisées (mode index `count` + `getItemAt`). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adaptateurs Angular, SolidJS, Qwik ou Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Livrables | Porte de sortie |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Structurer le monorepo à 5 paquets ; implémenter `@zealakit/progress` (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/` privé) et `@zealakit/progress-vanilla` ; mettre en place les scripts de conformité (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, tests unitaires/DOM core + vanilla et tous les scripts `check:*` réussissent. |
| **Phase 2: Framework Adapters & Parity** | Implémenter `@zealakit/progress-react`, `@zealakit/progress-vue` (TS `defineComponent` + `h()`) et `@zealakit/progress-svelte` (runes Svelte 5) ; rédiger les matrices partagées `tests/step-1b/` APG, hydratation et imbrication ainsi que les suites `axe-core`. | 100% des lignes de la matrice APG à `covered`, 0 violation `axe-core`, tests d'hydratation et d'imbrication validés sur les 4 adaptateurs. |
| **Phase 3: Examples, Docs & Beta Release** | Ajouter des exemples exécutables `examples/{vanilla,react,vue,svelte,nextjs}` ; rédiger les aperçus en 9 langues, la documentation des paquets et les `skills/` consommateurs ; enregistrer `size-baseline.json` ; exécuter pack/publish en dry-run. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` et les builds d'exemples réussissent ; publier `v1.0.0-beta.1` sur npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Passage complet de la porte de conformité (`pnpm check`) :** Build, vérifications TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`), tests unitaires et DOM sur les 5 paquets, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` et `check:size-regression` se terminent tous avec le code `0`.
2. **Passage des portes documentation et empaquetage (`pnpm readme:check` & `pnpm release:check`) :** Parité documentaire sur 9 langues vérifiée ; les tarballs sont empaquetés proprement sans fuite de chemins `src/dom/` (`NQ6`) ni de protocole `workspace:`.
3. **Parité comportementale et d'accessibilité :**
   - 100% des lignes de `tests/step-1b/apg-matrix.json` ont le statut `"covered"` avec des tests associés dans Vanilla, React, Vue et Svelte.
   - 100% des scénarios de bornage de valeurs, repli `NaN`/`±Infinity`, bornes de géométrie radiale, transitions stepper linéaires/non linéaires et saut clavier des étapes désactivées réussissent dans les tests unitaires/DOM et inter-adaptateurs.
   - Zéro violation d'accessibilité `axe-core` dans chaque état loading, complete, indeterminate, active, completed, upcoming, error, disabled, horizontal et vertical.
4. **Preuve zéro dépendance et isolation :** Les 5 manifestes publiés déclarent `"dependencies": {}` et réussissent `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.fr-FR.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.fr-FR.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Modèle de publication du Core Package (Peer publié vs. Core privé vendored) :**
   - *Variation observée :* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` et `chrono/packages/core/package.json` définissent tous `"private": false` et apparaissent dans les `peerDependencies` des adaptateurs (`"workspace:^"`), tandis que `disclosure/.agents/AGENTS.md` décrit le vendoring d'un core privé dans `dist/vendor/core`.
   - *Hypothèse dans ce BRD :* `@zealakit/progress` a `"private": false` et est déclaré dans les `peerDependencies` des adaptateurs (conformément à tous les manifestes `packages/core/package.json` inspectés). Confirmer avant l'empaquetage de la Phase 3 si le vendoring privé est préféré.
2. **Nommage des attributs (`data-slot` vs. `data-part`, valeurs d'attributs booléens) :**
   - *Variation observée :* `disclosure` utilise `data-slot="..."` et `""` (chaîne vide) pour les attributs booléens, tandis que `notice/packages/core/src/attributes/names.ts` utilise `data-notice-part` avec `boolAttr(v) => v ? "" : undefined`.
   - *Hypothèse dans ce BRD :* Standardiser sur `data-slot` (`progress-bar`, `progress-circle`, `stepper`, etc.) et la chaîne vide `""` (`boolAttr`), conformément à `disclosure` et `toggle`.
3. **Nom de l'option d'épaisseur de `ProgressCircle` (`strokeWidth` vs. `thickness`) :**
   - *Hypothèse :* Utiliser `strokeWidth` (par défaut `4`) pour s'aligner directement sur SVG `stroke-width` et `--progress-circle-stroke-width`. Confirmer si un alias `thickness` est souhaité avant la v1.0.
4. **Sentinelle d'achèvement de workflow `Stepper` (`activeStep === stepCount` vs. drapeau distinct) :**
   - *Hypothèse :* Avancer au-delà de la dernière étape activée via `next()` définit `activeStep = stepCount` (de sorte que chaque étape `0..stepCount-1` passe à `"completed"` et `isComplete === true`), tout en permettant à `prev()` de revenir à la dernière étape activée. Confirmer avant le gel du core en Phase 1.
5. **Valeur par défaut de `wrap` pour `Stepper` et focalisabilité des étapes verrouillées en mode linéaire :**
   - *Hypothèse :* `Stepper` définit `wrap` à `false` par défaut (contrairement au `true` de `ToggleGroup`) car les assistants séquentiels ont un début et une fin explicites ; les étapes explicitement `disabled` sont sautées par `createRovingFocus`, tandis que les étapes à venir verrouillées en mode linéaire restent focalisables avec `aria-disabled="true"` afin que les utilisateurs de lecteurs d'écran puissent consulter les titres des étapes suivantes. Confirmer lors de la revue APG de la Phase 1.
