import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { expectedEnginePeer } from "../lib/engine-peer.mjs";
import { sizeBudget } from "../lib/size-budget.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

for (const script of [
  "check-engine-usage.mjs",
  "check-dom-private.mjs",
  "check-html-sinks.mjs",
  "check-internal-leak.mjs",
  "check-file-names.mjs",
  "check-isolation.mjs",
  "check-local-engine.mjs",
  "check-readmes.mjs",
  "check-size-regression.mjs",
]) {
  test(`${script} exits 0`, () => {
    execFileSync(process.execPath, [join(root, "scripts", script)], {
      cwd: root,
      stdio: "pipe",
    });
    assert.ok(true);
  });
}

test("expectedEnginePeer returns caret for public and exact for /internal", () => {
  assert.equal(expectedEnginePeer(false), "^1.0.0-beta.3");
  assert.equal(expectedEnginePeer(true), "1.0.0-beta.3");
});

test("sizeBudget caps growth at min(1 KB, 10%)", () => {
  assert.equal(sizeBudget(2000), 2200);
  assert.equal(sizeBudget(20000), 21024);
});
