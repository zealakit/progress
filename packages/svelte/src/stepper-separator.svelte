<script lang="ts">
import {
  getStepperContext,
  getStepperStepContext,
} from "./stepper-context.js";
import type { SvelteStepperSeparatorProps } from "./stepper-types.js";
import { omitStyle } from "./style-utils.js";

let { index: explicitIndex, ...rest }: SvelteStepperSeparatorProps = $props();
const ctx = getStepperContext("StepperSeparator");
const stepCtx = getStepperStepContext("StepperSeparator");
const attrs = $derived.by(() => {
  void ctx.getState();
  const index = explicitIndex ?? stepCtx.getIndex();
  return omitStyle(ctx.controller.getSeparatorProps(index));
});
</script>

<div {...attrs} {...rest}></div>
