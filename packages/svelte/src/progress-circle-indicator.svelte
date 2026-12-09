<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getProgressCircleContext } from "./progress-circle-context.js";
import { omitStyle, toStyleString } from "./style-utils.js";

let { style: userStyle, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressCircleContext("ProgressCircleIndicator");
let el = $state<SVGCircleElement | null>(null);

$effect(() => {
  ctx.setIndicatorEl(el);
  return () => ctx.setIndicatorEl(null);
});

const rawProps = $derived.by(() => {
  void ctx.getState();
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

<circle bind:this={el} {...attrs} {...rest} style={mergedStyle} />
