import type { ProgressBarOptions } from "@zealakit/progress";
import type { Snippet } from "svelte";

export type SvelteProgressBarProps = ProgressBarOptions & {
  children?: Snippet;
  class?: string;
  style?: string;
  [key: string]: unknown;
};

export type SvelteProgressPartProps = {
  children?: Snippet;
  class?: string;
  style?: string;
  [key: string]: unknown;
};
