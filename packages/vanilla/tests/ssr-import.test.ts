import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("vanilla SSR import safety", () => {
  it("imports @zealakit/progress-vanilla in pure Node without DOM globals", async () => {
    const mod = await import("../dist/index.js");
    assert.equal(typeof mod.createProgress, "function");
    assert.equal(typeof mod.initProgressBar, "function");
    assert.equal(typeof mod.initProgressCircle, "function");
    assert.equal(typeof mod.initStepper, "function");
  });
});
