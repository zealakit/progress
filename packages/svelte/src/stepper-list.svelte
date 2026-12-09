<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getStepperContext } from "./stepper-context.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getStepperContext("StepperList");
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getListProps());
});
</script>

<ol {...attrs} {...rest}>
  {@render children?.()}
</ol>
