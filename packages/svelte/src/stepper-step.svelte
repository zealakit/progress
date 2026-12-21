<script lang="ts">
import {
  getStepperContext,
  setStepperStepContext,
} from "./stepper-context.js";
import type { SvelteStepperStepProps } from "./stepper-types.js";
import { omitStyle } from "./style-utils.js";

let {
  index,
  id,
  disabled = false,
  optional = false,
  error = false,
  completed = false,
  children,
  ...rest
}: SvelteStepperStepProps = $props();

const ctx = getStepperContext("StepperStep");

setStepperStepContext({
  getIndex: () => index,
});

$effect(() =>
  ctx.registerStep(index, {
    ...(typeof id === "string" ? { id } : {}),
    disabled,
    optional,
    error,
    completed,
  }),
);

const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getStepProps(index));
});
</script>

<li {...attrs} {id} {...rest}>
  {@render children?.()}
</li>
