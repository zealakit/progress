import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ProgressOptionsError,
  createStepperController,
  resetDevWarnings,
  resolveSeparatorStatus,
  resolveStepStatus,
} from "../dist/index.js";

describe("Stepper pure state machine & prop getters", () => {
  it("enforces status precedence (disabled > error > active > completed > upcoming)", () => {
    const ctx = { activeStep: 1, linear: true, stepperDisabled: false };
    assert.equal(
      resolveStepStatus(1, { disabled: true, error: true }, ctx),
      "disabled",
    );
    assert.equal(resolveStepStatus(1, { error: true }, ctx), "error");
    assert.equal(resolveStepStatus(1, {}, ctx), "active");
    assert.equal(resolveStepStatus(0, {}, ctx), "completed");
    assert.equal(resolveStepStatus(2, {}, ctx), "upcoming");

    assert.equal(
      resolveSeparatorStatus(0, ["completed", "active", "upcoming"]),
      "completed",
    );
    assert.equal(
      resolveSeparatorStatus(0, ["error", "active", "upcoming"]),
      "error",
    );
    assert.equal(
      resolveSeparatorStatus(1, ["completed", "active", "upcoming"]),
      "active",
    );
    assert.equal(
      resolveSeparatorStatus(1, ["completed", "disabled", "disabled"]),
      "disabled",
    );
  });

  it("enforces linear forward gating, optional step skipping, and error blocking", () => {
    let completedCount = 0;
    const ctrl = createStepperController({
      steps: [
        { id: "account" },
        { id: "profile", optional: true },
        { id: "billing", disabled: true },
        { id: "review" },
      ],
      linear: true,
      onComplete: () => {
        completedCount += 1;
      },
    });

    assert.equal(ctrl.getState().activeStep, 0);
    assert.equal(ctrl.canGoTo(3), false);
    assert.equal(ctrl.getTriggerProps(3)["aria-disabled"], "true");

    ctrl.goTo(3);
    assert.equal(ctrl.getState().activeStep, 0);

    ctrl.setStepError(0, true);
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 0);

    ctrl.setStepError(0, false);
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 1);

    // Step 1 is optional, step 2 is disabled: can jump directly to step 3 once step 0 is completed.
    assert.equal(ctrl.canGoTo(3), true);
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 3);
    assert.equal(ctrl.getTriggerProps(3)["aria-current"], "step");

    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 4);
    assert.equal(ctrl.isComplete(), true);
    assert.equal(completedCount, 1);

    ctrl.prev();
    assert.equal(ctrl.getState().activeStep, 3);

    ctrl.reset();
    assert.equal(ctrl.getState().activeStep, 0);
    assert.equal(ctrl.isComplete(), false);
  });

  it("supports non-linear free navigation and handles empty / all-disabled steppers", () => {
    const nonLinear = createStepperController({
      stepCount: 3,
      linear: false,
    });
    assert.equal(nonLinear.canGoTo(2), true);
    nonLinear.goTo(2);
    assert.equal(nonLinear.getState().activeStep, 2);

    const empty = createStepperController({ stepCount: 0 });
    assert.equal(empty.getState().activeStep, -1);
    assert.equal(empty.canNext(), false);
    assert.equal(empty.canPrev(), false);
    empty.next();
    empty.prev();

    const allDisabled = createStepperController({
      steps: [{ disabled: true }, { disabled: true }],
    });
    assert.equal(allDisabled.getState().activeStep, -1);
    assert.equal(allDisabled.getTriggerProps(0)["tabindex"], -1);
  });

  it("throws ProgressOptionsError on invalid options and warns on out-of-bounds goTo", () => {
    assert.throws(
      () =>
        createStepperController({ orientation: "diagonal" as "horizontal" }),
      (err: unknown) =>
        err instanceof ProgressOptionsError &&
        err.code === "INVALID_ORIENTATION",
    );
    assert.throws(
      () => createStepperController({ stepCount: -1 }),
      (err: unknown) =>
        err instanceof ProgressOptionsError &&
        err.code === "INVALID_STEP_COUNT",
    );
    assert.throws(
      () => createStepperController({ linear: "yes" as unknown as boolean }),
      (err: unknown) =>
        err instanceof ProgressOptionsError &&
        err.code === "INVALID_LINEAR_CONFIG",
    );

    resetDevWarnings();
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (m: string) => warnings.push(m);
    try {
      const ctrl = createStepperController({ stepCount: 2 });
      ctrl.goTo(99);
    } finally {
      console.warn = origWarn;
    }
    assert.equal(warnings.length, 1);
  });
});
