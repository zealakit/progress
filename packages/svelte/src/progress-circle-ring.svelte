<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getProgressCircleContext } from "./progress-circle-context.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressCircleContext("ProgressCircleRing");
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getRingProps());
});
</script>

<svg {...attrs} {...rest}>
  {@render children?.()}
</svg>
