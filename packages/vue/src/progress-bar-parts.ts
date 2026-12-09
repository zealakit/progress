import {
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
} from "vue";
import { useProgressBarContext } from "./progress-bar-context.js";

export const ProgressBarTrack = defineComponent({
  name: "ProgressBarTrack",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, snapshot } = useProgressBarContext("ProgressBarTrack");
    return () => {
      void snapshot.value;
      return h(
        "div",
        mergeProps(controller.getTrackProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const ProgressBarIndicator = defineComponent({
  name: "ProgressBarIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, snapshot, indicatorRef } = useProgressBarContext(
      "ProgressBarIndicator",
    );
    return () => {
      void snapshot.value;
      return h(
        "div",
        mergeProps(controller.getIndicatorProps(), attrs, {
          ref: indicatorRef,
        }),
        slots["default"]?.(),
      );
    };
  },
});

export const ProgressBarLabel = defineComponent({
  name: "ProgressBarLabel",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, labelId, registerLabel } =
      useProgressBarContext("ProgressBarLabel");
    let unregister: (() => void) | null = null;
    onMounted(() => {
      const resolvedId = (attrs["id"] as string | undefined) ?? labelId;
      unregister = registerLabel(resolvedId);
    });
    onBeforeUnmount(() => {
      unregister?.();
    });
    return () =>
      h(
        "span",
        mergeProps(
          controller.getLabelProps(
            (attrs["id"] as string | undefined) ?? labelId,
          ),
          attrs,
        ),
        slots["default"]?.(),
      );
  },
});

export const ProgressBarValueText = defineComponent({
  name: "ProgressBarValueText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, snapshot } = useProgressBarContext(
      "ProgressBarValueText",
    );
    return () => {
      void snapshot.value;
      const vt = controller.getValueTextProps();
      return h(
        "span",
        mergeProps(vt.props, attrs),
        slots["default"]?.() ?? vt.text,
      );
    };
  },
});
