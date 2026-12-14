import { createControllable } from "../store/controllable.js";
import { createStore, type Store } from "../store/store.js";
import {
  resolveStepperOptions,
  type ResolvedStepperOptions,
  type StepDescriptor,
  type StepperChangeDetails,
  type StepperOptions,
} from "./options.js";
import {
  canStepperNext,
  canStepperPrev,
  getAllStepStatuses,
  getNextTriggerProps,
  getPrevTriggerProps,
  getResetTriggerProps,
  getStepSnapshot,
  getStepperContentProps,
  getStepperDescriptionProps,
  getStepperIndicatorProps,
  getStepperListProps,
  getStepperProps,
  getStepperSeparatorProps,
  getStepperStepProps,
  getStepperTitleProps,
  getStepperTriggerProps,
  isStepperComplete,
} from "./prop-getters.js";
import { canGoToStep, stepperReducer, type StepperEvent } from "./reducer.js";
import { createStepperState, type StepperState } from "./state.js";
import {
  resolveSeparatorStatus,
  type SeparatorStatus,
  type StepStatus,
} from "./status.js";

export type StepperController = {
  readonly store: Store<StepperState>;
  getState: () => StepperState;
  getOptions: () => ResolvedStepperOptions;
  getChangeDetails: (previousStep?: number) => StepperChangeDetails;
  canGoTo: (index: number) => boolean;
  canNext: () => boolean;
  canPrev: () => boolean;
  isComplete: () => boolean;
  getStepStatus: (index: number) => StepStatus;
  getSeparatorStatus: (index: number) => SeparatorStatus;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  complete: () => void;
  reset: () => void;
  setStepCompleted: (index: number, completed: boolean) => void;
  setStepError: (index: number, error: boolean) => void;
  setStepDisabled: (index: number, disabled: boolean) => void;
  setSteps: (steps: readonly StepDescriptor[]) => void;
  dispatch: (event: StepperEvent) => void;
  sync: (nextOptions: StepperOptions) => void;
  getRootProps: (id?: string) => Record<string, unknown>;
  getListProps: () => Record<string, unknown>;
  getStepProps: (index: number) => Record<string, unknown>;
  getTriggerProps: (
    index: number,
    options?: {
      id?: string | undefined;
      controlsId?: string | undefined;
    },
  ) => Record<string, unknown>;
  getIndicatorProps: (index: number) => Record<string, unknown>;
  getTitleProps: (index: number, id?: string) => Record<string, unknown>;
  getDescriptionProps: (index: number, id?: string) => Record<string, unknown>;
  getSeparatorProps: (index: number) => Record<string, unknown>;
  getContentProps: (
    index: number,
    options?: {
      id?: string | undefined;
      labelledBy?: string | undefined;
    },
  ) => Record<string, unknown>;
  getNextTriggerProps: () => Record<string, unknown>;
  getPrevTriggerProps: () => Record<string, unknown>;
  getResetTriggerProps: () => Record<string, unknown>;
};

export function createStepperController(
  initialOptions: StepperOptions = {},
): StepperController {
  let resolved = resolveStepperOptions(initialOptions);
  let onActiveStepChange = initialOptions.onActiveStepChange;
  let onComplete = initialOptions.onComplete;
  let onReset = initialOptions.onReset;

  const initialState = createStepperState(resolved, initialOptions.activeStep);
  const controllable = createControllable<number>({
    value: initialOptions.activeStep,
    defaultValue: initialState.activeStep,
  });

  const store = createStore<StepperState>(initialState);

  function buildDetails(
    state: StepperState,
    previousStep: number,
  ): StepperChangeDetails {
    return {
      activeStep: state.activeStep,
      previousStep,
      isComplete: isStepperComplete(state),
      steps: state.steps.map((_, i) => getStepSnapshot(state, i)),
    };
  }

  function runEvent(event: StepperEvent): void {
    const prev = store.get();
    const transition = stepperReducer(prev, event);

    if (controllable.isControlled()) {
      const isProposal =
        event.type === "NEXT" ||
        event.type === "PREV" ||
        event.type === "GO_TO" ||
        event.type === "COMPLETE" ||
        event.type === "RESET";
      if (isProposal) {
        if (transition.didStepChange) {
          onActiveStepChange?.(
            transition.state.activeStep,
            buildDetails(transition.state, prev.activeStep),
          );
        }
        if (transition.didComplete) {
          onComplete?.(buildDetails(transition.state, prev.activeStep));
        }
        if (event.type === "RESET") {
          onReset?.();
        }
        return;
      }
      store.set({
        ...transition.state,
        activeStep: prev.activeStep,
      });
      return;
    }

    store.set(transition.state);
    if (transition.didStepChange) {
      controllable.setSilently(transition.state.activeStep);
      onActiveStepChange?.(
        transition.state.activeStep,
        buildDetails(transition.state, prev.activeStep),
      );
    }
    if (transition.didComplete) {
      onComplete?.(buildDetails(transition.state, prev.activeStep));
    }
    if (event.type === "RESET") {
      onReset?.();
    }
  }

  return {
    store,
    getState: () => store.get(),
    getOptions: () => resolved,
    getChangeDetails: (previousStep = store.get().activeStep) =>
      buildDetails(store.get(), previousStep),
    canGoTo: (index) => canGoToStep(store.get(), index),
    canNext: () => canStepperNext(store.get()),
    canPrev: () => canStepperPrev(store.get()),
    isComplete: () => isStepperComplete(store.get()),
    getStepStatus: (index) => getStepSnapshot(store.get(), index).status,
    getSeparatorStatus: (index) =>
      resolveSeparatorStatus(index, getAllStepStatuses(store.get())),
    next: () => runEvent({ type: "NEXT" }),
    prev: () => runEvent({ type: "PREV" }),
    goTo: (index) => runEvent({ type: "GO_TO", index }),
    complete: () => runEvent({ type: "COMPLETE" }),
    reset: () =>
      runEvent({
        type: "RESET",
        initialSteps: resolved.steps,
        defaultActiveStep: resolved.defaultActiveStep,
      }),
    setStepCompleted: (index, completed) =>
      runEvent({ type: "SET_STEP_COMPLETED", index, completed }),
    setStepError: (index, error) =>
      runEvent({ type: "SET_STEP_ERROR", index, error }),
    setStepDisabled: (index, disabled) =>
      runEvent({ type: "SET_STEP_DISABLED", index, disabled }),
    setSteps(steps) {
      const prev = store.get();
      const transition = stepperReducer(prev, {
        type: "SYNC_OPTIONS",
        steps,
        linear: prev.linear,
        completeOnNext: prev.completeOnNext,
        orientation: prev.orientation,
        disabled: prev.disabled,
        controlledActiveStep: controllable.isControlled()
          ? controllable.get()
          : undefined,
      });
      store.set(transition.state);
    },
    dispatch: (event) => runEvent(event),
    sync(nextOptions) {
      onActiveStepChange = nextOptions.onActiveStepChange;
      onComplete = nextOptions.onComplete;
      onReset = nextOptions.onReset;
      resolved = resolveStepperOptions(nextOptions);
      controllable.sync(nextOptions.activeStep);

      const hasExplicitSteps =
        nextOptions.steps !== undefined || nextOptions.stepCount !== undefined;
      const prev = store.get();
      const transition = stepperReducer(prev, {
        type: "SYNC_OPTIONS",
        steps: hasExplicitSteps ? resolved.steps : undefined,
        linear: resolved.linear,
        completeOnNext: resolved.completeOnNext,
        orientation: resolved.orientation,
        disabled: resolved.disabled,
        controlledActiveStep: controllable.isControlled()
          ? controllable.get()
          : undefined,
      });
      store.set(transition.state);
    },
    getRootProps: (id) => getStepperProps(store.get(), id),
    getListProps: () => getStepperListProps(store.get()),
    getStepProps: (index) => getStepperStepProps(store.get(), index),
    getTriggerProps: (index, options) =>
      getStepperTriggerProps(store.get(), index, {
        ...options,
        rovingFocus: resolved.rovingFocus,
      }),
    getIndicatorProps: (index) => getStepperIndicatorProps(store.get(), index),
    getTitleProps: (index, id) => getStepperTitleProps(store.get(), index, id),
    getDescriptionProps: (index, id) =>
      getStepperDescriptionProps(store.get(), index, id),
    getSeparatorProps: (index) => getStepperSeparatorProps(store.get(), index),
    getContentProps: (index, options) =>
      getStepperContentProps(store.get(), index, options),
    getNextTriggerProps: () => getNextTriggerProps(store.get()),
    getPrevTriggerProps: () => getPrevTriggerProps(store.get()),
    getResetTriggerProps: () => getResetTriggerProps(store.get()),
  };
}
