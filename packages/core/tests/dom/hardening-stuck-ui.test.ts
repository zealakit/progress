import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clearAnnouncements } from "@zealakit/ui-engine";
import {
  createProgressBarController,
  createProgressCircleController,
  createStepperController,
} from "../../dist/index.js";
import {
  attachProgressBar,
  attachProgressCircle,
  attachStepper,
} from "../../dist/attach/index.js";

function mountStepper(ctrl: ReturnType<typeof createStepperController>) {
  const root = document.createElement("div");
  const list = document.createElement("ol");
  root.appendChild(list);
  const triggers: HTMLButtonElement[] = [];
  for (let i = 0; i < ctrl.getState().steps.length; i += 1) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = `Step ${i + 1}`;
    li.appendChild(btn);
    list.appendChild(li);
    triggers.push(btn);
  }
  const sync = (): void => {
    const apply = (el: Element, props: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(props)) {
        if (k === "style") continue;
        if (v === undefined || v === false) {
          el.removeAttribute(k);
          if (k === "disabled" && el instanceof HTMLButtonElement) {
            el.disabled = false;
          }
        } else if (v === true) {
          el.setAttribute(k, "");
          if (k === "disabled" && el instanceof HTMLButtonElement) {
            el.disabled = true;
          }
        } else {
          el.setAttribute(k, String(v));
        }
      }
    };
    apply(root, ctrl.getRootProps());
    apply(list, ctrl.getListProps());
    triggers.forEach((btn, i) => apply(btn, ctrl.getTriggerProps(i)));
  };
  sync();
  const unsub = ctrl.store.subscribe(sync);
  return { root, list, triggers, unsub };
}

describe("TEST-PR-STUCK — Core Stuck-UI Regression Suite", () => {
  it("TEST-PR-STUCK-01: recovers cleanly from NaN and null indeterminate transitions", () => {
    const barRoot = document.createElement("div");
    barRoot.setAttribute("aria-label", "Upload");
    const barCtrl = createProgressBarController({ defaultValue: 50 });
    const detachBar = attachProgressBar({ root: barRoot, controller: barCtrl });

    const circleRoot = document.createElement("div");
    circleRoot.setAttribute("aria-label", "Sync");
    const circleCtrl = createProgressCircleController({ defaultValue: 50 });
    const detachCircle = attachProgressCircle({
      root: circleRoot,
      controller: circleCtrl,
    });

    for (const next of [Number.NaN, 75, null, 100, 20]) {
      barCtrl.setValue(next);
      circleCtrl.setValue(next);
      const isIndet = next === null || Number.isNaN(next);
      assert.equal(barCtrl.getSnapshot().isIndeterminate, isIndet);
      assert.equal(circleCtrl.getSnapshot().isIndeterminate, isIndet);
      assert.equal(
        barRoot.style.getPropertyValue("--progress-percentage").includes("NaN"),
        false,
      );
      if (isIndet) {
        assert.equal(
          circleRoot.style.getPropertyValue("--progress-circle-dashoffset"),
          "",
        );
      } else {
        assert.notEqual(
          circleRoot.style.getPropertyValue("--progress-circle-dashoffset"),
          "",
        );
      }
    }

    assert.equal(barCtrl.getSnapshot().percentage, 20);
    assert.equal(circleCtrl.getSnapshot().percentage, 20);
    detachBar();
    detachCircle();
  });

  it("TEST-PR-STUCK-02: re-arms onComplete and milestone announcements after drop or reset", async () => {
    clearAnnouncements();
    let completes = 0;
    const root = document.createElement("div");
    root.setAttribute("aria-label", "Export");
    const ctrl = createProgressBarController({
      defaultValue: 0,
      announce: true,
      onComplete: () => {
        completes += 1;
      },
    });
    const detach = attachProgressBar({ root, controller: ctrl });

    ctrl.setValue(100);
    ctrl.setValue(120);
    ctrl.setValue(100);
    assert.equal(completes, 1);

    ctrl.setValue(40);
    ctrl.setValue(100);
    assert.equal(completes, 2);

    ctrl.reset();
    ctrl.setValue(100);
    assert.equal(completes, 3);
    await new Promise((r) => setTimeout(r, 20));
    detach();
    clearAnnouncements();
  });

  it("TEST-PR-STUCK-03: clears pressed on pointercancel/contextmenu/blur and ignores touch hover", () => {
    const ctrl = createStepperController({ stepCount: 2, linear: false });
    const { root, list, triggers, unsub } = mountStepper(ctrl);
    document.body.appendChild(root);
    const handle = attachStepper({ root, list, controller: ctrl });

    triggers[0].dispatchEvent(
      new PointerEvent("pointerover", { pointerType: "touch", bubbles: true }),
    );
    assert.equal(triggers[0].hasAttribute("data-hovered"), false);

    triggers[1].dispatchEvent(
      new PointerEvent("pointerdown", {
        button: 0,
        isPrimary: true,
        bubbles: true,
      }),
    );
    assert.equal(triggers[1].getAttribute("data-pressed"), "");

    triggers[1].dispatchEvent(
      new PointerEvent("pointercancel", { bubbles: true }),
    );
    assert.equal(triggers[1].hasAttribute("data-pressed"), false);

    triggers[1].dispatchEvent(
      new PointerEvent("pointerdown", {
        button: 0,
        isPrimary: true,
        bubbles: true,
      }),
    );
    triggers[1].dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
    assert.equal(triggers[1].hasAttribute("data-pressed"), false);

    // Space hold followed by blur before keyup must not phantom-activate.
    triggers[1].focus();
    triggers[1].dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true }),
    );
    assert.equal(triggers[1].getAttribute("data-pressed"), "");
    triggers[1].dispatchEvent(
      new FocusEvent("focusout", { relatedTarget: null, bubbles: true }),
    );
    assert.equal(triggers[1].hasAttribute("data-pressed"), false);
    triggers[1].dispatchEvent(
      new KeyboardEvent("keyup", { key: " ", bubbles: true }),
    );
    assert.equal(ctrl.getState().activeStep, 0);

    handle.destroy();
    unsub();
    root.remove();
  });

  it("TEST-PR-STUCK-04: recovers keyboard reachability after disabling/re-enabling steps", () => {
    const ctrl = createStepperController({ stepCount: 3, linear: false });
    const { root, list, triggers, unsub } = mountStepper(ctrl);
    document.body.appendChild(root);
    const handle = attachStepper({ root, list, controller: ctrl });

    triggers[0].focus();
    ctrl.setStepDisabled(0, true);
    handle.refresh();
    assert.equal(triggers[1].getAttribute("tabindex"), "0");

    ctrl.setStepDisabled(1, true);
    ctrl.setStepDisabled(2, true);
    handle.refresh();
    assert.equal(triggers[0].getAttribute("tabindex"), "-1");
    assert.equal(triggers[1].getAttribute("tabindex"), "-1");
    assert.equal(triggers[2].getAttribute("tabindex"), "-1");

    // Re-enable step 2: must immediately regain tabindex="0".
    ctrl.setStepDisabled(2, false);
    handle.refresh();
    assert.equal(triggers[2].getAttribute("tabindex"), "0");

    handle.destroy();
    unsub();
    root.remove();
  });

  it("TEST-PR-STUCK-05: linear error blocks next() while allowing prev() and unblocks when cleared", () => {
    const ctrl = createStepperController({ stepCount: 3, linear: true });
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 1);

    ctrl.setStepError(1, true);
    ctrl.next();
    ctrl.goTo(2);
    assert.equal(ctrl.getState().activeStep, 1);

    ctrl.prev();
    assert.equal(ctrl.getState().activeStep, 0);
    ctrl.goTo(1);
    assert.equal(ctrl.getState().activeStep, 1);

    ctrl.setStepError(1, false);
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 2);
  });

  it("TEST-PR-STUCK-06: completion sentinel allows prev() skipping trailing disabled steps and reset()", () => {
    const ctrl = createStepperController({
      steps: [{}, {}, { disabled: true }],
      linear: true,
    });
    ctrl.next();
    ctrl.next();
    assert.equal(ctrl.getState().activeStep, 3);
    assert.equal(ctrl.isComplete(), true);
    assert.equal(ctrl.canNext(), false);

    ctrl.prev();
    assert.equal(ctrl.getState().activeStep, 1);
    ctrl.reset();
    assert.equal(ctrl.getState().activeStep, 0);
  });

  it("TEST-PR-STUCK-07: prevents double-advance and key-repeat oscillation", () => {
    let changes = 0;
    const ctrl = createStepperController({
      stepCount: 3,
      linear: false,
      onActiveStepChange: () => {
        changes += 1;
      },
    });
    const { root, list, triggers, unsub } = mountStepper(ctrl);
    document.body.appendChild(root);
    const handle = attachStepper({ root, list, controller: ctrl });

    triggers[2].focus();
    for (let i = 0; i < 5; i += 1) {
      triggers[2].dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          repeat: i > 0,
          bubbles: true,
        }),
      );
    }
    assert.equal(ctrl.getState().activeStep, 2);
    assert.equal(changes, 1);

    handle.destroy();
    unsub();
    root.remove();
  });

  it("TEST-PR-STUCK-08: isolates nested stepper inside form without submitting form", () => {
    const form = document.createElement("form");
    let submitted = false;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
    });

    const outerCtrl = createStepperController({ stepCount: 2, linear: false });
    const innerCtrl = createStepperController({ stepCount: 2, linear: false });
    const outer = mountStepper(outerCtrl);
    const inner = mountStepper(innerCtrl);
    outer.root.appendChild(inner.root);
    form.appendChild(outer.root);
    document.body.appendChild(form);

    const hOuter = attachStepper({
      root: outer.root,
      list: outer.list,
      controller: outerCtrl,
    });
    const hInner = attachStepper({
      root: inner.root,
      list: inner.list,
      controller: innerCtrl,
    });

    inner.triggers[0].focus();
    inner.triggers[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    inner.triggers[1].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    assert.equal(innerCtrl.getState().activeStep, 1);
    assert.equal(outerCtrl.getState().activeStep, 0);
    assert.equal(submitted, false);

    hInner.destroy();
    hOuter.destroy();
    inner.unsub();
    outer.unsub();
    form.remove();
  });
});
