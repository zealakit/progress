<script lang="ts">
import { untrack } from "svelte";
import {
  createProgressBarController,
  type ProgressValueSnapshot,
} from "@zealakit/progress";
import { attachProgressBar } from "@zealakit/progress/attach";
import { setProgressBarContext } from "./progress-bar-context.js";
import type { SvelteProgressBarProps } from "./progress-bar-types.js";
import { omitStyle, toStyleString } from "./style-utils.js";

const uid = $props.id();

let {
  value = $bindable(),
  defaultValue,
  min = 0,
  max = 100,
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
}: SvelteProgressBarProps = $props();

const resolvedLabelId = $derived(labelId ?? `${uid}-label`);

const controller = untrack(() =>
  createProgressBarController({
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    min,
    max,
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

let snapshot = $state<ProgressValueSnapshot>(controller.getSnapshot());
let registeredLabelId = $state<string | undefined>(undefined);
let rootEl = $state<HTMLDivElement | null>(null);
let indicatorEl = $state<HTMLDivElement | null>(null);

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    snapshot = next;
  });
  return unsub;
});

$effect(() => {
  controller.sync({
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    min,
    max,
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
  return attachProgressBar({
    root: rootEl,
    indicator: indicatorEl,
    controller,
  });
});

setProgressBarContext({
  controller,
  getSnapshot: () => snapshot,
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
    indicatorEl = el as HTMLDivElement | null;
  },
});

const rawProps = $derived.by(() => {
  void snapshot;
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
