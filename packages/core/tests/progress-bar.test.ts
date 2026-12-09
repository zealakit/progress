import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createProgressBarController } from "../dist/index.js";

describe("ProgressBar core controller", () => {
  it("tracks uncontrolled values, fires onComplete once, and re-arms below max", () => {
    let completes = 0;
    const states: string[] = [];
    const ctrl = createProgressBarController({
      defaultValue: 20,
      onComplete: () => {
        completes += 1;
      },
      onStateChange: (s) => states.push(s),
    });

    assert.equal(ctrl.getSnapshot().state, "loading");
    ctrl.setValue(100);
    ctrl.setValue(120);
    assert.equal(completes, 1);
    assert.deepEqual(states, ["complete"]);

    ctrl.setValue(80);
    assert.equal(ctrl.getSnapshot().state, "loading");
    ctrl.setValue(100);
    assert.equal(completes, 2);

    ctrl.reset();
    assert.equal(ctrl.getSnapshot().value, 20);
    assert.equal(ctrl.getSnapshot().state, "loading");
  });

  it("omits aria-valuenow when indeterminate and populates CSS vars when determinate", () => {
    const indet = createProgressBarController({ value: null });
    const indetProps = indet.getRootProps();
    assert.equal(indetProps["role"], "progressbar");
    assert.equal(indetProps["aria-valuenow"], undefined);
    assert.equal(indetProps["data-state"], "indeterminate");
    assert.equal(indetProps["data-indeterminate"], "");

    const det = createProgressBarController({
      value: 42.5,
      labelId: "lbl-1",
      getValueText: (s) => `${s.value} of ${s.max} MB`,
    });
    const detProps = det.getRootProps();
    assert.equal(detProps["aria-valuenow"], "42.5");
    assert.equal(detProps["aria-valuetext"], "42.5 of 100 MB");
    assert.equal(detProps["aria-labelledby"], "lbl-1");
    assert.equal(detProps["data-state"], "loading");
    assert.deepEqual(detProps["style"], {
      "--progress-min": "0",
      "--progress-max": "100",
      "--progress-value": "42.5",
      "--progress-ratio": "0.425",
      "--progress-percentage": "42.5%",
    });
  });

  it("transitions to complete when max shrinks below current value", () => {
    let completes = 0;
    const ctrl = createProgressBarController({
      defaultValue: 60,
      max: 100,
      onComplete: () => {
        completes += 1;
      },
    });
    ctrl.sync({ max: 50, onComplete: () => (completes += 1) });
    assert.equal(ctrl.getSnapshot().value, 50);
    assert.equal(ctrl.getSnapshot().state, "complete");
    assert.equal(completes, 1);
  });
});
