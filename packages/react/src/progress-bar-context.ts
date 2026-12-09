import type {
  ProgressBarController,
  ProgressValueSnapshot,
} from "@zealakit/progress";
import { createContext, useContext, type RefObject } from "react";

export type ProgressBarContextValue = {
  readonly controller: ProgressBarController;
  readonly snapshot: ProgressValueSnapshot;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly indicatorRef: RefObject<HTMLDivElement | null>;
};

export const ProgressBarContext = createContext<ProgressBarContextValue | null>(
  null,
);

export function useProgressBarContext(
  componentName: string,
): ProgressBarContextValue {
  const ctx = useContext(ProgressBarContext);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressBar>.`,
    );
  }
  return ctx;
}
