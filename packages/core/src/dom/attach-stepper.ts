import {
  announce,
  getModality,
  subscribeModality,
  type Cleanup,
} from "@zealakit/ui-engine";
import {
  createRovingFocus,
  isImeComposing,
  type RovingFocusHandle,
} from "@zealakit/ui-engine/keyboard";
import { isPrimaryPointer } from "@zealakit/ui-engine/pointer";
import { ATTR_SLOT, PROGRESS_SLOTS } from "../attributes/names.js";
import type { StepperController } from "../stepper/controller.js";
import type { StepperChangeDetails } from "../stepper/options.js";
import { compareDomOrder } from "./dom-order.js";

export type AttachStepperOptions = {
  root: HTMLElement;
  list?: HTMLElement | null;
  controller: StepperController;
};

export type AttachStepperHandle = {
  refresh: () => void;
  destroy: () => void;
};

function isOwnedElement(
  root: HTMLElement,
  target: EventTarget | null,
): target is Element {
  if (!(target instanceof Element)) {
    return false;
  }
  return target.closest(`[${ATTR_SLOT}="${PROGRESS_SLOTS.stepper}"]`) === root;
}

function getOwnedTriggers(
  root: HTMLElement,
  container: HTMLElement,
): HTMLElement[] {
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    ),
  ).filter((el) => isOwnedElement(root, el));
  return nodes.sort(compareDomOrder);
}

function readTriggerIndex(el: HTMLElement): number {
  const raw = el.getAttribute("data-step-index");
  if (raw === null) {
    return -1;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) ? parsed : -1;
}

export function attachStepper(
  options: AttachStepperOptions,
): AttachStepperHandle {
  const { root, controller } = options;
  const listEl =
    options.list ??
    root.querySelector<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperList}"]`,
    ) ??
    root;

  let roving: RovingFocusHandle | null = null;
  let destroyed = false;
  let lastOrientation = controller.getState().orientation;
  let lastRovingEnabled = controller.getOptions().rovingFocus;
  let lastWrap = controller.getOptions().wrap;
  let lastDir = controller.getOptions().dir;
  let lastStep = controller.getState().activeStep;
  let lastComplete = controller.isComplete();
  let spacePressedIndex = -1;

  const setupRoving = (): void => {
    roving?.destroy();
    roving = null;
    const opts = controller.getOptions();
    const state = controller.getState();
    lastOrientation = state.orientation;
    lastRovingEnabled = opts.rovingFocus;
    lastWrap = opts.wrap;
    lastDir = opts.dir;

    if (!opts.rovingFocus) {
      return;
    }

    roving = createRovingFocus({
      container: listEl,
      orientation: state.orientation,
      wrap: opts.wrap,
      dir: opts.dir,
      homeEnd: true,
      items: () => getOwnedTriggers(root, listEl),
      isDisabled: (el) =>
        el.hasAttribute("disabled") || el.hasAttribute("data-disabled"),
    });
    roving.refresh();
  };

  setupRoving();

  const onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target;
    if (!isOwnedElement(root, target)) {
      return;
    }
    const trigger = target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (!trigger || !isOwnedElement(root, trigger)) {
      return;
    }
    if (isImeComposing(event) || event.repeat) {
      return;
    }

    const index = readTriggerIndex(trigger);
    if (index < 0) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      controller.goTo(index);
      return;
    }

    if (event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      spacePressedIndex = index;
      controller.dispatch({ type: "PRESS", index });
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    if (event.key !== " " || spacePressedIndex === -1) {
      return;
    }
    const target = event.target;
    if (!isOwnedElement(root, target)) {
      spacePressedIndex = -1;
      controller.dispatch({ type: "PRESS", index: -1 });
      return;
    }
    const trigger = target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    const index = trigger ? readTriggerIndex(trigger) : -1;
    const pressedIndex = spacePressedIndex;
    spacePressedIndex = -1;
    controller.dispatch({ type: "PRESS", index: -1 });
    if (index === pressedIndex && index >= 0 && !isImeComposing(event)) {
      event.preventDefault();
      event.stopPropagation();
      controller.goTo(index);
    }
  };

  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || !isOwnedElement(root, event.target)) {
      return;
    }
    const trigger = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (trigger && isOwnedElement(root, trigger)) {
      const index = readTriggerIndex(trigger);
      if (index >= 0) {
        event.stopPropagation();
        controller.goTo(index);
      }
      return;
    }
    const nextBtn = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperNextTrigger}"]`,
    );
    if (nextBtn && isOwnedElement(root, nextBtn)) {
      event.stopPropagation();
      controller.next();
      return;
    }
    const prevBtn = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperPrevTrigger}"]`,
    );
    if (prevBtn && isOwnedElement(root, prevBtn)) {
      event.stopPropagation();
      controller.prev();
      return;
    }
    const resetBtn = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperResetTrigger}"]`,
    );
    if (resetBtn && isOwnedElement(root, resetBtn)) {
      event.stopPropagation();
      controller.reset();
    }
  };

  const onPointerOver = (event: PointerEvent): void => {
    if (event.pointerType === "touch" || !isOwnedElement(root, event.target)) {
      return;
    }
    const trigger = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (trigger && isOwnedElement(root, trigger)) {
      const index = readTriggerIndex(trigger);
      if (index >= 0) {
        controller.dispatch({ type: "HOVER", index });
      }
    }
  };

  const onPointerOut = (event: PointerEvent): void => {
    if (!isOwnedElement(root, event.target)) {
      return;
    }
    const trigger = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (trigger && !trigger.contains(event.relatedTarget as Node | null)) {
      controller.dispatch({ type: "HOVER", index: -1 });
    }
  };

  const clearPress = (): void => {
    if (typeof window !== "undefined") {
      window.removeEventListener("pointerup", clearPress);
      window.removeEventListener("pointercancel", clearPress);
    }
    if (destroyed) {
      return;
    }
    spacePressedIndex = -1;
    controller.dispatch({ type: "PRESS", index: -1 });
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (!isPrimaryPointer(event) || !isOwnedElement(root, event.target)) {
      return;
    }
    const trigger = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (trigger && isOwnedElement(root, trigger)) {
      const index = readTriggerIndex(trigger);
      if (index >= 0) {
        if (typeof window !== "undefined") {
          window.addEventListener("pointerup", clearPress, { once: true });
          window.addEventListener("pointercancel", clearPress, { once: true });
        }
        controller.dispatch({ type: "PRESS", index });
      }
    }
  };

  const onFocusIn = (event: FocusEvent): void => {
    if (!isOwnedElement(root, event.target)) {
      return;
    }
    const trigger = event.target.closest<HTMLElement>(
      `[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`,
    );
    if (trigger && isOwnedElement(root, trigger)) {
      const index = readTriggerIndex(trigger);
      if (index >= 0) {
        controller.dispatch({
          type: "FOCUS",
          index,
          focusVisible: getModality() === "keyboard",
        });
      }
    }
  };

  const onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    const nextTrigger =
      next instanceof Element && isOwnedElement(root, next)
        ? next.closest(`[${ATTR_SLOT}="${PROGRESS_SLOTS.stepperTrigger}"]`)
        : null;
    if (!nextTrigger) {
      spacePressedIndex = -1;
      controller.dispatch({ type: "BLUR" });
    }
  };

  const unsubModality: Cleanup = subscribeModality((modality) => {
    const { focusedIndex } = controller.getState();
    if (focusedIndex >= 0) {
      controller.dispatch({
        type: "FOCUS",
        index: focusedIndex,
        focusVisible: modality === "keyboard",
      });
    }
  });

  const emitAnnouncement = (details: StepperChangeDetails): void => {
    const opts = controller.getOptions();
    if (!opts.announce) {
      return;
    }
    const message =
      typeof opts.announce === "function"
        ? opts.announce(details)
        : details.isComplete
          ? "All steps complete"
          : `Step ${details.activeStep + 1} of ${details.steps.length}`;
    if (typeof message === "string" && message.trim() !== "") {
      announce(message, { politeness: opts.announcePoliteness });
    }
  };

  const unsubStore = controller.store.subscribe((state) => {
    if (destroyed) {
      return;
    }
    const opts = controller.getOptions();
    if (
      state.orientation !== lastOrientation ||
      opts.rovingFocus !== lastRovingEnabled ||
      opts.wrap !== lastWrap ||
      opts.dir !== lastDir
    ) {
      setupRoving();
    }
    const isComplete = controller.isComplete();
    if (state.activeStep !== lastStep || isComplete !== lastComplete) {
      const prev = lastStep;
      lastStep = state.activeStep;
      lastComplete = isComplete;
      if (opts.announce) {
        emitAnnouncement(controller.getChangeDetails(prev));
      }
    }
  });

  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("keyup", onKeyUp);
  root.addEventListener("click", onClick);
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerout", onPointerOut);
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointerup", clearPress);
  root.addEventListener("pointercancel", clearPress);
  root.addEventListener("contextmenu", clearPress);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);

  return {
    refresh() {
      if (!destroyed) {
        roving?.refresh();
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pointerup", clearPress);
        window.removeEventListener("pointercancel", clearPress);
      }
      destroyed = true;
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("keyup", onKeyUp);
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerout", onPointerOut);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerup", clearPress);
      root.removeEventListener("pointercancel", clearPress);
      root.removeEventListener("contextmenu", clearPress);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      unsubModality();
      unsubStore();
      roving?.destroy();
      roving = null;
    },
  };
}
