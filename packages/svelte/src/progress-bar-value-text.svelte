<script lang="ts">
import { getProgressBarContext } from "./progress-bar-context.js";
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressBarContext("ProgressBarValueText");
const vt = $derived.by(() => {
  void ctx.getSnapshot();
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
