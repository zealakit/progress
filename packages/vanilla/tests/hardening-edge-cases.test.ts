import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createProgress,
  initProgressBar,
  initProgressCircle,
} from "../dist/index.js";

describe("vanilla hardening edge cases", () => {
  it("clears CSS custom properties on destroy() and tolerates double-destroy and null root", () => {
    const bar = document.createElement("div");
    bar.setAttribute("aria-label", "Upload");
    const inst = initProgressBar(bar, { defaultValue: 50 });
    assert.equal(bar.style.getPropertyValue("--progress-percentage"), "50%");

    inst.destroy();
    inst.destroy();
    assert.equal(bar.style.getPropertyValue("--progress-percentage"), "");

    const circle = document.createElement("div");
    circle.setAttribute("aria-label", "Ring");
    const cInst = initProgressCircle(circle, { defaultValue: 75, size: 32 });
    assert.equal(
      circle.style.getPropertyValue("--progress-circle-size"),
      "32px",
    );
    cInst.destroy();
    cInst.destroy();
    assert.equal(circle.style.getPropertyValue("--progress-circle-size"), "");

    const ctrl = createProgress(null);
    ctrl.refresh();
    ctrl.destroy();
    ctrl.destroy();
  });
});
