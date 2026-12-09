import type { StepDescriptor, StepperOptions } from "@zealakit/progress";
import type { Snippet } from "svelte";

export type SvelteStepperProps = StepperOptions & {
  children?: Snippet;
  class?: string;
  [key: string]: unknown;
};

export type SvelteStepperStepProps = StepDescriptor & {
  index: number;
  children?: Snippet;
  class?: string;
  [key: string]: unknown;
};

export type SvelteStepperContentProps = {
  index: number;
  children?: Snippet;
  class?: string;
  [key: string]: unknown;
};

export type SvelteStepperSeparatorProps = {
  index?: number;
  class?: string;
  [key: string]: unknown;
};
