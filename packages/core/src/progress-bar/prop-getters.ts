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
  VAR_PROGRESS_MAX,
  VAR_PROGRESS_MIN,
  VAR_PROGRESS_PERCENTAGE,
  VAR_PROGRESS_RATIO,
  VAR_PROGRESS_VALUE,
  boolAttr,
  pct,
  ratioStr,
} from "../attributes/names.js";
import type { ProgressValueSnapshot } from "../shared/progress-value.js";
import type { ResolvedProgressBarOptions } from "./options.js";

export type ProgressCssVars = Record<string, string | undefined>;

export function getProgressCssVars(
  snapshot: ProgressValueSnapshot,
): ProgressCssVars {
  return {
    [VAR_PROGRESS_MIN]: String(snapshot.min),
    [VAR_PROGRESS_MAX]: String(snapshot.max),
    [VAR_PROGRESS_VALUE]:
      snapshot.value !== null ? String(snapshot.value) : undefined,
    [VAR_PROGRESS_RATIO]:
      snapshot.ratio !== null ? ratioStr(snapshot.ratio) : undefined,
    [VAR_PROGRESS_PERCENTAGE]:
      snapshot.percentage !== null ? pct(snapshot.percentage) : undefined,
  };
}

export function formatProgressValueText(
  snapshot: ProgressValueSnapshot,
  getValueText?: (snapshot: ProgressValueSnapshot) => string,
): string | undefined {
  if (getValueText) {
    return getValueText(snapshot);
  }
  if (snapshot.percentage !== null) {
    return `${snapshot.percentage}%`;
  }
  return undefined;
}

export type ProgressBarPropsOptions = {
  id?: string | undefined;
  labelId?: string | undefined;
  getValueText?: ((snapshot: ProgressValueSnapshot) => string) | undefined;
};

export function getProgressBarProps(
  snapshot: ProgressValueSnapshot,
  options: ProgressBarPropsOptions | ResolvedProgressBarOptions = {},
): Record<string, unknown> {
  const valueText = formatProgressValueText(snapshot, options.getValueText);
  return {
    id: options.id,
    role: "progressbar",
    "aria-valuemin": String(snapshot.min),
    "aria-valuemax": String(snapshot.max),
    "aria-valuenow":
      snapshot.value !== null ? String(snapshot.value) : undefined,
    "aria-valuetext": valueText,
    "aria-labelledby": options.labelId,
    [ATTR_SLOT]: PROGRESS_SLOTS.progressBar,
    [ATTR_STATE]: snapshot.state,
    [ATTR_VALUE]: snapshot.value !== null ? String(snapshot.value) : undefined,
    [ATTR_MIN]: String(snapshot.min),
    [ATTR_MAX]: String(snapshot.max),
    [ATTR_PERCENTAGE]:
      snapshot.percentage !== null ? String(snapshot.percentage) : undefined,
    [ATTR_COMPLETE]: boolAttr(snapshot.isComplete),
    [ATTR_INDETERMINATE]: boolAttr(snapshot.isIndeterminate),
    style: getProgressCssVars(snapshot),
  };
}

export function getProgressBarTrackProps(
  snapshot: ProgressValueSnapshot,
): Record<string, unknown> {
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.progressBarTrack,
    "aria-hidden": "true",
    [ATTR_STATE]: snapshot.state,
    [ATTR_COMPLETE]: boolAttr(snapshot.isComplete),
    [ATTR_INDETERMINATE]: boolAttr(snapshot.isIndeterminate),
  };
}

export function getProgressBarIndicatorProps(
  snapshot: ProgressValueSnapshot,
): Record<string, unknown> {
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.progressBarIndicator,
    "aria-hidden": "true",
    [ATTR_STATE]: snapshot.state,
    [ATTR_VALUE]: snapshot.value !== null ? String(snapshot.value) : undefined,
    [ATTR_PERCENTAGE]:
      snapshot.percentage !== null ? String(snapshot.percentage) : undefined,
    [ATTR_COMPLETE]: boolAttr(snapshot.isComplete),
    [ATTR_INDETERMINATE]: boolAttr(snapshot.isIndeterminate),
    style: getProgressCssVars(snapshot),
  };
}

export function getProgressBarLabelProps(
  labelId?: string,
): Record<string, unknown> {
  return {
    id: labelId,
    [ATTR_SLOT]: PROGRESS_SLOTS.progressBarLabel,
  };
}

export function getProgressBarValueTextProps(
  snapshot: ProgressValueSnapshot,
  getValueText?: (snapshot: ProgressValueSnapshot) => string,
): {
  props: Record<string, unknown>;
  text: string;
} {
  return {
    props: {
      [ATTR_SLOT]: PROGRESS_SLOTS.progressBarValueText,
      "aria-hidden": "true",
      [ATTR_STATE]: snapshot.state,
    },
    text: formatProgressValueText(snapshot, getValueText) ?? "",
  };
}
