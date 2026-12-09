import type {
  ProgressCircleController,
  ProgressCircleState,
} from "@zealakit/progress";
import { inject, type InjectionKey, type Ref } from "vue";

export type ProgressCircleContextValue = {
  readonly controller: ProgressCircleController;
  readonly state: Ref<ProgressCircleState>;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly indicatorRef: Ref<SVGElement | null>;
};

export const ProgressCircleContextKey: InjectionKey<ProgressCircleContextValue> =
  Symbol("zealakit-progress-circle");

export function useProgressCircleContext(
  componentName: string,
): ProgressCircleContextValue {
  const ctx = inject(ProgressCircleContextKey);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressCircle>.`,
    );
  }
  return ctx;
}
