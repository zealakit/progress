import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { ProgressBar, ProgressCircle, Stepper } from "../dist/index.js";

describe("react SSR hydration parity", () => {
  it("hydrates ProgressBar, ProgressCircle, and Stepper with zero warnings", async () => {
    const App = () =>
      createElement(
        "div",
        null,
        createElement(
          ProgressBar,
          { defaultValue: 50, "aria-label": "Upload" },
          createElement(
            ProgressBar.Track,
            null,
            createElement(ProgressBar.Indicator, null),
          ),
        ),
        createElement(
          ProgressCircle,
          { defaultValue: 50, "aria-label": "Sync" },
          createElement(
            ProgressCircle.Ring,
            null,
            createElement(ProgressCircle.Track, null),
            createElement(ProgressCircle.Indicator, null),
          ),
        ),
        createElement(
          Stepper,
          { steps: [{}, {}] },
          createElement(
            Stepper.List,
            null,
            createElement(
              Stepper.Step,
              { index: 0 },
              createElement(Stepper.Trigger, null, "Step 1"),
              createElement(Stepper.Separator, null),
            ),
            createElement(
              Stepper.Step,
              { index: 1 },
              createElement(Stepper.Trigger, null, "Step 2"),
            ),
          ),
        ),
      );

    const html = renderToString(createElement(App));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const errors: unknown[] = [];
    const origError = console.error;
    const origWarn = console.warn;
    console.error = (...args: unknown[]) => errors.push(args);
    console.warn = (...args: unknown[]) => errors.push(args);

    const root = hydrateRoot(container, createElement(App));
    await new Promise((r) => setTimeout(r, 20));
    root.unmount();
    container.remove();
    console.error = origError;
    console.warn = origWarn;

    assert.equal(errors.length, 0);
  });
});
