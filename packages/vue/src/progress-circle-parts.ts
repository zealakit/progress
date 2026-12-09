import {
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
} from "vue";
import { useProgressCircleContext } from "./progress-circle-context.js";

export const ProgressCircleRing = defineComponent({
  name: "ProgressCircleRing",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } =
      useProgressCircleContext("ProgressCircleRing");
    return () => {
      void state.value;
      return h(
        "svg",
        mergeProps(controller.getRingProps(), attrs),
        slots["default"]?.(),
      );
    };
  },
});

export const ProgressCircleTrack = defineComponent({
  name: "ProgressCircleTrack",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const { controller, state } = useProgressCircleContext(
      "ProgressCircleTrack",
    );
    return () => {
      void state.value;
      return h("circle", mergeProps(controller.getTrackProps(), attrs));
    };
  },
});

export const ProgressCircleIndicator = defineComponent({
  name: "ProgressCircleIndicator",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const { controller, state, indicatorRef } = useProgressCircleContext(
      "ProgressCircleIndicator",
    );
    return () => {
      void state.value;
      return h(
        "circle",
        mergeProps(controller.getIndicatorProps(), attrs, {
          ref: indicatorRef,
        }),
      );
    };
  },
});

export const ProgressCircleLabel = defineComponent({
  name: "ProgressCircleLabel",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, labelId, registerLabel } = useProgressCircleContext(
      "ProgressCircleLabel",
    );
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

export const ProgressCircleValueText = defineComponent({
  name: "ProgressCircleValueText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { controller, state } = useProgressCircleContext(
      "ProgressCircleValueText",
    );
    return () => {
      void state.value;
      const vt = controller.getValueTextProps();
      return h(
        "span",
        mergeProps(vt.props, attrs),
        slots["default"]?.() ?? vt.text,
      );
    };
  },
});
