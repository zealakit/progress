import type { Politeness } from "@zealakit/ui-engine";
import type { ProgressAnnounceConfig } from "../shared/announcer.js";
import {
  resolveRange,
  type ProgressStateValue,
  type ProgressValueSnapshot,
} from "../shared/progress-value.js";

export type ProgressBarOptions = {
  /** Controlled numeric value (`null` selects controlled indeterminate). `undefined` selects uncontrolled mode. */
  value?: number | null | undefined;
  /** Initial value in uncontrolled mode. Defaults to `min` (or `null` when `indeterminate: true`). */
  defaultValue?: number | null;
  /** Minimum bound. Defaults to `0`. Must be finite and `< max`. */
  min?: number;
  /** Maximum bound. Defaults to `100`. Must be finite and `> min`. */
  max?: number;
  /** Forces indeterminate mode regardless of `value`. Defaults to `false`. */
  indeterminate?: boolean;
  /** Optional explicit root id. */
  id?: string;
  /** Optional explicit id for `ProgressBarLabel` (`aria-labelledby`). */
  labelId?: string;
  /** Formats `aria-valuetext` and `ProgressBarValueText`. */
  getValueText?: (snapshot: ProgressValueSnapshot) => string;
  /** Called when uncontrolled/controller `setValue` or `reset` changes the value. */
  onValueChange?: (details: ProgressValueSnapshot) => void;
  /** Edge-triggered when transitioning into `"complete"`. */
  onComplete?: (details: ProgressValueSnapshot) => void;
  /** Called whenever `state` changes (`"loading" | "complete" | "indeterminate"`). */
  onStateChange?: (
    state: ProgressStateValue,
    details: ProgressValueSnapshot,
  ) => void;
  /** Opt-in milestone announcement config via `@zealakit/ui-engine` `announce()`. */
  announce?: ProgressAnnounceConfig;
  /** Live-region politeness when `announce` is active. Defaults to `"polite"`. */
  announcePoliteness?: Politeness;
};

export type ResolvedProgressBarOptions = {
  readonly min: number;
  readonly max: number;
  readonly indeterminate: boolean;
  readonly defaultValue: number | null;
  readonly id: string | undefined;
  readonly labelId: string | undefined;
  readonly getValueText:
    | ((snapshot: ProgressValueSnapshot) => string)
    | undefined;
  readonly announce: ProgressAnnounceConfig | undefined;
  readonly announcePoliteness: Politeness;
};

export function resolveProgressBarOptions(
  options: ProgressBarOptions = {},
): ResolvedProgressBarOptions {
  const { min, max } = resolveRange(options.min ?? 0, options.max ?? 100);
  const indeterminate = Boolean(options.indeterminate);
  const defaultValue =
    options.defaultValue !== undefined
      ? options.defaultValue
      : indeterminate
        ? null
        : min;

  return {
    min,
    max,
    indeterminate,
    defaultValue,
    id: options.id,
    labelId: options.labelId,
    getValueText: options.getValueText,
    announce: options.announce,
    announcePoliteness: options.announcePoliteness ?? "polite",
  };
}
