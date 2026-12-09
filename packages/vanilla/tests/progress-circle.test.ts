import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initProgressCircle } from "../dist/index.js";

describe("vanilla ProgressCircle", () => {
  it("syncs SVG geometry attributes and --progress-circle-* CSS variables", () => {
    const root = document.createElement("div");
    root.setAttribute("data-size", "32");
    root.setAttribute("data-stroke-width", "4");
    root.setAttribute("data-default-value", "50");
    root.setAttribute("aria-label", "Quota");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("data-slot", "progress-circle-ring");
    const track = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    track.setAttribute("data-slot", "progress-circle-track");
    const indicator = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    indicator.setAttribute("data-slot", "progress-circle-indicator");
    svg.append(track, indicator);
    root.appendChild(svg);
    document.body.appendChild(root);

    const inst = initProgressCircle(root);
    assert.equal(svg.getAttribute("viewBox"), "0 0 32 32");
    assert.equal(svg.getAttribute("aria-hidden"), "true");
    assert.equal(indicator.getAttribute("r"), "14");
    assert.equal(root.style.getPropertyValue("--progress-circle-size"), "32px");

    inst.setValue(null);
    assert.equal(indicator.hasAttribute("stroke-dashoffset"), false);
    assert.equal(root.getAttribute("data-state"), "indeterminate");

    inst.destroy();
    root.remove();
  });
});
