import type { ProgressBarOptions } from "@zealakit/progress";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ProgressBarProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "value" | "defaultValue"
> &
  ProgressBarOptions & {
    children?: ReactNode;
  };

export type ProgressBarTrackProps = ComponentPropsWithoutRef<"div">;
export type ProgressBarIndicatorProps = ComponentPropsWithoutRef<"div">;
export type ProgressBarLabelProps = ComponentPropsWithoutRef<"span">;
export type ProgressBarValueTextProps = ComponentPropsWithoutRef<"span">;
