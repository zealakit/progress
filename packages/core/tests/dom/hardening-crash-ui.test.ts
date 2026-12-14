import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ProgressOptionsError,
  createProgressBarController,
  createProgressCircleController,
  createStepperController,
  toReactProps,
} from "../../dist/index.js";
import {
  attachProgressBar,
  attachProgressCircle,
  attachStepper,
} from "../../dist/attach/index.js";

describe("TEST-PR-CRASH — Core Crash-UI & Resilience Regression Suite", () => {
  it("TEST-PR-CRASH-01: throws deterministic ProgressOptionsError on invalid runtime options", () => {
    assert.throws(
      () => createProgressBarController({ min: 10, max: 5 }),
      (e: unknown) =>
        e instanceof ProgressOptionsError && e.code === "INVALID_RANGE",
    );
    assert.throws(
      () => createProgressCircleController({ size: 12, strokeWidth: 12 }),
      (e: unknown) =>
        e instanceof ProgressOptionsError && e.code === "INVALID_DIMENSION",
    );
    assert.throws(
      () =>
        createStepperController({
          orientation: "sideways" as "horizontal",
        }),
      (e: unknown) =>
        e instanceof ProgressOptionsError && e.code === "INVALID_ORIENTATION",
    );
  });

  it("TEST-PR-CRASH-02: handles re-entrant callbacks and post-destroy updates safely", () => {
    const root = document.createElement("div");
    root.setAttribute("aria-label", "Task");
    let detach: (() => void) | null = null;

    const ctrl = createProgressBarController({
      defaultValue: 0,
      onComplete: () => {
        detach?.();
      },
    });
    detach = attachProgressBar({ root, controller: ctrl });
    ctrl.setValue(100);
    ctrl.setValue(50);
    // Double destroy must remain idempotent.
    detach();
    detach();

    let stepHandle: ReturnType<typeof attachStepper> | null = null;
    const stepRoot = document.createElement("div");
    const stepCtrl = createStepperController({
      stepCount: 3,
      linear: false,
      onActiveStepChange: () => {
        stepHandle?.destroy();
      },
    });
    stepHandle = attachStepper({ root: stepRoot, controller: stepCtrl });
    stepCtrl.next();
    stepHandle.refresh();
    stepHandle.destroy();
  });

  it("TEST-PR-CRASH-03: handles hostile IDs, prototype keys, and lone surrogates safely", () => {
    const hostileIds = [
      "__proto__",
      "constructor",
      "prototype",
      "toString",
      "",
      "a\"b'c\\d[0]:1",
      "#123",
      "line\nbreak\0",
      "\uD800",
    ];
    const ctrl = createStepperController({
      steps: hostileIds.map((id) => ({ id })),
      linear: false,
    });
    ctrl.goTo(hostileIds.length - 1);
    assert.equal(ctrl.getState().activeStep, hostileIds.length - 1);

    // Ensure toReactProps does not collide with Object.prototype keys and drops prototype-chain keys.
    const mapped = toReactProps(
      JSON.parse(
        '{"toString":"safe","constructor":"filtered","prototype":"filtered","__proto__":{"polluted":true},"tabindex":0}',
      ) as Record<string, unknown>,
    );
    assert.equal(mapped["toString"], "safe");
    assert.equal(Object.hasOwn(mapped, "constructor"), false);
    assert.equal(Object.hasOwn(mapped, "prototype"), false);
    assert.equal(Object.hasOwn(mapped, "__proto__"), false);
    assert.equal(mapped["tabIndex"], 0);
    assert.equal(({} as Record<string, unknown>)["polluted"], undefined);
  });

  it("TEST-PR-CRASH-04: works on detached nodes and open ShadowRoot without crashing", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const bar = document.createElement("div");
    bar.setAttribute("aria-label", "Shadow");
    shadow.appendChild(bar);

    const ctrl = createProgressBarController({ defaultValue: 33 });
    const detach = attachProgressBar({ root: bar, controller: ctrl });
    assert.equal(bar.style.getPropertyValue("--progress-percentage"), "33%");
    detach();
  });

  it("TEST-PR-CRASH-05: handles dynamic step count shrink from 5 -> 2 -> 0 safely", () => {
    const ctrl = createStepperController({ stepCount: 5, linear: false });
    ctrl.goTo(4);
    assert.equal(ctrl.getState().activeStep, 4);

    ctrl.setSteps([{}, {}]);
    assert.equal(ctrl.getState().activeStep, 1);

    ctrl.setSteps([]);
    assert.equal(ctrl.getState().activeStep, -1);
    ctrl.next();
    ctrl.prev();
  });

  it("TEST-PR-CRASH-06: survives 1,000-tick stream, 250-step scale, and 1,000 mount/unmount cycles", () => {
    const barRoot = document.createElement("div");
    barRoot.setAttribute("aria-label", "Stream");
    const barCtrl = createProgressBarController({ defaultValue: 0 });
    const detachBar = attachProgressBar({ root: barRoot, controller: barCtrl });
    for (let i = 0; i <= 1000; i += 1) {
      barCtrl.setValue(i / 10);
    }
    assert.equal(barCtrl.getSnapshot().state, "complete");
    detachBar();

    const stepCtrl = createStepperController({ stepCount: 250, linear: false });
    stepCtrl.goTo(249);
    assert.equal(stepCtrl.getState().activeStep, 249);

    for (let cycle = 0; cycle < 1000; cycle += 1) {
      const root = document.createElement("div");
      root.setAttribute("aria-label", "Cycle");
      const c = createProgressCircleController({ defaultValue: 50 });
      const d = attachProgressCircle({ root, controller: c });
      d();
    }
  });

  it("TEST-PR-CRASH-07: preserves controlled truth on rejection without crashing", () => {
    const ctrl = createProgressBarController({ value: 40 });
    ctrl.setValue(90);
    assert.equal(ctrl.getSnapshot().value, 40);

    const stepCtrl = createStepperController({ stepCount: 3, activeStep: 1 });
    stepCtrl.next();
    assert.equal(stepCtrl.getState().activeStep, 1);
  });
});
