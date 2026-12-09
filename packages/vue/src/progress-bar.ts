import {
  createProgressBarController,
  type ProgressAnnounceConfig,
  type ProgressStateValue,
  type ProgressValueSnapshot,
} from "@zealakit/progress";
import { attachProgressBar } from "@zealakit/progress/attach";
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
import { ProgressBarContextKey } from "./progress-bar-context.js";

export const ProgressBar = defineComponent({
  name: "ProgressBar",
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
    const indicatorRef = ref<HTMLElement | null>(null);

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

    const controller = createProgressBarController(buildOptions());
    const snapshot = ref<ProgressValueSnapshot>(controller.getSnapshot());
    const unsub = controller.store.subscribe((next) => {
      snapshot.value = next;
    });

    watch(
      () => [
        props.value,
        props.min,
        props.max,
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
        detach = attachProgressBar({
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

    provide(ProgressBarContextKey, {
      controller,
      snapshot,
      labelId: resolvedLabelId,
      registerLabel,
      indicatorRef,
    });

    return () => {
      // Read snapshot.value so render tracks store updates.
      void snapshot.value;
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
