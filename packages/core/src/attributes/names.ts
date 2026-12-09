/**
 * Single source of truth for the public `data-*` and CSS custom-property
 * styling contract across ProgressBar, ProgressCircle, and Stepper.
 */

export const PROGRESS_SLOTS = {
  progressBar: "progress-bar",
  progressBarTrack: "progress-bar-track",
  progressBarIndicator: "progress-bar-indicator",
  progressBarLabel: "progress-bar-label",
  progressBarValueText: "progress-bar-value-text",
  progressCircle: "progress-circle",
  progressCircleRing: "progress-circle-ring",
  progressCircleTrack: "progress-circle-track",
  progressCircleIndicator: "progress-circle-indicator",
  progressCircleLabel: "progress-circle-label",
  progressCircleValueText: "progress-circle-value-text",
  stepper: "stepper",
  stepperList: "stepper-list",
  stepperStep: "stepper-step",
  stepperTrigger: "stepper-trigger",
  stepperIndicator: "stepper-indicator",
  stepperTitle: "stepper-title",
  stepperDescription: "stepper-description",
  stepperSeparator: "stepper-separator",
  stepperContent: "stepper-content",
  stepperNextTrigger: "stepper-next-trigger",
  stepperPrevTrigger: "stepper-prev-trigger",
  stepperResetTrigger: "stepper-reset-trigger",
} as const;

export type ProgressSlot = (typeof PROGRESS_SLOTS)[keyof typeof PROGRESS_SLOTS];

// ── Attribute names ──────────────────────────────────────────────────────────

export const ATTR_SLOT = "data-slot";
export const ATTR_STATE = "data-state";
export const ATTR_ORIENTATION = "data-orientation";
export const ATTR_VALUE = "data-value";
export const ATTR_MIN = "data-min";
export const ATTR_MAX = "data-max";
export const ATTR_PERCENTAGE = "data-percentage";
export const ATTR_COMPLETE = "data-complete";
export const ATTR_INDETERMINATE = "data-indeterminate";
export const ATTR_LINEAR = "data-linear";
export const ATTR_STEP_INDEX = "data-step-index";
export const ATTR_ACTIVE = "data-active";
export const ATTR_COMPLETED = "data-completed";
export const ATTR_ERROR = "data-error";
export const ATTR_DISABLED = "data-disabled";
export const ATTR_OPTIONAL = "data-optional";
export const ATTR_LOCKED = "data-locked";
export const ATTR_HOVERED = "data-hovered";
export const ATTR_PRESSED = "data-pressed";
export const ATTR_FOCUS_VISIBLE = "data-focus-visible";

// ── CSS custom properties ────────────────────────────────────────────────────

export const VAR_PROGRESS_VALUE = "--progress-value";
export const VAR_PROGRESS_MIN = "--progress-min";
export const VAR_PROGRESS_MAX = "--progress-max";
export const VAR_PROGRESS_RATIO = "--progress-ratio";
export const VAR_PROGRESS_PERCENTAGE = "--progress-percentage";

export const VAR_CIRCLE_SIZE = "--progress-circle-size";
export const VAR_CIRCLE_STROKE_WIDTH = "--progress-circle-stroke-width";
export const VAR_CIRCLE_RADIUS = "--progress-circle-radius";
export const VAR_CIRCLE_CIRCUMFERENCE = "--progress-circle-circumference";
export const VAR_CIRCLE_DASHOFFSET = "--progress-circle-dashoffset";

// ── Formatting & attribute helpers ───────────────────────────────────────────

/** Boolean attributes are `""` when true and omitted when false. */
export function boolAttr(value: boolean): "" | undefined {
  return value ? "" : undefined;
}

/** Non-finite input (NaN, ±Infinity) collapses to 0 so CSS never sees `NaNpx`. */
export function round(value: number, decimals: number): number {
  return Number.isFinite(value) ? Number(value.toFixed(decimals)) : 0;
}

/** Format a pixel value without trailing noise (`12.3456` -> `"12.35px"`). */
export function px(value: number): string {
  return `${round(value, 2)}px`;
}

/** Format a percentage value (`42.5` -> `"42.5%"`). */
export function pct(value: number): string {
  return `${round(value, 2)}%`;
}

/** Format a 0–1 ratio with four decimals, clamped (`0.123456` -> `"0.1235"`). */
export function ratioStr(value: number): string {
  if (!Number.isFinite(value)) {
    return "0";
  }
  const clamped = Math.min(1, Math.max(0, value));
  return String(round(clamped, 4));
}
