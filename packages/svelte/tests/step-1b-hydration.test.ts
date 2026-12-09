import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import { ProgressBar, ProgressCircle, Stepper } from "../dist/index.js";

describe("svelte SSR & mount parity", () => {
  it("mounts and unmounts ProgressBar, ProgressCircle, and Stepper with zero warnings", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);

    const warnings: unknown[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args);

    const b = mount(ProgressBar, {
      target,
      props: { defaultValue: 50, "aria-label": "Upload" },
    });
    const c = mount(ProgressCircle, {
      target,
      props: { defaultValue: 50, "aria-label": "Sync" },
    });
    const s = mount(Stepper, {
      target,
      props: { steps: [{}, {}] },
    });
    flushSync();

    assert.ok(target.querySelector('[data-slot="progress-bar"]'));
    assert.ok(target.querySelector('[data-slot="progress-circle"]'));
    assert.ok(target.querySelector('[data-slot="stepper"]'));

    unmount(b);
    unmount(c);
    unmount(s);
    target.remove();
    console.warn = origWarn;
    assert.equal(warnings.length, 0);
  });
});
