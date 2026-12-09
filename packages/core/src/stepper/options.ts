import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import { devWarn } from "../shared/dev-warn.js";
import { ProgressOptionsError } from "../shared/errors.js";
import type { StepStatus } from "./status.js";

export type StepDescriptor = {
  readonly id?: string;
  readonly disabled?: boolean;
  readonly optional?: boolean;
  readonly error?: boolean;
  readonly completed?: boolean;
};

export type StepperStepSnapshot = {
  readonly index: number;
  readonly id: string | undefined;
  readonly status: StepStatus;
  readonly active: boolean;
  readonly completed: boolean;
  readonly error: boolean;
  readonly disabled: boolean;
  readonly optional: boolean;
  readonly locked: boolean;
};

export type StepperChangeDetails = {
  readonly activeStep: number;
  readonly previousStep: number;
  readonly isComplete: boolean;
  readonly steps: readonly StepperStepSnapshot[];
};

export type StepperOptions = {
  steps?: readonly StepDescriptor[];
  stepCount?: number;
  activeStep?: number | undefined;
  defaultActiveStep?: number;
  linear?: boolean;
  completeOnNext?: boolean;
  orientation?: "horizontal" | "vertical";
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  disabled?: boolean;
  onActiveStepChange?: (step: number, details: StepperChangeDetails) => void;
  onComplete?: (details: StepperChangeDetails) => void;
  onReset?: () => void;
  announce?:
    | boolean
    | ((details: StepperChangeDetails) => string | null | undefined);
  announcePoliteness?: Politeness;
};

export type ResolvedStepperOptions = {
  readonly steps: readonly StepDescriptor[];
  readonly defaultActiveStep: number;
  readonly linear: boolean;
  readonly completeOnNext: boolean;
  readonly orientation: "horizontal" | "vertical";
  readonly dir: RovingDirection;
  readonly wrap: boolean;
  readonly rovingFocus: boolean;
  readonly disabled: boolean;
  readonly announce:
    | boolean
    | ((details: StepperChangeDetails) => string | null | undefined)
    | undefined;
  readonly announcePoliteness: Politeness;
};

function assertOptionalBoolean(value: unknown, name: string): void {
  if (value !== undefined && typeof value !== "boolean") {
    throw new ProgressOptionsError(
      "INVALID_LINEAR_CONFIG",
      `Expected boolean for ${name}, received ${typeof value}.`,
    );
  }
}

export function resolveStepperOptions(
  options: StepperOptions = {},
): ResolvedStepperOptions {
  if (
    options.orientation !== undefined &&
    options.orientation !== "horizontal" &&
    options.orientation !== "vertical"
  ) {
    throw new ProgressOptionsError(
      "INVALID_ORIENTATION",
      `Invalid Stepper orientation "${String(options.orientation)}". Expected "horizontal" or "vertical".`,
    );
  }

  if (
    options.stepCount !== undefined &&
    (!Number.isInteger(options.stepCount) || options.stepCount < 0)
  ) {
    throw new ProgressOptionsError(
      "INVALID_STEP_COUNT",
      `Expected non-negative integer stepCount, received ${String(options.stepCount)}.`,
    );
  }

  if (
    options.defaultActiveStep !== undefined &&
    (!Number.isInteger(options.defaultActiveStep) ||
      options.defaultActiveStep < 0)
  ) {
    throw new ProgressOptionsError(
      "INVALID_STEP_COUNT",
      `Expected non-negative integer defaultActiveStep, received ${String(options.defaultActiveStep)}.`,
    );
  }

  assertOptionalBoolean(options.linear, "linear");
  assertOptionalBoolean(options.wrap, "wrap");
  assertOptionalBoolean(options.completeOnNext, "completeOnNext");

  const steps: readonly StepDescriptor[] =
    options.steps !== undefined
      ? options.steps.map((s) => ({ ...s }))
      : Array.from({ length: options.stepCount ?? 0 }, () => ({}));

  const seenIds = new Set<string>();
  for (const step of steps) {
    if (step.id !== undefined && step.id !== "") {
      if (seenIds.has(step.id)) {
        devWarn(
          "DUPLICATE_STEP_ID",
          `Duplicate StepDescriptor id "${step.id}" detected.`,
          `stepper:dup-id:${step.id}`,
        );
      } else {
        seenIds.add(step.id);
      }
    }
  }

  return {
    steps,
    defaultActiveStep: options.defaultActiveStep ?? 0,
    linear: options.linear ?? true,
    completeOnNext: options.completeOnNext ?? true,
    orientation: options.orientation ?? "horizontal",
    dir: options.dir ?? "auto",
    wrap: options.wrap ?? false,
    rovingFocus: options.rovingFocus ?? true,
    disabled: Boolean(options.disabled),
    announce: options.announce,
    announcePoliteness: options.announcePoliteness ?? "polite",
  };
}
