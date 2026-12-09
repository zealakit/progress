import type {
  ProgressCircleController,
  ProgressCircleState,
} from "@zealakit/progress";
import { createContext, useContext, type RefObject } from "react";

export type ProgressCircleContextValue = {
  readonly controller: ProgressCircleController;
  readonly state: ProgressCircleState;
  readonly labelId: string;
  readonly registerLabel: (id: string) => () => void;
  readonly indicatorRef: RefObject<SVGCircleElement | null>;
};

export const ProgressCircleContext =
  createContext<ProgressCircleContextValue | null>(null);

export function useProgressCircleContext(
  componentName: string,
): ProgressCircleContextValue {
  const ctx = useContext(ProgressCircleContext);
  if (!ctx) {
    throw new Error(
      `<${componentName}> must be rendered inside <ProgressCircle>.`,
    );
  }
  return ctx;
}
