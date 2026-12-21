import { devWarn } from "../shared/dev-warn.js";
import type { StepDescriptor } from "./options.js";
import { resolveInitialActiveStep, type StepperState } from "./state.js";

export type StepperEvent =
  | { readonly type: "NEXT" }
  | { readonly type: "PREV" }
  | { readonly type: "GO_TO"; readonly index: number }
  | { readonly type: "COMPLETE" }
  | {
      readonly type: "RESET";
      readonly initialSteps: readonly StepDescriptor[];
      readonly defaultActiveStep: number;
    }
  | {
      readonly type: "SET_STEP_COMPLETED";
      readonly index: number;
      readonly completed: boolean;
    }
  | {
      readonly type: "SET_STEP_ERROR";
      readonly index: number;
      readonly error: boolean;
    }
  | {
      readonly type: "SET_STEP_DISABLED";
      readonly index: number;
      readonly disabled: boolean;
    }
  | {
      readonly type: "SYNC_OPTIONS";
      readonly steps?: readonly StepDescriptor[];
      readonly linear: boolean;
      readonly completeOnNext: boolean;
      readonly orientation: "horizontal" | "vertical";
      readonly disabled: boolean;
      readonly controlledActiveStep?: number | undefined;
    }
  | { readonly type: "HOVER"; readonly index: number }
  | { readonly type: "PRESS"; readonly index: number }
  | {
      readonly type: "FOCUS";
      readonly index: number;
      readonly focusVisible: boolean;
    }
  | { readonly type: "BLUR" };

export type StepperTransition = {
  readonly state: StepperState;
  readonly didStepChange: boolean;
  readonly didComplete: boolean;
};

export function findNextEnabledStep(
  steps: readonly StepDescriptor[],
  fromIndex: number,
): number {
  for (let i = fromIndex + 1; i < steps.length; i += 1) {
    if (steps[i]?.disabled !== true) {
      return i;
    }
  }
  return -1;
}

export function findPrevEnabledStep(
  steps: readonly StepDescriptor[],
  fromIndex: number,
): number {
  const start = Math.min(fromIndex, steps.length) - 1;
  for (let i = start; i >= 0; i -= 1) {
    if (steps[i]?.disabled !== true) {
      return i;
    }
  }
  return -1;
}

export function isStepCompleted(state: StepperState, index: number): boolean {
  const step = state.steps[index];
  if (!step) {
    return false;
  }
  if (step.completed === true) {
    return true;
  }
  return (
    state.linear &&
    index < state.activeStep &&
    step.optional !== true &&
    step.disabled !== true
  );
}

export function canGoToStep(state: StepperState, targetIndex: number): boolean {
  if (
    !Number.isInteger(targetIndex) ||
    targetIndex < 0 ||
    targetIndex >= state.steps.length
  ) {
    return false;
  }
  if (state.disabled || state.steps[targetIndex]?.disabled === true) {
    return false;
  }
  if (!state.linear || targetIndex <= state.activeStep) {
    return true;
  }
  for (let k = 0; k < targetIndex; k += 1) {
    const step = state.steps[k];
    if (!step || step.disabled === true || step.optional === true) {
      continue;
    }
    if (!isStepCompleted(state, k) || step.error === true) {
      return false;
    }
  }
  return true;
}

function sameSteps(
  a: readonly StepDescriptor[],
  b: readonly StepDescriptor[],
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const left = a[i];
    const right = b[i];
    if (
      left?.id !== right?.id ||
      Boolean(left?.disabled) !== Boolean(right?.disabled) ||
      Boolean(left?.optional) !== Boolean(right?.optional) ||
      Boolean(left?.error) !== Boolean(right?.error) ||
      Boolean(left?.completed) !== Boolean(right?.completed)
    ) {
      return false;
    }
  }
  return true;
}

function updateStepAt(
  steps: readonly StepDescriptor[],
  index: number,
  patch: Partial<StepDescriptor>,
): readonly StepDescriptor[] {
  if (index < 0 || index >= steps.length) {
    return steps;
  }
  return steps.map((step, i) => (i === index ? { ...step, ...patch } : step));
}

export function stepperReducer(
  prev: StepperState,
  event: StepperEvent,
): StepperTransition {
  const noChange = (state: StepperState = prev): StepperTransition => ({
    state,
    didStepChange: false,
    didComplete: false,
  });

  switch (event.type) {
    case "NEXT": {
      if (
        prev.disabled ||
        prev.steps.length === 0 ||
        prev.activeStep < 0 ||
        prev.activeStep >= prev.steps.length
      ) {
        return noChange();
      }
      if (prev.linear && prev.steps[prev.activeStep]?.error === true) {
        return noChange();
      }
      const nextSteps = prev.completeOnNext
        ? updateStepAt(prev.steps, prev.activeStep, { completed: true })
        : prev.steps;
      const nextEnabled = findNextEnabledStep(nextSteps, prev.activeStep);
      const nextActive = nextEnabled !== -1 ? nextEnabled : nextSteps.length;
      const didComplete = nextEnabled === -1;
      return {
        state: {
          ...prev,
          steps: nextSteps,
          activeStep: nextActive,
        },
        didStepChange: nextActive !== prev.activeStep,
        didComplete,
      };
    }

    case "PREV": {
      if (prev.disabled || prev.steps.length === 0) {
        return noChange();
      }
      const prevEnabled = findPrevEnabledStep(prev.steps, prev.activeStep);
      if (prevEnabled === -1) {
        return noChange();
      }
      return {
        state: { ...prev, activeStep: prevEnabled },
        didStepChange: prevEnabled !== prev.activeStep,
        didComplete: false,
      };
    }

    case "GO_TO": {
      if (
        !Number.isInteger(event.index) ||
        event.index < 0 ||
        event.index >= prev.steps.length
      ) {
        devWarn(
          "INVALID_STEP_INDEX",
          `goTo(${String(event.index)}) is out of bounds for ${prev.steps.length} step(s).`,
        );
        return noChange();
      }
      if (!canGoToStep(prev, event.index) || event.index === prev.activeStep) {
        return noChange();
      }
      return {
        state: { ...prev, activeStep: event.index },
        didStepChange: true,
        didComplete: false,
      };
    }

    case "COMPLETE": {
      if (
        prev.disabled ||
        prev.steps.length === 0 ||
        prev.activeStep < 0 ||
        prev.activeStep >= prev.steps.length
      ) {
        return noChange();
      }
      if (prev.linear && prev.steps[prev.activeStep]?.error === true) {
        return noChange();
      }
      const nextSteps = prev.steps.map((s) =>
        s.disabled === true ? s : { ...s, completed: true },
      );
      return {
        state: {
          ...prev,
          steps: nextSteps,
          activeStep: nextSteps.length,
        },
        didStepChange: true,
        didComplete: true,
      };
    }

    case "RESET": {
      if (prev.disabled) {
        return noChange();
      }
      const steps = event.initialSteps.map((s) => ({ ...s }));
      const activeStep = resolveInitialActiveStep(
        steps,
        event.defaultActiveStep,
        false,
      );
      return {
        state: {
          ...prev,
          steps,
          activeStep,
          hoveredIndex: -1,
          pressedIndex: -1,
          focusedIndex: -1,
          focusVisibleIndex: -1,
        },
        didStepChange: activeStep !== prev.activeStep,
        didComplete: false,
      };
    }

    case "SET_STEP_COMPLETED":
      return noChange({
        ...prev,
        steps: updateStepAt(prev.steps, event.index, {
          completed: event.completed,
        }),
      });

    case "SET_STEP_ERROR":
      return noChange({
        ...prev,
        steps: updateStepAt(prev.steps, event.index, { error: event.error }),
      });

    case "SET_STEP_DISABLED": {
      const steps = updateStepAt(prev.steps, event.index, {
        disabled: event.disabled,
      });
      const clearedHovered =
        event.disabled && prev.hoveredIndex === event.index
          ? -1
          : prev.hoveredIndex;
      const clearedPressed =
        event.disabled && prev.pressedIndex === event.index
          ? -1
          : prev.pressedIndex;
      return noChange({
        ...prev,
        steps,
        hoveredIndex: clearedHovered,
        pressedIndex: clearedPressed,
      });
    }

    case "SYNC_OPTIONS": {
      const candidateSteps = event.steps ?? prev.steps;
      const steps = sameSteps(prev.steps, candidateSteps)
        ? prev.steps
        : candidateSteps;
      let activeStep =
        event.controlledActiveStep !== undefined
          ? event.controlledActiveStep
          : prev.activeStep;

      if (event.controlledActiveStep !== undefined) {
        if (activeStep > steps.length) {
          devWarn(
            "CONTROLLED_STEP_OUT_OF_RANGE",
            `Controlled activeStep (${activeStep}) exceeds step count (${steps.length}).`,
          );
        }
      } else if (
        steps.length === 0 ||
        !steps.some((s) => s.disabled !== true)
      ) {
        activeStep = -1;
      } else if (activeStep < 0) {
        activeStep = resolveInitialActiveStep(steps, 0, false);
      } else if (activeStep > steps.length) {
        // Clamp shrunken uncontrolled stepper to last enabled step.
        const lastEnabled = findPrevEnabledStep(steps, steps.length);
        activeStep = lastEnabled;
      }

      return noChange({
        ...prev,
        steps,
        activeStep,
        linear: event.linear,
        completeOnNext: event.completeOnNext,
        orientation: event.orientation,
        disabled: event.disabled,
        hoveredIndex: event.disabled ? -1 : prev.hoveredIndex,
        pressedIndex: event.disabled ? -1 : prev.pressedIndex,
        focusedIndex: event.disabled ? -1 : prev.focusedIndex,
        focusVisibleIndex: event.disabled ? -1 : prev.focusVisibleIndex,
      });
    }

    case "HOVER":
      return noChange({ ...prev, hoveredIndex: event.index });

    case "PRESS":
      return noChange({ ...prev, pressedIndex: event.index });

    case "FOCUS":
      return noChange({
        ...prev,
        focusedIndex: event.index,
        focusVisibleIndex: event.focusVisible ? event.index : -1,
      });

    case "BLUR":
      return noChange({
        ...prev,
        focusedIndex: -1,
        focusVisibleIndex: -1,
        pressedIndex: -1,
      });
  }
}
