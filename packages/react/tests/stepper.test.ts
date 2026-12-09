import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createElement } from "react";
import { Stepper } from "../dist/index.js";

describe("react Stepper", () => {
  it("supports linear/non-linear step transitions, disabled skipping, and keyboard navigation", async () => {
    const view = render(
      createElement(
        Stepper,
        {
          steps: [{}, { disabled: true }, {}],
          linear: true,
        },
        createElement(
          Stepper.List,
          null,
          createElement(
            Stepper.Step,
            { index: 0 },
            createElement(Stepper.Trigger, null, "Account"),
            createElement(Stepper.Separator, null),
          ),
          createElement(
            Stepper.Step,
            { index: 1, disabled: true },
            createElement(Stepper.Trigger, null, "Disabled"),
            createElement(Stepper.Separator, null),
          ),
          createElement(
            Stepper.Step,
            { index: 2 },
            createElement(Stepper.Trigger, null, "Confirm"),
          ),
        ),
        createElement(Stepper.NextTrigger, null, "Next"),
        createElement(Stepper.PrevTrigger, null, "Back"),
      ),
    );

    const triggers = view.getAllByRole("button", {
      name: /Account|Disabled|Confirm/,
    });
    assert.equal(triggers[0].getAttribute("aria-current"), "step");
    assert.equal(triggers[1].hasAttribute("disabled"), true);
    assert.equal(triggers[2].getAttribute("aria-disabled"), "true");

    fireEvent.click(view.getByRole("button", { name: "Next" }));
    assert.equal(triggers[2].getAttribute("aria-current"), "step");

    triggers[2].focus();
    fireEvent.keyDown(triggers[2], { key: "ArrowLeft" });
    assert.equal(document.activeElement, triggers[0]);
    cleanup();
  });
});
