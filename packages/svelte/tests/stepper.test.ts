import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import { Stepper } from "../dist/index.js";

describe("svelte Stepper", () => {
  it("renders stepper root with orientation and linear attributes", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);

    const inst = mount(Stepper, {
      target,
      props: {
        steps: [{}, { disabled: true }, {}],
        orientation: "vertical",
        linear: true,
      },
    });
    flushSync();

    const root = target.querySelector('[data-slot="stepper"]') as HTMLElement;
    assert.equal(root.getAttribute("data-orientation"), "vertical");
    assert.equal(root.getAttribute("data-linear"), "");

    unmount(inst);
    target.remove();
  });
});
