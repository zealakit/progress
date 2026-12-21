<script lang="ts">
import { onDestroy, untrack } from "svelte";
import {
  createStepperController,
  type StepDescriptor,
  type StepperState,
} from "@zealakit/progress";
import { attachStepper, type AttachStepperHandle } from "@zealakit/progress/attach";
import { setStepperContext } from "./stepper-context.js";
import type { SvelteStepperProps } from "./stepper-types.js";
import { omitStyle } from "./style-utils.js";

const uid = $props.id();

let {
  steps,
  stepCount,
  activeStep = $bindable(),
  defaultActiveStep = 0,
  linear = true,
  completeOnNext = true,
  orientation = "horizontal",
  dir = "auto",
  wrap = false,
  rovingFocus = true,
  disabled = false,
  onActiveStepChange,
  onComplete,
  onReset,
  announce = false,
  announcePoliteness = "polite",
  children,
  id,
  ...rest
}: SvelteStepperProps = $props();

const registeredSteps = new Map<number, StepDescriptor>();
let flushScheduled = false;
let mounted = true;
onDestroy(() => {
  mounted = false;
});

const controller = untrack(() =>
  createStepperController({
    ...(steps !== undefined ? { steps } : {}),
    ...(stepCount !== undefined ? { stepCount } : {}),
    ...(activeStep !== undefined ? { activeStep } : {}),
    defaultActiveStep,
    linear,
    completeOnNext,
    orientation,
    dir,
    wrap,
    rovingFocus,
    disabled,
    announce,
    announcePoliteness,
    onActiveStepChange: (step, details) => {
      if (activeStep !== undefined) {
        activeStep = step;
      }
      onActiveStepChange?.(step, details);
    },
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onReset !== undefined ? { onReset } : {}),
  }),
);

let stepperState = $state<StepperState>(controller.getState());
let contentIndices = $state<Set<number>>(new Set());
let rootEl = $state<HTMLDivElement | null>(null);
let attachHandle: AttachStepperHandle | null = null;

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    stepperState = next;
  });
  return unsub;
});

$effect(() => {
  controller.sync({
    ...(steps !== undefined ? { steps } : {}),
    ...(stepCount !== undefined ? { stepCount } : {}),
    ...(activeStep !== undefined ? { activeStep } : {}),
    defaultActiveStep,
    linear,
    completeOnNext,
    orientation,
    dir,
    wrap,
    rovingFocus,
    disabled,
    announce,
    announcePoliteness,
    onActiveStepChange: (step, details) => {
      if (activeStep !== undefined) {
        activeStep = step;
      }
      onActiveStepChange?.(step, details);
    },
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onReset !== undefined ? { onReset } : {}),
  });
  attachHandle?.refresh();
});

$effect(() => {
  if (!rootEl) return;
  attachHandle = attachStepper({ root: rootEl, controller });
  return () => {
    attachHandle?.destroy();
    attachHandle = null;
  };
});

const scheduleStepFlush = (): void => {
  if (flushScheduled) return;
  flushScheduled = true;
  queueMicrotask(() => {
    flushScheduled = false;
    if (!mounted) return;
    if (steps === undefined && stepCount === undefined) {
      let maxIndex = -1;
      for (const k of registeredSteps.keys()) {
        if (k > maxIndex) maxIndex = k;
      }
      const nextSteps: StepDescriptor[] =
        maxIndex >= 0
          ? Array.from(
              { length: maxIndex + 1 },
              (_, i) => registeredSteps.get(i) ?? {},
            )
          : [];
      controller.setSteps(nextSteps);
    }
    attachHandle?.refresh();
  });
};

setStepperContext({
  controller,
  getState: () => stepperState,
  baseId: uid,
  registerStep: (index, descriptor) => {
    registeredSteps.set(index, descriptor);
    scheduleStepFlush();
    return () => {
      if (registeredSteps.get(index) === descriptor) {
        registeredSteps.delete(index);
        scheduleStepFlush();
      }
    };
  },
  registerContent: (index) => {
    if (!contentIndices.has(index)) {
      const next = new Set(contentIndices);
      next.add(index);
      contentIndices = next;
    }
    return () => {
      if (contentIndices.has(index)) {
        const next = new Set(contentIndices);
        next.delete(index);
        contentIndices = next;
      }
    };
  },
  hasContent: (index) => contentIndices.has(index),
  refresh: () => attachHandle?.refresh(),
});

const rootAttrs = $derived.by(() => {
  void stepperState;
  return omitStyle(
    controller.getRootProps(typeof id === "string" ? id : undefined),
  );
});
</script>

<div bind:this={rootEl} {...rootAttrs} {...rest}>
  {@render children?.()}
</div>
