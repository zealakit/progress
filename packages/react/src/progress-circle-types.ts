import type { ProgressCircleOptions } from "@zealakit/progress";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ProgressCircleProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "value" | "defaultValue"
> &
  ProgressCircleOptions & {
    children?: ReactNode;
  };

export type ProgressCircleRingProps = ComponentPropsWithoutRef<"svg">;
export type ProgressCircleTrackProps = ComponentPropsWithoutRef<"circle">;
export type ProgressCircleIndicatorProps = ComponentPropsWithoutRef<"circle">;
export type ProgressCircleLabelProps = ComponentPropsWithoutRef<"span">;
export type ProgressCircleValueTextProps = ComponentPropsWithoutRef<"span">;
