---
name: readme-system
description: >-
  Use when creating, editing, translating, or reviewing READMEs and localized docs for the
  progress monorepo. Enforces the 9-locale hub-and-spoke docs layout, npm-safe subpackage cards,
  unwrapped paragraphs, and `pnpm readme:check`.
---

# README system (hub + spoke, 9 locales)

## 0. Profile

| Key | Current value | Used by |
| --- | --- | --- |
| Project name | `Zealakit Progress` | Root H1, cover alt text |
| Org / repo | `zealakit/progress` | Absolute links |
| Absolute base | `https://github.com/zealakit/progress/blob/main` | Every cross-link |
| Cover image | `<base>/assets/images/progress-cover.jpg?raw=true` | Root + unit docs |
| License line | `MIT © Zealakit` | Last section |
| Languages | 9 locales (`en-US`, `vi-VN`, `zh-CN`, `ru-RU`, `es-ES`, `ja-JP`, `lo-LA`, `fr-FR`, `de-DE`) | Switcher, parity |
| Units | root + `packages/{core,vanilla,react,vue,svelte}` + `docs/specs/{brd,spec}` | File set, checker |
| Package READMEs excluded | `examples/`, `monitor/` | File structure |
| Internal agent skills | `.agents/skills/{progress,readme-system}/SKILL.md` | Never linked from user-facing docs |
| User-facing integration skills | `skills/progress-core.md` | Consumer guidance |
| Checker | `pnpm readme:check` | Pre-flight checklist |

Canonical `> **Note**`:

> **Note** Requires `@zealakit/ui-engine` (`^1.0.0-beta.2`) as a peer dependency.

## 1. File structure

- Root `README.md` is a relative short overview at root `README.md`.
- Full root overviews live in `docs/overview/overview.<locale>.md` across all 9 locales.
- Full subpackage overviews live in `docs/packages/<pkg>/overview.<locale>.md` across all 9 locales.
- Specs live in `docs/specs/brd/brd.<locale>.md` and `docs/specs/spec/spec.<locale>.md` across all 9 locales, indexed by `docs/specs/README.md`.
- Each published subpackage `packages/<pkg>/README.md` is a real (non-symlink) concise English npm card linking to all 9 `docs/packages/<pkg>/overview.<locale>.md` files.
- Legacy `README_VI.md`, `README_CN.md`, and flat `docs/{brd,spec}.md` are not used.
- Paragraphs must never be hard-wrapped across multiple lines (`.oxfmtrc.json` sets `"proseWrap": "never"`).
- Headings stay in English across translations so fragment anchors match; code blocks, table shapes, and inline-code/fixed cells match `en-US`.

## 2. Pre-flight checklist

- [ ] Root `README.md` is a relative short overview at root `README.md`.
- [ ] All 9 locales exist in `docs/overview/`, `docs/packages/<pkg>/`, `docs/specs/brd/`, and `docs/specs/spec/`.
- [ ] Every `packages/<pkg>/README.md` is a real file linking to all 9 `docs/packages/<pkg>/overview.<locale>.md` URLs.
- [ ] No relative links in root or package overviews; `?raw=true` on GitHub asset images.
- [ ] No hard-wrapped paragraphs; `pnpm readme:check` and `pnpm format:check` pass.
