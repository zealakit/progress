import { createControllable } from "../store/controllable.js";
import { createStore, type Store } from "../store/store.js";
import {
  resolveProgressCircleOptions,
  type ProgressCircleOptions,
  type ResolvedProgressCircleOptions,
} from "./options.js";
import {
  getProgressCircleIndicatorProps,
  getProgressCircleLabelProps,
  getProgressCircleProps,
  getProgressCircleRingProps,
  getProgressCircleTrackProps,
  getProgressCircleValueTextProps,
} from "./prop-getters.js";
import { progressCircleReducer } from "./reducer.js";
import {
  createProgressCircleState,
  type ProgressCircleState,
} from "./state.js";

export type ProgressCircleController = {
  readonly store: Store<ProgressCircleState>;
  getSnapshot: () => ProgressCircleState;
  getOptions: () => ResolvedProgressCircleOptions;
  setValue: (next: number | null) => void;
  reset: () => void;
  sync: (nextOptions: ProgressCircleOptions) => void;
  getRootProps: (overrides?: {
    id?: string | undefined;
    labelId?: string | undefined;
  }) => Record<string, unknown>;
  getRingProps: () => Record<string, unknown>;
  getTrackProps: () => Record<string, unknown>;
  getIndicatorProps: () => Record<string, unknown>;
  getLabelProps: (labelId?: string) => Record<string, unknown>;
  getValueTextProps: () => {
    props: Record<string, unknown>;
    text: string;
  };
};

export function createProgressCircleController(
  initialOptions: ProgressCircleOptions = {},
): ProgressCircleController {
  let resolved = resolveProgressCircleOptions(initialOptions);
  let onValueChange = initialOptions.onValueChange;
  let onComplete = initialOptions.onComplete;
  let onStateChange = initialOptions.onStateChange;

  const controllable = createControllable<number | null>({
    value: initialOptions.value,
    defaultValue: resolved.defaultValue,
  });

  const store = createStore<ProgressCircleState>(
    createProgressCircleState(controllable.get(), resolved),
  );

  function commitTransition(
    event: Parameters<typeof progressCircleReducer>[1],
    rawValue: number | null | undefined,
    notifyValueChange: boolean,
  ): void {
    const prev = store.get();
    const transition = progressCircleReducer(
      prev,
      event,
      rawValue,
      resolved.indeterminate,
      resolved.size,
      resolved.strokeWidth,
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
        const nextSnapshot = progressCircleReducer(
          store.get(),
          { type: "SET_VALUE", value: next },
          next,
          resolved.indeterminate,
          resolved.size,
          resolved.strokeWidth,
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
        const nextSnapshot = progressCircleReducer(
          store.get(),
          { type: "RESET", defaultValue: target },
          target,
          resolved.indeterminate,
          resolved.size,
          resolved.strokeWidth,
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
      resolved = resolveProgressCircleOptions(nextOptions);
      controllable.sync(nextOptions.value);
      const currentRaw = controllable.get();
      commitTransition(
        { type: "SET_RANGE", min: resolved.min, max: resolved.max },
        currentRaw,
        false,
      );
    },
    getRootProps(overrides) {
      return getProgressCircleProps(store.get(), {
        id: overrides?.id ?? resolved.id,
        labelId: overrides?.labelId ?? resolved.labelId,
        getValueText: resolved.getValueText,
      });
    },
    getRingProps: () => getProgressCircleRingProps(store.get()),
    getTrackProps: () => getProgressCircleTrackProps(store.get()),
    getIndicatorProps: () => getProgressCircleIndicatorProps(store.get()),
    getLabelProps: (labelId) =>
      getProgressCircleLabelProps(labelId ?? resolved.labelId),
    getValueTextProps: () =>
      getProgressCircleValueTextProps(store.get(), resolved.getValueText),
  };
}
