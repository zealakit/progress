import {
  ATTR_SLOT,
  PROGRESS_SLOTS,
  createStepperController,
  type StepDescriptor,
  type StepperController,
  type StepperOptions,
} from "@zealakit/progress";
import { attachStepper } from "@zealakit/progress/attach";
import {
  ensureElementId,
  parseBoolAttr,
  parseNumberAttr,
  parseStringAttr,
  syncElementProps,
} from "./dom.js";

export type StepperInstance = {
  readonly root: HTMLElement;
  readonly controller: StepperController;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  reset: () => void;
  refresh: () => void;
  update: (nextOptions: StepperOptions) => void;
  destroy: () => void;
};

function ownedBy(root: HTMLElement, el: Element): boolean {
  const closestStepper = el.closest(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepper}"], [data-stepper]`,
  );
  return closestStepper === null || closestStepper === root;
}

function queryOwned(root: HTMLElement, slot: string): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(`[${ATTR_SLOT}="${slot}"]`),
  ).filter((el) => ownedBy(root, el));
}

function readDeclarativeOptions(root: HTMLElement): StepperOptions {
  const defaultActiveStep = parseNumberAttr(root, "data-default-active-step");
  const linear = parseBoolAttr(root, "data-linear");
  const completeOnNext = parseBoolAttr(root, "data-complete-on-next");
  const orientation = parseStringAttr<"horizontal" | "vertical">(
    root,
    "data-orientation",
  );
  const wrap = parseBoolAttr(root, "data-wrap");
  const dir = parseStringAttr<"ltr" | "rtl" | "auto">(root, "data-dir");
  const disabled = parseBoolAttr(root, "data-disabled");

  return {
    ...(defaultActiveStep !== undefined ? { defaultActiveStep } : {}),
    ...(linear !== undefined ? { linear } : {}),
    ...(completeOnNext !== undefined ? { completeOnNext } : {}),
    ...(orientation !== undefined ? { orientation } : {}),
    ...(wrap !== undefined ? { wrap } : {}),
    ...(dir !== undefined ? { dir } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
  };
}

function readStepDescriptors(root: HTMLElement): StepDescriptor[] {
  const stepEls = queryOwned(root, PROGRESS_SLOTS.stepperStep);
  return stepEls.map((el) => ({
    ...(el.id ? { id: el.id } : {}),
    disabled: parseBoolAttr(el, "data-disabled") ?? el.hasAttribute("disabled"),
    optional: parseBoolAttr(el, "data-optional") ?? false,
    error: parseBoolAttr(el, "data-error") ?? false,
    completed: parseBoolAttr(el, "data-completed") ?? false,
  }));
}

export function initStepper(
  root: HTMLElement,
  options: StepperOptions = {},
): StepperInstance {
  const baseOptions = readDeclarativeOptions(root);
  const initialSteps =
    options.steps ??
    (options.stepCount !== undefined ? undefined : readStepDescriptors(root));

  const mergedOptions: StepperOptions = {
    ...baseOptions,
    ...options,
    ...(initialSteps !== undefined ? { steps: initialSteps } : {}),
  };

  const controller = createStepperController(mergedOptions);
  const listEl = queryOwned(root, PROGRESS_SLOTS.stepperList)[0] ?? null;

  const syncDom = (): void => {
    syncElementProps(root, controller.getRootProps());
    if (listEl) {
      syncElementProps(listEl, controller.getListProps());
    }

    const steps = queryOwned(root, PROGRESS_SLOTS.stepperStep);
    const triggers = queryOwned(root, PROGRESS_SLOTS.stepperTrigger);
    const indicators = queryOwned(root, PROGRESS_SLOTS.stepperIndicator);
    const titles = queryOwned(root, PROGRESS_SLOTS.stepperTitle);
    const descriptions = queryOwned(root, PROGRESS_SLOTS.stepperDescription);
    const separators = queryOwned(root, PROGRESS_SLOTS.stepperSeparator);
    const contents = queryOwned(root, PROGRESS_SLOTS.stepperContent);

    steps.forEach((el, i) => syncElementProps(el, controller.getStepProps(i)));
    titles.forEach((el, i) => {
      const id = ensureElementId(el, "stepper-title");
      syncElementProps(el, controller.getTitleProps(i, id));
    });
    descriptions.forEach((el, i) =>
      syncElementProps(el, controller.getDescriptionProps(i)),
    );
    contents.forEach((el, i) => {
      const id = ensureElementId(el, "stepper-content");
      const titleId = titles[i]?.id;
      syncElementProps(
        el,
        controller.getContentProps(i, { id, labelledBy: titleId }),
      );
    });
    triggers.forEach((el, i) => {
      const controlsId = contents[i]?.id;
      syncElementProps(el, controller.getTriggerProps(i, { controlsId }));
    });
    indicators.forEach((el, i) =>
      syncElementProps(el, controller.getIndicatorProps(i)),
    );
    separators.forEach((el, i) =>
      syncElementProps(el, controller.getSeparatorProps(i)),
    );

    for (const btn of queryOwned(root, PROGRESS_SLOTS.stepperNextTrigger)) {
      syncElementProps(btn, controller.getNextTriggerProps());
    }
    for (const btn of queryOwned(root, PROGRESS_SLOTS.stepperPrevTrigger)) {
      syncElementProps(btn, controller.getPrevTriggerProps());
    }
    for (const btn of queryOwned(root, PROGRESS_SLOTS.stepperResetTrigger)) {
      syncElementProps(btn, controller.getResetTriggerProps());
    }
  };

  syncDom();
  const unsub = controller.store.subscribe(syncDom);
  const attachHandle = attachStepper({ root, list: listEl, controller });

  let currentOptions = mergedOptions;
  return {
    root,
    controller,
    next: () => controller.next(),
    prev: () => controller.prev(),
    goTo: (index) => controller.goTo(index),
    reset: () => controller.reset(),
    refresh() {
      controller.setSteps(readStepDescriptors(root));
      attachHandle.refresh();
    },
    update(nextOptions) {
      currentOptions = { ...currentOptions, ...nextOptions };
      controller.sync(currentOptions);
      attachHandle.refresh();
    },
    destroy() {
      attachHandle.destroy();
      unsub();
    },
  };
}
