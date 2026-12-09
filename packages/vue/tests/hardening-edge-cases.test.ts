import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import {
  ProgressBar,
  Stepper,
  StepperList,
  StepperStep,
  StepperTrigger,
} from "../dist/index.js";

describe("vue hardening edge cases", () => {
  it("distinguishes value=null (controlled indeterminate) from omitted value (uncontrolled)", () => {
    const indet = mount(ProgressBar, {
      props: { value: null },
      attrs: { "aria-label": "Indet" },
    });
    assert.equal(
      indet.get('[role="progressbar"]').attributes("data-state"),
      "indeterminate",
    );
    indet.unmount();

    const unctrl = mount(ProgressBar, {
      props: { defaultValue: 30 },
      attrs: { "aria-label": "Unctrl" },
    });
    assert.equal(
      unctrl.get('[role="progressbar"]').attributes("aria-valuenow"),
      "30",
    );
    unctrl.unmount();
  });

  it("respects controlled activeStep rejection on Stepper", async () => {
    const wrapper = mount(Stepper, {
      props: { steps: [{}, {}], activeStep: 0, linear: false },
      slots: {
        default: () =>
          h(StepperList, null, () => [
            h(StepperStep, { index: 0 }, () =>
              h(StepperTrigger, null, () => "One"),
            ),
            h(StepperStep, { index: 1 }, () =>
              h(StepperTrigger, null, () => "Two"),
            ),
          ]),
      },
    });
    const triggers = wrapper.findAll('[data-slot="stepper-trigger"]');
    await triggers[1].trigger("click");
    assert.equal(triggers[0].attributes("aria-current"), "step");
    assert.equal(triggers[1].attributes("aria-current"), undefined);
    wrapper.unmount();
  });
});
