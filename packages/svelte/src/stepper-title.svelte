<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import {
  getStepperContext,
  getStepperStepContext,
} from "./stepper-context.js";
import { omitStyle } from "./style-utils.js";

let { children, id, ...rest }: SvelteProgressPartProps = $props();
const ctx = getStepperContext("StepperTitle");
const stepCtx = getStepperStepContext("StepperTitle");
const attrs = $derived.by(() => {
  void ctx.getState();
  const index = stepCtx.getIndex();
  return omitStyle(
    ctx.controller.getTitleProps(
      index,
      typeof id === "string" ? id : `${ctx.baseId}-title-${index}`,
    ),
  );
});
</script>

<span {...attrs} {...rest}>
  {@render children?.()}
</span>
