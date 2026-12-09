import type { ProgressCircleOptions } from "@zealakit/progress";
import type { Snippet } from "svelte";

export type SvelteProgressCircleProps = ProgressCircleOptions & {
  children?: Snippet;
  class?: string;
  style?: string;
  [key: string]: unknown;
};
