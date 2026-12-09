import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import {
  Stepper,
  StepperList,
  StepperNextTrigger,
  StepperSeparator,
  StepperStep,
  StepperTrigger,
} from "../dist/index.js";

describe("vue Stepper", () => {
  it("navigates via next trigger and emits update:activeStep", async () => {
    const wrapper = mount(Stepper, {
      props: {
        steps: [{}, { disabled: true }, {}],
        linear: true,
      },
      slots: {
        default: () => [
          h(StepperList, null, () => [
            h(StepperStep, { index: 0 }, () => [
              h(StepperTrigger, null, () => "Step 1"),
              h(StepperSeparator),
            ]),
            h(StepperStep, { index: 1, disabled: true }, () => [
              h(StepperTrigger, null, () => "Step 2"),
              h(StepperSeparator),
            ]),
            h(StepperStep, { index: 2 }, () =>
              h(StepperTrigger, null, () => "Step 3"),
            ),
          ]),
          h(StepperNextTrigger, null, () => "Next"),
        ],
      },
    });

    const triggers = wrapper.findAll('[data-slot="stepper-trigger"]');
    assert.equal(triggers[0].attributes("aria-current"), "step");
    assert.equal(triggers[1].attributes("disabled"), "");

    await wrapper.get('[data-slot="stepper-next-trigger"]').trigger("click");
    assert.equal(triggers[2].attributes("aria-current"), "step");
    assert.deepEqual(wrapper.emitted("update:activeStep"), [[2]]);
    wrapper.unmount();
  });
});
