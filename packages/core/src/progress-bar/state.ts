import {
  resolveProgressSnapshot,
  type ProgressValueSnapshot,
} from "../shared/progress-value.js";
import type { ResolvedProgressBarOptions } from "./options.js";

export type ProgressBarState = ProgressValueSnapshot;

export function createProgressBarState(
  value: number | null | undefined,
  options: ResolvedProgressBarOptions,
): ProgressBarState {
  return resolveProgressSnapshot({
    value,
    min: options.min,
    max: options.max,
    indeterminate: options.indeterminate,
  });
}
