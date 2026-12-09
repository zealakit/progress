import {
  resolveProgressBarOptions,
  type ProgressBarOptions,
  type ResolvedProgressBarOptions,
} from "../progress-bar/options.js";
import { computeCircleGeometry } from "./geometry.js";

export type ProgressCircleOptions = ProgressBarOptions & {
  /** Diameter of the circular SVG coordinate system. Defaults to `48`. */
  size?: number;
  /** Stroke thickness of both track and indicator rings. Defaults to `4`. */
  strokeWidth?: number;
};

export type ResolvedProgressCircleOptions = ResolvedProgressBarOptions & {
  readonly size: number;
  readonly strokeWidth: number;
};

export function resolveProgressCircleOptions(
  options: ProgressCircleOptions = {},
): ResolvedProgressCircleOptions {
  const base = resolveProgressBarOptions(options);
  const size = options.size ?? 48;
  const strokeWidth = options.strokeWidth ?? 4;
  // Validate dimensions synchronously during option resolution.
  computeCircleGeometry({ size, strokeWidth, ratio: null });
  return {
    ...base,
    size,
    strokeWidth,
  };
}
