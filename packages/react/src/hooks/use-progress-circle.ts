import {
  createProgressCircleController,
  type ProgressCircleController,
  type ProgressCircleOptions,
  type ProgressCircleState,
} from "@zealakit/progress";
import { attachProgressCircle } from "@zealakit/progress/attach";
import {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseProgressCircleReturn = {
  readonly controller: ProgressCircleController;
  readonly state: ProgressCircleState;
};

export function useProgressCircle(
  options: ProgressCircleOptions,
  refs?: {
    rootRef?: RefObject<HTMLElement | null>;
    indicatorRef?: RefObject<SVGElement | HTMLElement | null>;
  },
): UseProgressCircleReturn {
  const [controller] = useState(() => createProgressCircleController(options));

  const state = useSyncExternalStore(
    controller.store.subscribe,
    controller.store.get,
    controller.store.get,
  );

  useIsomorphicLayoutEffect(() => {
    controller.sync(options);
  });

  useIsomorphicLayoutEffect(() => {
    const root = refs?.rootRef?.current;
    if (!root) {
      return;
    }
    return attachProgressCircle({
      root,
      indicator: refs?.indicatorRef?.current ?? null,
      controller,
    });
  }, [controller, refs?.rootRef, refs?.indicatorRef]);

  return { controller, state };
}
