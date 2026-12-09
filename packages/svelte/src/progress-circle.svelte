<script lang="ts">
import { untrack } from "svelte";
import {
  createProgressCircleController,
  type ProgressCircleState,
} from "@zealakit/progress";
import { attachProgressCircle } from "@zealakit/progress/attach";
import { setProgressCircleContext } from "./progress-circle-context.js";
import type { SvelteProgressCircleProps } from "./progress-circle-types.js";
import { omitStyle, toStyleString } from "./style-utils.js";

const uid = $props.id();

let {
  value = $bindable(),
  defaultValue,
  min = 0,
  max = 100,
  size = 48,
  strokeWidth = 4,
  indeterminate = false,
  id,
  labelId,
  getValueText,
  onValueChange,
  onComplete,
  onStateChange,
  announce = false,
  announcePoliteness = "polite",
  children,
  style: userStyle,
  ...rest
}: SvelteProgressCircleProps = $props();

const resolvedLabelId = $derived(labelId ?? `${uid}-label`);

const controller = untrack(() =>
  createProgressCircleController({
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    min,
    max,
    size,
    strokeWidth,
    indeterminate,
    ...(id !== undefined ? { id } : {}),
    ...(labelId !== undefined ? { labelId } : {}),
    ...(getValueText !== undefined ? { getValueText } : {}),
    announce,
    announcePoliteness,
    onValueChange: (details) => {
      if (value !== undefined) {
        value = details.value;
      }
      onValueChange?.(details);
    },
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onStateChange !== undefined ? { onStateChange } : {}),
  }),
);

let circleState = $state<ProgressCircleState>(controller.getSnapshot());
let registeredLabelId = $state<string | undefined>(undefined);
let rootEl = $state<HTMLDivElement | null>(null);
let indicatorEl = $state<SVGCircleElement | null>(null);

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    circleState = next;
  });
  return unsub;
});

$effect(() => {
  controller.sync({
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    min,
    max,
    size,
    strokeWidth,
    indeterminate,
    ...(id !== undefined ? { id } : {}),
    ...(labelId !== undefined ? { labelId } : {}),
    ...(getValueText !== undefined ? { getValueText } : {}),
    announce,
    announcePoliteness,
    onValueChange: (details) => {
      if (value !== undefined) {
        value = details.value;
      }
      onValueChange?.(details);
    },
    ...(onComplete !== undefined ? { onComplete } : {}),
    ...(onStateChange !== undefined ? { onStateChange } : {}),
  });
});

$effect(() => {
  if (!rootEl) return;
  return attachProgressCircle({
    root: rootEl,
    indicator: indicatorEl,
    controller,
  });
});

setProgressCircleContext({
  controller,
  getState: () => circleState,
  get labelId() {
    return resolvedLabelId;
  },
  registerLabel: (nextId) => {
    registeredLabelId = nextId;
    return () => {
      if (registeredLabelId === nextId) {
        registeredLabelId = undefined;
      }
    };
  },
  setIndicatorEl: (el) => {
    indicatorEl = el;
  },
});

const rawProps = $derived.by(() => {
  void circleState;
  return controller.getRootProps({ id, labelId: labelId ?? registeredLabelId });
});
const rootAttrs = $derived(omitStyle(rawProps));
const rootStyle = $derived(
  toStyleString(
    rawProps["style"] as Record<string, string | undefined> | undefined,
    userStyle,
  ),
);
</script>

<div bind:this={rootEl} {...rootAttrs} {...rest} style={rootStyle}>
  {@render children?.()}
</div>
