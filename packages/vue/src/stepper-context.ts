import type {
  StepDescriptor,
  StepperController,
  StepperState,
} from "@zealakit/progress";
import { inject, type InjectionKey, type Ref } from "vue";

export type StepperContextValue = {
  readonly controller: StepperController;
  readonly state: Ref<StepperState>;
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
  readonly index: number;
};

export const StepperContextKey: InjectionKey<StepperContextValue> =
  Symbol("zealakit-stepper");
export const StepperStepContextKey: InjectionKey<StepperStepContextValue> =
  Symbol("zealakit-stepper-step");

export function useStepperContext(componentName: string): StepperContextValue {
  const ctx = inject(StepperContextKey);
  if (!ctx) {
    throw new Error(`<${componentName}> must be rendered inside <Stepper>.`);
  }
  return ctx;
}

export function useStepperStepContext(
  componentName: string,
): StepperStepContextValue {
  const ctx = inject(StepperStepContextKey);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <StepperStep>.`,
    );
  }
  return ctx;
}
