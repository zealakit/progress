import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import {
  ProgressCircle,
  ProgressCircleIndicator,
  ProgressCircleRing,
  ProgressCircleTrack,
} from "../dist/index.js";

describe("vue ProgressCircle", () => {
  it("renders radial SVG attributes and updates on prop change", async () => {
    const wrapper = mount(ProgressCircle, {
      props: { value: 50, size: 40, strokeWidth: 4 },
      attrs: { "aria-label": "Quota" },
      slots: {
        default: () =>
          h(ProgressCircleRing, null, () => [
            h(ProgressCircleTrack),
            h(ProgressCircleIndicator),
          ]),
      },
    });

    const svg = wrapper.get("svg");
    assert.equal(svg.attributes("viewBox"), "0 0 40 40");
    assert.equal(svg.attributes("aria-hidden"), "true");

    await wrapper.setProps({ value: 100 });
    assert.equal(
      wrapper.get('[role="progressbar"]').attributes("data-state"),
      "complete",
    );
    wrapper.unmount();
  });
});
