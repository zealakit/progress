<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getProgressCircleContext } from "./progress-circle-context.js";
import { omitStyle } from "./style-utils.js";

let { children, id, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressCircleContext("ProgressCircleLabel");
const resolvedId = $derived(typeof id === "string" ? id : ctx.labelId);
$effect(() => ctx.registerLabel(resolvedId));
const attrs = $derived(omitStyle(ctx.controller.getLabelProps(resolvedId)));
</script>

<span {...attrs} {...rest}>
  {@render children?.()}
</span>
