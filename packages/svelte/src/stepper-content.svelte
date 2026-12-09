<script lang="ts">
import { getStepperContext } from "./stepper-context.js";
import type { SvelteStepperContentProps } from "./stepper-types.js";
import { omitStyle } from "./style-utils.js";

let { index, id, children, ...rest }: SvelteStepperContentProps = $props();
const ctx = getStepperContext("StepperContent");
$effect(() => ctx.registerContent(index));
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(
    ctx.controller.getContentProps(index, {
      id: typeof id === "string" ? id : `${ctx.baseId}-content-${index}`,
      labelledBy: `${ctx.baseId}-title-${index}`,
    }),
  );
});
</script>

<div {...attrs} {...rest}>
  {@render children?.()}
</div>
