import { devWarn } from "../shared/dev-warn.js";
import type { ResolvedStepperOptions, StepDescriptor } from "./options.js";

export type StepperState = {
  readonly activeStep: number;
  readonly steps: readonly StepDescriptor[];
  readonly linear: boolean;
  readonly completeOnNext: boolean;
  readonly orientation: "horizontal" | "vertical";
  readonly disabled: boolean;
  readonly hoveredIndex: number;
  readonly pressedIndex: number;
  readonly focusedIndex: number;
  readonly focusVisibleIndex: number;
};

export function resolveInitialActiveStep(
  steps: readonly StepDescriptor[],
  requested: number,
  controlled: boolean,
): number {
  if (steps.length === 0) {
    return -1;
  }
  const hasEnabled = steps.some((s) => s.disabled !== true);
  if (!hasEnabled) {
    return -1;
  }
  if (controlled) {
    return requested;
  }
  const clamped = Math.min(Math.max(0, requested), steps.length - 1);
  if (steps[clamped]?.disabled !== true) {
    return clamped;
  }
  devWarn(
    "DISABLED_DEFAULT_STEP",
    `Initial defaultActiveStep (${clamped}) points to a disabled step; selecting the next enabled step.`,
    `stepper:disabled-default:${clamped}`,
  );
  for (let i = clamped + 1; i < steps.length; i += 1) {
    if (steps[i]?.disabled !== true) {
      return i;
    }
  }
  for (let i = 0; i < clamped; i += 1) {
    if (steps[i]?.disabled !== true) {
      return i;
    }
  }
  return -1;
}

export function createStepperState(
  options: ResolvedStepperOptions,
  controlledActiveStep: number | undefined,
): StepperState {
  const controlled = controlledActiveStep !== undefined;
  const activeStep = resolveInitialActiveStep(
    options.steps,
    controlled ? controlledActiveStep : options.defaultActiveStep,
    controlled,
  );

  return {
    activeStep,
    steps: options.steps,
    linear: options.linear,
    completeOnNext: options.completeOnNext,
    orientation: options.orientation,
    disabled: options.disabled,
    hoveredIndex: -1,
    pressedIndex: -1,
    focusedIndex: -1,
    focusVisibleIndex: -1,
  };
}
