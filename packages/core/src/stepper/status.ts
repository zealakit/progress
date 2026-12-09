export type StepStatus =
  | "completed"
  | "active"
  | "upcoming"
  | "error"
  | "disabled";

export type SeparatorStatus = StepStatus;

export type StepStatusInput = {
  readonly disabled?: boolean;
  readonly optional?: boolean;
  readonly error?: boolean;
  readonly completed?: boolean;
};

export type StepStatusContext = {
  readonly activeStep: number;
  readonly linear: boolean;
  readonly stepperDisabled: boolean;
};

/**
 * Resolve the primary visual/semantic status of step `index` using strict
 * precedence: `disabled > error > active > completed > upcoming`.
 */
export function resolveStepStatus(
  index: number,
  step: StepStatusInput,
  context: StepStatusContext,
): StepStatus {
  if (context.stepperDisabled || step.disabled === true) {
    return "disabled";
  }
  if (step.error === true) {
    return "error";
  }
  if (index === context.activeStep) {
    return "active";
  }
  if (
    step.completed === true ||
    (context.linear && index < context.activeStep && step.optional !== true)
  ) {
    return "completed";
  }
  return "upcoming";
}

/**
 * Derive connector status between step `index` and `index + 1`.
 */
export function resolveSeparatorStatus(
  index: number,
  stepStatuses: readonly StepStatus[],
): SeparatorStatus {
  const current = stepStatuses[index];
  const next = stepStatuses[index + 1];
  if (current === "error") {
    return "error";
  }
  if (current === "completed") {
    return "completed";
  }
  if (current === "active") {
    return "active";
  }
  if (current === "disabled" && next === "disabled") {
    return "disabled";
  }
  return "upcoming";
}
