<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import {
  getStepperContext,
  getStepperStepContext,
} from "./stepper-context.js";
import { omitStyle } from "./style-utils.js";

let { children, id, ...rest }: SvelteProgressPartProps = $props();
const ctx = getStepperContext("StepperTrigger");
const stepCtx = getStepperStepContext("StepperTrigger");
const attrs = $derived.by(() => {
  void ctx.getState();
  const index = stepCtx.getIndex();
  return omitStyle(
    ctx.controller.getTriggerProps(index, {
      id: typeof id === "string" ? id : `${ctx.baseId}-trigger-${index}`,
      controlsId: ctx.hasContent(index)
        ? `${ctx.baseId}-content-${index}`
        : undefined,
    }),
  );
});
</script>

<button {...attrs} {...rest}>
  {@render children?.()}
</button>
