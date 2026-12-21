import type {
  StepDescriptor,
  StepperController,
  StepperState,
} from "@zealakit/progress";
import { getContext, setContext } from "svelte";

export type StepperContextValue = {
  readonly controller: StepperController;
  readonly getState: () => StepperState;
  readonly baseId: string;
  readonly registerStep: (
    index: number,
    descriptor: StepDescriptor,
  ) => () => void;
  readonly registerContent: (index: number) => () => void;
  readonly hasContent: (index: number) => boolean;
  readonly refresh: () => void;
};

export type StepperStepContextValue = {
  readonly getIndex: () => number;
};

const STEPPER_KEY = Symbol("zealakit-svelte-stepper");
export const STEPPER_STEP_KEY = Symbol("zealakit-svelte-stepper-step");

export function setStepperContext(value: StepperContextValue): void {
  setContext(STEPPER_KEY, value);
}

export function getStepperContext(componentName: string): StepperContextValue {
  const ctx = getContext<StepperContextValue | undefined>(STEPPER_KEY);
  if (!ctx) {
    throw new Error(`<${componentName}> must be rendered inside <Stepper>.`);
  }
  return ctx;
}

export function setStepperStepContext(value: StepperStepContextValue): void {
  setContext(STEPPER_STEP_KEY, value);
}

export function getStepperStepContext(
  componentName: string,
): StepperStepContextValue {
  const ctx = getContext<StepperStepContextValue | undefined>(STEPPER_STEP_KEY);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <StepperStep>.`,
    );
  }
  return ctx;
}
