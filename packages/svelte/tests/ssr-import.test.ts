import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("svelte SSR import safety", () => {
  it("imports @zealakit/progress-svelte entry cleanly", async () => {
    const mod = await import("../dist/index.js");
    assert.ok(mod.ProgressBar);
    assert.ok(mod.ProgressCircle);
    assert.ok(mod.Stepper);
  });
});
