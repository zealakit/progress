import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createProgressCircleController } from "../../dist/index.js";
import { attachProgressCircle } from "../../dist/attach/index.js";

describe("attachProgressCircle DOM behavior", () => {
  it("syncs --progress-circle-* variables and removes dashoffset when indeterminate", () => {
    const root = document.createElement("div");
    root.setAttribute("aria-label", "Sync");
    const indicator = document.createElement("div");
    const ctrl = createProgressCircleController({
      defaultValue: 50,
      size: 40,
      strokeWidth: 4,
    });
    const cleanup = attachProgressCircle({ root, indicator, controller: ctrl });

    assert.equal(root.style.getPropertyValue("--progress-circle-size"), "40px");
    assert.equal(
      root.style.getPropertyValue("--progress-circle-stroke-width"),
      "4px",
    );
    assert.notEqual(
      indicator.style.getPropertyValue("--progress-circle-dashoffset"),
      "",
    );

    ctrl.setValue(null);
    assert.equal(
      indicator.style.getPropertyValue("--progress-circle-dashoffset"),
      "",
    );

    cleanup();
  });
});
