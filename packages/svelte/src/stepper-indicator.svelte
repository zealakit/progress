<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import {
  getStepperContext,
  getStepperStepContext,
} from "./stepper-context.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getStepperContext("StepperIndicator");
const stepCtx = getStepperStepContext("StepperIndicator");
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getIndicatorProps(stepCtx.getIndex()));
});
</script>

<span {...attrs} {...rest}>
  {@render children?.()}
</span>
