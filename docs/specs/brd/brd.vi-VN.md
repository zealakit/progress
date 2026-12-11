# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| Trường | Giá trị |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | Monorepo pnpm 5 gói (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, tính toán giá trị độc lập framework, hình học radial, state machine cho stepper, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, chỉ dùng public entry points; không import `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, chỉ ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), giấy phép MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (trên `dist/` đã build), `axe-core` |
| **Document Status** | Bản nháp v1.0 — Nền tảng kiến trúc & yêu cầu |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) là module phản hồi UI headless và quy trình nhiều bước trong hệ sinh thái Zealakit, dùng để biểu diễn **trạng thái hoàn thành tác vụ**, **mức dung lượng/hạn mức**, và **tiến trình tuần tự nhiều giai đoạn**. Module cung cấp ba primitive thống nhất—**Progress Bar**, **Progress Circle**, và **Stepper**—xây dựng trên một lõi độc lập framework (`@zealakit/progress`) cùng các adapter chuẩn cho Vanilla JS/HTML, React, Vue 3, và Svelte 5.

Nhất quán với các package cùng hệ sinh thái Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` tách biệt chuẩn hóa giá trị, toán học hình học radial, quy tắc chuyển bước, điều hướng bàn phím và ngữ nghĩa WAI-ARIA khỏi phần tạo kiểu giao diện, đồng thời dùng `@zealakit/ui-engine` hoàn toàn qua `peerDependency`.

### 2.2 Problem Statement

Các đội ngũ ứng dụng và người duy trì design system thường xuyên gặp lỗi tinh vi về tính đúng đắn, khả năng truy cập và bảo trì khi tự xây dựng thanh tiến trình hoặc quy trình nhiều bước:

1. **Chuẩn hóa giá trị không nhất quán & lỗi biên:**
   - Các thanh tiến trình tự viết thường lỗi khi `min` khác 0 hoặc âm (ví dụ chênh lệch hạn mức hoặc mốc bù), hoặc khi giá trị vượt `max`, nhỏ hơn `min`, hay là `NaN` / `±Infinity`.
   - Nếu thiếu kẹp biên chặt chẽ và tách biệt trạng thái không xác định, component dễ phát sinh chiều rộng `NaN%`, `aria-valuenow` sai lệch, hoặc nhầm lẫn `0%` xác định với trạng thái đang tải không xác định.
2. **Trùng lặp logic tuyến tính và hình tròn:**
   - Nhiều đội phải viết riêng công thức phần trăm, ngưỡng hoàn thành và phép tính chu vi/`stroke-dashoffset` SVG cho thanh ngang và vòng tròn, gây lệch hành vi giữa nút bấm, thẻ và chỉ số dashboard.
3. **Nhiễu trình đọc màn hình & thiếu hụt trợ năng:**
   - Các phần tử `<div role="progressbar">` thường thiếu tên truy cập bắt buộc, giữ `aria-valuenow` khi đang tải không xác định (vi phạm WAI-ARIA 1.2), hoặc thông báo liên tục mỗi 1% thay vì các mốc quan trọng qua live region dùng chung.
4. **Trạng thái workflow nhiều bước & điều hướng bàn phím dễ vỡ:**
   - Các wizard nhiều bước thường rối rắm giữa ràng buộc `linear`, thứ tự ưu tiên `error` và `disabled`, trạng thái đường nối, đảo chiều phím mũi tên RTL và bỏ qua bước bị vô hiệu hóa giữa các framework.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Repository `progress` tuân thủ các hợp đồng kiến trúc trong [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.vi-VN.md) và các monorepo anh em (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`):

- **Hợp đồng Peer Layer-0 nghiêm ngặt (`NS1`, `X23`):** Mọi package phát hành trong `progress` khai báo `@zealakit/ui-engine` (`^1.0.0-beta.2`) trong `peerDependencies` (và `devDependencies` cho build/test) với `"dependencies": {}`. Do chỉ import public entry points của `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) và không bao giờ dùng `@zealakit/ui-engine/internal`, `progress` tránh ghim phiên bản beta cứng (`X23`) và dùng chung ID toàn trang, theo dõi modality, roving focus và thông báo live-region.
- **Cô lập component (`X36`):** `progress` không bao giờ import, bundle hay tham chiếu bất kỳ package UI `@zealakit/*` nào khác trong manifest, mã nguồn, test, ví dụ hoặc script (kiểm tra bởi `check:isolation`).
- **Bố cục 5 gói & ranh giới DOM riêng tư (`NQ6`, `G4`):** Tuân theo cấu trúc `packages/{core,vanilla,react,vue,svelte}`. Toàn bộ chuẩn hóa giá trị, hình học radial, reducer cho stepper và prop getters nằm ở `@zealakit/progress` (`packages/core`), được kiểm chứng không dùng DOM qua `tsconfig.pure.json`, còn các helper gắn DOM nằm riêng trong `packages/core/src/dom/` (không xuất hiện trong `exports` hoặc `files`, kiểm tra bởi `check:dom-private`).
- **Đặt tên, TypeScript & an toàn tĩnh (`X30`, `NS3`):** Mọi tệp và thư mục mã nguồn dùng `kebab-case` (trừ tệp `.svelte` theo `X30`); TypeScript dùng `type` alias (không dùng `interface`), `import type`, specifier ESM `.js` tường minh và không có sink chèn HTML/CSS (`NS3` — không dùng `setAttribute("style", ...)` hay `.style.cssText = ...`).

### 3.2 Value Proposition Across the Ecosystem

1. **Kỹ thuật nhất quán:** Lập trình viên và AI coding agent chuyển đổi giữa `disclosure`, `notice`, `omniselect`, `pattern-input`, `toggle` và `progress` đều gặp cùng bố cục 5 gói, quy ước `createStore` / `createControllable`, thuộc tính `data-slot` / `data-state` và cổng kiểm tra `pnpm check`.
2. **Tự do tạo kiểu (100% Headless):** `progress` không kèm CSS, theme, màu sắc, biểu tượng hay keyframe. Người dùng tạo kiểu bằng Tailwind, CSS Modules, bộ chọn `[data-slot]`/`[data-state]` hoặc biến CSS `--progress-*`.
3. **Trợ năng mặc định:** Mọi chỉ báo và stepper tuân chuẩn WAI-ARIA 1.2 / APG, hỗ trợ `data-focus-visible` theo modality, an toàn khi gõ IME, thông báo theo mốc qua `@zealakit/ui-engine` và điều hướng roving-tabindex bỏ qua bước bị vô hiệu hóa.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Nhóm người dùng | Nhu cầu & Mục tiêu |
| --- | --- |
| **Design System Architects** | Một lõi không phụ thuộc framework và không dependencies với kẹp giá trị xác định, hình học SVG radial, quy tắc trạng thái stepper và hợp đồng `data-*` / biến CSS thống nhất trên React, Vue, Svelte và Vanilla JS. |
| **Product Frontend Engineers** | Các primitive Progress Bar, Progress Circle và Stepper dễ tích hợp, suy luận TypeScript chặt chẽ, hỗ trợ controlled/uncontrolled và xử lý tốt trường hợp biên. |
| **AI Coding Agents** | Hợp đồng prop rõ ràng, mã lỗi có kiểu tường minh, state machine xác định và các cổng kiểm tra tự động (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Theo dõi tác vụ tuyến tính & hạn mức tài nguyên (`ProgressBar`):**
   - Tải tệp lên, xuất media, nhập hàng loạt và tác vụ nền nhiều giai đoạn với phần trăm xác định (`0%`–`100%`) và callback hoàn thành.
   - Đo mức sử dụng tài nguyên và hạn mức (dung lượng, giới hạn API, độ hoàn thiện hồ sơ) trên dải `min`/`max` tùy chỉnh.
   - Thanh tải ngang không xác định khi chưa biết tổng kích thước/thời lượng, chuyển mượt sang theo dõi xác định khi có dữ liệu.
2. **Chỉ số tròn nhỏ gọn & bộ tải nội tuyến (`ProgressCircle`):**
   - Vòng KPI trên dashboard, đồng hồ điểm số và chỉ báo tải lên hình tròn trong card, avatar hoặc nút bấm.
   - Tùy chỉnh đường kính (`size`) và độ dày nét (`strokeWidth`) mà không cần tự tính chu vi SVG hay `stroke-dashoffset`.
   - Trạng thái xoay/vòng tải không xác định dùng chung ngữ nghĩa ARIA và trạng thái với `ProgressBar`.
3. **Quy trình tuần tự & nhiều giai đoạn (`Stepper`):**
   - **Quy trình tuyến tính:** Đăng ký tài khoản, thanh toán thương mại điện tử, trình hướng dẫn thiết lập và biểu mẫu nhiều bước yêu cầu hoàn thành bước trước không lỗi mới được đi tiếp.
   - **Quy trình phi tuyến tính:** Các mục cài đặt, duyệt tài liệu hoặc chỉnh sửa hồ sơ cho phép nhảy tự do giữa mọi bước không bị vô hiệu hóa.
   - **Điều hướng đáp ứng & trợ năng:** Thanh bước ngang trên desktop và dọc trên mobile/sidebar với đường nối phản ánh trạng thái bước, điều hướng bàn phím bỏ qua bước bị vô hiệu hóa và nút điều khiển `next`/`prev`/`goTo`/`reset`.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | Yêu cầu | Độ ưu tiên |
| --- | --- | --- |
| `BR-PB-01` | Hỗ trợ theo dõi tiến trình xác định trên cận hữu hạn `min` (mặc định `0`) và `max` (mặc định `100`, bắt buộc `max > min`), kẹp giá trị vào `[min, max]` và chuẩn hóa thành `ratio` (`0..1`) và `percentage` (`0..100`). | P0 |
| `BR-PB-02` | Hỗ trợ chế độ không xác định khi `indeterminate: true`, `value === null`, `value === undefined` hoặc `Number.isNaN(value)`. Phân biệt rõ `value === 0` (hoặc `value === min`) là `"loading"` xác định ở `0%`, không bao giờ là không xác định. | P0 |
| `BR-PB-03` | Cung cấp mô hình 3 trạng thái tường minh trên thuộc tính DOM và controller: `"loading"` (xác định, `clampedValue < max`), `"complete"` (xác định, `clampedValue >= max`) và `"indeterminate"`. | P0 |
| `BR-PB-04` | Xuất WAI-ARIA 1.2 `role="progressbar"` với `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (bỏ qua khi không xác định), `aria-valuetext` tùy biến qua `getValueText` và tên truy cập (`aria-label` hoặc `aria-labelledby` gắn với `ProgressBarLabel`). | P0 |
| `BR-PB-05` | Xuất các biến CSS headless (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) và thuộc tính `data-slot` / `data-state` / `data-*` boolean mà không kèm CSS hay dùng sink bị cấm (`NS3`). | P0 |
| `BR-PB-06` | Hỗ trợ chế độ controlled (`value`) và uncontrolled (`defaultValue`) cùng `onValueChange`, `onStateChange` và `onComplete` kích hoạt theo cạnh (mỗi lần chuyển sang `"complete"`). | P0 |
| `BR-PB-07` | Hỗ trợ thông báo mốc/hoàn thành cho trình đọc màn hình qua `announce()` của `@zealakit/ui-engine` theo chế độ tùy chọn, tránh làm ngập trình đọc màn hình hoặc tạo live region riêng (`NQ2`). | P1 |
| `BR-PB-08` | Kiểm tra cận xác định (`ProgressOptionsError` khi `min >= max` hoặc cận vô hạn) và xử lý an toàn `NaN` / `±Infinity` kèm cảnh báo dev (`devWarn`). | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | Yêu cầu | Độ ưu tiên |
| --- | --- | --- |
| `BR-PC-01` | Dùng chung hoàn toàn logic chuẩn hóa giá trị, kẹp biên, ngưỡng hoàn thành, máy trạng thái 3 mức (`"loading" \| "complete" \| "indeterminate"`), ngữ nghĩa ARIA và mô hình thông báo mốc với `ProgressBar`. | P0 |
| `BR-PC-02` | Cung cấp helper hình học radial thuần túy không DOM (`computeCircleGeometry`) tính `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray` và `strokeDashoffset` từ `size` (mặc định `48`) và `strokeWidth` (mặc định `4`). | P0 |
| `BR-PC-03` | Kiểm tra tùy chọn hình học (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, đều hữu hạn), ném `ProgressOptionsError` khi kích thước không hợp lệ. | P0 |
| `BR-PC-04` | Cung cấp prop getters (`getRingProps`, `getTrackProps`, `getIndicatorProps`) gắn `aria-hidden="true"` và `focusable="false"` cho SVG trang trí trong khi giữ `role="progressbar"` trên gốc `ProgressCircle`. | P0 |
| `BR-PC-05` | Hỗ trợ chế độ không xác định bằng cách bỏ qua `stroke-dashoffset` trên vòng chỉ báo và gắn `data-indeterminate=""` để người dùng tự tạo hoạt ảnh xoay/nét qua CSS. | P0 |
| `BR-PC-06` | Xuất các biến CSS radial (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) cùng nhóm biến `--progress-*` dùng chung. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | Yêu cầu | Độ ưu tiên |
| --- | --- | --- |
| `BR-ST-01` | Theo dõi vòng đời từng bước qua 5 trạng thái chuẩn—`completed`, `active`, `upcoming`, `error` và `disabled`—với thứ tự ưu tiên xác định và bộ chọn `data-*` trực giao. | P0 |
| `BR-ST-02` | Hỗ trợ luồng **tuyến tính** (`linear: true`, mặc định—yêu cầu các bước trước không bị vô hiệu hóa và không tùy chọn phải hoàn thành và không lỗi mới được đi tiếp, vẫn cho phép lùi) và **phi tuyến tính** (`linear: false`—nhảy tới mọi bước không bị vô hiệu hóa). | P0 |
| `BR-ST-03` | Hỗ trợ bước đang hoạt động ở chế độ controlled (`activeStep` + `onActiveStepChange`) và uncontrolled (`defaultActiveStep`, mặc định bước khả dụng đầu tiên), trạng thái hoàn thành (`activeStep === stepCount` khi xong bước cuối) và `onComplete`. | P0 |
| `BR-ST-04` | Cung cấp điều khiển mệnh lệnh và khai báo: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, cờ suy xuất `canNext` / `canPrev` / `isComplete` và prop getters (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | Render `StepperSeparator` nối giữa các bước liền kề với `aria-hidden="true"` và `data-state` phản ánh tiến trình (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | Hỗ trợ `orientation="horizontal"` (mặc định) và `orientation="vertical"`, xuất `data-orientation` đồng nhất trên root, list, step, trigger và separator. | P0 |
| `BR-ST-07` | Triển khai roving `tabindex` qua `@zealakit/ui-engine/keyboard` (`createRovingFocus`): một điểm dừng `Tab` cho danh sách bước, `ArrowLeft`/`ArrowRight` (hỗ trợ RTL `dir`) cho ngang, `ArrowUp`/`ArrowDown` cho dọc, `Home`/`End`, `wrap` (mặc định `false`), bỏ qua bước `disabled`, kích hoạt thủ công bằng `Enter`/`Space` (tôn trọng `isImeComposing` và `!event.repeat`). | P0 |
| `BR-ST-08` | Xuất ngữ nghĩa trợ năng: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) với `aria-current="step"` ở bước hiện tại, `aria-invalid="true"` khi lỗi, `disabled` gốc khi vô hiệu hóa, `aria-disabled="true"` khi bị khóa tuyến tính và `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | Hỗ trợ thông báo trình đọc màn hình tùy chọn (polite/assertive) khi đổi bước, có lỗi xác thực hoặc hoàn thành qua `announce()` của `@zealakit/ui-engine`. | P1 |
| `BR-ST-10` | Cô lập các stepper lồng nhau để điều hướng bàn phím bên trong không kích hoạt di chuyển focus hay đổi bước của stepper bên ngoài. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Yêu cầu | Độ ưu tiên |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) chứa toàn bộ phép tính giá trị, hình học radial, state machine stepper, kiểm tra tùy chọn và prop getters, không import framework và sạch DOM ở entry lõi (`tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Mỗi adapter framework (`vanilla`, `react`, `vue`, `svelte`) cung cấp component, hook hoặc bộ gắn DOM đúng chuẩn dựa trên `@zealakit/progress`. | P0 |
| `BR-ARC-03` | Mọi adapter triển khai đồng nhất hợp đồng thuộc tính `data-*`, biến CSS `--progress-*`, thuộc tính ARIA, điều hướng bàn phím và xử lý biên được kiểm chứng qua ma trận chung (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Không phát hành tệp CSS, token giao diện, keyframe hay biểu tượng. Biến CSS chỉ được ghi qua object style có kiểu (adapter framework) hoặc `style.setProperty()` / `removeProperty()` (Vanilla/DOM attach), không dùng sink `NS3`. | P0 |

---

## 6. Non-Functional Requirements

| Hạng mục | Tiêu chuẩn / Ràng buộc |
| --- | --- |
| **Accessibility** | Tuân thủ WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) và quy ước bàn phím WAI-ARIA APG; **0 vi phạm** trong kiểm thử `axe-core` tự động trên mọi component và trạng thái. |
| **SSR & Hydration** | Không truy cập `window`, `document`, `navigator` hoặc `matchMedia` khi nạp module hoặc render lần đầu; HTML SSR xác định với 0 cảnh báo hydration lệch trên React 18/19, Vue 3, Svelte 5 và Next.js. |
| **Bundle Size** | Tuân thủ kiểm tra hồi quy `size-baseline.json` (`X31`): mục tiêu `<= 4.5 KB` gzip cho `@zealakit/progress` và `<= 4.5 KB` gzip cho mỗi adapter. |
| **Runtime Dependencies** | `dependencies: {}` trên cả 5 gói; `@zealakit/ui-engine` (`^1.0.0-beta.2`) và runtime framework chỉ khai báo trong `peerDependencies`. |
| **Security & Static Safety** | Đạt `check:html-sinks` (`NS3`: không dùng `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` cho SSR/test; Chromium, Firefox và Safari bản hiện hành (desktop & cảm ứng di động) cho hành vi DOM/pointer/bàn phím. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Lĩnh vực | Trong phạm vi (v1) | Ngoài phạm vi (v1 / Không mục tiêu) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, Next/Prev/Reset triggers). | Thanh tiến trình nhiều đoạn/xếp chồng, thanh trượt tương tác (`role="slider"`), spinner không có ngữ nghĩa `role="progressbar"`, skeleton placeholder. |
| **Styling & UI** | DOM ngữ nghĩa không kiểu dáng, thuộc tính `data-slot` / `data-state` / `data-*` boolean và biến CSS `--progress-*` / `--progress-circle-*`. | Theme dựng sẵn, stylesheet CSS, preset Tailwind, icon SVG check/error hay `@keyframes` CSS. |
| **Workflow & Data** | Trạng thái stepper tuyến tính & phi tuyến tính xác định, cờ trạng thái bước (`completed`, `error`, `disabled`, `optional`) và `onBeforeStepChange` / điều khiển lập trình. | Tích hợp router dựng sẵn (Next/React Router/Vue Router), thư viện validate schema (Zod/Valibot) hay lưu trữ form bất đồng bộ. |
| **Navigation & Layout** | Roving focus 1 chiều `horizontal` / `vertical` cho `Stepper` qua `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, bỏ qua bước vô hiệu hóa. | Điều hướng lưới 2D, kéo thả sắp xếp bước, danh sách bước ảo hóa (`count` + `getItemAt`). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adapter cho Angular, SolidJS, Qwik hoặc Web Components. |

---

## 8. Release Strategy & Phasing

| Giai đoạn | Sản phẩm bàn giao | Cổng nghiệm thu |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Khởi tạo monorepo 5 gói; triển khai `@zealakit/progress` (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/` riêng tư) và `@zealakit/progress-vanilla`; thiết lập script kiểm tra (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, unit/DOM test core + vanilla và toàn bộ `check:*` đều đạt. |
| **Phase 2: Framework Adapters & Parity** | Triển khai `@zealakit/progress-react`, `@zealakit/progress-vue` (TS `defineComponent` + `h()`) và `@zealakit/progress-svelte` (Svelte 5 runes); hoàn thiện ma trận APG, hydration, lồng nhau (`tests/step-1b/`) và `axe-core`. | 100% dòng ma trận APG đạt `covered`, 0 vi phạm `axe-core`, test hydration & nesting đạt trên cả 4 adapter. |
| **Phase 3: Examples, Docs & Beta Release** | Thêm ví dụ chạy được `examples/{vanilla,react,vue,svelte,nextjs}`; viết tài liệu tổng quan 9 ngôn ngữ, tài liệu từng gói và `skills/` cho người dùng; ghi `size-baseline.json`; chạy thử đóng gói/xuất bản. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` và build ví dụ đạt; phát hành `v1.0.0-beta.1` lên npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Đạt toàn bộ cổng kiểm tra (`pnpm check`):** Build, kiểm tra kiểu TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`), unit & DOM test cả 5 gói, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` và `check:size-regression` đều thoát mã `0`.
2. **Đạt cổng tài liệu & đóng gói (`pnpm readme:check` & `pnpm release:check`):** Kiểm tra đồng bộ tài liệu 9 ngôn ngữ thành công; tarball đóng gói sạch, không rò rỉ đường dẫn `src/dom/` (`NQ6`) hay giao thức `workspace:`.
3. **Đồng nhất hành vi & trợ năng:**
   - 100% dòng trong `tests/step-1b/apg-matrix.json` có trạng thái `"covered"` với test tương ứng trên Vanilla, React, Vue và Svelte.
   - 100% kịch bản kẹp giá trị, xử lý `NaN`/`±Infinity`, giới hạn hình học radial, chuyển bước tuyến tính/phi tuyến tính và bỏ qua bước vô hiệu hóa bằng bàn phím đều đạt.
   - 0 vi phạm trợ năng `axe-core` trên mọi trạng thái loading, complete, indeterminate, active, completed, upcoming, error, disabled, horizontal và vertical.
4. **Chứng minh không dependency & cô lập:** Cả 5 manifest phát hành khai báo `"dependencies": {}` và đạt `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.vi-VN.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.vi-VN.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **Mô hình phát hành gói Core (Published Peer hay Vendored Private Core):**
   - *Khác biệt quan sát được:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json` và `chrono/packages/core/package.json` đều đặt `"private": false` và nằm trong `peerDependencies` (`"workspace:^"`), trong khi `disclosure/.agents/AGENTS.md` mô tả việc vendor core riêng vào `dist/vendor/core`.
   - *Giả định trong BRD này:* `@zealakit/progress` đặt `"private": false` và khai báo trong `peerDependencies` của các adapter (khớp toàn bộ manifest `packages/core/package.json` đã kiểm tra). Xác nhận trước Phase 3 nếu muốn chuyển sang private vendoring.
2. **Quy ước đặt tên thuộc tính (`data-slot` hay `data-part`, giá trị thuộc tính boolean):**
   - *Khác biệt quan sát được:* `disclosure` dùng `data-slot="..."` và `""` (chuỗi rỗng) cho thuộc tính boolean, còn `notice/packages/core/src/attributes/names.ts` dùng `data-notice-part` cùng `boolAttr(v) => v ? "" : undefined`.
   - *Giả định trong BRD này:* Chuẩn hóa theo `data-slot` (`progress-bar`, `progress-circle`, `stepper`, v.v.) và chuỗi rỗng `""` (`boolAttr`) giống `disclosure` và `toggle`.
3. **Tên tùy chọn độ dày nét `ProgressCircle` (`strokeWidth` hay `thickness`):**
   - *Giả định:* Dùng `strokeWidth` (mặc định `4`) để khớp trực tiếp với SVG `stroke-width` và `--progress-circle-stroke-width`. Xác nhận nếu cần alias `thickness` trước v1.0.
4. **Giá trị đánh dấu hoàn thành `Stepper` (`activeStep === stepCount` hay cờ riêng):**
   - *Giả định:* Khi gọi `next()` vượt qua bước khả dụng cuối cùng, `activeStep` được đặt thành `stepCount` (để mọi bước `0..stepCount-1` chuyển sang `"completed"` và `isComplete === true`), đồng thời vẫn cho phép `prev()` quay lại bước khả dụng cuối cùng. Xác nhận trước khi đóng băng core Phase 1.
5. **Mặc định `wrap` của `Stepper` & khả năng focus bước bị khóa tuyến tính:**
   - *Giả định:* `Stepper` đặt `wrap` mặc định là `false` (khác với `true` của `ToggleGroup`) vì wizard tuần tự có điểm đầu/cuối rõ ràng; các bước `disabled` tường minh bị bỏ qua bởi `createRovingFocus`, còn các bước sắp tới bị khóa tuyến tính vẫn focus được với `aria-disabled="true"` để người dùng trình đọc màn hình đọc được tiêu đề bước. Xác nhận trong rà soát APG Phase 1.
