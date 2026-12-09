import {
  ATTR_COMPLETE,
  ATTR_INDETERMINATE,
  ATTR_MAX,
  ATTR_MIN,
  ATTR_PERCENTAGE,
  ATTR_SLOT,
  ATTR_STATE,
  ATTR_VALUE,
  PROGRESS_SLOTS,
  VAR_CIRCLE_CIRCUMFERENCE,
  VAR_CIRCLE_DASHOFFSET,
  VAR_CIRCLE_RADIUS,
  VAR_CIRCLE_SIZE,
  VAR_CIRCLE_STROKE_WIDTH,
  boolAttr,
  px,
} from "../attributes/names.js";
import {
  formatProgressValueText,
  getProgressCssVars,
  type ProgressBarPropsOptions,
  type ProgressCssVars,
} from "../progress-bar/prop-getters.js";
import type { ProgressValueSnapshot } from "../shared/progress-value.js";
import type { ResolvedProgressCircleOptions } from "./options.js";
import type { ProgressCircleState } from "./state.js";

export function getProgressCircleCssVars(
  state: ProgressCircleState,
): ProgressCssVars {
  const { geometry } = state;
  return {
    ...getProgressCssVars(state),
    [VAR_CIRCLE_SIZE]: px(geometry.size),
    [VAR_CIRCLE_STROKE_WIDTH]: px(geometry.strokeWidth),
    [VAR_CIRCLE_RADIUS]: px(geometry.radius),
    [VAR_CIRCLE_CIRCUMFERENCE]: String(geometry.circumference),
    [VAR_CIRCLE_DASHOFFSET]:
      geometry.strokeDashoffset !== undefined
        ? String(geometry.strokeDashoffset)
        : undefined,
  };
}

export function getProgressCircleProps(
  state: ProgressCircleState,
  options: ProgressBarPropsOptions | ResolvedProgressCircleOptions = {},
): Record<string, unknown> {
  const valueText = formatProgressValueText(state, options.getValueText);
  return {
    id: options.id,
    role: "progressbar",
    "aria-valuemin": String(state.min),
    "aria-valuemax": String(state.max),
    "aria-valuenow": state.value !== null ? String(state.value) : undefined,
    "aria-valuetext": valueText,
    "aria-labelledby": options.labelId,
    [ATTR_SLOT]: PROGRESS_SLOTS.progressCircle,
    [ATTR_STATE]: state.state,
    [ATTR_VALUE]: state.value !== null ? String(state.value) : undefined,
    [ATTR_MIN]: String(state.min),
    [ATTR_MAX]: String(state.max),
    [ATTR_PERCENTAGE]:
      state.percentage !== null ? String(state.percentage) : undefined,
    [ATTR_COMPLETE]: boolAttr(state.isComplete),
    [ATTR_INDETERMINATE]: boolAttr(state.isIndeterminate),
    style: getProgressCircleCssVars(state),
  };
}

export function getProgressCircleRingProps(
  state: ProgressCircleState,
): Record<string, unknown> {
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.progressCircleRing,
    viewBox: state.geometry.viewBox,
    "aria-hidden": "true",
    focusable: "false",
    [ATTR_STATE]: state.state,
  };
}

export function getProgressCircleTrackProps(
  state: ProgressCircleState,
): Record<string, unknown> {
  const { geometry } = state;
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.progressCircleTrack,
    cx: String(geometry.center),
    cy: String(geometry.center),
    r: String(geometry.radius),
    "stroke-width": String(geometry.strokeWidth),
    fill: "none",
    [ATTR_STATE]: state.state,
  };
}

export function getProgressCircleIndicatorProps(
  state: ProgressCircleState,
): Record<string, unknown> {
  const { geometry } = state;
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.progressCircleIndicator,
    cx: String(geometry.center),
    cy: String(geometry.center),
    r: String(geometry.radius),
    "stroke-width": String(geometry.strokeWidth),
    fill: "none",
    "stroke-dasharray": String(geometry.strokeDasharray),
    "stroke-dashoffset":
      geometry.strokeDashoffset !== undefined
        ? String(geometry.strokeDashoffset)
        : undefined,
    [ATTR_STATE]: state.state,
    [ATTR_VALUE]: state.value !== null ? String(state.value) : undefined,
    [ATTR_PERCENTAGE]:
      state.percentage !== null ? String(state.percentage) : undefined,
    [ATTR_COMPLETE]: boolAttr(state.isComplete),
    [ATTR_INDETERMINATE]: boolAttr(state.isIndeterminate),
    style: getProgressCircleCssVars(state),
  };
}

export function getProgressCircleLabelProps(
  labelId?: string,
): Record<string, unknown> {
  return {
    id: labelId,
    [ATTR_SLOT]: PROGRESS_SLOTS.progressCircleLabel,
  };
}

export function getProgressCircleValueTextProps(
  snapshot: ProgressValueSnapshot,
  getValueText?: (snapshot: ProgressValueSnapshot) => string,
): {
  props: Record<string, unknown>;
  text: string;
} {
  return {
    props: {
      [ATTR_SLOT]: PROGRESS_SLOTS.progressCircleValueText,
      "aria-hidden": "true",
      [ATTR_STATE]: snapshot.state,
    },
    text: formatProgressValueText(snapshot, getValueText) ?? "",
  };
}
