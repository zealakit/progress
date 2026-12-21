<script lang="ts">
import { getContext } from "svelte";
import {
  getStepperContext,
  type StepperStepContextValue,
  STEPPER_STEP_KEY,
} from "./stepper-context.js";
import type { SvelteStepperSeparatorProps } from "./stepper-types.js";
import { omitStyle } from "./style-utils.js";

let { index: explicitIndex, ...rest }: SvelteStepperSeparatorProps = $props();
const ctx = getStepperContext("StepperSeparator");
const stepCtx = getContext<StepperStepContextValue | undefined>(
  STEPPER_STEP_KEY,
);
const attrs = $derived.by(() => {
  void ctx.getState();
  const index = explicitIndex ?? stepCtx?.getIndex();
  if (index === undefined) {
    throw new Error(
      "<StepperSeparator> requires an `index` prop or must be rendered inside <StepperStep>.",
    );
  }
  return omitStyle(ctx.controller.getSeparatorProps(index));
});
</script>

<div {...attrs} {...rest}></div>
