import type { ProgressValueSnapshot } from "../shared/progress-value.js";
import { createControllable } from "../store/controllable.js";
import { createStore, type Store } from "../store/store.js";
import {
  resolveProgressBarOptions,
  type ProgressBarOptions,
  type ResolvedProgressBarOptions,
} from "./options.js";
import {
  getProgressBarIndicatorProps,
  getProgressBarLabelProps,
  getProgressBarProps,
  getProgressBarTrackProps,
  getProgressBarValueTextProps,
} from "./prop-getters.js";
import { progressBarReducer } from "./reducer.js";
import { createProgressBarState, type ProgressBarState } from "./state.js";

export type ProgressBarController = {
  readonly store: Store<ProgressBarState>;
  getSnapshot: () => ProgressValueSnapshot;
  getOptions: () => ResolvedProgressBarOptions;
  setValue: (next: number | null) => void;
  reset: () => void;
  sync: (nextOptions: ProgressBarOptions) => void;
  getRootProps: (overrides?: {
    id?: string | undefined;
    labelId?: string | undefined;
  }) => Record<string, unknown>;
  getTrackProps: () => Record<string, unknown>;
  getIndicatorProps: () => Record<string, unknown>;
  getLabelProps: (labelId?: string) => Record<string, unknown>;
  getValueTextProps: () => {
    props: Record<string, unknown>;
    text: string;
  };
};

export function createProgressBarController(
  initialOptions: ProgressBarOptions = {},
): ProgressBarController {
  let resolved = resolveProgressBarOptions(initialOptions);
  let onValueChange = initialOptions.onValueChange;
  let onComplete = initialOptions.onComplete;
  let onStateChange = initialOptions.onStateChange;

  const controllable = createControllable<number | null>({
    value: initialOptions.value,
    defaultValue: resolved.defaultValue,
  });

  const store = createStore<ProgressBarState>(
    createProgressBarState(controllable.get(), resolved),
  );

  function commitTransition(
    event: Parameters<typeof progressBarReducer>[1],
    rawValue: number | null | undefined,
    notifyValueChange: boolean,
  ): void {
    const prev = store.get();
    const transition = progressBarReducer(
      prev,
      event,
      rawValue,
      resolved.indeterminate,
    );
    store.set(transition.state);
    if (notifyValueChange && !Object.is(prev.value, transition.state.value)) {
      onValueChange?.(transition.state);
    }
    if (transition.didStateChange) {
      onStateChange?.(transition.state.state, transition.state);
    }
    if (transition.didComplete) {
      onComplete?.(transition.state);
    }
  }

  return {
    store,
    getSnapshot: () => store.get(),
    getOptions: () => resolved,
    setValue(next) {
      if (controllable.isControlled()) {
        const nextSnapshot = progressBarReducer(
          store.get(),
          { type: "SET_VALUE", value: next },
          next,
          resolved.indeterminate,
        ).state;
        if (!Object.is(store.get().value, nextSnapshot.value)) {
          onValueChange?.(nextSnapshot);
        }
        return;
      }
      controllable.set(next);
      commitTransition({ type: "SET_VALUE", value: next }, next, true);
    },
    reset() {
      const target = resolved.defaultValue;
      if (controllable.isControlled()) {
        const nextSnapshot = progressBarReducer(
          store.get(),
          { type: "RESET", defaultValue: target },
          target,
          resolved.indeterminate,
        ).state;
        if (!Object.is(store.get().value, nextSnapshot.value)) {
          onValueChange?.(nextSnapshot);
        }
        return;
      }
      controllable.set(target);
      commitTransition({ type: "RESET", defaultValue: target }, target, true);
    },
    sync(nextOptions) {
      onValueChange = nextOptions.onValueChange;
      onComplete = nextOptions.onComplete;
      onStateChange = nextOptions.onStateChange;
      resolved = resolveProgressBarOptions(nextOptions);
      controllable.sync(nextOptions.value);
      const currentRaw = controllable.get();
      commitTransition(
        { type: "SET_RANGE", min: resolved.min, max: resolved.max },
        currentRaw,
        false,
      );
    },
    getRootProps(overrides) {
      return getProgressBarProps(store.get(), {
        id: overrides?.id ?? resolved.id,
        labelId: overrides?.labelId ?? resolved.labelId,
        getValueText: resolved.getValueText,
      });
    },
    getTrackProps: () => getProgressBarTrackProps(store.get()),
    getIndicatorProps: () => getProgressBarIndicatorProps(store.get()),
    getLabelProps: (labelId) =>
      getProgressBarLabelProps(labelId ?? resolved.labelId),
    getValueTextProps: () =>
      getProgressBarValueTextProps(store.get(), resolved.getValueText),
  };
}
