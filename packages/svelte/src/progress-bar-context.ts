import type {
  ProgressBarController,
  ProgressValueSnapshot,
} from "@zealakit/progress";
import { getContext, setContext } from "svelte";

export type ProgressBarContextValue = {
  readonly controller: ProgressBarController;
  readonly getSnapshot: () => ProgressValueSnapshot;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly setIndicatorEl: (el: HTMLElement | null) => void;
};

const KEY = Symbol("zealakit-svelte-progress-bar");

export function setProgressBarContext(value: ProgressBarContextValue): void {
  setContext(KEY, value);
}

export function getProgressBarContext(
  componentName: string,
): ProgressBarContextValue {
  const ctx = getContext<ProgressBarContextValue | undefined>(KEY);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressBar>.`,
    );
  }
  return ctx;
}
