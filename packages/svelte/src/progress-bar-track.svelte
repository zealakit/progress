<script lang="ts">
import { getProgressBarContext } from "./progress-bar-context.js";
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { omitStyle } from "./style-utils.js";

let { children, ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressBarContext("ProgressBarTrack");
const trackAttrs = $derived.by(() => {
  void ctx.getSnapshot();
  return omitStyle(ctx.controller.getTrackProps());
});
</script>

<div {...trackAttrs} {...rest}>
  {@render children?.()}
</div>
