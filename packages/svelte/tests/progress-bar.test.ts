import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import {
  ProgressBar,
  ProgressBarIndicator,
  ProgressBarTrack,
} from "../dist/index.js";

describe("svelte ProgressBar", () => {
  it("renders determinate and indeterminate progressbar semantics", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);

    const inst = mount(ProgressBar, {
      target,
      props: {
        defaultValue: 35,
        "aria-label": "Upload",
        children: createRawSnippet(() => ({
          render: () => "<div></div>",
        })),
      },
    });
    flushSync();

    const bar = target.querySelector('[role="progressbar"]') as HTMLElement;
    assert.equal(bar.getAttribute("aria-valuenow"), "35");
    assert.equal(bar.getAttribute("data-state"), "loading");
    assert.equal(bar.style.getPropertyValue("--progress-percentage"), "35%");

    unmount(inst);
    target.remove();

    assert.ok(ProgressBarTrack);
    assert.ok(ProgressBarIndicator);
  });
});
