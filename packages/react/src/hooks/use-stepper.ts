import {
  createStepperController,
  type StepperController,
  type StepperOptions,
  type StepperState,
} from "@zealakit/progress";
import {
  attachStepper,
  type AttachStepperHandle,
} from "@zealakit/progress/attach";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseStepperReturn = {
  readonly controller: StepperController;
  readonly state: StepperState;
  readonly refresh: () => void;
};

export function useStepper(
  options: StepperOptions,
  refs?: {
    rootRef?: RefObject<HTMLElement | null>;
    listRef?: RefObject<HTMLElement | null>;
  },
): UseStepperReturn {
  const [controller] = useState(() => createStepperController(options));
  const attachRef = useRef<AttachStepperHandle | null>(null);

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
    const handle = attachStepper({
      root,
      list: refs?.listRef?.current ?? null,
      controller,
    });
    attachRef.current = handle;
    return () => {
      attachRef.current = null;
      handle.destroy();
    };
  }, [controller, refs?.rootRef, refs?.listRef]);

  const refresh = useCallback(() => {
    attachRef.current?.refresh();
  }, []);

  return {
    controller,
    state,
    refresh,
  };
}
