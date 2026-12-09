import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import { ProgressCircle } from "../dist/index.js";

describe("svelte ProgressCircle", () => {
  it("renders progressbar role and radial CSS custom properties", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);

    const inst = mount(ProgressCircle, {
      target,
      props: {
        value: 80,
        size: 40,
        strokeWidth: 4,
        "aria-label": "Sync",
      },
    });
    flushSync();

    const bar = target.querySelector('[role="progressbar"]') as HTMLElement;
    assert.equal(bar.getAttribute("aria-valuenow"), "80");
    assert.equal(bar.style.getPropertyValue("--progress-circle-size"), "40px");

    unmount(inst);
    target.remove();
  });
});
