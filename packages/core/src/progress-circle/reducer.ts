import {
  progressBarReducer,
  type ProgressBarEvent,
} from "../progress-bar/reducer.js";
import { computeCircleGeometry } from "./geometry.js";
import type { ProgressCircleState } from "./state.js";

export type ProgressCircleEvent =
  | ProgressBarEvent
  | {
      readonly type: "SET_GEOMETRY";
      readonly size: number;
      readonly strokeWidth: number;
    };

export type ProgressCircleTransition = {
  readonly state: ProgressCircleState;
  readonly didComplete: boolean;
  readonly didStateChange: boolean;
};

function sameGeometry(
  a: ProgressCircleState["geometry"],
  b: ProgressCircleState["geometry"],
): boolean {
  return (
    a.size === b.size &&
    a.strokeWidth === b.strokeWidth &&
    a.center === b.center &&
    a.radius === b.radius &&
    a.circumference === b.circumference &&
    a.viewBox === b.viewBox &&
    a.strokeDasharray === b.strokeDasharray &&
    a.strokeDashoffset === b.strokeDashoffset
  );
}

export function progressCircleReducer(
  prev: ProgressCircleState,
  event: ProgressCircleEvent,
  rawValue: number | null | undefined,
  indeterminateFlag: boolean,
  size: number,
  strokeWidth: number,
): ProgressCircleTransition {
  if (event.type === "SET_GEOMETRY") {
    const computed = computeCircleGeometry({
      size: event.size,
      strokeWidth: event.strokeWidth,
      ratio: prev.ratio,
    });
    const geometry = sameGeometry(prev.geometry, computed)
      ? prev.geometry
      : computed;
    return {
      state: geometry === prev.geometry ? prev : { ...prev, geometry },
      didComplete: false,
      didStateChange: false,
    };
  }

  const baseTransition = progressBarReducer(
    prev,
    event,
    rawValue,
    indeterminateFlag,
  );
  const computed = computeCircleGeometry({
    size,
    strokeWidth,
    ratio: baseTransition.state.ratio,
  });
  const geometry = sameGeometry(prev.geometry, computed)
    ? prev.geometry
    : computed;
  return {
    state: {
      ...baseTransition.state,
      geometry,
    },
    didComplete: baseTransition.didComplete,
    didStateChange: baseTransition.didStateChange,
  };
}
