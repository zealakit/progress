import {
  defineComponent,
  h,
  inject,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  provide,
  watch,
} from "vue";
import {
  StepperStepContextKey,
  useStepperContext,
  useStepperStepContext,
} from "./stepper-context.js";

export const StepperList = defineComponent({
  name: "StepperList",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useStepperContext("StepperList");
    return () => {
      void state.value;
      return h(
        "ol",
        mergeProps(controller.getListProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperStep = defineComponent({
  name: "StepperStep",
  inheritAttrs: false,
  props: {
    index: { type: Number, required: true },
    disabled: { type: Boolean, default: false },
    optional: { type: Boolean, default: false },
    error: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const { controller, state, registerStep } =
      useStepperContext("StepperStep");

    let unregisterStep: (() => void) | null = null;
    const syncDescriptor = () => {
      unregisterStep?.();
      unregisterStep = registerStep(props.index, {
        ...(typeof attrs["id"] === "string" ? { id: attrs["id"] } : {}),
        disabled: props.disabled,
        optional: props.optional,
        error: props.error,
        completed: props.completed,
      });
    };

    syncDescriptor();
    watch(
      () => [
        props.index,
        props.disabled,
        props.optional,
        props.error,
        props.completed,
      ],
      syncDescriptor,
    );
    onBeforeUnmount(() => {
      unregisterStep?.();
    });

    provide(StepperStepContextKey, { index: props.index });

    return () => {
      void state.value;
      return h(
        "li",
        mergeProps(controller.getStepProps(props.index), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperTrigger = defineComponent({
  name: "StepperTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state, baseId, hasContent } =
      useStepperContext("StepperTrigger");
    const { index } = useStepperStepContext("StepperTrigger");
    return () => {
      void state.value;
      return h(
        "button",
        mergeProps(
          controller.getTriggerProps(index, {
            id:
              (attrs["id"] as string | undefined) ??
              `${baseId}-trigger-${index}`,
            controlsId: hasContent(index)
              ? `${baseId}-content-${index}`
              : undefined,
          }),
          attrs,
        ),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperIndicator = defineComponent({
  name: "StepperIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useStepperContext("StepperIndicator");
    const { index } = useStepperStepContext("StepperIndicator");
    return () => {
      void state.value;
      return h(
        "span",
        mergeProps(controller.getIndicatorProps(index), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperTitle = defineComponent({
  name: "StepperTitle",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state, baseId } = useStepperContext("StepperTitle");
    const { index } = useStepperStepContext("StepperTitle");
    return () => {
      void state.value;
      return h(
        "span",
        mergeProps(
          controller.getTitleProps(
            index,
            (attrs["id"] as string | undefined) ?? `${baseId}-title-${index}`,
          ),
          attrs,
        ),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperDescription = defineComponent({
  name: "StepperDescription",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state, baseId } =
      useStepperContext("StepperDescription");
    const { index } = useStepperStepContext("StepperDescription");
    return () => {
      void state.value;
      return h(
        "span",
        mergeProps(
          controller.getDescriptionProps(
            index,
            (attrs["id"] as string | undefined) ?? `${baseId}-desc-${index}`,
          ),
          attrs,
        ),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperSeparator = defineComponent({
  name: "StepperSeparator",
  inheritAttrs: false,
  props: {
    index: { type: Number, default: undefined },
  },
  setup(props, { attrs }) {
    const { controller, state } = useStepperContext("StepperSeparator");
    const stepCtx = inject(StepperStepContextKey, null);
    return () => {
      void state.value;
      const idx = props.index ?? stepCtx?.index;
      if (idx === undefined) {
        throw new Error(
          "<StepperSeparator> requires an `index` prop or must be rendered inside <StepperStep>.",
        );
      }
      return h("div", mergeProps(controller.getSeparatorProps(idx), attrs));
    };
  },
});

export const StepperContent = defineComponent({
  name: "StepperContent",
  inheritAttrs: false,
  props: {
    index: { type: Number, required: true },
  },
  setup(props, { attrs, slots }) {
    const { controller, state, baseId, registerContent } =
      useStepperContext("StepperContent");
    let cleanupContent: (() => void) | null = null;
    onMounted(() => {
      cleanupContent = registerContent(props.index);
    });
    onBeforeUnmount(() => {
      cleanupContent?.();
    });
    return () => {
      void state.value;
      return h(
        "div",
        mergeProps(
          controller.getContentProps(props.index, {
            id:
              (attrs["id"] as string | undefined) ??
              `${baseId}-content-${props.index}`,
            labelledBy: `${baseId}-title-${props.index}`,
          }),
          attrs,
        ),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperNextTrigger = defineComponent({
  name: "StepperNextTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useStepperContext("StepperNextTrigger");
    return () => {
      void state.value;
      return h(
        "button",
        mergeProps(controller.getNextTriggerProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperPrevTrigger = defineComponent({
  name: "StepperPrevTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useStepperContext("StepperPrevTrigger");
    return () => {
      void state.value;
      return h(
        "button",
        mergeProps(controller.getPrevTriggerProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const StepperResetTrigger = defineComponent({
  name: "StepperResetTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useStepperContext("StepperResetTrigger");
    return () => {
      void state.value;
      return h(
        "button",
        mergeProps(controller.getResetTriggerProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});
