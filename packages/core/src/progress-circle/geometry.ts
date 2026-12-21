import { round } from "../attributes/names.js";
import { ProgressOptionsError } from "../shared/errors.js";

export type CircleGeometryInput = {
  /** Outer SVG viewBox width/height in user units (px). Defaults to `48`. */
  size?: number;
  /** Stroke thickness in user units (px). Defaults to `4`. */
  strokeWidth?: number;
  /** Normalized 0..1 ratio, or `null` when indeterminate. */
  ratio: number | null;
};

export type CircleGeometry = {
  readonly size: number;
  readonly strokeWidth: number;
  readonly center: number;
  readonly radius: number;
  readonly circumference: number;
  readonly viewBox: string;
  readonly strokeDasharray: number;
  /** Defined when determinate; `undefined` when indeterminate. */
  readonly strokeDashoffset: number | undefined;
};

/** Compute pure, DOM-free SVG radial geometry metrics. */
export function computeCircleGeometry(
  input: CircleGeometryInput,
): CircleGeometry {
  const size = input.size ?? 48;
  const strokeWidth = input.strokeWidth ?? 4;

  if (
    !Number.isFinite(size) ||
    !Number.isFinite(strokeWidth) ||
    size <= 0 ||
    strokeWidth <= 0 ||
    strokeWidth >= size
  ) {
    throw new ProgressOptionsError(
      "INVALID_DIMENSION",
      `Expected finite size > 0 and 0 < strokeWidth < size, received size=${String(size)}, strokeWidth=${String(strokeWidth)}.`,
    );
  }

  const center = round(size / 2, 4);
  const radius = round((size - strokeWidth) / 2, 4);
  const circumference = round(2 * Math.PI * radius, 4);
  const viewBox = `0 0 ${round(size, 4)} ${round(size, 4)}`;
  const strokeDasharray = circumference;
  const strokeDashoffset =
    input.ratio === null || !Number.isFinite(input.ratio)
      ? undefined
      : round(circumference * (1 - Math.min(1, Math.max(0, input.ratio))), 4);

  return {
    size,
    strokeWidth,
    center,
    radius,
    circumference,
    viewBox,
    strokeDasharray,
    strokeDashoffset,
  };
}
