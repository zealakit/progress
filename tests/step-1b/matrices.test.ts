import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

describe("step-1b compliance matrices", () => {
  it("verifies all apg-matrix rows are covered and reference existing test files", () => {
    const matrix = JSON.parse(
      readFileSync(path.join(rootDir, "tests/step-1b/apg-matrix.json"), "utf8"),
    ) as {
      rows: Array<{
        id: string;
        status: string;
        adapters: Record<string, string>;
      }>;
    };

    assert.ok(matrix.rows.length > 0, "apg-matrix.json must not be empty");
    for (const row of matrix.rows) {
      assert.equal(row.status, "covered", `Row ${row.id} is not covered`);
      for (const [adapter, ref] of Object.entries(row.adapters)) {
        const [filePath, testName] = ref.split(" :: ");
        assert.ok(
          filePath && testName,
          `Malformed ref in ${row.id}.${adapter}`,
        );
        const full = path.join(rootDir, filePath);
        assert.equal(existsSync(full), true, `Missing test file: ${filePath}`);
        const content = readFileSync(full, "utf8");
        assert.equal(
          content.includes(testName),
          true,
          `Missing test title "${testName}" in ${filePath}`,
        );
      }
    }
  });

  it("verifies all nesting-matrix rows are covered", () => {
    const matrix = JSON.parse(
      readFileSync(
        path.join(rootDir, "tests/step-1b/nesting-matrix.json"),
        "utf8",
      ),
    ) as {
      rows: Array<{ id: string; status: string; test: string }>;
    };

    assert.ok(matrix.rows.length > 0, "nesting-matrix.json must not be empty");
    for (const row of matrix.rows) {
      assert.equal(row.status, "covered", `Nesting row ${row.id} not covered`);
      const [filePath, testName] = row.test.split(" :: ");
      assert.ok(filePath && testName, `Malformed ref in nesting row ${row.id}`);
      const full = path.join(rootDir, filePath);
      assert.equal(existsSync(full), true, `Missing test file: ${filePath}`);
      assert.equal(
        readFileSync(full, "utf8").includes(testName),
        true,
        `Missing test title "${testName}" in ${filePath}`,
      );
    }
  });
});
