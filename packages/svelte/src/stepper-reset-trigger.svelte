<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getStepperContext } from "./stepper-context.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getStepperContext("StepperResetTrigger");
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getResetTriggerProps());
});
</script>

<button {...attrs} {...rest}>
  {@render children?.()}
</button>
