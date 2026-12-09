<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getProgressCircleContext } from "./progress-circle-context.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressCircleContext("ProgressCircleValueText");
const vt = $derived.by(() => {
  void ctx.getState();
  return ctx.controller.getValueTextProps();
});
const attrs = $derived(omitStyle(vt.props));
</script>

<span {...attrs} {...rest}>
  {#if children}
    {@render children()}
  {:else}
    {vt.text}
  {/if}
</span>
