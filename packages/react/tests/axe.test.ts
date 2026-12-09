import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { createElement } from "react";
import { ProgressBar, ProgressCircle, Stepper } from "../dist/index.js";

describe("axe-core accessibility audit", () => {
  it("reports zero violations for ProgressBar, ProgressCircle, and Stepper across states", async () => {
    const view = render(
      createElement(
        "main",
        null,
        createElement(
          ProgressBar,
          { value: 45, labelId: "ax-bar-lbl" },
          createElement(ProgressBar.Label, null, "Upload"),
          createElement(
            ProgressBar.Track,
            null,
            createElement(ProgressBar.Indicator, null),
          ),
        ),
        createElement(
          ProgressBar,
          { value: null, "aria-label": "Syncing" },
          createElement(
            ProgressBar.Track,
            null,
            createElement(ProgressBar.Indicator, null),
          ),
        ),
        createElement(
          ProgressCircle,
          { value: 100, labelId: "ax-circle-lbl" },
          createElement(ProgressCircle.Label, null, "Quota"),
          createElement(
            ProgressCircle.Ring,
            null,
            createElement(ProgressCircle.Track, null),
            createElement(ProgressCircle.Indicator, null),
          ),
        ),
        createElement(
          Stepper,
          {
            steps: [
              { completed: true },
              { error: true },
              { disabled: true },
              {},
            ],
            activeStep: 1,
            orientation: "horizontal",
          },
          createElement(
            Stepper.List,
            null,
            createElement(
              Stepper.Step,
              { index: 0, completed: true },
              createElement(Stepper.Trigger, null, "Account"),
              createElement(Stepper.Separator, null),
            ),
            createElement(
              Stepper.Step,
              { index: 1, error: true },
              createElement(Stepper.Trigger, null, "Details"),
              createElement(Stepper.Separator, null),
            ),
            createElement(
              Stepper.Step,
              { index: 2, disabled: true },
              createElement(Stepper.Trigger, null, "Optional"),
              createElement(Stepper.Separator, null),
            ),
            createElement(
              Stepper.Step,
              { index: 3 },
              createElement(Stepper.Trigger, null, "Review"),
            ),
          ),
          createElement(Stepper.NextTrigger, null, "Next"),
          createElement(Stepper.PrevTrigger, null, "Back"),
        ),
      ),
    );

    const results = await axe.run(view.container);
    assert.deepEqual(results.violations, []);
    cleanup();
  });
});
