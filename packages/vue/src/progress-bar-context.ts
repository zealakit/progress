import type {
  ProgressBarController,
  ProgressValueSnapshot,
} from "@zealakit/progress";
import { inject, type InjectionKey, type Ref } from "vue";

export type ProgressBarContextValue = {
  readonly controller: ProgressBarController;
  readonly snapshot: Ref<ProgressValueSnapshot>;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly indicatorRef: Ref<HTMLElement | null>;
};

export const ProgressBarContextKey: InjectionKey<ProgressBarContextValue> =
  Symbol("zealakit-progress-bar");

export function useProgressBarContext(
  componentName: string,
): ProgressBarContextValue {
  const ctx = inject(ProgressBarContextKey);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressBar>.`,
    );
  }
  return ctx;
}
