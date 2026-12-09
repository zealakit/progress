import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createProgressBarController,
  resetDevWarnings,
} from "../../dist/index.js";
import { attachProgressBar } from "../../dist/attach/index.js";

describe("attachProgressBar DOM behavior", () => {
  it("syncs --progress-* CSS variables safely and clears them in indeterminate mode", () => {
    const root = document.createElement("div");
    root.setAttribute("aria-label", "Upload");
    const indicator = document.createElement("div");
    const ctrl = createProgressBarController({ defaultValue: 25 });
    const cleanup = attachProgressBar({ root, indicator, controller: ctrl });

    assert.equal(root.style.getPropertyValue("--progress-percentage"), "25%");
    assert.equal(indicator.style.getPropertyValue("--progress-ratio"), "0.25");

    ctrl.setValue(null);
    assert.equal(root.style.getPropertyValue("--progress-percentage"), "");
    assert.equal(indicator.style.getPropertyValue("--progress-value"), "");

    cleanup();
  });

  it("announces milestones monotonically via @zealakit/ui-engine and warns when unnamed", async () => {
    resetDevWarnings();
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (msg: string) => warnings.push(msg);

    const root = document.createElement("div");
    const ctrl = createProgressBarController({
      defaultValue: 0,
      announce: true,
    });
    let cleanup: () => void = () => {};
    try {
      cleanup = attachProgressBar({ root, controller: ctrl });
      assert.equal(warnings.length, 1);

      ctrl.setValue(30);
      await new Promise((r) => setTimeout(r, 25));
      const region = document.querySelector("[aria-live='polite']");
      assert.equal(region?.textContent, "30% complete");

      ctrl.setValue(100);
      await new Promise((r) => setTimeout(r, 25));
      assert.equal(region?.textContent, "Complete");
    } finally {
      console.warn = origWarn;
      cleanup();
    }
  });
});
