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
import { useProgressCircle } from "./hooks/use-progress-circle.js";
import {
  ProgressCircleContext,
  useProgressCircleContext,
} from "./progress-circle-context.js";
import type {
  ProgressCircleIndicatorProps,
  ProgressCircleLabelProps,
  ProgressCircleProps,
  ProgressCircleRingProps,
  ProgressCircleTrackProps,
  ProgressCircleValueTextProps,
} from "./progress-circle-types.js";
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

const ProgressCircleRoot = forwardRef<HTMLDivElement, ProgressCircleProps>(
  (
    {
      value,
      defaultValue,
      min,
      max,
      size,
      strokeWidth,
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
    const indicatorRef = useRef<SVGCircleElement | null>(null);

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
      size,
      strokeWidth,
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

    const { controller, state } = useProgressCircle(options, {
      rootRef,
      indicatorRef,
    });

    const ctxValue = useMemo(
      () => ({
        controller,
        state,
        labelId: resolvedLabelId,
        registerLabel,
        indicatorRef,
      }),
      [controller, state, resolvedLabelId, registerLabel],
    );

    const rootProps = mergeProps(
      toReactProps(controller.getRootProps({ id, labelId: effectiveLabelId })),
      rest,
    );

    return (
      <ProgressCircleContext.Provider value={ctxValue}>
        <div
          {...rootProps}
          ref={(node) => {
            rootRef.current = node;
            assignRef(forwardedRef, node);
          }}
        >
          {children}
        </div>
      </ProgressCircleContext.Provider>
    );
  },
);

export const ProgressCircleRing = forwardRef<
  SVGSVGElement,
  ProgressCircleRingProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useProgressCircleContext("ProgressCircleRing");
  const props = mergeProps(toReactProps(controller.getRingProps()), rest);
  return (
    <svg {...props} ref={forwardedRef}>
      {children}
    </svg>
  );
});

export const ProgressCircleTrack = forwardRef<
  SVGCircleElement,
  ProgressCircleTrackProps
>((props, forwardedRef) => {
  const { controller } = useProgressCircleContext("ProgressCircleTrack");
  const merged = mergeProps(toReactProps(controller.getTrackProps()), props);
  return <circle {...merged} ref={forwardedRef} />;
});

export const ProgressCircleIndicator = forwardRef<
  SVGCircleElement,
  ProgressCircleIndicatorProps
>((props, forwardedRef) => {
  const { controller, indicatorRef } = useProgressCircleContext(
    "ProgressCircleIndicator",
  );
  const merged = mergeProps(
    toReactProps(controller.getIndicatorProps()),
    props,
  );
  return (
    <circle
      {...merged}
      ref={(node) => {
        indicatorRef.current = node;
        assignRef(forwardedRef, node);
      }}
    />
  );
});

export const ProgressCircleLabel = forwardRef<
  HTMLSpanElement,
  ProgressCircleLabelProps
>(({ children, id, ...rest }, forwardedRef) => {
  const { controller, labelId, registerLabel } = useProgressCircleContext(
    "ProgressCircleLabel",
  );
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

export const ProgressCircleValueText = forwardRef<
  HTMLSpanElement,
  ProgressCircleValueTextProps
>(({ children, ...rest }, forwardedRef) => {
  const { controller } = useProgressCircleContext("ProgressCircleValueText");
  const vt = controller.getValueTextProps();
  const props = mergeProps(toReactProps(vt.props), rest);
  return (
    <span {...props} ref={forwardedRef}>
      {children ?? vt.text}
    </span>
  );
});

export const ProgressCircle = Object.assign(ProgressCircleRoot, {
  Ring: ProgressCircleRing,
  Track: ProgressCircleTrack,
  Indicator: ProgressCircleIndicator,
  Label: ProgressCircleLabel,
  ValueText: ProgressCircleValueText,
});
