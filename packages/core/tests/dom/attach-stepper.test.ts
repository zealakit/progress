import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createStepperController } from "../../dist/index.js";
import { attachStepper } from "../../dist/attach/index.js";

function buildStepperDom(ctrl: ReturnType<typeof createStepperController>): {
  root: HTMLElement;
  list: HTMLOListElement;
  triggers: HTMLButtonElement[];
  syncAttrs: () => void;
} {
  const root = document.createElement("div");
  const list = document.createElement("ol");
  root.appendChild(list);

  const triggers: HTMLButtonElement[] = [];
  const count = ctrl.getState().steps.length;
  for (let i = 0; i < count; i += 1) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = `Step ${i + 1}`;
    li.appendChild(btn);
    list.appendChild(li);
    triggers.push(btn);
  }

  const syncAttrs = (): void => {
    const apply = (el: Element, props: Record<string, unknown>): void => {
      for (const [k, v] of Object.entries(props)) {
        if (k === "style") continue;
        if (v === undefined || v === false) {
          el.removeAttribute(k);
        } else if (v === true) {
          el.setAttribute(k, "");
        } else {
          el.setAttribute(k, String(v));
        }
      }
    };
    apply(root, ctrl.getRootProps());
    apply(list, ctrl.getListProps());
    triggers.forEach((btn, i) => apply(btn, ctrl.getTriggerProps(i)));
  };

  syncAttrs();
  ctrl.store.subscribe(syncAttrs);
  return { root, list, triggers, syncAttrs };
}

describe("attachStepper DOM & roving focus", () => {
  it("navigates horizontally with arrows, skips disabled steps, and activates on Enter/Space", () => {
    const ctrl = createStepperController({
      steps: [{}, { disabled: true }, {}],
      linear: false,
    });
    const { root, list, triggers } = buildStepperDom(ctrl);
    document.body.appendChild(root);

    const handle = attachStepper({ root, list, controller: ctrl });
    triggers[0].focus();
    assert.equal(triggers[0].getAttribute("tabindex"), "0");

    triggers[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    // Skips disabled index 1 and focuses index 2 without changing activeStep.
    assert.equal(document.activeElement, triggers[2]);
    assert.equal(ctrl.getState().activeStep, 0);

    triggers[2].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    assert.equal(ctrl.getState().activeStep, 2);

    handle.destroy();
    root.remove();
  });

  it("focuses linear-locked triggers without activating them and isolates nested steppers", () => {
    const outerCtrl = createStepperController({
      steps: [{}, {}],
      linear: true,
    });
    const innerCtrl = createStepperController({
      steps: [{}, {}],
      linear: false,
    });
    const outer = buildStepperDom(outerCtrl);
    const inner = buildStepperDom(innerCtrl);
    outer.root.appendChild(inner.root);
    document.body.appendChild(outer.root);

    const outerHandle = attachStepper({
      root: outer.root,
      list: outer.list,
      controller: outerCtrl,
    });
    const innerHandle = attachStepper({
      root: inner.root,
      list: inner.list,
      controller: innerCtrl,
    });

    outer.triggers[0].focus();
    outer.triggers[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    assert.equal(document.activeElement, outer.triggers[1]);
    assert.equal(outer.triggers[1].getAttribute("aria-disabled"), "true");

    // Enter on linear-locked trigger does not advance outer stepper.
    outer.triggers[1].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    assert.equal(outerCtrl.getState().activeStep, 0);

    // Inner arrow key does not move outer focus.
    inner.triggers[0].focus();
    inner.triggers[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    assert.equal(document.activeElement, inner.triggers[1]);

    innerHandle.destroy();
    outerHandle.destroy();
    outer.root.remove();
  });

  it("tracks touch non-sticky hover and keyboard focus-visible modality", () => {
    const ctrl = createStepperController({ stepCount: 2, linear: false });
    const { root, list, triggers } = buildStepperDom(ctrl);
    document.body.appendChild(root);

    const handle = attachStepper({ root, list, controller: ctrl });
    triggers[0].dispatchEvent(
      new PointerEvent("pointerover", { pointerType: "touch", bubbles: true }),
    );
    assert.equal(triggers[0].hasAttribute("data-hovered"), false);

    triggers[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
    );
    triggers[0].focus();
    assert.equal(triggers[0].getAttribute("data-focus-visible"), "");

    handle.destroy();
    root.remove();
  });
});
