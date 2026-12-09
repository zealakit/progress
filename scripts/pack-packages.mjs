#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const artifactsDir = path.join(rootDir, "artifacts");
mkdirSync(artifactsDir, { recursive: true });

for (const pkg of ["core", "vanilla", "react", "vue", "svelte"]) {
  const pkgDir = path.join(rootDir, "packages", pkg);
  execFileSync("pnpm", ["pack", "--pack-destination", artifactsDir], {
    cwd: pkgDir,
    stdio: "inherit",
  });
}

console.log(`Packed 5 tarballs into ${artifactsDir}`);
