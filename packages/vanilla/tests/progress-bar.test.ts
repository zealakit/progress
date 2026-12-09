import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createProgress, initProgressBar } from "../dist/index.js";

describe("vanilla ProgressBar", () => {
  it("hydrates declarative markup, updates value, and resets cleanly", () => {
    const root = document.createElement("div");
    root.setAttribute("data-progress-bar", "");
    root.setAttribute("data-default-value", "25");
    root.setAttribute("aria-label", "Upload");

    const track = document.createElement("div");
    track.setAttribute("data-slot", "progress-bar-track");
    const indicator = document.createElement("div");
    indicator.setAttribute("data-slot", "progress-bar-indicator");
    const vt = document.createElement("span");
    vt.setAttribute("data-slot", "progress-bar-value-text");
    track.appendChild(indicator);
    root.append(track, vt);
    document.body.appendChild(root);

    const inst = initProgressBar(root);
    assert.equal(root.getAttribute("role"), "progressbar");
    assert.equal(root.getAttribute("aria-valuenow"), "25");
    assert.equal(vt.textContent, "25%");
    assert.equal(
      indicator.style.getPropertyValue("--progress-percentage"),
      "25%",
    );

    inst.setValue(100);
    assert.equal(root.getAttribute("data-state"), "complete");
    assert.equal(root.getAttribute("data-complete"), "");

    inst.reset();
    assert.equal(root.getAttribute("aria-valuenow"), "25");
    inst.destroy();
    root.remove();
  });

  it("scans and destroys declarative roots via createProgress", () => {
    const host = document.createElement("div");
    const bar = document.createElement("div");
    bar.setAttribute("data-progress-bar", "");
    bar.setAttribute("data-indeterminate", "true");
    bar.setAttribute("aria-label", "Loading");
    host.appendChild(bar);
    document.body.appendChild(host);

    const ctrl = createProgress(host);
    assert.equal(bar.getAttribute("data-state"), "indeterminate");
    assert.equal(bar.hasAttribute("aria-valuenow"), false);
    ctrl.destroy();
    host.remove();
  });
});
