#!/usr/bin/env node
/**
 * X36: a component repo never names another component.
 */
import {
  readFileSync,
  readdirSync,
  realpathSync,
  lstatSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SELF = "progress";
const COMPONENTS = [
  "toggle",
  "overlay",
  "disclosure",
  "omniselect",
  "chrono",
  "notice",
  "pattern-input",
  "datagrid",
  "treeview",
  "quill",
  "progress",
  "media",
  "pdf",
].filter((name) => name !== SELF);
const NAMES = COMPONENTS.join("|");
const PATTERN = new RegExp(`@zealakit/(?:${NAMES})(?![a-zA-Z0-9])`, "g");
const SIBLING_PATH = new RegExp(
  `(?:^|[^\\w.-])(?:\\.\\./)+(?:${NAMES})(?=[/\\\\\\s"\x27\x60),;]|$)`,
  "g",
);
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  "artifacts",
  ".next",
  ".svelte-kit",
  "test-results",
  ".turbo",
  ".pnpm-store",
]);
const SKIP_FILE =
  /(^|\/)(README[^/]*|CHANGELOG[^/]*|pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb|.*\.tsbuildinfo)$/i;
const DOC_DIR = /(^|\/)(plans|docs|_plans)(\/|$)/;
const DOC_EXT = /\.(md|mdx)$/i;

function* walk(dir, seen = new Set()) {
  let real;
  try {
    real = realpathSync(dir);
  } catch {
    return;
  }
  if (seen.has(real)) return;
  seen.add(real);
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stats = lstatSync(full);
    if (stats.isSymbolicLink()) {
      let target;
      try {
        target = realpathSync(full);
      } catch {
        continue;
      }
      const targetStats = statSync(target);
      if (targetStats.isDirectory()) {
        yield* walk(full, seen);
      } else if (targetStats.isFile()) {
        yield { file: full, read: target };
      }
      continue;
    }
    if (stats.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      yield* walk(full, seen);
      continue;
    }
    if (stats.isFile()) yield { file: full, read: full };
  }
}

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const hits = [];

for (const { file, read } of walk(rootDir)) {
  const rel = path.relative(rootDir, file).split(path.sep).join("/");
  if (SKIP_FILE.test(rel) || (DOC_DIR.test(rel) && DOC_EXT.test(rel))) continue;
  if (rel === "scripts/check-isolation.mjs") continue;
  const text = readFileSync(read, "utf8");
  for (const match of text.matchAll(PATTERN)) {
    hits.push(`${rel}: forbidden reference "${match[0]}"`);
  }
  for (const match of text.matchAll(SIBLING_PATH)) {
    hits.push(`${rel}: forbidden sibling path "${match[0].trim()}"`);
  }
}

if (hits.length > 0) {
  for (const hit of hits) {
    console.error(hit);
  }
  console.error(`\ncheck-isolation: ${hits.length} violation(s).`);
  process.exit(1);
}

console.log(`check-isolation: OK (no sibling @zealakit component references).`);
