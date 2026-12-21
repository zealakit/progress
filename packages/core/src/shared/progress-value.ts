import { round } from "../attributes/names.js";
import { devWarn } from "./dev-warn.js";
import { ProgressOptionsError } from "./errors.js";

export type ProgressStateValue = "loading" | "complete" | "indeterminate";

export type ProgressRange = {
  readonly min: number;
  readonly max: number;
};

export type ProgressValueInput = {
  value: number | null | undefined;
  min: number;
  max: number;
  indeterminate?: boolean;
};

export type ProgressValueSnapshot = {
  /** Normalized finite value in [min, max], or `null` when indeterminate. */
  readonly value: number | null;
  readonly min: number;
  readonly max: number;
  /** Normalized 0..1 ratio (rounded to 4 decimals), or `null` when indeterminate. */
  readonly ratio: number | null;
  /** Normalized 0..100 percentage (rounded to 2 decimals), or `null` when indeterminate. */
  readonly percentage: number | null;
  readonly state: ProgressStateValue;
  readonly isComplete: boolean;
  readonly isIndeterminate: boolean;
};

/** Validate and normalize progress bounds (`min < max`, both finite). */
export function resolveRange(min = 0, max = 100): ProgressRange {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
    throw new ProgressOptionsError(
      "INVALID_RANGE",
      `Expected finite bounds with min < max, received min=${String(min)}, max=${String(max)}.`,
    );
  }
  return { min, max };
}

function makeIndeterminateSnapshot(
  min: number,
  max: number,
): ProgressValueSnapshot {
  return {
    value: null,
    min,
    max,
    ratio: null,
    percentage: null,
    state: "indeterminate",
    isComplete: false,
    isIndeterminate: true,
  };
}

/**
 * Clamp and normalize a progress value against `[min, max]` into a
 * deterministic snapshot shared by ProgressBar and ProgressCircle.
 */
export function resolveProgressSnapshot(
  input: ProgressValueInput,
): ProgressValueSnapshot {
  const { min, max } = resolveRange(input.min, input.max);

  if (
    input.indeterminate === true ||
    input.value === null ||
    input.value === undefined
  ) {
    return makeIndeterminateSnapshot(min, max);
  }

  const raw = input.value;
  if (typeof raw !== "number" || Number.isNaN(raw)) {
    devWarn(
      "NAN_VALUE",
      "Progress received NaN value; falling back to indeterminate.",
    );
    return makeIndeterminateSnapshot(min, max);
  }

  let clamped: number;
  if (raw === Number.POSITIVE_INFINITY) {
    devWarn("INFINITE_VALUE", "Progress received +Infinity; clamping to max.");
    clamped = max;
  } else if (raw === Number.NEGATIVE_INFINITY) {
    devWarn("INFINITE_VALUE", "Progress received -Infinity; clamping to min.");
    clamped = min;
  } else {
    clamped = Math.min(max, Math.max(min, raw));
  }

  const span = max - min;
  const rawRatio = Number.isFinite(span)
    ? (clamped - min) / span
    : (clamped / 2 - min / 2) / (max / 2 - min / 2);
  const ratio = round(rawRatio, 4);
  const percentage = round(rawRatio * 100, 2);
  const isComplete = clamped >= max;
  const state: ProgressStateValue = isComplete ? "complete" : "loading";

  return {
    value: clamped,
    min,
    max,
    ratio,
    percentage,
    state,
    isComplete,
    isIndeterminate: false,
  };
}
