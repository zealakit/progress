import { toReactProps, type StepDescriptor } from "@zealakit/progress";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type Ref,
} from "react";
import { useStepper } from "./hooks/use-stepper.js";
import {
  StepperContext,
  StepperStepContext,
  useStepperContext,
  useStepperStepContext,
} from "./stepper-context.js";
import type {
  StepperContentProps,
  StepperDescriptionProps,
  StepperIndicatorProps,
  StepperListProps,
  StepperNextTriggerProps,
  StepperPrevTriggerProps,
  StepperProps,
  StepperResetTriggerProps,
  StepperSeparatorProps,
  StepperStepProps,
  StepperTitleProps,
  StepperTriggerProps,
} from "./stepper-types.js";
import { mergeProps } from "./utils/merge-props.js";
import { withoutUndefined } from "./utils/without-undefined.js";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object") {
    (ref as MutableRefObject<T | null>).current = value;
  }
}

const StepperRoot = forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      steps,
      stepCount,
      activeStep,
      defaultActiveStep,
      linear,
      completeOnNext,
      orientation,
      dir,
      wrap,
      rovingFocus,
      disabled,
      onActiveStepChange,
      onComplete,
      onReset,
      announce,
      announcePoliteness,
      children,
      id,
      ...rest
    },
    forwardedRef,
  ) => {
    const baseId = useId();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const listRef = useRef<HTMLOListElement | null>(null);
    const registeredStepsRef = useRef<Map<number, StepDescriptor>>(new Map());
    const [contentIndices, setContentIndices] = useState<ReadonlySet<number>>(
      () => new Set(),
    );
    const flushScheduledRef = useRef(false);
    const mountedRef = useRef(true);
    useIsomorphicLayoutEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    const options = withoutUndefined({
      steps,
      stepCount,
      activeStep,
      defaultActiveStep,
      linear,
      completeOnNext,
      orientation,
      dir,
      wrap,
      rovingFocus,
      disabled,
      onActiveStepChange,
      onComplete,
      onReset,
      announce,
      announcePoliteness,
    });

    const { controller, state, refresh } = useStepper(options, {
      rootRef,
      listRef,
    });

    const stepsRef = useRef(steps);
    const stepCountRef = useRef(stepCount);
    useIsomorphicLayoutEffect(() => {
      stepsRef.current = steps;
      stepCountRef.current = stepCount;
    }, [steps, stepCount]);

    const scheduleStepFlush = useCallback(() => {
      if (flushScheduledRef.current) {
        return;
      }
      flushScheduledRef.current = true;
      queueMicrotask(() => {
        flushScheduledRef.current = false;
        if (!mountedRef.current) {
          return;
        }
        if (
          stepsRef.current === undefined &&
          stepCountRef.current === undefined
        ) {
          let maxIndex = -1;
          for (const k of registeredStepsRef.current.keys()) {
            if (k > maxIndex) maxIndex = k;
          }
          const nextSteps: StepDescriptor[] =
            maxIndex >= 0
              ? Array.from(
                  { length: maxIndex + 1 },
                  (_, i) => registeredStepsRef.current.get(i) ?? {},
                )
              : [];
          controller.setSteps(nextSteps);
        }
        refresh();
      });
    }, [controller, refresh]);

    const registerStep = useCallback(
      (index: number, descriptor: StepDescriptor) => {
        registeredStepsRef.current.set(index, descriptor);
        scheduleStepFlush();
        return () => {
          if (registeredStepsRef.current.get(index) === descriptor) {
            registeredStepsRef.current.delete(index);
            scheduleStepFlush();
          }
        };
      },
      [scheduleStepFlush],
    );

    const registerContent = useCallback((index: number) => {
      setContentIndices((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        return next;
      });
      return () => {
        setContentIndices((prev) => {
          if (!prev.has(index)) return prev;
          const next = new Set(prev);
          next.delete(index);
          return next;
        });
      };
    }, []);

    const hasContent = useCallback(
      (index: number) => contentIndices.has(index),
      [contentIndices],
    );

    const ctxValue = useMemo(
      () => ({
        controller,
        state,
        baseId,
        listRef,
        registerStep,
        registerContent,
        hasContent,
        refresh,
      }),
      [
        controller,
        state,
        baseId,
        listRef,
        registerStep,
        registerContent,
        hasContent,
        refresh,
      ],
    );

    const rootProps = mergeProps(
      toReactProps(controller.getRootProps(id)),
      rest,
    );

    const setRootRef = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(forwardedRef, node);
      },
      [rootRef, forwardedRef],
    );

    return (
      <StepperContext.Provider value={ctxValue}>
        <div {...rootProps} ref={setRootRef}>
          {children}
        </div>
      </StepperContext.Provider>
    );
  },
);

export const StepperList = forwardRef<HTMLOListElement, StepperListProps>(
  ({ children, ...rest }, forwardedRef) => {
    const { controller, listRef } = useStepperContext("StepperList");
    const props = mergeProps(toReactProps(controller.getListProps()), rest);
    const setListRef = useCallback(
      (node: HTMLOListElement | null) => {
        if (listRef) {
          listRef.current = node;
        }
        assignRef(forwardedRef, node);
      },
      [listRef, forwardedRef],
    );
    return (
      <ol {...props} ref={setListRef}>
        {children}
      </ol>
    );
  },
);

export const StepperStep = forwardRef<HTMLLIElement, StepperStepProps>(
  (
    { index, id, disabled, optional, error, completed, children, ...rest },
    forwardedRef,
  ) => {
    const { controller, registerStep } = useStepperContext("StepperStep");

    useIsomorphicLayoutEffect(
      () =>
        registerStep(
          index,
          withoutUndefined({ id, disabled, optional, error, completed }),
        ),
      [index, id, disabled, optional, error, completed, registerStep],
    );

    const stepCtx = useMemo(() => ({ index }), [index]);
    const props = mergeProps(
      toReactProps(controller.getStepProps(index)),
      rest,
    );

    return (
      <StepperStepContext.Provider value={stepCtx}>
        <li {...props} id={id} ref={forwardedRef}>
          {children}
        </li>
      </StepperStepContext.Provider>
    );
  },
);

export const StepperTrigger = forwardRef<
  HTMLButtonElement,
  StepperTriggerProps
>(({ children, id, ...rest }, forwardedRef) => {
  const { controller, baseId, hasContent } =
    useStepperContext("StepperTrigger");
  const { index } = useStepperStepContext("StepperTrigger");
  const props = mergeProps(
    toReactProps(
      controller.getTriggerProps(index, {
        id: id ?? `${baseId}-trigger-${index}`,
        controlsId: hasContent(index)
          ? `${baseId}-content-${index}`
          : undefined,
      }),
    ),
    rest,
  );
  return (
    // oxlint-disable-next-line react/button-has-type -- `type="button"` comes from getTriggerProps
    <button {...props} ref={forwardedRef}>
      {children}
    </button>
  );
});

export const StepperIndicator = forwardRef<
  HTMLSpanElement,
  StepperIndicatorProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useStepperContext("StepperIndicator");
  const { index } = useStepperStepContext("StepperIndicator");
  const props = mergeProps(
    toReactProps(controller.getIndicatorProps(index)),
    rest,
  );
  return (
    <span {...props} ref={forwardedRef}>
      {children}
    </span>
  );
});

export const StepperTitle = forwardRef<HTMLSpanElement, StepperTitleProps>(
  ({ children, id, ...rest }, forwardedRef) => {
    const { controller, baseId } = useStepperContext("StepperTitle");
    const { index } = useStepperStepContext("StepperTitle");
    const props = mergeProps(
      toReactProps(
        controller.getTitleProps(index, id ?? `${baseId}-title-${index}`),
      ),
      rest,
    );
    return (
      <span {...props} ref={forwardedRef}>
        {children}
      </span>
    );
  },
);

export const StepperDescription = forwardRef<
  HTMLSpanElement,
  StepperDescriptionProps
>(({ children, id, ...rest }, forwardedRef) => {
  const { controller, baseId } = useStepperContext("StepperDescription");
  const { index } = useStepperStepContext("StepperDescription");
  const props = mergeProps(
    toReactProps(
      controller.getDescriptionProps(index, id ?? `${baseId}-desc-${index}`),
    ),
    rest,
  );
  return (
    <span {...props} ref={forwardedRef}>
      {children}
    </span>
  );
});

export const StepperSeparator = forwardRef<
  HTMLDivElement,
  StepperSeparatorProps
>(({ index: explicitIndex, ...rest }, forwardedRef) => {
  const { controller } = useStepperContext("StepperSeparator");
  const stepCtx = useContext(StepperStepContext);
  const index = explicitIndex ?? stepCtx?.index;
  if (index === undefined) {
    throw new Error(
      "<StepperSeparator> requires an `index` prop or must be rendered inside <Stepper.Step>.",
    );
  }
  const props = mergeProps(
    toReactProps(controller.getSeparatorProps(index)),
    rest,
  );
  return <div {...props} ref={forwardedRef} />;
});

export const StepperContent = forwardRef<HTMLDivElement, StepperContentProps>(
  ({ index, id, children, ...rest }, forwardedRef) => {
    const { controller, baseId, registerContent } =
      useStepperContext("StepperContent");
    useIsomorphicLayoutEffect(
      () => registerContent(index),
      [index, registerContent],
    );
    const props = mergeProps(
      toReactProps(
        controller.getContentProps(index, {
          id: id ?? `${baseId}-content-${index}`,
          labelledBy: `${baseId}-title-${index}`,
        }),
      ),
      rest,
    );
    return (
      <div {...props} ref={forwardedRef}>
        {children}
      </div>
    );
  },
);

export const StepperNextTrigger = forwardRef<
  HTMLButtonElement,
  StepperNextTriggerProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useStepperContext("StepperNextTrigger");
  const props = mergeProps(
    toReactProps(controller.getNextTriggerProps()),
    rest,
  );
  return (
    // oxlint-disable-next-line react/button-has-type -- `type="button"` comes from getNextTriggerProps
    <button {...props} ref={forwardedRef}>
      {children}
    </button>
  );
});

export const StepperPrevTrigger = forwardRef<
  HTMLButtonElement,
  StepperPrevTriggerProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useStepperContext("StepperPrevTrigger");
  const props = mergeProps(
    toReactProps(controller.getPrevTriggerProps()),
    rest,
  );
  return (
    // oxlint-disable-next-line react/button-has-type -- `type="button"` comes from getPrevTriggerProps
    <button {...props} ref={forwardedRef}>
      {children}
    </button>
  );
});

export const StepperResetTrigger = forwardRef<
  HTMLButtonElement,
  StepperResetTriggerProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useStepperContext("StepperResetTrigger");
  const props = mergeProps(
    toReactProps(controller.getResetTriggerProps()),
    rest,
  );
  return (
    // oxlint-disable-next-line react/button-has-type -- `type="button"` comes from getResetTriggerProps
    <button {...props} ref={forwardedRef}>
      {children}
    </button>
  );
});

export const Stepper = Object.assign(StepperRoot, {
  List: StepperList,
  Step: StepperStep,
  Trigger: StepperTrigger,
  Indicator: StepperIndicator,
  Title: StepperTitle,
  Description: StepperDescription,
  Separator: StepperSeparator,
  Content: StepperContent,
  NextTrigger: StepperNextTrigger,
  PrevTrigger: StepperPrevTrigger,
  ResetTrigger: StepperResetTrigger,
});
