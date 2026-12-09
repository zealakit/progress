import type { StepDescriptor, StepperOptions } from "@zealakit/progress";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type StepperProps = ComponentPropsWithoutRef<"div"> &
  StepperOptions & {
    children?: ReactNode;
  };

export type StepperListProps = ComponentPropsWithoutRef<"ol">;

export type StepperStepProps = ComponentPropsWithoutRef<"li"> &
  StepDescriptor & {
    index: number;
    children?: ReactNode;
  };

export type StepperTriggerProps = ComponentPropsWithoutRef<"button">;
export type StepperIndicatorProps = ComponentPropsWithoutRef<"span">;
export type StepperTitleProps = ComponentPropsWithoutRef<"span">;
export type StepperDescriptionProps = ComponentPropsWithoutRef<"span">;

export type StepperSeparatorProps = ComponentPropsWithoutRef<"div"> & {
  index?: number;
};

export type StepperContentProps = ComponentPropsWithoutRef<"div"> & {
  index: number;
  children?: ReactNode;
};

export type StepperNextTriggerProps = ComponentPropsWithoutRef<"button">;
export type StepperPrevTriggerProps = ComponentPropsWithoutRef<"button">;
export type StepperResetTriggerProps = ComponentPropsWithoutRef<"button">;
