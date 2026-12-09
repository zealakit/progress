import { resolveProgressSnapshot } from "../shared/progress-value.js";
import type { ProgressBarState } from "./state.js";

export type ProgressBarEvent =
  | { readonly type: "SET_VALUE"; readonly value: number | null | undefined }
  | { readonly type: "SET_RANGE"; readonly min: number; readonly max: number }
  | { readonly type: "SET_INDETERMINATE"; readonly indeterminate: boolean }
  | {
      readonly type: "RESET";
      readonly defaultValue: number | null | undefined;
    };

export type ProgressBarTransition = {
  readonly state: ProgressBarState;
  readonly didComplete: boolean;
  readonly didStateChange: boolean;
};

export function progressBarReducer(
  prev: ProgressBarState,
  event: ProgressBarEvent,
  rawValue: number | null | undefined,
  indeterminateFlag: boolean,
): ProgressBarTransition {
  let next: ProgressBarState;

  switch (event.type) {
    case "SET_VALUE":
      next = resolveProgressSnapshot({
        value: event.value,
        min: prev.min,
        max: prev.max,
        indeterminate: indeterminateFlag,
      });
      break;
    case "SET_RANGE":
      next = resolveProgressSnapshot({
        value: rawValue,
        min: event.min,
        max: event.max,
        indeterminate: indeterminateFlag,
      });
      break;
    case "SET_INDETERMINATE":
      next = resolveProgressSnapshot({
        value: rawValue,
        min: prev.min,
        max: prev.max,
        indeterminate: event.indeterminate,
      });
      break;
    case "RESET":
      next = resolveProgressSnapshot({
        value: event.defaultValue,
        min: prev.min,
        max: prev.max,
        indeterminate: indeterminateFlag,
      });
      break;
  }

  return {
    state: next,
    didComplete: prev.state !== "complete" && next.state === "complete",
    didStateChange: prev.state !== next.state,
  };
}
