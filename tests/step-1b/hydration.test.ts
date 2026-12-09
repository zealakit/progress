import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

describe("step-1b hydration matrix", () => {
  it("verifies every adapter hydration test exists and is marked covered", () => {
    const matrix = JSON.parse(
      readFileSync(
        path.join(rootDir, "tests/step-1b/hydration-matrix.json"),
        "utf8",
      ),
    ) as {
      entries: Array<{ adapter: string; testFile: string; status: string }>;
    };

    for (const entry of matrix.entries) {
      assert.equal(entry.status, "covered");
      assert.equal(
        existsSync(path.join(rootDir, entry.testFile)),
        true,
        `Missing hydration test: ${entry.testFile}`,
      );
    }
  });
});
