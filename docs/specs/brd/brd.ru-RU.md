# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Поле | Значение |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | 5-пакетный pnpm monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, не зависящая от фреймворков математика значений, радиальная геометрия, конечный автомат stepper, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, только публичные точки входа; без импорта `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, только ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), лицензия MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (по собранному `dist/`), `axe-core` |
| **Document Status** | Черновик v1.0 — Базовая архитектура и требования |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) — модуль headless UI-обратной связи и пошаговых процессов в экосистеме Zealakit, предназначенный для отображения **выполнения задач**, **состояния квот/ёмкости** и **последовательных многоэтапных процессов**. Он предоставляет три согласованных примитива — **Progress Bar**, **Progress Circle** и **Stepper** — на базе единого независимого от фреймворков ядра (`@zealakit/progress`) с идиоматическими адаптерами для Vanilla JS/HTML, React, Vue 3 и Svelte 5.

В соответствии с другими пакетами экосистемы Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` отделяет нормализацию значений, радиальную геометрию, правила переходов шагов, клавиатурную навигацию и семантику WAI-ARIA от визуального оформления и использует `@zealakit/ui-engine` строго как `peerDependency`.

### 2.2 Problem Statement

Команды разработки и сопровождения дизайн-систем регулярно сталкиваются со скрытыми ошибками корректности, доступности и поддержки при создании индикаторов прогресса и пошаговых мастеров с нуля:

1. **Несогласованная нормализация значений и граничные сбои:**
   - Самописные индикаторы часто ломаются при ненулевом или отрицательном `min`, а также когда значения превышают `max`, опускаются ниже `min` или приходят как `NaN` / `±Infinity`.
   - Без строгого ограничения границ и явного определения неопределённого состояния компоненты выдают ширину `NaN%`, некорректный `aria-valuenow` или путают `0%` с состоянием загрузки.
2. **Дублирование линейной и радиальной логики:**
   - Команды отдельно реализуют расчёт процентов, порогов завершения и длины окружности/`stroke-dashoffset` SVG для полос и колец, что приводит к расхождению поведения.
3. **Шум для скринридеров и пробелы доступности:**
   - Элементы `<div role="progressbar">` нередко не имеют обязательного доступного имени, сохраняют `aria-valuenow` в неопределённом состоянии (нарушая WAI-ARIA 1.2) или озвучивают каждый 1% вместо ключевых вех через общий live region.
4. **Хрупкое состояние многошаговых процессов и клавиатурная навигация:**
   - Мастера часто смешивают `linear`-блокировку, приоритет `error` и `disabled`, расчёт состояния соединителей, инверсию стрелок в RTL и пропуск отключённых шагов между фреймворками.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Репозиторий `progress` следует архитектурным контрактам из [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.ru-RU.md) и родственных монорепозиториев (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`):

- **Строгий Layer-0 Peer-контракт (`NS1`, `X23`):** Каждый публикуемый пакет `progress` объявляет `@zealakit/ui-engine` (`^1.0.0-beta.2`) в `peerDependencies` (и `devDependencies` для сборки/тестов) при `"dependencies": {}`. Импортируются только публичные точки входа (`.`, `./keyboard`, `./pointer`) без `/internal`, что исключает жёсткую привязку к beta (`X23`) и позволяет разделять глобальные ID, модальность, roving focus и live-region.
- **Изоляция компонентов (`X36`):** `progress` никогда не импортирует и не упоминает соседние UI-пакеты `@zealakit/*` (проверяется `check:isolation`).
- **5-пакетная структура и приватная граница DOM (`NQ6`, `G4`):** Каноническая структура `packages/{core,vanilla,react,vue,svelte}`. Чистая логика в `@zealakit/progress` (`packages/core`) проверяется через `tsconfig.pure.json`, а приватные DOM-хелперы находятся в `packages/core/src/dom/` (исключены из `exports` и `files`, проверяется `check:dom-private`).
- **Именование, TypeScript и статическая безопасность (`X30`, `NS3`):** Все файлы и каталоги в `kebab-case` (кроме `.svelte` по `X30`); TypeScript использует `type` (без `interface`), `import type`, явные `.js` спецификаторы ESM и ноль HTML/CSS-инъекций (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Предсказуемая разработка:** Единая 5-пакетная структура, соглашения `createStore` / `createControllable`, контракты `data-slot` / `data-state` и автоматические проверки `pnpm check`.
2. **Свобода оформления (100% Headless):** Никакого встроенного CSS, тем, цветов, иконок или keyframes. Стилизация через Tailwind, CSS Modules, селекторы `[data-slot]` / `[data-state]` и переменные `--progress-*`.
3. **Доступность по умолчанию:** Семантика WAI-ARIA 1.2 / APG, `data-focus-visible`, защита от IME-композиции, дозированные объявления вех через `@zealakit/ui-engine` и roving-tabindex с пропуском отключённых шагов.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Персона | Потребности и цели |
| --- | --- |
| **Design System Architects** | Независимое от фреймворков ядро без зависимостей с детерминированным ограничением значений, радиальной геометрией SVG, правилами шагов и единым контрактом `data-*` / CSS-переменных для React, Vue, Svelte и Vanilla JS. |
| **Product Frontend Engineers** | Готовые доступные примитивы Progress Bar, Progress Circle и Stepper со строгим выводом типов TypeScript, controlled/uncontrolled API и надёжной обработкой крайних случаев. |
| **AI Coding Agents** | Однозначные контракты пропсов, типизированные коды ошибок, детерминированные конечные автоматы и автоматические проверки (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Линейное отслеживание задач и квот (`ProgressBar`):**
   - Загрузка файлов, экспорт медиа, пакетный импорт и фоновые задачи с процентами `0%`–`100%` и колбэком завершения.
   - Индикаторы квот и ресурсов (хранилище, лимиты API, заполненность профиля) на произвольных диапазонах `min`/`max`.
   - Неопределённая горизонтальная полоса загрузки при неизвестном размере/длительности с плавным переходом к определённому прогрессу.
2. **Компактные радиальные метрики и встроенные лоадеры (`ProgressCircle`):**
   - Кольца KPI на дашбордах, шкалы оценок и компактные круглые индикаторы внутри карточек, аватаров и кнопок.
   - Настройка диаметра (`size`) и толщины (`strokeWidth`) без ручного расчёта длины окружности SVG и `stroke-dashoffset`.
   - Неопределённое состояние вращающегося кольца с той же ARIA-семантикой, что и у `ProgressBar`.
3. **Последовательные и многоэтапные процессы (`Stepper`):**
   - **Линейные процессы:** Онбординг, оформление заказа, мастеры настройки, где предыдущие обязательные шаги должны завершиться без ошибок.
   - **Нелинейные процессы:** Разделы настроек, ревью документов или редакторы профиля со свободным переходом к любому доступному шагу.
   - **Адаптивная и доступная навигация:** Горизонтальный режим для десктопа и вертикальный для мобильных/боковых панелей, соединители со статусом, пропуск отключённых шагов с клавиатуры и управление `next`/`prev`/`goTo`/`reset`.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Требование | Приоритет |
| --- | --- | --- |
| `BR-PB-01` | Поддержка определённого прогресса в конечных границах `min` (по умолчанию `0`) и `max` (по умолчанию `100`, строго `max > min`), ограничение значений в `[min, max]` и нормализация в `ratio` (`0..1`) и `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Поддержка неопределённого режима при `indeterminate: true`, `value === null`, `value === undefined` или `Number.isNaN(value)`. Чёткое отличие `value === 0` (или `value === min`) как определённого `"loading"` при `0%`. | P0 |
| `BR-PB-03` | Явная 3-состояния модель в DOM и контроллере: `"loading"` (`clampedValue < max`), `"complete"` (`clampedValue >= max`) и `"indeterminate"`. | P0 |
| `BR-PB-04` | Семантика WAI-ARIA 1.2 `role="progressbar"` с `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (строго отсутствует в неопределённом режиме), настраиваемым `aria-valuetext` через `getValueText` и доступным именем (`aria-label` или `aria-labelledby` с `ProgressBarLabel`). | P0 |
| `BR-PB-05` | Предоставление headless CSS-переменных (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) и атрибутов `data-slot` / `data-state` / булевых `data-*` без визуального CSS и запрещённых sink-операций (`NS3`). | P0 |
| `BR-PB-06` | Поддержка controlled (`value`) и uncontrolled (`defaultValue`) режимов, а также `onValueChange`, `onStateChange` и однократного `onComplete` при переходе в `"complete"`. | P0 |
| `BR-PB-07` | Опциональные объявления вех/завершения для скринридеров через `announce()` из `@zealakit/ui-engine` без спама на каждом шаге и без локальных live region (`NQ2`). | P1 |
| `BR-PB-08` | Детерминированная проверка границ (`ProgressOptionsError` при `min >= max` или нечисловых границах) и безопасная обработка `NaN` / `±Infinity` с предупреждениями в dev-режиме (`devWarn`). | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Требование | Приоритет |
| --- | --- | --- |
| `BR-PC-01` | Полное переиспользование нормализации значений, ограничения границ, порога завершения, 3-состояний модели (`"loading" \| "complete" \| "indeterminate"`), ARIA-семантики и модели объявлений `ProgressBar`. | P0 |
| `BR-PC-02` | Чистый без-DOM хелпер радиальной геометрии (`computeCircleGeometry`), вычисляющий `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray` и `strokeDashoffset` из `size` (по умолчанию `48`) и `strokeWidth` (по умолчанию `4`). | P0 |
| `BR-PC-03` | Валидация параметров геометрии (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, конечные числа) с выбросом `ProgressOptionsError` при недопустимых размерах. | P0 |
| `BR-PC-04` | Семантические prop getters (`getRingProps`, `getTrackProps`, `getIndicatorProps`), помечающие декоративный SVG как `aria-hidden="true"` и `focusable="false"` при сохранении `role="progressbar"` на корневом `ProgressCircle`. | P0 |
| `BR-PC-05` | Поддержка неопределённого радиального режима с пропуском `stroke-dashoffset` и установкой `data-indeterminate=""` для CSS-анимаций. | P0 |
| `BR-PC-06` | Предоставление радиальных CSS-переменных (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) наряду с общими `--progress-*`. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Требование | Приоритет |
| --- | --- | --- |
| `BR-ST-01` | Отслеживание жизненного цикла каждого шага через 5 канонических состояний — `completed`, `active`, `upcoming`, `error` и `disabled` — с детерминированным приоритетом и ортогональными селекторами `data-*`. | P0 |
| `BR-ST-02` | Поддержка **линейного** (`linear: true`, по умолчанию — требуется завершение без ошибок предыдущих обязательных шагов) и **нелинейного** (`linear: false` — прямой переход к любому доступному шагу) режимов. | P0 |
| `BR-ST-03` | Поддержка controlled (`activeStep` + `onActiveStepChange`) и uncontrolled (`defaultActiveStep`) режимов, состояния завершения (`activeStep === stepCount`) и колбэка `onComplete`. | P0 |
| `BR-ST-04` | Императивное и декларативное управление: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, флаги `canNext` / `canPrev` / `isComplete` и `getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`. | P0 |
| `BR-ST-05` | Отрисовка соединителей `StepperSeparator` между соседними шагами с `aria-hidden="true"` и `data-state` (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | Поддержка `orientation="horizontal"` (по умолчанию) и `orientation="vertical"` с согласованным `data-orientation` на корне, списке, шагах, триггерах и разделителях. | P0 |
| `BR-ST-07` | Roving `tabindex` на базе `@zealakit/ui-engine/keyboard` (`createRovingFocus`): единая остановка `Tab`, `ArrowLeft`/`ArrowRight` (с поддержкой RTL `dir`), `ArrowUp`/`ArrowDown`, `Home`/`End`, `wrap` (по умолчанию `false`), пропуск `disabled` и активация по `Enter`/`Space` (с учётом `isImeComposing` и `!event.repeat`). | P0 |
| `BR-ST-08` | Доступная семантика: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) с `aria-current="step"`, `aria-invalid="true"`, `disabled`, `aria-disabled="true"` для заблокированных шагов и `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Опциональные polite/assertive объявления при смене шага, ошибке валидации и завершении через `announce()` из `@zealakit/ui-engine`. | P1 |
| `BR-ST-10` | Изоляция вложенных stepper-компонентов, чтобы внутренняя навигация не затрагивала внешний stepper. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Требование | Приоритет |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) содержит всю математику значений, радиальную геометрию, конечные автоматы stepper, валидаторы и prop getters без импортов фреймворков и DOM в чистой точке входа (`tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Каждый адаптер (`vanilla`, `react`, `vue`, `svelte`) предоставляет идиоматические компоненты, хуки или DOM-биндинги поверх `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Все адаптеры реализуют идентичный контракт `data-*`, `--progress-*`, ARIA, клавиатурной навигации и граничных случаев, проверяемый общей матрицей (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Никаких CSS-файлов, тем, keyframes или иконок. CSS-переменные задаются только через типизированные объекты style или `style.setProperty()` / `removeProperty()`, без запрещённых sink-вызовов `NS3`. | P0 |

---

## 6. Non-Functional Requirements

| Категория | Ограничение / Критерий |
| --- | --- |
| **Accessibility** | Соответствие WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) и WAI-ARIA APG; **0 нарушений** в автоматических тестах `axe-core` во всех состояниях. |
| **SSR & Hydration** | Ноль обращений к `window`, `document`, `navigator` или `matchMedia` при загрузке модуля и первом рендере; детерминированный SSR HTML без предупреждений гидратации в React 18/19, Vue 3, Svelte 5 и Next.js. |
| **Bundle Size** | Соблюдение проверок `size-baseline.json` (`X31`): цель `<= 4.5 KB` gzip для `@zealakit/progress` и `<= 4.5 KB` gzip для каждого адаптера. |
| **Runtime Dependencies** | `dependencies: {}` во всех 5 пакетах; `@zealakit/ui-engine` (`^1.0.0-beta.2`) и рантаймы фреймворков только в `peerDependencies`. |
| **Security & Static Safety** | Прохождение `check:html-sinks` (`NS3`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. (`innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`) |
| **Browser & Runtime Support** | Node `>=20` для SSR/тестов; актуальные Chromium, Firefox и Safari (десктоп и мобильные устройства). |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Область | Включено (v1) | Вне рамок (v1 / Нецелевое) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next/Prev/Reset triggers). | Многосегментные полосы прогресса, интерактивные ползунки (`role="slider"`), спиннеры без `role="progressbar"`, скелетоны. |
| **Styling & UI** | Нестилизованные семантические DOM-примитивы, `data-slot` / `data-state` / булевы `data-*` и переменные `--progress-*` / `--progress-circle-*`. | Встроенные темы, CSS-таблицы, пресеты Tailwind, SVG-иконки галочек/ошибок и `@keyframes`. |
| **Workflow & Data** | Детерминированный линейный/нелинейный stepper, флаги шагов (`completed`, `error`, `disabled`, `optional`) и программные хуки управления. (`onBeforeStepChange`) | Встроенная интеграция с роутерами, библиотеки валидации схем (Zod/Valibot) и асинхронное сохранение форм. |
| **Navigation & Layout** | Одномерный `horizontal` / `vertical` roving focus для `Stepper` через `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, пропуск отключённых шагов. | Двумерная навигация по сетке, перетаскивание шагов, виртуализация списка шагов (`count` + `getItemAt`). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Адаптеры для Angular, SolidJS, Qwik или Web Components. |

---

## 8. Release Strategy & Phasing

| Этап | Результаты | Критерий выхода |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Каркас 5-пакетного monorepo; реализация `@zealakit/progress` и `@zealakit/progress-vanilla`; настройка скриптов соответствия (`check:*`). (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/`) | Прохождение `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, unit/DOM-тестов core + vanilla и всех `check:*`. |
| **Phase 2: Framework Adapters & Parity** | Реализация `@zealakit/progress-react`, `@zealakit/progress-vue` (`defineComponent` + `h()`) и `@zealakit/progress-svelte` (Svelte 5 runes); матрицы APG, гидратации, вложенности (`tests/step-1b/`) и `axe-core`. | 100% строк матрицы APG со статусом `covered`, 0 нарушений `axe-core`, прохождение тестов гидратации и вложенности. |
| **Phase 3: Examples, Docs & Beta Release** | Примеры `examples/{vanilla,react,vue,svelte,nextjs}`; документация на 9 языках и пользовательские `skills/`; запись `size-baseline.json`; пробная упаковка/публикация. | Успешные `pnpm check`, `pnpm readme:check`, `pnpm release:check` и сборка примеров; публикация `v1.0.0-beta.1` в npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Прохождение всех проверок (`pnpm check`):** Сборка, проверка типов TypeScript, unit и DOM-тесты всех 5 пакетов, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` и `check:size-regression` завершаются с кодом `0`.
2. **Документация и упаковка (`pnpm readme:check` & `pnpm release:check`):** Подтверждён паритет документации на 9 языках; пакеты собираются чисто без утечек `src/dom/` (`NQ6`) и `workspace:`.
3. **Поведенческий и accessibility-паритет:**
   - 100% строк `tests/step-1b/apg-matrix.json` имеют статус `"covered"` во всех 4 адаптерах.
   - 100% сценариев ограничения значений, `NaN`/`±Infinity`, радиальной геометрии, линейных/нелинейных переходов и пропуска отключённых шагов проходят.
   - Ноль нарушений `axe-core` во всех состояниях.
4. **Нулевые зависимости и изоляция:** Все 5 манифестов содержат `"dependencies": {}` и проходят `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.ru-RU.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.ru-RU.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Модель публикации Core-пакета (Published Peer vs. Vendored Private Core):**
   - *Наблюдаемое расхождение:* В `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` и `chrono/packages/core/package.json` указано `"private": false` и `peerDependencies` (`"workspace:^"`), тогда как `disclosure/.agents/AGENTS.md` описывает вендоринг в `dist/vendor/core`.
   - *Допущение в этом BRD:* `@zealakit/progress` имеет `"private": false` и объявляется в `peerDependencies` адаптеров.
2. **Именование атрибутов (`data-slot` vs. `data-part`, булевы значения):**
   - *Наблюдаемое расхождение:* `disclosure` использует `data-slot="..."` и `""`, а `notice` — `data-notice-part`.
   - *Допущение в этом BRD:* Стандартизация на `data-slot` (`progress-bar`, `progress-circle`, `stepper` и т. д.) и пустой строке `""` (`boolAttr`).
3. **Имя опции толщины `ProgressCircle` (`strokeWidth` vs. `thickness`):**
   - *Допущение:* Используется `strokeWidth` (по умолчанию `4`), соответствующий SVG `stroke-width` и `--progress-circle-stroke-width`.
4. **Сентинел завершения `Stepper` (`activeStep === stepCount` vs. отдельный флаг):**
   - *Допущение:* Переход `next()` после последнего доступного шага устанавливает `activeStep = stepCount` (`isComplete === true`), сохраняя возможность вернуться через `prev()`.
5. **`wrap` по умолчанию в `Stepper` и фокусируемость заблокированных шагов:**
   - *Допущение:* `Stepper` по умолчанию задаёт `wrap: false`; явно `disabled` шаги пропускаются `createRovingFocus`, а линейно заблокированные шаги остаются фокусируемыми с `aria-disabled="true"`.
