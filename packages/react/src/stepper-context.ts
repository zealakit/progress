import type {
  StepDescriptor,
  StepperController,
  StepperState,
} from "@zealakit/progress";
import { createContext, useContext, type RefObject } from "react";

export type StepperContextValue = {
  readonly controller: StepperController;
  readonly state: StepperState;
  readonly baseId: string;
  readonly listRef?: RefObject<HTMLOListElement | null>;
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

export const StepperContext = createContext<StepperContextValue | null>(null);
export const StepperStepContext = createContext<StepperStepContextValue | null>(
  null,
);

export function useStepperContext(componentName: string): StepperContextValue {
  const ctx = useContext(StepperContext);
  if (!ctx) {
    throw new Error(`<${componentName}> must be rendered inside <Stepper>.`);
  }
  return ctx;
}

export function useStepperStepContext(
  componentName: string,
): StepperStepContextValue {
  const ctx = useContext(StepperStepContext);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <Stepper.Step>.`,
    );
  }
  return ctx;
}
