import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { ProgressCircle } from "../dist/index.js";

describe("react ProgressCircle", () => {
  it("renders SVG geometry props in camelCase without React warnings", () => {
    const view = render(
      createElement(
        ProgressCircle,
        { value: 75, size: 40, strokeWidth: 4, "aria-label": "Quota" },
        createElement(
          ProgressCircle.Ring,
          null,
          createElement(ProgressCircle.Track, null),
          createElement(ProgressCircle.Indicator, null),
        ),
      ),
    );

    const bar = view.getByRole("progressbar");
    assert.equal(bar.getAttribute("aria-valuenow"), "75");
    assert.equal(bar.getAttribute("data-state"), "loading");
    const svg = bar.querySelector("svg");
    assert.equal(svg?.getAttribute("viewBox"), "0 0 40 40");
    assert.equal(svg?.getAttribute("aria-hidden"), "true");
    cleanup();
  });
});
