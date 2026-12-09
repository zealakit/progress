import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ProgressOptionsError,
  resetDevWarnings,
  resolveProgressSnapshot,
  resolveRange,
} from "../dist/index.js";

describe("shared progress value normalization", () => {
  it("validates finite bounds with min < max", () => {
    assert.deepEqual(resolveRange(0, 100), { min: 0, max: 100 });
    assert.throws(
      () => resolveRange(100, 100),
      (err: unknown) =>
        err instanceof ProgressOptionsError && err.code === "INVALID_RANGE",
    );
    assert.throws(
      () => resolveRange(50, 10),
      (err: unknown) =>
        err instanceof ProgressOptionsError && err.code === "INVALID_RANGE",
    );
    assert.throws(
      () => resolveRange(Number.NaN, 100),
      (err: unknown) =>
        err instanceof ProgressOptionsError && err.code === "INVALID_RANGE",
    );
  });

  it("clamps finite values and supports negative/fractional ranges", () => {
    const neg = resolveProgressSnapshot({ value: 0, min: -50, max: 50 });
    assert.equal(neg.value, 0);
    assert.equal(neg.ratio, 0.5);
    assert.equal(neg.percentage, 50);
    assert.equal(neg.state, "loading");

    const frac = resolveProgressSnapshot({ value: 0.25, min: 0, max: 1 });
    assert.equal(frac.ratio, 0.25);
    assert.equal(frac.percentage, 25);

    const under = resolveProgressSnapshot({ value: -10, min: 0, max: 100 });
    assert.equal(under.value, 0);
    assert.equal(under.percentage, 0);
    assert.equal(under.state, "loading");

    const over = resolveProgressSnapshot({ value: 150, min: 0, max: 100 });
    assert.equal(over.value, 100);
    assert.equal(over.percentage, 100);
    assert.equal(over.state, "complete");
    assert.equal(over.isComplete, true);
  });

  it("treats value=0 as determinate loading and null/undefined/NaN/flag as indeterminate", () => {
    const zero = resolveProgressSnapshot({ value: 0, min: 0, max: 100 });
    assert.equal(zero.state, "loading");
    assert.equal(zero.isIndeterminate, false);
    assert.equal(zero.value, 0);

    for (const input of [
      { value: null, min: 0, max: 100 },
      { value: undefined, min: 0, max: 100 },
      { value: 50, min: 0, max: 100, indeterminate: true },
    ]) {
      const snap = resolveProgressSnapshot(input);
      assert.equal(snap.state, "indeterminate");
      assert.equal(snap.isIndeterminate, true);
      assert.equal(snap.value, null);
      assert.equal(snap.ratio, null);
      assert.equal(snap.percentage, null);
    }

    resetDevWarnings();
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (m: string) => warnings.push(m);
    try {
      const nanSnap = resolveProgressSnapshot({
        value: Number.NaN,
        min: 0,
        max: 100,
      });
      assert.equal(nanSnap.state, "indeterminate");
      const posInf = resolveProgressSnapshot({
        value: Number.POSITIVE_INFINITY,
        min: 0,
        max: 100,
      });
      assert.equal(posInf.state, "complete");
      assert.equal(posInf.value, 100);
      const negInf = resolveProgressSnapshot({
        value: Number.NEGATIVE_INFINITY,
        min: 0,
        max: 100,
      });
      assert.equal(negInf.state, "loading");
      assert.equal(negInf.value, 0);
    } finally {
      console.warn = origWarn;
    }
    assert.equal(warnings.length, 3);
  });
});
