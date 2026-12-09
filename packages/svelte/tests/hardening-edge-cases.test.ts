import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import { ProgressBar, Stepper } from "../dist/index.js";

describe("svelte hardening edge cases", () => {
  it("handles NaN recovery, indeterminate null, and hostile step IDs cleanly", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);

    const b = mount(ProgressBar, {
      target,
      props: { value: Number.NaN, "aria-label": "NaN" },
    });
    flushSync();
    const bar = target.querySelector('[role="progressbar"]') as HTMLElement;
    assert.equal(bar.getAttribute("data-state"), "indeterminate");
    assert.equal(bar.hasAttribute("aria-valuenow"), false);
    unmount(b);

    const s = mount(Stepper, {
      target,
      props: {
        steps: [{ id: "__proto__" }, { id: "constructor" }, { id: "\uD800" }],
        linear: false,
      },
    });
    flushSync();
    assert.ok(target.querySelector('[data-slot="stepper"]'));
    unmount(s);
    target.remove();
  });
});
