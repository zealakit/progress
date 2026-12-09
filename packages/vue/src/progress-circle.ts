import {
  createProgressCircleController,
  type ProgressAnnounceConfig,
  type ProgressCircleState,
  type ProgressStateValue,
  type ProgressValueSnapshot,
} from "@zealakit/progress";
import { attachProgressCircle } from "@zealakit/progress/attach";
import type { Politeness } from "@zealakit/ui-engine";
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
import { ProgressCircleContextKey } from "./progress-circle-context.js";

export const ProgressCircle = defineComponent({
  name: "ProgressCircle",
  inheritAttrs: false,
  props: {
    value: {
      type: [Number, Object] as PropType<number | null | undefined>,
      default: undefined,
    },
    defaultValue: {
      type: [Number, Object] as PropType<number | null | undefined>,
      default: undefined,
    },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    size: { type: Number, default: 48 },
    strokeWidth: { type: Number, default: 4 },
    indeterminate: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    labelId: { type: String, default: undefined },
    getValueText: {
      type: Function as PropType<(snapshot: ProgressValueSnapshot) => string>,
      default: undefined,
    },
    announce: {
      type: [Boolean, Object] as PropType<ProgressAnnounceConfig | undefined>,
      default: undefined,
    },
    announcePoliteness: {
      type: String as PropType<Politeness>,
      default: "polite",
    },
  },
  emits: {
    "update:value": (_value: number | null) => true,
    valueChange: (_details: ProgressValueSnapshot) => true,
    complete: (_details: ProgressValueSnapshot) => true,
    stateChange: (
      _state: ProgressStateValue,
      _details: ProgressValueSnapshot,
    ) => true,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const generatedLabelId = useId();
    const resolvedLabelId = props.labelId ?? generatedLabelId;
    const registeredLabelId = ref<string | undefined>(undefined);
    const rootRef = ref<HTMLElement | null>(null);
    const indicatorRef = ref<SVGElement | null>(null);

    const registerLabel = (nextId: string): (() => void) => {
      registeredLabelId.value = nextId;
      return () => {
        if (registeredLabelId.value === nextId) {
          registeredLabelId.value = undefined;
        }
      };
    };

    const hasControlledValue = (): boolean =>
      "value" in (instance?.vnode.props ?? {}) || props.value !== undefined;

    const buildOptions = () => ({
      ...(hasControlledValue() ? { value: props.value ?? null } : {}),
      ...(props.defaultValue !== undefined
        ? { defaultValue: props.defaultValue }
        : {}),
      min: props.min,
      max: props.max,
      size: props.size,
      strokeWidth: props.strokeWidth,
      ...(props.indeterminate !== undefined
        ? { indeterminate: props.indeterminate }
        : {}),
      ...(props.labelId !== undefined ? { labelId: props.labelId } : {}),
      ...(props.getValueText !== undefined
        ? { getValueText: props.getValueText }
        : {}),
      ...(props.announce !== undefined ? { announce: props.announce } : {}),
      announcePoliteness: props.announcePoliteness,
      onValueChange: (details: ProgressValueSnapshot) => {
        emit("update:value", details.value);
        emit("valueChange", details);
      },
      onComplete: (details: ProgressValueSnapshot) => emit("complete", details),
      onStateChange: (
        state: ProgressStateValue,
        details: ProgressValueSnapshot,
      ) => emit("stateChange", state, details),
    });

    const controller = createProgressCircleController(buildOptions());
    const state = ref<ProgressCircleState>(controller.getSnapshot());
    const unsub = controller.store.subscribe((next) => {
      state.value = next;
    });

    watch(
      () => [
        props.value,
        props.min,
        props.max,
        props.size,
        props.strokeWidth,
        props.indeterminate,
        props.labelId,
        props.getValueText,
        props.announce,
        props.announcePoliteness,
      ],
      () => {
        controller.sync(buildOptions());
      },
    );

    let detach: (() => void) | null = null;
    onMounted(() => {
      if (rootRef.value) {
        detach = attachProgressCircle({
          root: rootRef.value,
          indicator: indicatorRef.value,
          controller,
        });
      }
    });

    onBeforeUnmount(() => {
      detach?.();
      unsub();
    });

    provide(ProgressCircleContextKey, {
      controller,
      state,
      labelId: resolvedLabelId,
      registerLabel,
      indicatorRef,
    });

    return () => {
      void state.value;
      const rootProps = controller.getRootProps({
        id: attrs["id"] as string | undefined,
        labelId: props.labelId ?? registeredLabelId.value,
      });
      return h(
        "div",
        mergeProps(rootProps, attrs, { ref: rootRef }),
        slots["default"]?.(),
      );
    };
  },
});
