<script lang="ts">
import type { SvelteProgressPartProps } from "./progress-bar-types.js";
import { getProgressCircleContext } from "./progress-circle-context.js";
import { omitStyle } from "./style-utils.js";

let { ...rest }: SvelteProgressPartProps = $props();
const ctx = getProgressCircleContext("ProgressCircleTrack");
const attrs = $derived.by(() => {
  void ctx.getState();
  return omitStyle(ctx.controller.getTrackProps());
});
</script>

<circle {...attrs} {...rest} />
