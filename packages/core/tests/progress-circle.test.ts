import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ProgressOptionsError,
  computeCircleGeometry,
  createProgressCircleController,
  toReactProps,
} from "../dist/index.js";

describe("ProgressCircle radial geometry & controller", () => {
  it("computes deterministic SVG geometry for default and compact sizes", () => {
    const def = computeCircleGeometry({ ratio: 0.5 });
    assert.equal(def.size, 48);
    assert.equal(def.strokeWidth, 4);
    assert.equal(def.center, 24);
    assert.equal(def.radius, 22);
    assert.equal(def.circumference, 138.2301);
    assert.equal(def.viewBox, "0 0 48 48");
    assert.equal(def.strokeDashoffset, 69.115);

    const compact = computeCircleGeometry({
      size: 16,
      strokeWidth: 2,
      ratio: 1,
    });
    assert.equal(compact.center, 8);
    assert.equal(compact.radius, 7);
    assert.equal(compact.circumference, 43.9823);
    assert.equal(compact.strokeDashoffset, 0);

    const empty = computeCircleGeometry({ size: 16, strokeWidth: 2, ratio: 0 });
    assert.equal(empty.strokeDashoffset, 43.9823);

    const indet = computeCircleGeometry({ ratio: null });
    assert.equal(indet.strokeDashoffset, undefined);
  });

  it("throws ProgressOptionsError(INVALID_DIMENSION) on invalid size or strokeWidth", () => {
    for (const bad of [
      { size: 0, strokeWidth: 4, ratio: 0.5 },
      { size: 48, strokeWidth: 0, ratio: 0.5 },
      { size: 20, strokeWidth: 20, ratio: 0.5 },
      { size: 20, strokeWidth: 24, ratio: 0.5 },
      { size: Number.NaN, strokeWidth: 4, ratio: 0.5 },
    ]) {
      assert.throws(
        () => computeCircleGeometry(bad),
        (err: unknown) =>
          err instanceof ProgressOptionsError &&
          err.code === "INVALID_DIMENSION",
      );
    }
  });

  it("omits stroke-dashoffset in indeterminate mode and converts SVG React props", () => {
    const ctrl = createProgressCircleController({ value: null });
    const ringProps = toReactProps(ctrl.getRingProps());
    assert.equal(ringProps["viewBox"], "0 0 48 48");
    assert.equal(ringProps["aria-hidden"], "true");

    const indProps = toReactProps(ctrl.getIndicatorProps());
    assert.equal(indProps["strokeDasharray"], "138.2301");
    assert.equal(indProps["strokeDashoffset"], undefined);
    assert.equal(indProps["data-indeterminate"], "");
  });

  it("updates geometry dynamically without losing progress state", () => {
    let completes = 0;
    const ctrl = createProgressCircleController({
      defaultValue: 100,
      size: 48,
      strokeWidth: 4,
      onComplete: () => {
        completes += 1;
      },
    });
    ctrl.sync({ size: 64, strokeWidth: 6 });
    assert.equal(ctrl.getSnapshot().state, "complete");
    assert.equal(ctrl.getSnapshot().geometry.size, 64);
    assert.equal(ctrl.getSnapshot().geometry.radius, 29);
    assert.equal(completes, 0);
  });
});
