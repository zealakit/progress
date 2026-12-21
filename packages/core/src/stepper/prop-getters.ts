import {
  ATTR_ACTIVE,
  ATTR_COMPLETE,
  ATTR_COMPLETED,
  ATTR_DISABLED,
  ATTR_ERROR,
  ATTR_FOCUS_VISIBLE,
  ATTR_HOVERED,
  ATTR_LINEAR,
  ATTR_LOCKED,
  ATTR_OPTIONAL,
  ATTR_ORIENTATION,
  ATTR_PRESSED,
  ATTR_SLOT,
  ATTR_STATE,
  ATTR_STEP_INDEX,
  PROGRESS_SLOTS,
  boolAttr,
} from "../attributes/names.js";
import type { StepperStepSnapshot } from "./options.js";
import {
  canGoToStep,
  findNextEnabledStep,
  findPrevEnabledStep,
  isStepCompleted,
} from "./reducer.js";
import type { StepperState } from "./state.js";
import {
  resolveStepStatus,
  type SeparatorStatus,
  type StepStatus,
} from "./status.js";

export function getStepSnapshot(
  state: StepperState,
  index: number,
): StepperStepSnapshot {
  const step = state.steps[index] ?? {};
  const disabled = state.disabled || step.disabled === true;
  const error = step.error === true;
  const active = !disabled && index === state.activeStep;
  const completed = !disabled && isStepCompleted(state, index);
  const optional = step.optional === true;
  const locked = !disabled && !canGoToStep(state, index);
  const status = resolveStepStatus(index, step, {
    activeStep: state.activeStep,
    linear: state.linear,
    stepperDisabled: state.disabled,
  });

  return {
    index,
    id: step.id,
    status,
    active,
    completed,
    error,
    disabled,
    optional,
    locked,
  };
}

export function getAllStepStatuses(state: StepperState): readonly StepStatus[] {
  const ctx = {
    activeStep: state.activeStep,
    linear: state.linear,
    stepperDisabled: state.disabled,
  };
  return state.steps.map((step, i) => resolveStepStatus(i, step, ctx));
}

export function resolveSeparatorStatusAt(
  state: StepperState,
  index: number,
): SeparatorStatus {
  const ctx = {
    activeStep: state.activeStep,
    linear: state.linear,
    stepperDisabled: state.disabled,
  };
  const current = resolveStepStatus(index, state.steps[index] ?? {}, ctx);
  if (current === "error") return "error";
  if (current === "completed") return "completed";
  if (current === "active") return "active";
  if (current === "disabled") {
    const next = resolveStepStatus(
      index + 1,
      state.steps[index + 1] ?? {},
      ctx,
    );
    if (next === "disabled") return "disabled";
  }
  return "upcoming";
}

export function isStepperComplete(state: StepperState): boolean {
  return state.steps.length > 0 && state.activeStep >= state.steps.length;
}

export function canStepperNext(state: StepperState): boolean {
  if (
    state.disabled ||
    state.steps.length === 0 ||
    state.activeStep < 0 ||
    state.activeStep >= state.steps.length
  ) {
    return false;
  }
  if (state.linear && state.steps[state.activeStep]?.error === true) {
    return false;
  }
  return true;
}

export function canStepperPrev(state: StepperState): boolean {
  if (state.disabled || state.steps.length === 0) {
    return false;
  }
  return findPrevEnabledStep(state.steps, state.activeStep) !== -1;
}

export function getStepperProps(
  state: StepperState,
  id?: string,
): Record<string, unknown> {
  return {
    id,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepper,
    [ATTR_ORIENTATION]: state.orientation,
    [ATTR_LINEAR]: boolAttr(state.linear),
    [ATTR_COMPLETE]: boolAttr(isStepperComplete(state)),
    [ATTR_DISABLED]: boolAttr(state.disabled),
  };
}

export function getStepperListProps(
  state: StepperState,
): Record<string, unknown> {
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperList,
    [ATTR_ORIENTATION]: state.orientation,
  };
}

export function getStepperStepProps(
  state: StepperState,
  index: number,
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperStep,
    [ATTR_ORIENTATION]: state.orientation,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
    [ATTR_ACTIVE]: boolAttr(snap.active),
    [ATTR_COMPLETED]: boolAttr(snap.completed),
    [ATTR_ERROR]: boolAttr(snap.error),
    [ATTR_DISABLED]: boolAttr(snap.disabled),
    [ATTR_OPTIONAL]: boolAttr(snap.optional),
    [ATTR_LOCKED]: boolAttr(snap.locked),
  };
}

export function getStepperTriggerProps(
  state: StepperState,
  index: number,
  options?: {
    id?: string | undefined;
    controlsId?: string | undefined;
    rovingFocus?: boolean | undefined;
  },
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  const rovingEnabled = options?.rovingFocus !== false;
  const firstEnabled = findNextEnabledStep(state.steps, -1);
  const defaultTabbable =
    state.activeStep >= 0 && state.activeStep < state.steps.length
      ? state.steps[state.activeStep]?.disabled !== true
        ? state.activeStep
        : firstEnabled
      : firstEnabled;
  const tabindex = snap.disabled
    ? -1
    : rovingEnabled
      ? index === defaultTabbable
        ? 0
        : -1
      : 0;

  return {
    id: options?.id,
    type: "button",
    disabled: snap.disabled ? true : undefined,
    "aria-current": snap.active ? "step" : undefined,
    "aria-invalid": snap.error ? "true" : undefined,
    "aria-disabled": snap.locked ? "true" : undefined,
    "aria-controls": options?.controlsId,
    tabindex,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperTrigger,
    [ATTR_ORIENTATION]: state.orientation,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
    [ATTR_ACTIVE]: boolAttr(snap.active),
    [ATTR_COMPLETED]: boolAttr(snap.completed),
    [ATTR_ERROR]: boolAttr(snap.error),
    [ATTR_DISABLED]: boolAttr(snap.disabled),
    [ATTR_LOCKED]: boolAttr(snap.locked),
    [ATTR_HOVERED]: boolAttr(!snap.disabled && state.hoveredIndex === index),
    [ATTR_PRESSED]: boolAttr(!snap.disabled && state.pressedIndex === index),
    [ATTR_FOCUS_VISIBLE]: boolAttr(
      !snap.disabled && state.focusVisibleIndex === index,
    ),
  };
}

export function getStepperIndicatorProps(
  state: StepperState,
  index: number,
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperIndicator,
    "aria-hidden": "true",
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
    [ATTR_ACTIVE]: boolAttr(snap.active),
    [ATTR_COMPLETED]: boolAttr(snap.completed),
    [ATTR_ERROR]: boolAttr(snap.error),
    [ATTR_DISABLED]: boolAttr(snap.disabled),
  };
}

export function getStepperTitleProps(
  state: StepperState,
  index: number,
  id?: string,
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  return {
    id,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperTitle,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
  };
}

export function getStepperDescriptionProps(
  state: StepperState,
  index: number,
  id?: string,
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  return {
    id,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperDescription,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
  };
}

export function getStepperSeparatorProps(
  state: StepperState,
  index: number,
): Record<string, unknown> {
  const sepStatus: SeparatorStatus = resolveSeparatorStatusAt(state, index);
  return {
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperSeparator,
    "aria-hidden": "true",
    [ATTR_ORIENTATION]: state.orientation,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: sepStatus,
  };
}

export function getStepperContentProps(
  state: StepperState,
  index: number,
  options?: {
    id?: string | undefined;
    labelledBy?: string | undefined;
  },
): Record<string, unknown> {
  const snap = getStepSnapshot(state, index);
  return {
    id: options?.id,
    role: "region",
    "aria-labelledby": options?.labelledBy,
    hidden: snap.active ? undefined : true,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperContent,
    [ATTR_STEP_INDEX]: String(index),
    [ATTR_STATE]: snap.status,
    [ATTR_ACTIVE]: boolAttr(snap.active),
  };
}

export function getNextTriggerProps(
  state: StepperState,
): Record<string, unknown> {
  const disabled = !canStepperNext(state);
  return {
    type: "button",
    disabled: disabled ? true : undefined,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperNextTrigger,
    [ATTR_DISABLED]: boolAttr(disabled),
  };
}

export function getPrevTriggerProps(
  state: StepperState,
): Record<string, unknown> {
  const disabled = !canStepperPrev(state);
  return {
    type: "button",
    disabled: disabled ? true : undefined,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperPrevTrigger,
    [ATTR_DISABLED]: boolAttr(disabled),
  };
}

export function getResetTriggerProps(
  state: StepperState,
): Record<string, unknown> {
  return {
    type: "button",
    disabled: state.disabled ? true : undefined,
    [ATTR_SLOT]: PROGRESS_SLOTS.stepperResetTrigger,
    [ATTR_DISABLED]: boolAttr(state.disabled),
  };
}
