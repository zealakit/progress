#!/usr/bin/env node
/**
 * G1 `check:engine-usage`: enforces peer-only `@zealakit/ui-engine` and zero /internal imports.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { expectedEnginePeer } from "./lib/engine-peer.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PACKAGES = ["core", "vanilla", "react", "vue", "svelte"];
const ENGINE = "@zealakit/ui-engine";
const PUBLIC_SUBPATHS = new Set([
  ENGINE,
  `${ENGINE}/pointer`,
  `${ENGINE}/keyboard`,
  `${ENGINE}/package.json`,
]);

const failures = [];

function fail(code, message) {
  failures.push(`[${code}] ${message}`);
}

function walk(dir) {
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

for (const name of PACKAGES) {
  const packageDir = path.join(rootDir, "packages", name);
  const manifestPath = path.join(packageDir, "package.json");
  if (!existsSync(manifestPath)) {
    continue;
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const published = manifest.private !== true;

  if (published && Object.keys(manifest.dependencies ?? {}).length > 0) {
    fail("NS1", `${name}: published package must have dependencies: {}`);
  }

  const peer = manifest.peerDependencies?.[ENGINE];
  const expected = expectedEnginePeer(false);
  if (published && peer !== expected) {
    fail(
      "X23",
      `${name}: peerDependencies["${ENGINE}"] is "${peer}", expected "${expected}"`,
    );
  }

  const srcFiles = walk(path.join(packageDir, "src")).filter((file) =>
    /\.(ts|tsx|mts|js|jsx|mjs|svelte|vue)$/.test(file),
  );
  for (const file of srcFiles) {
    const rel = path.relative(rootDir, file).replaceAll("\\", "/");
    const text = readFileSync(file, "utf8");
    const imports = text.matchAll(
      /(?:from\s+|import\s*\(|import\s+|require\s*\()\s*["'](@zealakit\/ui-engine[^"']*)["']/g,
    );
    for (const match of imports) {
      if (!PUBLIC_SUBPATHS.has(match[1])) {
        fail("NQ7", `${rel}: disallowed engine subpath "${match[1]}"`);
      }
    }
    if (/Symbol\.for\(\s*["'`]@zealakit\//.test(text)) {
      fail("NQ2", `${rel}: duplicates page-global Symbol.for("@zealakit/...")`);
    }
    if (
      /["']aria-live["']\s*[:=,]|aria-live\s*=|\bariaLive\s*[:=]/.test(text)
    ) {
      fail("NQ2", `${rel}: creates component-local aria-live region`);
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  console.error(`\ncheck-engine-usage: ${failures.length} violation(s).`);
  process.exit(1);
}

console.log("check-engine-usage: OK (peer-only public @zealakit/ui-engine).");
