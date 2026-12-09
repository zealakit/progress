import { toReactProps } from "@zealakit/progress";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type Ref,
} from "react";
import { useProgressBar } from "./hooks/use-progress-bar.js";
import {
  ProgressBarContext,
  useProgressBarContext,
} from "./progress-bar-context.js";
import type {
  ProgressBarIndicatorProps,
  ProgressBarLabelProps,
  ProgressBarProps,
  ProgressBarTrackProps,
  ProgressBarValueTextProps,
} from "./progress-bar-types.js";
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

const ProgressBarRoot = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      defaultValue,
      min,
      max,
      indeterminate,
      labelId,
      getValueText,
      onValueChange,
      onComplete,
      onStateChange,
      announce,
      announcePoliteness,
      children,
      id,
      ...rest
    },
    forwardedRef,
  ) => {
    const generatedLabelId = useId();
    const resolvedLabelId = labelId ?? generatedLabelId;
    const [registeredLabelId, setRegisteredLabelId] = useState<
      string | undefined
    >(undefined);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const indicatorRef = useRef<HTMLDivElement | null>(null);

    const registerLabel = useCallback((nextId: string) => {
      setRegisteredLabelId(nextId);
      return () => {
        setRegisteredLabelId((prev) => (prev === nextId ? undefined : prev));
      };
    }, []);

    const effectiveLabelId = labelId ?? registeredLabelId;

    const options = withoutUndefined({
      value,
      defaultValue,
      min,
      max,
      indeterminate,
      id,
      ...(effectiveLabelId !== undefined ? { labelId: effectiveLabelId } : {}),
      getValueText,
      onValueChange,
      onComplete,
      onStateChange,
      announce,
      announcePoliteness,
    });

    const { controller, snapshot } = useProgressBar(options, {
      rootRef,
      indicatorRef,
    });

    const ctxValue = useMemo(
      () => ({
        controller,
        snapshot,
        labelId: resolvedLabelId,
        registerLabel,
        indicatorRef,
      }),
      [controller, snapshot, resolvedLabelId, registerLabel],
    );

    const rootProps = mergeProps(
      toReactProps(controller.getRootProps({ id, labelId: effectiveLabelId })),
      rest,
    );

    return (
      <ProgressBarContext.Provider value={ctxValue}>
        <div
          {...rootProps}
          ref={(node) => {
            rootRef.current = node;
            assignRef(forwardedRef, node);
          }}
        >
          {children}
        </div>
      </ProgressBarContext.Provider>
    );
  },
);

export const ProgressBarTrack = forwardRef<
  HTMLDivElement,
  ProgressBarTrackProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useProgressBarContext("ProgressBarTrack");
  const props = mergeProps(toReactProps(controller.getTrackProps()), rest);
  return (
    <div {...props} ref={forwardedRef}>
      {children}
    </div>
  );
});

export const ProgressBarIndicator = forwardRef<
  HTMLDivElement,
  ProgressBarIndicatorProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller, indicatorRef } = useProgressBarContext(
    "ProgressBarIndicator",
  );
  const props = mergeProps(toReactProps(controller.getIndicatorProps()), rest);
  return (
    <div
      {...props}
      ref={(node) => {
        indicatorRef.current = node;
        assignRef(forwardedRef, node);
      }}
    >
      {children}
    </div>
  );
});

export const ProgressBarLabel = forwardRef<
  HTMLSpanElement,
  ProgressBarLabelProps
>(({ children, id, ...rest }, forwardedRef) => {
  const { controller, labelId, registerLabel } =
    useProgressBarContext("ProgressBarLabel");
  const resolvedId = id ?? labelId;
  useIsomorphicLayoutEffect(
    () => registerLabel(resolvedId),
    [resolvedId, registerLabel],
  );
  const props = mergeProps(
    toReactProps(controller.getLabelProps(resolvedId)),
    rest,
  );
  return (
    <span {...props} ref={forwardedRef}>
      {children}
    </span>
  );
});

export const ProgressBarValueText = forwardRef<
  HTMLSpanElement,
  ProgressBarValueTextProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useProgressBarContext("ProgressBarValueText");
  const vt = controller.getValueTextProps();
  const props = mergeProps(toReactProps(vt.props), rest);
  return (
    <span {...props} ref={forwardedRef}>
      {children ?? vt.text}
    </span>
  );
});

export const ProgressBar = Object.assign(ProgressBarRoot, {
  Track: ProgressBarTrack,
  Indicator: ProgressBarIndicator,
  Label: ProgressBarLabel,
  ValueText: ProgressBarValueText,
});
