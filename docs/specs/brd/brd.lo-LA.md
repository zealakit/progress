# Business Requirements Document (BRD) — `@zealakit/progress`

## 1. Document Metadata & Release Context

| ຊ່ອງຂໍ້ມູນ | ຄ່າ |
| --- | --- |
| **Product** | Zealakit Progress (`github.com/zealakit/progress`) |
| **Repository Topology** | pnpm monorepo 5 ແພັກເກັດ (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/progress` (`packages/core`, `"private": false`, ການຄຳນວນຄ່າແບບບໍ່ຂຶ້ນກັບ framework, ເລຂາຄະນິດ radial, state machine ຂອງ stepper, prop getters) |
| **Adapter Packages** | `@zealakit/progress-vanilla`, `@zealakit/progress-react`, `@zealakit/progress-vue`, `@zealakit/progress-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, ໃຊ້ສະເພາະ public entry points; ບໍ່ມີການ import `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, ESM ເທົ່ານັ້ນ (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), ໃບອະນຸຍາດ MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (ທົດສອບກັບ `dist/` ທີ່ build ແລ້ວ), `axe-core` |
| **Document Status** | ສະບັບຮ່າງ v1.0 — ພື້ນຖານສະຖາປັດຕະຍະກຳ ແລະ ຄວາມຕ້ອງການ |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Progress** (`progress`) ແມ່ນໂມດູນ UI ແບບ headless ສຳລັບການສະແດງຜົນຕອບຮັບ ແລະ ຂັ້ນຕອນການເຮັດວຽກຫຼາຍຂັ້ນໃນລະບົບນິເວດ Zealakit ທີ່ອອກແບບມາເພື່ອສື່ສານ **ຄວາມຄືບໜ້າຂອງວຽກ**, **ສະຖານະຄວາມຈຸ/ໂຄຕ້າ**, ແລະ **ຄວາມຄືບໜ້າຕາມລຳດັບຫຼາຍໄລຍະ**. ມັນໃຫ້ primitive ຫຼັກ 3 ຢ່າງທີ່ເຊື່ອມໂຍງກັນ—**Progress Bar**, **Progress Circle**, ແລະ **Stepper**—ທີ່ສ້າງເທິງແກນຫຼັກແບບບໍ່ຂຶ້ນກັບ framework (`@zealakit/progress`) ແລະ ເປີດໃຊ້ຜ່ານ adapter ທີ່ເໝາະສົມສຳລັບ Vanilla JS/HTML, React, Vue 3, ແລະ Svelte 5.

ສອດຄ່ອງກັບແພັກເກັດອື່ນໆໃນລະບົບນິເວດ Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`, `toggle`), `progress` ແຍກການປັບຄ່າມາດຕະຖານ (value normalization), ເລຂາຄະນິດ radial, ກົດການປ່ຽນຂັ້ນຕອນ, ການນຳທາງດ້ວຍຄີບອດ, ແລະ ຄວາມໝາຍ WAI-ARIA ອອກຈາກການຕົກແຕ່ງພາຍນອກ, ແລະ ໃຊ້ `@zealakit/ui-engine` ເປັນ `peerDependency` ຢ່າງເຂັ້ມງວດ.

### 2.2 Problem Statement

ທີມພັດທະນາແອັບພລິເຄຊັນ ແລະ ຜູ້ດູແລ design system ມັກພົບບັນຫາດ້ານຄວາມຖືກຕ້ອງ, ການເຂົ້າເຖິງ (accessibility), ແລະ ການບຳລຸງຮັກສາເມື່ອສ້າງຕົວຊີ້ວັດຄວາມຄືບໜ້າ ແລະ ຂັ້ນຕອນການເຮັດວຽກຫຼາຍຂັ້ນດ້ວຍຕົນເອງ ຫຼື ຜ່ານ wrapper ສະເພາະກິດ:

1. **ການປັບຄ່າບໍ່ສະໝ່ຳສະເໝີ ແລະ ຂໍ້ຜິດພາດໃນກໍລະນີຂອບເຂດ:**
   - ແຖບຄວາມຄືບໜ້າທີ່ສ້າງເອງມັກຜິດພາດເມື່ອ `min` ບໍ່ແມ່ນສູນ ຫຼື ເປັນຄ່າລົບ (ເຊັ່ນ: ສ່ວນຕ່າງໂຄຕ້າ ຫຼື ຄ່າອຸນຫະພູມ/ຄ່າຊົດເຊີຍ), ຫຼື ເມື່ອຄ່າທີ່ສົ່ງເຂົ້າມາເກີນ `max`, ຕ່ຳກວ່າ `min`, ຫຼື ເປັນ `NaN` / `±Infinity`.
   - ຫາກຂາດການຈຳກັດຂອບເຂດຢ່າງເຂັ້ມງວດ ແລະ ການກວດຈັບສະຖານະບໍ່ແນ່ນອນ (indeterminate) ຢ່າງຊັດເຈນ, component ຈະສ້າງຄວາມກວ້າງ `NaN%`, ຄ່າ `aria-valuenow` ທີ່ເສຍຫາຍ, ຫຼື ສັບສົນລະຫວ່າງຄວາມຄືບໜ້າ `0%` ແບບແນ່ນອນກັບການໂຫຼດແບບບໍ່ແນ່ນອນ.
2. **Logic ແບບເສັ້ນຊື່ ແລະ ວົງມົນຊ້ຳຊ້ອນກັນ:**
   - ທີມພັດທະນາມັກຂຽນສູດຄຳນວນເປີເຊັນ, ເກນສຳເລັດ, ແລະ ການຄຳນວນເສັ້ນຮອບວົງ/`stroke-dashoffset` ຂອງ SVG ແຍກກັນລະຫວ່າງແຖບເສັ້ນຊື່ ແລະ ວົງມົນ, ເຮັດໃຫ້ການສະແດງຜົນ ແລະ ຄວາມໝາຍຄາດເຄື່ອນກັນລະຫວ່າງປຸ່ມ, ກາດ, ແລະ ຕົວຊີ້ວັດໃນ dashboard.
3. **ສຽງລົບກວນຕໍ່ Screen Reader ແລະ ຊ່ອງວ່າງດ້ານການເຂົ້າເຖິງ:**
   - ອົງປະກອບ `<div role="progressbar">` ມັກຂາດຊື່ສຳລັບການເຂົ້າເຖິງທີ່ຈຳເປັນ, ປະ `aria-valuenow` ໄວ້ລະຫວ່າງການໂຫຼດແບບ indeterminate (ຜິດມາດຕະຖານ WAI-ARIA 1.2), ຫຼື ແຈ້ງເຕືອນເຕັກໂນໂລຊີຊ່ວຍເຫຼືອທຸກໆ 1% ແທນທີ່ຈະແຈ້ງເຕືອນສະເພາະຈຸດສຳຄັນ ຫຼື ການປ່ຽນສະຖານະສຳເລັດຜ່ານ live region ທີ່ໃຊ້ຮ່ວມກັນ.
4. **ສະຖານະ Workflow ຫຼາຍຂັ້ນ ແລະ ການນຳທາງດ້ວຍຄີບອດທີ່ບໍ່ໝັ້ນຄົງ:**
   - Wizard ແລະ ແບບຟອມຫຼາຍຂັ້ນຕອນມັກເຮັດໃຫ້ການຄວບຄຸມແບບ `linear`, ລຳດັບຄວາມສຳຄັນລະຫວ່າງ `error` ກັບ `disabled`, ການຄຳນວນສະຖານະເສັ້ນເຊື່ອມຕໍ່, ການສະຫຼັບປຸ່ມລູກສອນ RTL, ແລະ ການຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານພັນກັນລະຫວ່າງ framework, ສົ່ງຜົນໃຫ້ພຶດຕິກຳ focus ບໍ່ສອດຄ່ອງ ແລະ ການimplement adapter ແຕກຕ່າງກັນ.

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Repository `progress` ປະຕິບັດຕາມສັນຍາສະຖາປັດຕະຍະກຳທີ່ກຳນົດໄວ້ໃນ [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.lo-LA.md), ແລະ monorepo ອື່ນໆໃນກຸ່ມດຽວກັນ (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `chrono`):

- **ສັນຍາ Peer ລະດັບ Layer-0 ຢ່າງເຂັ້ມງວດ (`NS1`, `X23`):** ທຸກແພັກເກັດທີ່ເຜີຍແຜ່ໃນ `progress` ປະກາດ `@zealakit/ui-engine` (`^1.0.0-beta.3`) ໃນ `peerDependencies` (ແລະ `devDependencies` ສຳລັບການ build/test ໃນເຄື່ອງ) ແລະ ຮັກສາ `"dependencies": {}`. ເນື່ອງຈາກ `progress` import ສະເພາະ public entry points ຂອງ `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) ແລະ ບໍ່ເຄີຍ import `@zealakit/ui-engine/internal`, ຈຶ່ງຫຼີກເວັ້ນການປັກໝຸດເວີຊັນ beta ແບບຕາຍຕົວ (`X23`) ແລະ ໃຊ້ ID ລະດັບໜ້າເວັບ, ການຕິດຕາມ modality, roving focus, ແລະ ການແຈ້ງເຕືອນ live-region ຮ່ວມກັນໄດ້ຢ່າງສະອາດ.
- **ການແຍກ Component ຢ່າງອິດສະຫຼະ (`X36`):** `progress` ບໍ່ເຄີຍ import, bundle, ຫຼື ອ້າງອີງແພັກເກັດ UI component `@zealakit/*` ອື່ນໆໃນ manifest, source code, ການທົດສອບ, ຕົວຢ່າງ, ຫຼື ສະຄຣິບ (ບັງຄັບໃຊ້ໂດຍ `check:isolation`).
- **ໂຄງສ້າງ 5 ແພັກເກັດ ແລະ ຂອບເຂດ DOM ສ່ວນຕົວ (`NQ6`, `G4`):** ປະຕິບັດຕາມໂຄງສ້າງ workspace ມາດຕະຖານ `packages/{core,vanilla,react,vue,svelte}`. ການປັບຄ່າບໍລິສຸດ, ເລຂາຄະນິດ radial, reducer ຂອງ stepper, ແລະ prop getters ຢູ່ໃນ `@zealakit/progress` (`packages/core`), ກວດສອບວ່າປາສະຈາກ DOM ຜ່ານ `tsconfig.pure.json`, ຂະນະທີ່ helper ສຳລັບເຊື່ອມຕໍ່ DOM ແບບ imperative ຍັງຄົງເປັນສ່ວນຕົວພາຍໃຕ້ `packages/core/src/dom/` (ບໍ່ເຄີຍເປີດເຜີຍໃນ `exports` ຫຼື `files`, ບັງຄັບໃຊ້ໂດຍ `check:dom-private`).
- **ການຕັ້ງຊື່, TypeScript ແລະ ຄວາມປອດໄພແບບ Static (`X30`, `NS3`):** ໄຟລ໌ source ແລະ ໂຟນເດີທັງໝົດໃຊ້ `kebab-case` (ຊື່ໄຟລ໌ component `.svelte` ໄດ້ຮັບການຍົກເວັ້ນຕາມ `X30`); TypeScript ໃຊ້ `type` aliases (ບໍ່ໃຊ້ `interface`), `import type`, ຕົວລະບຸ ESM `.js` ຢ່າງຊັດເຈນ, ແລະ ບໍ່ມີຊ່ອງໂຫວ່ HTML/CSS injection sinks (`NS3` — ໂດຍສະເພາະບໍ່ເຄີຍໃຊ້ `setAttribute("style", ...)` ຫຼື `.style.cssText = ...`).

### 3.2 Value Proposition Across the Ecosystem

1. **ວິສະວະກຳທີ່ຄາດເດົາໄດ້:** ນັກພັດທະນາ ແລະ AI coding agents ທີ່ຍ້າຍລະຫວ່າງ `disclosure`, `notice`, `omniselect`, `pattern-input`, `toggle`, ແລະ `progress` ຈະພົບໂຄງສ້າງ 5 ແພັກເກັດດຽວກັນ, ມາດຕະຖານສະຖານະ `createStore` / `createControllable`, ສັນຍາ attribute `data-slot` / `data-state`, ແລະ ດ່ານກວດສອບອັດຕະໂນມັດ `pnpm check`.
2. **ອິດສະຫຼະດ້ານການອອກແບບ (Headless 100%):** `progress` ບໍ່ສົ່ງມອບ visual CSS, ທີມສີ, ໄອຄອນ, ຫຼື animation keyframes ໃດໆ. ຜູ້ໃຊ້ສາມາດຕົກແຕ່ງທຸກແຖບ, ວົງແຫວນ, ແລະ ຕົວຊີ້ວັດຂັ້ນຕອນດ້ວຍວິທີ CSS ໃດກໍໄດ້ (Tailwind, CSS Modules, vanilla CSS selectors ທີ່ອ້າງອີງ `[data-slot]` ແລະ `[data-state]`, ຫຼື custom properties `--progress-*`).
3. **ເຂົ້າເຖິງໄດ້ຕາມຄ່າເລີ່ມຕົ້ນ:** ທຸກຕົວຊີ້ວັດ ແລະ stepper ເຂົ້າລະຫັດຄວາມໝາຍ WAI-ARIA 1.2 / APG, `data-focus-visible` ທີ່ຮັບຮູ້ modality, ຄວາມປອດໄພຕໍ່ການພິມ IME composition, ການແຈ້ງເຕືອນຕາມຈຸດສຳຄັນຜ່ານ `@zealakit/ui-engine`, ແລະ ການນຳທາງຄີບອດແບບ roving-tabindex ທີ່ຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານ.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| ກຸ່ມຜູ້ໃຊ້ | ຄວາມຕ້ອງການ ແລະ ເປົ້າໝາຍ |
| --- | --- |
| **Design System Architects** | ແກນຫຼັກທີ່ບໍ່ມີ dependency ແລະ ບໍ່ຂຶ້ນກັບ framework ພ້ອມການຈຳກັດຄ່າທີ່ແນ່ນອນ, ເລຂາຄະນິດ SVG ແບບ radial, ກົດສະຖານະ stepper, ແລະ ສັນຍາ `data-*` / CSS custom property ທີ່ເຂັ້ມງວດເຊິ່ງໃຊ້ຮ່ວມກັນໃນ React, Vue, Svelte, ແລະ Vanilla JS. |
| **Product Frontend Engineers** | Primitive ຂອງ Progress Bar, Progress Circle, ແລະ Stepper ທີ່ພ້ອມໃຊ້ ແລະ ເຂົ້າເຖິງໄດ້ ພ້ອມການອະນຸມານປະເພດ TypeScript ທີ່ເຂັ້ມແຂງ, ຄວາມສະດວກແບບ controlled/uncontrolled, ແລະ ການຈັດການກໍລະນີຂອບເຂດທີ່ຄາດເດົາໄດ້. |
| **AI Coding Agents** | ສັນຍາ prop ທີ່ຊັດເຈນບໍ່ຄຸມເຄືອ, ລະຫັດຂໍ້ຜິດພາດທີ່ມີປະເພດຊັດເຈນ, state machine ທີ່ແນ່ນອນ, ແລະ ດ່ານກວດສອບຄວາມສອດຄ່ອງອັດຕະໂນມັດ (`check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **ການຕິດຕາມວຽກແບບເສັ້ນຊື່ ແລະ ໂຄຕ້າຊັບພະຍາກອນ (`ProgressBar`):**
   - ການອັບໂຫຼດໄຟລ໌, ການສົ່ງອອກສື່, ການນຳເຂົ້າຂໍ້ມູນເປັນຊຸດ, ແລະ ວຽກພື້ນຫຼັງຫຼາຍຂັ້ນຕອນທີ່ມີເປີເຊັນແນ່ນອນ (`0%`–`100%`) ແລະ callback ເມື່ອສຳເລັດ.
   - ຕົວວັດການໃຊ້ຊັບພະຍາກອນ ແລະ ໂຄຕ້າ (ພື້ນທີ່ຈັດເກັບທີ່ໃຊ້ແລ້ວ, ຂີດຈຳກັດອັດຕາ API, ຄວາມສົມບູນຂອງໂປຣໄຟລ໌) ໃນຊ່ວງ `min`/`max` ທີ່ກຳນົດເອງ.
   - ແຖບໂຫຼດແນວນອນແບບ indeterminate ເມື່ອຍັງບໍ່ຮູ້ຂະໜາດຂໍ້ມູນ ຫຼື ໄລຍະເວລາທັງໝົດໃນຕອນເລີ່ມຕົ້ນ, ແລ້ວປ່ຽນໄປສູ່ການຕິດຕາມແບບແນ່ນອນຢ່າງລາບລື່ນເມື່ອໄດ້ຮັບຂໍ້ມູນຄວາມຄືບໜ້າ.
2. **ຕົວຊີ້ວັດແບບວົງມົນຂະໜາດກະທັດຮັດ ແລະ ຕົວໂຫຼດໃນແຖວ (`ProgressCircle`):**
   - ວົງແຫວນ KPI ໃນ dashboard, ຕົວວັດທັກສະ/ຄະແນນ, ແລະ ຕົວຊີ້ວັດການອັບໂຫຼດວົງມົນຂະໜາດກະທັດຮັດພາຍໃນກາດ, ຮູບໂປຣໄຟລ໌, ຫຼື ປຸ່ມຄຳສັ່ງ.
   - ການກຳນົດເສັ້ນຜ່າສູນກາງ (`size`) ແລະ ຄວາມໜາຂອງວົງແຫວນ (`strokeWidth`) ແບບກຳນົດເອງໂດຍບໍ່ຕ້ອງຂຽນສູດຄຳນວນເສັ້ນຮອບວົງ SVG ຫຼື `stroke-dashoffset` ໃໝ່.
   - ສະຖານະໂຫຼດແບບວົງແຫວນ/spinner ຂະໜາດກະທັດຮັດທີ່ເປັນ indeterminate ເຊິ່ງໃຊ້ຄວາມໝາຍ ARIA ແລະ ສະຖານະດຽວກັນກັບ `ProgressBar`.
3. **ຂັ້ນຕອນການເຮັດວຽກຕາມລຳດັບ ແລະ ຫຼາຍໄລຍະ (`Stepper`):**
   - **ຂັ້ນຕອນແບບ linear:** ການລົງທະບຽນບັນຊີ, ການຊຳລະເງິນອີຄອມເມີຊ, wizard ຕັ້ງຄ່າ cloud/workspace, ແລະ ແບບຟອມຫຼາຍຂັ້ນຕອນທີ່ຂັ້ນຕອນກ່ອນໜ້າທີ່ບັງຄັບຕ້ອງສຳເລັດໂດຍບໍ່ມີຂໍ້ຜິດພາດກ່ອນຈະກ້າວໄປຂ້າງໜ້າໄດ້.
   - **ຂັ້ນຕອນແບບ non-linear:** ໝວດການຕັ້ງຄ່າ, ຂັ້ນຕອນກວດສອບເອກະສານ, ຫຼື ໜ້າແກ້ໄຂໂປຣໄຟລ໌ທີ່ຜູ້ໃຊ້ສາມາດຂ້າມໄປຫາຂັ້ນຕອນໃດກໍໄດ້ທີ່ບໍ່ຖືກປິດໃຊ້ງານຢ່າງອິດສະຫຼະ.
   - **ການນຳທາງທີ່ຕອບສະໜອງ ແລະ ເຂົ້າເຖິງໄດ້:** ສ່ວນຫົວຂັ້ນຕອນແນວນອນສຳລັບ desktop ແລະ stepper ແນວຕັ້ງສຳລັບມືຖື/sidebar ພ້ອມເສັ້ນເຊື່ອມຕໍ່ທີ່ສະທ້ອນສະຖານະຂັ້ນຕອນ, ການນຳທາງຄີບອດທີ່ຂ້າມຂັ້ນຕອນປິດໃຊ້ງານ, ແລະ ການຄວບຄຸມ `next`/`prev`/`goTo`/`reset` ທີລະຂັ້ນ.

---

## 5. Scope & Core Functional Requirements

### 5.1 Progress Bar (`ProgressBar`, `ProgressBarTrack`, `ProgressBarIndicator`, `ProgressBarLabel`, `ProgressBarValueText`)

| ID | ຄວາມຕ້ອງການ | ລຳດັບຄວາມສຳຄັນ |
| --- | --- | --- |
| `BR-PB-01` | ຮອງຮັບການຕິດຕາມຄວາມຄືບໜ້າແບບແນ່ນອນພາຍໃນຂອບເຂດຈຳກັດທີ່ກຳນົດໄດ້ `min` (ຄ່າເລີ່ມຕົ້ນ `0`) ແລະ `max` (ຄ່າເລີ່ມຕົ້ນ `100`, ຕ້ອງ `max > min` ຢ່າງເຂັ້ມງວດ), ຈຳກັດຄ່າຈຳກັດໃຫ້ຢູ່ໃນ `[min, max]` ແລະ ປັບຄ່າເປັນ `ratio` (`0..1`) ແລະ `percentage` (`0..100`) ຢ່າງສະອາດ. | P0 |
| `BR-PB-02` | ຮອງຮັບໂໝດໂຫຼດແບບ indeterminate ເມື່ອ `indeterminate: true`, `value === null`, `value === undefined`, ຫຼື `Number.isNaN(value)`. ແຍກ `value === 0` (ຫຼື `value === min`) ຢ່າງຊັດເຈນວ່າເປັນ `"loading"` ແບບແນ່ນອນທີ່ `0%`, ບໍ່ແມ່ນ indeterminate. | P0 |
| `BR-PB-03` | ເປີດເຜີຍໂມເດວ 3 ສະຖານະຢ່າງຊັດເຈນທົ່ວ DOM attributes ແລະ ສະຖານະ controller: `"loading"` (ແນ່ນອນ, `clampedValue < max`), `"complete"` (ແນ່ນອນ, `clampedValue >= max`), ແລະ `"indeterminate"`. | P0 |
| `BR-PB-04` | ເປີດເຜີຍ WAI-ARIA 1.2 `role="progressbar"` ພ້ອມ `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (ຕັດອອກຢ່າງເຂັ້ມງວດເມື່ອ indeterminate), `aria-valuetext` ທີ່ປັບແຕ່ງໄດ້ຜ່ານ `getValueText`, ແລະ ການຕັ້ງຊື່ເພື່ອການເຂົ້າເຖິງ (`aria-label` ຫຼື `aria-labelledby` ຄູ່ກັບ `ProgressBarLabel`). | P0 |
| `BR-PB-05` | ເປີດເຜີຍ CSS custom properties ແບບ headless (`--progress-value`, `--progress-min`, `--progress-max`, `--progress-ratio`, `--progress-percentage`) ແລະ attribute `data-slot` / `data-state` / boolean `data-*` ໂດຍບໍ່ສົ່ງມອບ visual CSS ຫຼື ໃຊ້ style sinks ທີ່ຖືກຫ້າມ (`NS3`). | P0 |
| `BR-PB-06` | ຮອງຮັບໂໝດ controlled (`value`) ແລະ uncontrolled (`defaultValue`) ພ້ອມກັບ `onValueChange`, `onStateChange`, ແລະ `onComplete` ແບບ edge-triggered (ເຮັດວຽກຄັ້ງດຽວຕໍ່ການປ່ຽນເຂົ້າສູ່ `"complete"`). | P0 |
| `BR-PB-07` | ຮອງຮັບການແຈ້ງເຕືອນ screen-reader ຕາມຈຸດສຳຄັນ/ເມື່ອສຳເລັດແບບເລືອກເປີດໃຊ້ຜ່ານ `announce()` ຂອງ `@zealakit/ui-engine` ໂດຍບໍ່ຖ້ວມເຕັກໂນໂລຊີຊ່ວຍເຫຼືອໃນທຸກການເພີ່ມຄ່າ ຫຼື ສ້າງ live region ແຍກຕໍ່ component (`NQ2`). | P1 |
| `BR-PB-08` | ກວດສອບຂອບເຂດຢ່າງແນ່ນອນ (`ProgressOptionsError` ເມື່ອ `min >= max` ຫຼື ຂອບເຂດບໍ່ຈຳກັດ) ແລະ ຈັດການຄ່າເຂົ້າ `NaN` / `±Infinity` ຢ່າງປອດໄພພ້ອມຄຳເຕືອນໃນໂໝດພັດທະນາ (`devWarn`). | P0 |

### 5.2 Progress Circle (`ProgressCircle`, `ProgressCircleRing`, `ProgressCircleTrack`, `ProgressCircleIndicator`, `ProgressCircleLabel`, `ProgressCircleValueText`)

| ID | ຄວາມຕ້ອງການ | ລຳດັບຄວາມສຳຄັນ |
| --- | --- | --- |
| `BR-PC-01` | ໃຊ້ການປັບຄ່າແກນຫຼັກ, ການຈຳກັດຄ່າ, ເກນສຳເລັດ, state machine 3 ສະຖານະ (`"loading" \| "complete" \| "indeterminate"`), ຄວາມໝາຍ ARIA, ແລະ ໂມເດວການແຈ້ງເຕືອນຈຸດສຳຄັນດຽວກັນກັບ `ProgressBar` ທຸກປະການ. | P0 |
| `BR-PC-02` | ໃຫ້ helper ເລຂາຄະນິດ radial ແບບບໍລິສຸດທີ່ປາສະຈາກ DOM (`computeCircleGeometry`) ເພື່ອຄຳນວນ `center`, `radius`, `circumference`, `viewBox`, `strokeDasharray`, ແລະ `strokeDashoffset` ຈາກ `size` (ຄ່າເລີ່ມຕົ້ນ `48`) ແລະ `strokeWidth` (ຄ່າເລີ່ມຕົ້ນ `4`) ທີ່ກຳນົດໄດ້. | P0 |
| `BR-PC-03` | ກວດສອບຕົວເລືອກເລຂາຄະນິດ radial (`size > 0`, `strokeWidth > 0`, `strokeWidth < size`, ທັງໝົດເປັນຄ່າຈຳກັດ), ໂຍນ `ProgressOptionsError` ເມື່ອຂະໜາດບໍ່ຖືກຕ້ອງ. | P0 |
| `BR-PC-04` | ເປີດເຜີຍ prop getters ຂອງວົງແຫວນທີ່ມີຄວາມໝາຍ (`getRingProps`, `getTrackProps`, `getIndicatorProps`) ໂດຍໝາຍ SVG ຕົກແຕ່ງດ້ວຍ `aria-hidden="true"` ແລະ `focusable="false"` ຂະນະທີ່ຮັກສາ `role="progressbar"` ໄວ້ເທິງອົງປະກອບຮາກ `ProgressCircle`. | P0 |
| `BR-PC-05` | ຮອງຮັບໂໝດ radial ແບບ indeterminate ຢ່າງສະອາດໂດຍຕັດ `stroke-dashoffset` ອອກຈາກວົງມົນ indicator ແລະ ກຳນົດ `data-indeterminate=""` ເພື່ອໃຫ້ຜູ້ໃຊ້ສາມາດຂັບເຄື່ອນ animation ການໝຸນ/ເສັ້ນປະຜ່ານ CSS ໄດ້. | P0 |
| `BR-PC-06` | ເປີດເຜີຍ CSS custom properties ແບບ radial (`--progress-circle-size`, `--progress-circle-stroke-width`, `--progress-circle-radius`, `--progress-circle-circumference`, `--progress-circle-dashoffset`) ຄຽງຄູ່ກັບ custom properties `--progress-*` ທີ່ໃຊ້ຮ່ວມກັນ. | P0 |

### 5.3 Stepper (`Stepper`, `StepperList`, `StepperStep`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperDescription`, `StepperSeparator`, `StepperContent`, `StepperNextTrigger`, `StepperPrevTrigger`, `StepperResetTrigger`)

| ID | ຄວາມຕ້ອງການ | ລຳດັບຄວາມສຳຄັນ |
| --- | --- | --- |
| `BR-ST-01` | ຕິດຕາມວົງຈອນຊີວິດຂອງແຕ່ລະຂັ້ນຕອນທົ່ວ 5 ສະຖານະມາດຕະຖານ—`completed`, `active`, `upcoming`, `error`, ແລະ `disabled`—ພ້ອມລຳດັບຄວາມສຳຄັນຂອງສະຖານະທີ່ແນ່ນອນ ແລະ ຕົວເລືອກສະຖານະ `data-*` ທີ່ແຍກອິດສະຫຼະຕໍ່ກັນ. | P0 |
| `BR-ST-02` | ຮອງຮັບທັງຂັ້ນຕອນແບບ **linear** (`linear: true`, ຄ່າເລີ່ມຕົ້ນ—ບັງຄັບໃຫ້ຂັ້ນຕອນກ່ອນໜ້າທີ່ບໍ່ປິດໃຊ້ງານ ແລະ ບໍ່ແມ່ນທາງເລືອກຕ້ອງສຳເລັດ ແລະ ປາສະຈາກຂໍ້ຜິດພາດກ່ອນກ້າວໄປຂ້າງໜ້າ, ຂະນະທີ່ອະນຸຍາດໃຫ້ຍ້ອນກັບໄດ້) ແລະ ຂັ້ນຕອນແບບ **non-linear** (`linear: false`—ອະນຸຍາດໃຫ້ນຳທາງໂດຍກົງໄປຫາຂັ້ນຕອນໃດກໍໄດ້ທີ່ບໍ່ປິດໃຊ້ງານ). | P0 |
| `BR-ST-03` | ຮອງຮັບການຕິດຕາມຂັ້ນຕອນປັດຈຸບັນແບບ controlled (`activeStep` + `onActiveStepChange`) ແລະ uncontrolled (`defaultActiveStep`, ເລີ່ມຕົ້ນທີ່ຂັ້ນຕອນທຳອິດທີ່ເປີດໃຊ້ງານ), ສະຖານະສຳເລັດ workflow (`activeStep === stepCount` ເມື່ອເຮັດຂັ້ນຕອນສຸດທ້າຍສຳເລັດ), ແລະ `onComplete`. | P0 |
| `BR-ST-04` | ໃຫ້ການຄວບຄຸມ workflow ແບບ imperative ແລະ declarative: `next()`, `prev()`, `goTo(index)`, `reset()`, `complete()`, `setStepCompleted(index, completed)`, `setStepError(index, error)`, `setStepDisabled(index, disabled)`, ທຸງທີ່ຄຳນວນໄດ້ `canNext` / `canPrev` / `isComplete`, ແລະ prop getters ຂອງປຸ່ມຄວບຄຸມ (`getNextTriggerProps`, `getPrevTriggerProps`, `getResetTriggerProps`). | P0 |
| `BR-ST-05` | ສະແດງສ່ວນເຊື່ອມຕໍ່ `StepperSeparator` ລະຫວ່າງຂັ້ນຕອນທີ່ຕິດກັນພ້ອມ `aria-hidden="true"` ແລະ `data-state` ທີ່ສະທ້ອນຄວາມຄືບໜ້າ (`completed`, `active`, `upcoming`, `error`, `disabled`). | P0 |
| `BR-ST-06` | ຮອງຮັບ `orientation="horizontal"` (ຄ່າເລີ່ມຕົ້ນ) ແລະ `orientation="vertical"`, ເປີດເຜີຍ `data-orientation` ຢ່າງສະໝ່ຳສະເໝີທົ່ວຮາກ stepper, ລາຍການ, ຂັ້ນຕອນ, ປຸ່ມກົດ, ແລະ ເສັ້ນຂັ້ນ. | P0 |
| `BR-ST-07` | ນຳໃຊ້ການນຳທາງຄີບອດແບບ roving `tabindex` ທີ່ຂັບເຄື່ອນໂດຍ `@zealakit/ui-engine/keyboard` (`createRovingFocus`): ຈຸດຢຸດ `Tab` ດຽວສຳລັບລາຍການຂັ້ນຕອນ, `ArrowLeft`/`ArrowRight` (ພ້ອມຮອງຮັບ RTL `dir`) ສຳລັບແນວນອນ, `ArrowUp`/`ArrowDown` ສຳລັບແນວຕັ້ງ, `Home`/`End`, ກຳນົດ `wrap` ໄດ້ (ຄ່າເລີ່ມຕົ້ນ `false`), ຂ້າມຂັ້ນຕອນ `disabled`, ແລະ ການເປີດໃຊ້ດ້ວຍຕົນເອງຜ່ານ `Enter`/`Space` (ເຄົາລົບ `isImeComposing` ແລະ `!event.repeat`). | P0 |
| `BR-ST-08` | ເປີດເຜີຍຄວາມໝາຍເພື່ອການເຂົ້າເຖິງ: `<ol>` (`StepperList`) + `<li>` (`StepperStep`), `<button type="button">` (`StepperTrigger`) ພ້ອມ `aria-current="step"` ໃນຂັ້ນຕອນປັດຈຸບັນ, `aria-invalid="true"` ໃນຂັ້ນຕອນທີ່ມີຂໍ້ຜິດພາດ, `disabled` ແບບ native ໃນຂັ້ນຕອນທີ່ປິດໃຊ້ງານ, `aria-disabled="true"` ໃນຂັ້ນຕອນທີ່ຖືກລັອກແບບ linear, ແລະ `StepperContent` (`role="region"`, `aria-labelledby`, `aria-controls`). | P0 |
| `BR-ST-09` | ຮອງຮັບການແຈ້ງເຕືອນ screen-reader ແບບ polite/assertive ຕາມທາງເລືອກເມື່ອປ່ຽນຂັ້ນຕອນ, ມີຂໍ້ຜິດພາດການກວດສອບ, ແລະ ເມື່ອ workflow ສຳເລັດຜ່ານ `announce()` ຂອງ `@zealakit/ui-engine`. | P1 |
| `BR-ST-10` | ແຍກ stepper ທີ່ຊ້ອນກັນເພື່ອບໍ່ໃຫ້ການນຳທາງຄີບອດພາຍໃນໄປກະຕຸ້ນການເຄື່ອນຍ້າຍ focus ຫຼື ການເປີດໃຊ້ຂອງ stepper ພາຍນອກ. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | ຄວາມຕ້ອງການ | ລຳດັບຄວາມສຳຄັນ |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/progress` (`packages/core`) ບັນຈຸການຄຳນວນຄ່າທັງໝົດ, ເລຂາຄະນິດ radial, state machine ຂອງ stepper, ຕົວກວດສອບຕົວເລືອກ, ແລະ prop getters ໂດຍບໍ່ມີການ import framework ໃດໆ ແລະ ມີ core entry ທີ່ປາສະຈາກ DOM (`tsconfig.pure.json` ຜ່ານສະອາດ). | P0 |
| `BR-ARC-02` | ແຕ່ລະ framework adapter (`vanilla`, `react`, `vue`, `svelte`) ເປີດເຜີຍ components, hooks, ຫຼື ຕົວຜູກມັດ DOM ແບບ declarative ທີ່ເໝາະສົມເຊິ່ງຂັບເຄື່ອນໂດຍ `@zealakit/progress`. | P0 |
| `BR-ARC-03` | ທຸກ adapter ປະຕິບັດຕາມສັນຍາ attribute `data-*`, custom properties `--progress-*`, attributes ARIA, ການນຳທາງຄີບອດ, ແລະ ພຶດຕິກຳກໍລະນີຂອບເຂດດຽວກັນທຸກປະການ ໂດຍກວດສອບດ້ວຍເມທຣິກຮ່ວມ (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | ບໍ່ມີການສົ່ງມອບໄຟລ໌ visual CSS, ໂທເຄັນທີມ, keyframes, ຫຼື ຊັບສິນໄອຄອນໃດໆ. CSS custom properties ຖືກຂຽນຜ່ານ style objects ທີ່ມີປະເພດຊັດເຈນ (framework adapters) ຫຼື `style.setProperty()` / `removeProperty()` (Vanilla/DOM attach) ເທົ່ານັ້ນ, ບໍ່ເຄີຍໃຊ້ sinks ທີ່ຖືກຫ້າມຕາມ `NS3`. | P0 |

---

## 6. Non-Functional Requirements

| ໝວດໝູ່ | ເກນມາດຕະຖານ / ຂໍ້ຈຳກັດ |
| --- | --- |
| **Accessibility** | ສອດຄ່ອງກັບ WAI-ARIA 1.2 (`progressbar`, `aria-current="step"`, `aria-invalid`) ແລະ ຫຼັກການຄີບອດ WAI-ARIA APG; **0 ການລະເມີດ** ໃນການທົດສອບ `axe-core` ອັດຕະໂນມັດທົ່ວທຸກ component ແລະ ທຸກສະຖານະ. |
| **SSR & Hydration** | ບໍ່ມີການເຂົ້າເຖິງ `window`, `document`, `navigator`, ຫຼື `matchMedia` ລະຫວ່າງການປະເມີນຜົນໂມດູນ ຫຼື ການ render ເລີ່ມຕົ້ນ; HTML ຈາກ SSR ທີ່ແນ່ນອນໂດຍບໍ່ມີຄຳເຕືອນ hydration mismatch ໃນ React 18/19, Vue 3, Svelte 5, ແລະ Next.js. |
| **Bundle Size** | ປະຕິບັດຕາມການກວດສອບ regression ໃນ `size-baseline.json` (`X31`): ເປົ້າໝາຍ `<= 4.5 KB` gzipped ສຳລັບ `@zealakit/progress` ແລະ `<= 4.5 KB` gzipped ຕໍ່ adapter entry. |
| **Runtime Dependencies** | `dependencies: {}` ທົ່ວທັງ 5 ແພັກເກັດ; `@zealakit/ui-engine` (`^1.0.0-beta.3`) ແລະ runtime ຂອງ framework ປະກາດຢູ່ໃນ `peerDependencies` ຢ່າງເຂັ້ມງວດ. |
| **Security & Static Safety** | ຜ່ານ `check:html-sinks` (`NS3`: ບໍ່ມີ `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `style.cssText`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` ສຳລັບ SSR/ການທົດສອບ; Chromium, Firefox, ແລະ Safari ລຸ້ນປັດຈຸບັນ (desktop ແລະ ມືຖືສຳຜັດ) ສຳລັບພຶດຕິກຳ DOM/pointer/ຄີບອດ. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| ຂອບເຂດ | ຢູ່ໃນຂອບເຂດ (v1) | ນອກຂອບເຂດ (v1 / ບໍ່ແມ່ນເປົ້າໝາຍ) |
| --- | --- | --- |
| **Components** | `ProgressBar` (+ Track, Indicator, Label, ValueText), `ProgressCircle` (+ Svg, Track, Indicator, Label, ValueText), `Stepper` (+ List, Step, Trigger, Indicator, Title, Description, Separator, Content, ປຸ່ມ Next/Prev/Reset). | ແຖບຄວາມຄືບໜ້າຫຼາຍຊ່ວງ / ຊ້ອນກັນ, ຕົວຄວບຄຸມ slider/scrubber ແບບໂຕ້ຕອບ (`role="slider"`), ຕົວໂຫຼດ spinner ຢ່າງດຽວທີ່ຂາດຄວາມໝາຍ `role="progressbar"`, ຕົວແທນໂຄງຮ່າງ skeleton. |
| **Styling & UI** | DOM primitives ທີ່ມີຄວາມໝາຍແບບບໍ່ມີສະໄຕລ໌, attributes `data-slot` / `data-state` / boolean `data-*`, ແລະ CSS custom properties `--progress-*` / `--progress-circle-*`. | ທີມໃນຕົວ, ໄຟລ໌ CSS stylesheets, Tailwind presets, ໄອຄອນ SVG ເຄື່ອງໝາຍຖືກ/ຜິດພາດ, ຫຼື animation CSS `@keyframes`. |
| **Workflow & Data** | ສະຖານະ stepper ແບບ linear ແລະ non-linear ທີ່ແນ່ນອນ, ທຸງສະຖານະຂັ້ນຕອນ (`completed`, `error`, `disabled`, `optional`), ແລະ `onBeforeStepChange` / hooks ຄວບຄຸມຜ່ານໂປຣແກຣມ. | ການເຊື່ອມຕໍ່ router ໃນຕົວ (Next/React Router/Vue Router), ໄລບຣາຣີກວດສອບ schema (Zod/Valibot), ຫຼື ການຈັດການບັນທຶກແບບຟອມແບບ async. |
| **Navigation & Layout** | Roving focus 1D ແບບ `horizontal` / `vertical` ສຳລັບ `Stepper` ຜ່ານ `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, ການຂ້າມຂັ້ນຕອນທີ່ປິດໃຊ້ງານ. | ການນຳທາງຂັ້ນຕອນແບບຕາຕະລາງ 2D, ການລາກເພື່ອຈັດລຽງຂັ້ນຕອນໃໝ່, ລາຍການຂັ້ນຕອນແບບ virtualized (ໂໝດດັດຊະນີ `count` + `getItemAt`). |
| **Frameworks** | Core (`@zealakit/progress`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adapter ສຳລັບ Angular, SolidJS, Qwik, ຫຼື Web Components. |

---

## 8. Release Strategy & Phasing

| ໄລຍະ | ສິ່ງທີ່ສົ່ງມອບ | ເກນຜ່ານ |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | ສ້າງໂຄງສ້າງ monorepo 5 ແພັກເກັດ; ພັດທະນາ `@zealakit/progress` (`progress-value`, `progress-bar`, `progress-circle`, `stepper`, `attributes`, `store`, `contract`, `dom/` ສ່ວນຕົວ) ແລະ `@zealakit/progress-vanilla`; ຕັ້ງຄ່າສະຄຣິບກວດສອບຄວາມສອດຄ່ອງ (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, ການທົດສອບ unit/DOM ຂອງ core + vanilla, ແລະ ສະຄຣິບ `check:*` ທັງໝົດຜ່ານ. |
| **Phase 2: Framework Adapters & Parity** | ພັດທະນາ `@zealakit/progress-react`, `@zealakit/progress-vue` (TS `defineComponent` + `h()`), ແລະ `@zealakit/progress-svelte` (Svelte 5 runes); ຂຽນເມທຣິກ APG, hydration, ແລະ nesting ຮ່ວມໃນ `tests/step-1b/` ພ້ອມຊຸດທົດສອບ `axe-core`. | 100% ຂອງແຖວໃນເມທຣິກ APG ເປັນ `covered`, 0 ການລະເມີດ `axe-core`, ການທົດສອບ hydration ແລະ nesting ຜ່ານທັງ 4 adapters. |
| **Phase 3: Examples, Docs & Beta Release** | ເພີ່ມຕົວຢ່າງທີ່ລັນໄດ້ `examples/{vanilla,react,vue,svelte,nextjs}`; ຂຽນພາບລວມ 9 ພາສາ, ເອກະສານແພັກເກັດ, ແລະ `skills/` ສຳລັບຜູ້ໃຊ້; ບັນທຶກ `size-baseline.json`; ທົດສອບ pack/publish dry-run. | `pnpm check`, `pnpm readme:check`, `pnpm release:check`, ແລະ ການ build ຕົວຢ່າງຜ່ານ; ເຜີຍແຜ່ `v1.0.0-beta.1` ຂຶ້ນ npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **ຜ່ານດ່ານກວດສອບຄວາມສອດຄ່ອງຄົບຖ້ວນ (`pnpm check`):** ການ build, ການກວດສອບປະເພດ TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`), ການທົດສອບ unit ແລະ DOM ທົ່ວທັງ 5 ແພັກເກັດ, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation`, ແລະ `check:size-regression` ທັງໝົດອອກດ້ວຍລະຫັດ `0`.
2. **ຜ່ານດ່ານເອກະສານ ແລະ ການຫຸ້ມຫໍ່ (`pnpm readme:check` & `pnpm release:check`):** ຢືນຢັນຄວາມຄົບຖ້ວນຂອງເອກະສານ 9 ພາສາ; tarball ຖືກ pack ຢ່າງສະອາດໂດຍບໍ່ມີເສັ້ນທາງ `src/dom/` ຮົ່ວໄຫຼ (`NQ6`) ຫຼື ໂປຣໂຕຄໍ `workspace:` ຮົ່ວໄຫຼ.
3. **ຄວາມເທົ່າທຽມດ້ານພຶດຕິກຳ ແລະ ການເຂົ້າເຖິງ:**
   - 100% ຂອງແຖວໃນ `tests/step-1b/apg-matrix.json` ມີສະຖານະ `"covered"` ພ້ອມການທົດສອບທີ່ຈັບຄູ່ໃນ Vanilla, React, Vue, ແລະ Svelte.
   - 100% ຂອງກໍລະນີການຈຳກັດຄ່າ, ການຮອງຮັບ `NaN`/`±Infinity`, ຂອບເຂດເລຂາຄະນິດ radial, ການປ່ຽນຂັ້ນຕອນ stepper ແບບ linear/non-linear, ແລະ ການຂ້າມຂັ້ນຕອນປິດໃຊ້ງານດ້ວຍຄີບອດຜ່ານໃນການທົດສອບ unit/DOM ແລະ ຂ້າມ adapter.
   - ບໍ່ມີການລະເມີດການເຂົ້າເຖິງ `axe-core` ໃນທຸກສະຖານະ loading, complete, indeterminate, active, completed, upcoming, error, disabled, horizontal, ແລະ vertical.
4. **ຫຼັກຖານ Zero-Dependency ແລະ ການແຍກອິດສະຫຼະ:** Manifest ທີ່ເຜີຍແຜ່ທັງ 5 ປະກາດ `"dependencies": {}` ແລະ ຜ່ານ `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/keyboard/composition-guard.ts`](../../../../ui-engine/src/keyboard/composition-guard.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/src/id/index.ts`](../../../../ui-engine/src/id/index.ts)
- [`toggle/docs/brd.md`](../../../../toggle/docs/specs/brd/brd.lo-LA.md), [`toggle/docs/spec.md`](../../../../toggle/docs/specs/spec/spec.lo-LA.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/tsconfig.base.json`](../../../../disclosure/tsconfig.base.json), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/react/package.json`](../../../../disclosure/packages/react/package.json), [`disclosure/packages/vue/package.json`](../../../../disclosure/packages/vue/package.json), [`disclosure/packages/svelte/package.json`](../../../../disclosure/packages/svelte/package.json), [`disclosure/packages/vanilla/package.json`](../../../../disclosure/packages/vanilla/package.json), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts)
- [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-html-sinks.mjs`](../../../../disclosure/scripts/check-html-sinks.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts), [`overlay/packages/core/package.json`](../../../../overlay/packages/core/package.json), [`chrono/packages/core/package.json`](../../../../chrono/packages/core/package.json)
- [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/dom-order.ts`](../../../../omniselect/packages/core/src/dom-order.ts)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts)

### 10.2 Open Questions & Explicit Assumptions

1. **ຮູບແບບການເຜີຍແຜ່ Core Package (Published Peer ທຽບກັບ Vendored Private Core):**
   - *ຄວາມແຕກຕ່າງທີ່ພົບ:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, `pattern-input/packages/core/package.json`, ແລະ `chrono/packages/core/package.json` ທັງໝົດກຳນົດ `"private": false` ແລະ ປາກົດໃນ `peerDependencies` ຂອງ adapter (`"workspace:^"`), ຂະນະທີ່ `disclosure/.agents/AGENTS.md` ອະທິບາຍການ vendor core ສ່ວນຕົວເຂົ້າໄປໃນ `dist/vendor/core`.
   - *ສົມມຸດຕິຖານໃນ BRD ນີ້:* `@zealakit/progress` ແມ່ນ `"private": false` ແລະ ປະກາດໃນ `peerDependencies` ຂອງ adapter (ຕົງກັບ manifest `packages/core/package.json` ທັງໝົດທີ່ກວດສອບ). ກະລຸນາຢືນຢັນກ່ອນການຫຸ້ມຫໍ່ Phase 3 ຫາກຕ້ອງການໃຊ້ private vendoring ແທນ.
2. **ການຕັ້ງຊື່ Attribute (`data-slot` ທຽບກັບ `data-part`, ຄ່າ Boolean Attribute):**
   - *ຄວາມແຕກຕ່າງທີ່ພົບ:* `disclosure` ໃຊ້ `data-slot="..."` ແລະ `""` (ສະຕຣິງວ່າງ) ສຳລັບ boolean attributes, ຂະນະທີ່ `notice/packages/core/src/attributes/names.ts` ໃຊ້ `data-notice-part` ຄຽງຄູ່ກັບ `boolAttr(v) => v ? "" : undefined`.
   - *ສົມມຸດຕິຖານໃນ BRD ນີ້:* ໃຊ້ມາດຕະຖານ `data-slot` (`progress-bar`, `progress-circle`, `stepper`, ຯລຯ) ແລະ ສະຕຣິງວ່າງ `""` (`boolAttr`) ໃຫ້ຕົງກັບ `disclosure` ແລະ `toggle`.
3. **ຊື່ຕົວເລືອກເສັ້ນຂອບຂອງ `ProgressCircle` (`strokeWidth` ທຽບກັບ `thickness`):**
   - *ສົມມຸດຕິຖານ:* ໃຊ້ `strokeWidth` (ຄ່າເລີ່ມຕົ້ນ `4`) ເພື່ອໃຫ້ສອດຄ່ອງໂດຍກົງກັບ SVG `stroke-width` ແລະ `--progress-circle-stroke-width`. ຢືນຢັນວ່າຕ້ອງການ alias `thickness` ກ່ອນ v1.0 ຫຼື ບໍ່.
4. **ຄ່າ Sentinel ສຳເລັດ Workflow ຂອງ `Stepper` (`activeStep === stepCount` ທຽບກັບທຸງແຍກຕ່າງຫາກ):**
   - *ສົມມຸດຕິຖານ:* ການກ້າວຂ້າມຂັ້ນຕອນສຸດທ້າຍທີ່ເປີດໃຊ້ງານຜ່ານ `next()` ຈະຕັ້ງ `activeStep = stepCount` (ເພື່ອໃຫ້ທຸກຂັ້ນຕອນ `0..stepCount-1` ປ່ຽນເປັນ `"completed"` ແລະ `isComplete === true`), ຂະນະທີ່ຍັງອະນຸຍາດໃຫ້ `prev()` ຍ້ອນກັບໄປຍັງຂັ້ນຕອນສຸດທ້າຍທີ່ເປີດໃຊ້ງານໄດ້. ຢືນຢັນກ່ອນປິດແກນ Phase 1.
5. **ຄ່າເລີ່ມຕົ້ນ `wrap` ຂອງ `Stepper` ແລະ ຄວາມສາມາດໃນການ Focus ຂອງຂັ້ນຕອນທີ່ຖືກລັອກແບບ Linear:**
   - *ສົມມຸດຕິຖານ:* `Stepper` ກຳນົດຄ່າເລີ່ມຕົ້ນ `wrap` ເປັນ `false` (ຕ່າງຈາກ `true` ຂອງ `ToggleGroup`) ເພາະ wizard ຕາມລຳດັບມີຈຸດເລີ່ມຕົ້ນ/ສິ້ນສຸດຊັດເຈນ; ຂັ້ນຕອນ `disabled` ທີ່ລະບຸຊັດເຈນຈະຖືກຂ້າມໂດຍ `createRovingFocus`, ຂະນະທີ່ຂັ້ນຕອນຖັດໄປທີ່ຖືກລັອກແບບ linear ຍັງສາມາດ focus ໄດ້ພ້ອມ `aria-disabled="true"` ເພື່ອໃຫ້ຜູ້ໃຊ້ screen-reader ສາມາດກວດເບິ່ງຊື່ຂັ້ນຕອນຖັດໄປໄດ້. ຢືນຢັນລະຫວ່າງການທົບທວນ APG ໃນ Phase 1.
