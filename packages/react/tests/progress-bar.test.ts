import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { ProgressBar } from "../dist/index.js";

describe("react ProgressBar", () => {
  it("renders determinate and indeterminate progressbar semantics and merges consumer styles", () => {
    const view = render(
      createElement(
        ProgressBar,
        {
          value: 40,
          labelId: "upload-lbl",
          style: { color: "red" },
        },
        createElement(ProgressBar.Label, null, "Uploading"),
        createElement(
          ProgressBar.Track,
          null,
          createElement(ProgressBar.Indicator, null),
        ),
        createElement(ProgressBar.ValueText, null),
      ),
    );

    const bar = view.getByRole("progressbar");
    assert.equal(bar.getAttribute("aria-valuenow"), "40");
    assert.equal(bar.getAttribute("aria-labelledby"), "upload-lbl");
    assert.equal(bar.getAttribute("data-state"), "loading");
    assert.equal(bar.style.getPropertyValue("--progress-percentage"), "40%");
    assert.equal(bar.style.color, "red");

    view.rerender(
      createElement(
        ProgressBar,
        { value: null, labelId: "upload-lbl" },
        createElement(ProgressBar.Label, null, "Uploading"),
        createElement(
          ProgressBar.Track,
          null,
          createElement(ProgressBar.Indicator, null),
        ),
      ),
    );
    assert.equal(bar.hasAttribute("aria-valuenow"), false);
    assert.equal(bar.getAttribute("data-state"), "indeterminate");
    cleanup();
  });
});
