# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Campo | Valor |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | Monorepo pnpm de 5 paquetes (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, matemática de valores sin framework, geometría radial, máquina de estados de stepper, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, solo puntos de entrada públicos; cero importaciones de `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, solo ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), licencia MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (sobre `dist/` compilado), `axe-core` |
| **Document Status** | Borrador v1.0 — Base de arquitectura y requisitos |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) es el módulo headless de retroalimentación UI y flujos multipaso en el ecosistema Zealakit dedicado a comunicar **finalización de tareas**, **estado de capacidad/cuotas** y **progresión secuencial por etapas**. Ofrece tres primitivas cohesivas —**Progress Bar**, **Progress Circle** y **Stepper**— construidas sobre un núcleo único sin framework (`@zealakit/progress`) con adaptadores idiomáticos para Vanilla JS/HTML, React, Vue 3 y Svelte 5.

En línea con los paquetes hermanos de Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` mantiene la normalización de valores, la geometría radial, las reglas de transición de pasos, la navegación por teclado y la semántica WAI-ARIA desacopladas del estilo visual, consumiendo `@zealakit/ui-engine` estrictamente como `peerDependency`.

### 2.2 Problem Statement

Los equipos de aplicaciones y mantenedores de sistemas de diseño encuentran repetidamente fallos sutiles de corrección, accesibilidad y mantenimiento al construir indicadores de progreso y flujos multipaso desde cero:

1. **Normalización inconsistente y corrupción en casos límite:**
   - Las barras personalizadas suelen fallar cuando `min` es distinto de cero o negativo, o cuando los valores superan `max`, caen por debajo de `min` o llegan como `NaN` / `±Infinity`.
   - Sin recorte estricto de límites y detección explícita de estado indeterminado, los componentes emiten anchos `NaN%`, `aria-valuenow` inválidos o confunden `0%` determinado con carga indeterminada.
2. **Lógica lineal vs. radial duplicada:**
   - Se implementan por separado cálculos de porcentaje, umbrales de finalización y circunferencia/`stroke-dashoffset` SVG, generando divergencias entre barras y anillos.
3. **Ruido en lectores de pantalla y brechas de accesibilidad:**
   - Los `<div role="progressbar">` suelen omitir nombres accesibles, dejar `aria-valuenow` en carga indeterminada (violando WAI-ARIA 1.2) o saturar al usuario anunciando cada 1% en lugar de hitos mediante una live region compartida.
4. **Estado multipaso frágil y navegación por teclado:**
   - Los asistentes suelen mezclar reglas `linear`, precedencia de `error` vs. `disabled`, estado de conectores, inversión RTL y omisión de pasos deshabilitados entre frameworks.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

El repositorio `progress` cumple los contratos arquitectónicos de [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.es-ES.md) y los monorepos hermanos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`):

- **Contrato Peer Layer-0 estricto (`NS1`, `X23`):** Cada paquete publicado declara `@zealakit/ui-engine` (`^1.0.0-beta.2`) en `peerDependencies` (y `devDependencies` para compilación/pruebas) con `"dependencies": {}`. Al importar solo entradas públicas (`.`, `./keyboard`, `./pointer`) y nunca `/internal`, evita fijar versiones beta exactas (`X23`) y comparte IDs globales, modalidad, roving focus y anuncios.
- **Aislamiento de componentes (`X36`):** `progress` nunca importa ni referencia ningún otro paquete UI `@zealakit/*` (verificado por `check:isolation`).
- **Diseño de 5 paquetes y límite DOM privado (`NQ6`, `G4`):** Sigue `packages/{core,vanilla,react,vue,svelte}`. La lógica pura en `@zealakit/progress` (`packages/core`) se verifica sin DOM mediante `tsconfig.pure.json`, y los helpers DOM privados permanecen en `packages/core/src/dom/` (verificado por `check:dom-private`).
- **Nomenclatura, TypeScript y seguridad estática (`X30`, `NS3`):** Todos los archivos y carpetas usan `kebab-case` (excepto `.svelte` por `X30`); TypeScript usa `type` (sin `interface`), `import type`, especificadores ESM `.js` explícitos y cero sinks HTML/CSS (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Ingeniería predecible:** Misma estructura de 5 paquetes, convenciones `createStore` / `createControllable`, contratos `data-slot` / `data-state` y puertas `pnpm check`.
2. **Libertad visual (100% Headless):** Sin CSS visual, temas, iconos ni keyframes. Estiliza mediante Tailwind, CSS Modules, selectores `[data-slot]` / `[data-state]` o variables `--progress-*`.
3. **Accesible por defecto:** Semántica WAI-ARIA 1.2 / APG, `data-focus-visible`, protección IME, anuncios de hitos mediante `@zealakit/ui-engine` y navegación roving-tabindex que omite pasos deshabilitados.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Necesidades y objetivos |
| --- | --- |
| **Design System Architects** | Núcleo sin dependencias ni framework con recorte determinista de valores, geometría SVG radial, reglas de estado de stepper y contrato estricto `data-*` / variables CSS en React, Vue, Svelte y Vanilla JS. |
| **Product Frontend Engineers** | Primitivas accesibles de Progress Bar, Progress Circle y Stepper con inferencia TypeScript sólida, ergonomía controlada/no controlada y manejo predecible de casos límite. |
| **AI Coding Agents** | Contratos de props claros, códigos de error tipados, máquinas de estado deterministas y puertas automáticas (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Seguimiento lineal de tareas y cuotas (`ProgressBar`):**
   - Subidas de archivos, exportaciones multimedia, importaciones por lotes y trabajos en segundo plano (`0%`–`100%`) con callbacks de finalización.
   - Medidores de uso y cuotas sobre rangos `min`/`max` personalizados.
   - Barras horizontales indeterminadas cuando la duración o tamaño total es desconocido, pasando suavemente a seguimiento determinado.
2. **Métricas radiales compactas y cargadores en línea (`ProgressCircle`):**
   - Anillos KPI en paneles, medidores e indicadores circulares compactos dentro de tarjetas, avatares o botones.
   - Diámetro (`size`) y grosor (`strokeWidth`) configurables sin recalcular circunferencia SVG ni `stroke-dashoffset`.
   - Carga circular indeterminada con la misma semántica ARIA que `ProgressBar`.
3. **Flujos secuenciales y multietapa (`Stepper`):**
   - **Flujos lineales:** Onboarding, checkout, asistentes de configuración y formularios donde los pasos previos obligatorios deben completarse sin errores.
   - **Flujos no lineales:** Secciones de ajustes, revisión de documentos o editores de perfil con salto libre entre pasos habilitados.
   - **Navegación adaptable y accesible:** Cabeceras horizontales en escritorio y verticales en móvil/barra lateral, conectores con estado, omisión de pasos deshabilitados por teclado y controles `next`/`prev`/`goTo`/`reset`.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Requisito | Prioridad |
| --- | --- | --- |
| `BR-PB-01` | Seguimiento determinado sobre límites finitos `min` (por defecto `0`) y `max` (por defecto `100`, `max > min`), recortando valores a `[min, max]` y normalizando en `ratio` (`0..1`) y `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Modo indeterminado cuando `indeterminate: true`, `value === null`, `value === undefined` o `Number.isNaN(value)`. Distinguir `value === 0` (o `value === min`) como `"loading"` determinado al `0%`. | P0 |
| `BR-PB-03` | Modelo explícito de 3 estados en atributos DOM y controlador: `"loading"` (`clampedValue < max`), `"complete"` (`clampedValue >= max`) y `"indeterminate"`. | P0 |
| `BR-PB-04` | WAI-ARIA 1.2 `role="progressbar"` con `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (omitido si es indeterminado), `aria-valuetext` vía `getValueText` y nombre accesible (`aria-label` o `aria-labelledby` con `ProgressBarLabel`). | P0 |
| `BR-PB-05` | Propiedades CSS personalizadas (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) y atributos `data-slot` / `data-state` / `data-*` booleanos sin CSS visual ni sinks `NS3`. | P0 |
| `BR-PB-06` | Modos controlado (`value`) y no controlado (`defaultValue`) junto con `onValueChange`, `onStateChange` y `onComplete` disparado una vez al entrar en `"complete"`. | P0 |
| `BR-PB-07` | Anuncios opcionales de hitos/finalización para lectores de pantalla mediante `announce()` de `@zealakit/ui-engine` sin saturar ni crear live regions locales (`NQ2`). | P1 |
| `BR-PB-08` | Validación determinista de límites (`ProgressOptionsError` si `min >= max` o no finitos) y manejo seguro de `NaN` / `±Infinity` con `devWarn`. | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Requisito | Prioridad |
| --- | --- | --- |
| `BR-PC-01` | Compartir exactamente la misma normalización de valores, recorte, umbral de finalización, máquina de 3 estados (`"loading" \| "complete" \| "indeterminate"`), semántica ARIA y anuncios que `ProgressBar`. | P0 |
| `BR-PC-02` | Proveer un helper puro de geometría radial sin DOM (`computeCircleGeometry`) que derive `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray` y `strokeDashoffset` desde `size` (`48`) y `strokeWidth` (`4`). | P0 |
| `BR-PC-03` | Validar dimensiones radiales (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, finitos), lanzando `ProgressOptionsError` si son inválidas. | P0 |
| `BR-PC-04` | Exponer prop getters (`getRingProps`, `getTrackProps`, `getIndicatorProps`) marcando el SVG decorativo con `aria-hidden="true"` y `focusable="false"` mientras `ProgressCircle` conserva `role="progressbar"`. | P0 |
| `BR-PC-05` | Soportar modo radial indeterminado omitiendo `stroke-dashoffset` y estableciendo `data-indeterminate=""` para animaciones CSS. | P0 |
| `BR-PC-06` | Exponer variables CSS radiales (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) junto a `--progress-*`. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Requisito | Prioridad |
| --- | --- | --- |
| `BR-ST-01` | Seguir el ciclo de vida de cada paso en 5 estados canónicos —`completed`, `active`, `upcoming`, `error` y `disabled`— con precedencia determinista y selectores `data-*` ortogonales. | P0 |
| `BR-ST-02` | Soportar flujos **lineales** (`linear: true`, por defecto) y **no lineales** (`linear: false`). | P0 |
| `BR-ST-03` | Soportar paso activo controlado (`activeStep` + `onActiveStepChange`) y no controlado (`defaultActiveStep`), estado completado (`activeStep === stepCount`) y `onComplete`. | P0 |
| `BR-ST-04` | Proveer controles imperativos y declarativos: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, flags `canNext` / `canPrev` / `isComplete` y prop getters (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | Renderizar conectores `StepperSeparator` entre pasos adyacentes con `aria-hidden="true"` y `data-state` (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | Soportar `orientation="horizontal"` (por defecto) y `orientation="vertical"` con `data-orientation` coherente en raíz, lista, pasos, triggers y separadores. | P0 |
| `BR-ST-07` | Navegación roving `tabindex` con `@zealakit/ui-engine/keyboard` (`createRovingFocus`): una parada `Tab`, `ArrowLeft`/`ArrowRight` (con RTL `dir`), `ArrowUp`/`ArrowDown`, `Home`/`End`, `wrap` (por defecto `false`), omisión de pasos `disabled` y activación con `Enter`/`Space` (respetando `isImeComposing` y `!event.repeat`). | P0 |
| `BR-ST-08` | Semántica accesible: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) con `aria-current="step"`, `aria-invalid="true"`, `disabled`, `aria-disabled="true"` en pasos bloqueados linealmente y `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Anuncios opcionales polite/assertive al cambiar de paso, ocurrir errores o completar el flujo vía `announce()`. (`@zealakit/ui-engine`) | P1 |
| `BR-ST-10` | Aislar steppers anidados para que la navegación interna no afecte al stepper exterior. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requisito | Prioridad |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) contiene toda la matemática, geometría radial, máquinas de estado, validadores y prop getters sin imports de framework ni DOM en la entrada pura (`tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Cada adaptador (`vanilla`, `react`, `vue`, `svelte`) expone componentes, hooks o binders DOM idiomáticos respaldados por `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Todos los adaptadores implementan idénticos contratos `data-*`, `--progress-*`, ARIA, teclado y casos límite verificados por `tests/step-1b/`. | P0 |
| `BR-ARC-04` | Cero archivos CSS visuales, temas, keyframes o iconos. Las variables CSS se escriben solo vía objetos style tipados o `style.setProperty()` / `removeProperty()`. (`NS3`) | P0 |

---

## 6. Non-Functional Requirements

| Categoría | Benchmark / Restricción |
| --- | --- |
| **Accessibility** | Cumplimiento de WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) y WAI-ARIA APG; **0 violaciones** en pruebas automáticas `axe-core`. |
| **SSR & Hydration** | Cero acceso a `window`, `document`, `navigator` o `matchMedia` al evaluar el módulo o renderizar inicialmente; HTML SSR determinista sin advertencias de hidratación en React 18/19, Vue 3, Svelte 5 y Next.js. |
| **Bundle Size** | Cumplir `size-baseline.json` (`X31`): objetivo `<= 4.5 KB` gzip para `@zealakit/progress` y `<= 4.5 KB` gzip por adaptador. |
| **Runtime Dependencies** | `dependencies: {}` en los 5 paquetes; `@zealakit/ui-engine` (`^1.0.0-beta.2`) y runtimes de framework solo en `peerDependencies`. |
| **Security & Static Safety** | Superar `check:html-sinks` (`NS3`), `check:engine-usage`, `check:dom-private`, `check:isolation` y `check:file-names`. (`innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`) |
| **Browser & Runtime Support** | Node `>=20` para SSR/pruebas; Chromium, Firefox y Safari actuales (escritorio y móvil). |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Área | En alcance (v1) | Fuera de alcance (v1 / No objetivos) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next/Prev/Reset triggers). | Barras multisegmento/apiladas, sliders interactivos (`role="slider"`), spinners sin `role="progressbar"`, esqueletos de carga. |
| **Styling & UI** | Primitivas DOM semánticas sin estilos, `data-slot` / `data-state` / `data-*` booleanos y variables `--progress-*` / `--progress-circle-*`. | Temas integrados, hojas CSS, presets Tailwind, iconos SVG o `@keyframes`. |
| **Workflow & Data** | Estado de stepper lineal y no lineal determinista, flags (`completed`, `error`, `disabled`, `optional`) y hooks de control. (`onBeforeStepChange`) | Integración de routers, validación de esquemas (Zod/Valibot) o persistencia asíncrona de formularios. |
| **Navigation & Layout** | Roving focus 1D `horizontal` / `vertical` para `Stepper` con `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap` y omisión de pasos deshabilitados. | Navegación en cuadrícula 2D, reordenación por arrastre o listas virtualizadas (`count` + `getItemAt`). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adaptadores para Angular, SolidJS, Qwik o Web Components. |

---

## 8. Release Strategy & Phasing

| Fase | Entregables | Puerta de salida |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Monorepo de 5 paquetes; `@zealakit/progress` y `@zealakit/progress-vanilla`; scripts de cumplimiento (`check:*`). (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/`) | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, pruebas core + vanilla y todos los `check:*` pasan. |
| **Phase 2: Framework Adapters & Parity** | `@zealakit/progress-react`, `@zealakit/progress-vue` (`defineComponent` + `h()`) y `@zealakit/progress-svelte` (Svelte 5 runes); matrices `tests/step-1b/` y `axe-core`. | 100% de filas APG `covered`, 0 violaciones `axe-core`, pruebas de hidratación y anidamiento aprobadas. |
| **Phase 3: Examples, Docs & Beta Release** | `examples/{vanilla,react,vue,svelte,nextjs}`; documentación en 9 idiomas y `skills/`; `size-baseline.json`; empaquetado y dry-run de publicación. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` y compilación de ejemplos aprobados; publicación `v1.0.0-beta.1` en npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Todas las puertas pasan (`pnpm check`):** Build, typechecks TypeScript, pruebas unitarias y DOM en los 5 paquetes, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` y `check:size-regression` salen con `0`.
2. **Documentación y empaquetado (`pnpm readme:check` & `pnpm release:check`):** Paridad en 9 idiomas verificada; tarballs limpios sin rutas `src/dom/` (`NQ6`) ni `workspace:`.
3. **Paridad de comportamiento y accesibilidad:**
   - 100% de `tests/step-1b/apg-matrix.json` en estado `"covered"` en los 4 adaptadores.
   - 100% de pruebas de recorte, `NaN`/`±Infinity`, geometría radial, transiciones y omisión de pasos deshabilitados aprobadas.
   - Cero violaciones `axe-core` en todos los estados.
4. **Cero dependencias y aislamiento:** Los 5 manifiestos declaran `"dependencies": {}` y pasan `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.es-ES.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.es-ES.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Modelo de publicación del Core (Published Peer vs. Vendored Private Core):**
   - *Variación observada:* `disclosure`, `notice`, `overlay`, `pattern-input` y `chrono` usan `"private": false` en `packages/core/package.json` y `peerDependencies` (`"workspace:^"`), mientras `disclosure/.agents/AGENTS.md` describe vendoring en `dist/vendor/core`.
   - *Suposición en este BRD:* `@zealakit/progress` usa `"private": false` y se declara en `peerDependencies`.
2. **Nomenclatura de atributos (`data-slot` vs. `data-part`, valores booleanos):**
   - *Variación observada:* `disclosure` usa `data-slot="..."` y `""`, mientras `notice` usa `data-notice-part`.
   - *Suposición en este BRD:* Estandarizar en `data-slot` y cadena vacía `""` (`boolAttr`).
3. **Nombre de opción de grosor en `ProgressCircle` (`strokeWidth` vs. `thickness`):**
   - *Suposición:* Usar `strokeWidth` (por defecto `4`) para alinearse con SVG `stroke-width` y `--progress-circle-stroke-width`.
4. **Centinela de finalización en `Stepper` (`activeStep === stepCount` vs. bandera separada):**
   - *Suposición:* Avanzar tras el último paso habilitado con `next()` establece `activeStep = stepCount` (`isComplete === true`), permitiendo retroceder con `prev()`.
5. **`wrap` por defecto en `Stepper` y foco en pasos bloqueados linealmente:**
   - *Suposición:* `Stepper` usa `wrap: false` por defecto; los pasos `disabled` se omiten en `createRovingFocus`, mientras que los pasos futuros bloqueados linealmente siguen siendo enfocables con `aria-disabled="true"`.
