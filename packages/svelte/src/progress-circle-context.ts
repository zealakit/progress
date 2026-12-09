import type {
  ProgressCircleController,
  ProgressCircleState,
} from "@zealakit/progress";
import { getContext, setContext } from "svelte";

export type ProgressCircleContextValue = {
  readonly controller: ProgressCircleController;
  readonly getState: () => ProgressCircleState;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly setIndicatorEl: (el: SVGCircleElement | null) => void;
};

const KEY = Symbol("zealakit-svelte-progress-circle");

export function setProgressCircleContext(
  value: ProgressCircleContextValue,
): void {
  setContext(KEY, value);
}

export function getProgressCircleContext(
  componentName: string,
): ProgressCircleContextValue {
  const ctx = getContext<ProgressCircleContextValue | undefined>(KEY);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressCircle>.`,
    );
  }
  return ctx;
}
