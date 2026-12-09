import {
  resolveProgressSnapshot,
  type ProgressValueSnapshot,
} from "../shared/progress-value.js";
import { computeCircleGeometry, type CircleGeometry } from "./geometry.js";
import type { ResolvedProgressCircleOptions } from "./options.js";

export type ProgressCircleState = ProgressValueSnapshot & {
  readonly geometry: CircleGeometry;
};

export function createProgressCircleState(
  value: number | null | undefined,
  options: ResolvedProgressCircleOptions,
): ProgressCircleState {
  const snapshot = resolveProgressSnapshot({
    value,
    min: options.min,
    max: options.max,
    indeterminate: options.indeterminate,
  });
  const geometry = computeCircleGeometry({
    size: options.size,
    strokeWidth: options.strokeWidth,
    ratio: snapshot.ratio,
  });
  return {
    ...snapshot,
    geometry,
  };
}
