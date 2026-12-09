import {
  createProgressBarController,
  type ProgressBarController,
  type ProgressBarOptions,
  type ProgressValueSnapshot,
} from "@zealakit/progress";
import { attachProgressBar } from "@zealakit/progress/attach";
import {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseProgressBarReturn = {
  readonly controller: ProgressBarController;
  readonly snapshot: ProgressValueSnapshot;
};

export function useProgressBar(
  options: ProgressBarOptions,
  refs?: {
    rootRef?: RefObject<HTMLElement | null>;
    indicatorRef?: RefObject<HTMLElement | null>;
  },
): UseProgressBarReturn {
  const [controller] = useState(() => createProgressBarController(options));

  const snapshot = useSyncExternalStore(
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
    return attachProgressBar({
      root,
      indicator: refs?.indicatorRef?.current ?? null,
      controller,
    });
  }, [controller, refs?.rootRef, refs?.indicatorRef]);

  return { controller, snapshot };
}
