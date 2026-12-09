import type { StepDescriptor, StepperChangeDetails } from "@zealakit/progress";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";

export type VueStepperProps = {
  steps?: readonly StepDescriptor[];
  stepCount?: number;
  activeStep?: number | undefined;
  defaultActiveStep?: number;
  linear?: boolean | undefined;
  completeOnNext?: boolean | undefined;
  orientation?: "horizontal" | "vertical";
  dir?: RovingDirection;
  wrap?: boolean | undefined;
  rovingFocus?: boolean | undefined;
  disabled?: boolean | undefined;
  announce?:
    | boolean
    | ((details: StepperChangeDetails) => string | null | undefined);
  announcePoliteness?: Politeness;
};

export type VueStepperEmits = {
  "update:activeStep": [step: number];
  activeStepChange: [step: number, details: StepperChangeDetails];
  complete: [details: StepperChangeDetails];
  reset: [];
};
