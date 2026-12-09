import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import {
  ProgressBar,
  ProgressBarIndicator,
  ProgressCircle,
  ProgressCircleRing,
  Stepper,
  StepperTrigger,
} from "../dist/index.js";

describe("react hardening edge cases", () => {
  it("throws clear contextual errors when subcomponents render outside their root", () => {
    const origError = console.error;
    console.error = () => {};
    try {
      assert.throws(
        () => render(createElement(ProgressBarIndicator)),
        /must be rendered inside <ProgressBar>/,
      );
      assert.throws(
        () => render(createElement(ProgressCircleRing)),
        /must be rendered inside <ProgressCircle>/,
      );
      assert.throws(
        () => render(createElement(StepperTrigger)),
        /must be rendered inside <Stepper>/,
      );
    } finally {
      console.error = origError;
      cleanup();
    }
  });

  it("handles dynamic Stepper step shrinking without crashing", () => {
    const renderSteps = (count: number) =>
      createElement(
        Stepper,
        {
          steps: Array.from({ length: count }, (_, i) => ({ id: `s-${i}` })),
          defaultActiveStep: Math.max(0, count - 1),
        },
        createElement(
          Stepper.List,
          null,
          ...Array.from({ length: count }, (_, i) =>
            createElement(
              Stepper.Step,
              { key: `s-${i}`, index: i },
              createElement(Stepper.Trigger, null, `Step ${i + 1}`),
            ),
          ),
        ),
      );

    const view = render(renderSteps(5));
    view.rerender(renderSteps(2));
    view.rerender(renderSteps(0));
    cleanup();
  });

  it("auto-wires aria-labelledby when Label is mounted without explicit labelId", () => {
    const barView = render(
      createElement(
        ProgressBar,
        { value: 50 },
        createElement(ProgressBar.Label, null, "Upload"),
        createElement(
          ProgressBar.Track,
          null,
          createElement(ProgressBar.Indicator),
        ),
      ),
    );
    const barRoot = barView.getByRole("progressbar");
    const barLabel = barView.getByText("Upload");
    assert.ok(barLabel.id);
    assert.equal(barRoot.getAttribute("aria-labelledby"), barLabel.id);
    barView.unmount();

    const circleView = render(
      createElement(
        ProgressCircle,
        { value: null, "aria-label": "Syncing" },
        createElement(
          ProgressCircle.Ring,
          null,
          createElement(ProgressCircle.Track),
          createElement(ProgressCircle.Indicator),
        ),
      ),
    );
    const circleRoot = circleView.getByRole("progressbar");
    assert.equal(circleRoot.getAttribute("aria-labelledby"), null);
    assert.equal(circleRoot.getAttribute("aria-label"), "Syncing");
    cleanup();
  });
});
