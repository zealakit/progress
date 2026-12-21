import {
  createStepperController,
  type StepDescriptor,
  type StepperChangeDetails,
  type StepperState,
} from "@zealakit/progress";
import {
  attachStepper,
  type AttachStepperHandle,
} from "@zealakit/progress/attach";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import {
  defineComponent,
  getCurrentInstance,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useId,
  watch,
  type PropType,
} from "vue";
import { StepperContextKey } from "./stepper-context.js";

export const Stepper = defineComponent({
  name: "Stepper",
  inheritAttrs: false,
  props: {
    steps: {
      type: Array as PropType<readonly StepDescriptor[]>,
      default: undefined,
    },
    stepCount: { type: Number, default: undefined },
    activeStep: { type: Number, default: undefined },
    defaultActiveStep: { type: Number, default: 0 },
    linear: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    completeOnNext: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    orientation: {
      type: String as PropType<"horizontal" | "vertical">,
      default: "horizontal",
    },
    dir: {
      type: String as PropType<RovingDirection>,
      default: "auto",
    },
    wrap: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    rovingFocus: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    disabled: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    announce: {
      type: [Boolean, Function] as PropType<
        | boolean
        | ((details: StepperChangeDetails) => string | null | undefined)
        | undefined
      >,
      default: undefined,
    },
    announcePoliteness: {
      type: String as PropType<Politeness>,
      default: "polite",
    },
  },
  emits: {
    "update:activeStep": (_step: number) => true,
    activeStepChange: (_step: number, _details: StepperChangeDetails) => true,
    complete: (_details: StepperChangeDetails) => true,
    reset: () => true,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const baseId = useId();
    const rootRef = ref<HTMLElement | null>(null);
    const registeredSteps = new Map<number, StepDescriptor>();
    const contentIndices = ref<Set<number>>(new Set());
    let flushScheduled = false;
    let unmounted = false;

    const hasControlledStep = (): boolean =>
      "activeStep" in (instance?.vnode.props ?? {}) ||
      props.activeStep !== undefined;

    const buildOptions = () => ({
      ...(props.steps !== undefined ? { steps: props.steps } : {}),
      ...(props.stepCount !== undefined ? { stepCount: props.stepCount } : {}),
      ...(hasControlledStep() && props.activeStep !== undefined
        ? { activeStep: props.activeStep }
        : {}),
      defaultActiveStep: props.defaultActiveStep,
      ...(props.linear !== undefined ? { linear: props.linear } : {}),
      ...(props.completeOnNext !== undefined
        ? { completeOnNext: props.completeOnNext }
        : {}),
      orientation: props.orientation,
      dir: props.dir,
      ...(props.wrap !== undefined ? { wrap: props.wrap } : {}),
      ...(props.rovingFocus !== undefined
        ? { rovingFocus: props.rovingFocus }
        : {}),
      ...(props.disabled !== undefined ? { disabled: props.disabled } : {}),
      ...(props.announce !== undefined ? { announce: props.announce } : {}),
      announcePoliteness: props.announcePoliteness,
      onActiveStepChange: (step: number, details: StepperChangeDetails) => {
        emit("update:activeStep", step);
        emit("activeStepChange", step, details);
      },
      onComplete: (details: StepperChangeDetails) => emit("complete", details),
      onReset: () => emit("reset"),
    });

    const controller = createStepperController(buildOptions());
    const state = ref<StepperState>(controller.getState());
    const unsub = controller.store.subscribe((next) => {
      state.value = next;
    });

    let attachHandle: AttachStepperHandle | null = null;
    const refresh = (): void => {
      attachHandle?.refresh();
    };

    const scheduleStepFlush = (): void => {
      if (flushScheduled) {
        return;
      }
      flushScheduled = true;
      queueMicrotask(() => {
        flushScheduled = false;
        if (unmounted) {
          return;
        }
        if (props.steps === undefined && props.stepCount === undefined) {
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
        refresh();
      });
    };

    const registerStep = (
      index: number,
      descriptor: StepDescriptor,
    ): (() => void) => {
      registeredSteps.set(index, descriptor);
      scheduleStepFlush();
      return () => {
        if (registeredSteps.get(index) === descriptor) {
          registeredSteps.delete(index);
          scheduleStepFlush();
        }
      };
    };

    watch(
      () => [
        props.steps,
        props.stepCount,
        props.activeStep,
        props.linear,
        props.completeOnNext,
        props.orientation,
        props.dir,
        props.wrap,
        props.rovingFocus,
        props.disabled,
        props.announce,
        props.announcePoliteness,
      ],
      () => {
        controller.sync(buildOptions());
        refresh();
      },
    );

    onMounted(() => {
      if (rootRef.value) {
        attachHandle = attachStepper({ root: rootRef.value, controller });
      }
    });

    onBeforeUnmount(() => {
      unmounted = true;
      attachHandle?.destroy();
      unsub();
    });

    const registerContent = (index: number): (() => void) => {
      if (!contentIndices.value.has(index)) {
        const next = new Set(contentIndices.value);
        next.add(index);
        contentIndices.value = next;
      }
      return () => {
        if (contentIndices.value.has(index)) {
          const next = new Set(contentIndices.value);
          next.delete(index);
          contentIndices.value = next;
        }
      };
    };

    const hasContent = (index: number): boolean =>
      contentIndices.value.has(index);

    provide(StepperContextKey, {
      controller,
      state,
      baseId,
      registerStep,
      registerContent,
      hasContent,
      refresh,
    });

    return () => {
      void state.value;
      return h(
        "div",
        mergeProps(
          controller.getRootProps(attrs["id"] as string | undefined),
          attrs,
          { ref: rootRef },
        ),
        slots["default"]?.(),
      );
    };
  },
});
