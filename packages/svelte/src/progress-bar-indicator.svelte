<script lang="ts">
import { getProgressBarContext } from "./progress-bar-context.js";
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { omitStyle, toStyleString } from "./style-utils.js";

let { children, style: userStyle, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressBarContext("ProgressBarIndicator");
let el = $state<HTMLDivElement | null>(null);

$effect(() => {
  ctx.setIndicatorEl(el);
  return () => ctx.setIndicatorEl(null);
});

const rawProps = $derived.by(() => {
  void ctx.getSnapshot();
  return ctx.controller.getIndicatorProps();
});
const attrs = $derived(omitStyle(rawProps));
const mergedStyle = $derived(
  toStyleString(
    rawProps["style"] as Record<string, string | undefined> | undefined,
    userStyle,
  ),
);
</script>

<div bind:this={el} {...attrs} {...rest} style={mergedStyle}>
  {@render children?.()}
</div>
