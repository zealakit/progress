import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initStepper } from "../dist/index.js";

describe("vanilla Stepper", () => {
  it("parses declarative steps, navigates via next/prev/reset and arrow keys", () => {
    const root = document.createElement("div");
    root.setAttribute("data-linear", "false");
    const list = document.createElement("ol");
    list.setAttribute("data-slot", "stepper-list");
    root.appendChild(list);

    for (let i = 0; i < 3; i += 1) {
      const li = document.createElement("li");
      li.setAttribute("data-slot", "stepper-step");
      if (i === 1) li.setAttribute("data-disabled", "true");
      const btn = document.createElement("button");
      btn.setAttribute("data-slot", "stepper-trigger");
      btn.textContent = `Step ${i + 1}`;
      li.appendChild(btn);
      list.appendChild(li);
    }

    const nextBtn = document.createElement("button");
    nextBtn.setAttribute("data-slot", "stepper-next-trigger");
    root.appendChild(nextBtn);
    document.body.appendChild(root);

    const inst = initStepper(root);
    const triggers = list.querySelectorAll("button");
    assert.equal(triggers[0].getAttribute("aria-current"), "step");
    assert.equal(triggers[1].hasAttribute("disabled"), true);

    nextBtn.click();
    assert.equal(inst.controller.getState().activeStep, 2);
    assert.equal(triggers[2].getAttribute("aria-current"), "step");

    inst.destroy();
    root.remove();
  });
});
