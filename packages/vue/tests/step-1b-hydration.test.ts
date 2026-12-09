import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  ProgressBar,
  ProgressBarIndicator,
  ProgressBarTrack,
  ProgressCircle,
  ProgressCircleIndicator,
  ProgressCircleRing,
  ProgressCircleTrack,
  Stepper,
  StepperList,
  StepperStep,
  StepperTrigger,
} from "../dist/index.js";

describe("vue SSR hydration parity", () => {
  it("renders and mounts SSR app with zero warnings", async () => {
    const makeApp = () =>
      createSSRApp({
        render: () =>
          h("div", [
            h(ProgressBar, { defaultValue: 50, "aria-label": "Upload" }, () =>
              h(ProgressBarTrack, () => h(ProgressBarIndicator)),
            ),
            h(ProgressCircle, { defaultValue: 50, "aria-label": "Sync" }, () =>
              h(ProgressCircleRing, () => [
                h(ProgressCircleTrack),
                h(ProgressCircleIndicator),
              ]),
            ),
            h(Stepper, { steps: [{}, {}] }, () =>
              h(StepperList, () => [
                h(StepperStep, { index: 0 }, () =>
                  h(StepperTrigger, () => "One"),
                ),
                h(StepperStep, { index: 1 }, () =>
                  h(StepperTrigger, () => "Two"),
                ),
              ]),
            ),
          ]),
      });

    const html = await renderToString(makeApp());
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const warnings: unknown[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args);

    const app = makeApp();
    app.mount(container);
    await new Promise((r) => setTimeout(r, 20));
    app.unmount();
    container.remove();
    console.warn = origWarn;

    assert.equal(warnings.length, 0);
  });
});
