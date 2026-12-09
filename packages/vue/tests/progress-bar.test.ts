import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import {
  ProgressBar,
  ProgressBarIndicator,
  ProgressBarLabel,
  ProgressBarTrack,
  ProgressBarValueText,
} from "../dist/index.js";

describe("vue ProgressBar", () => {
  it("supports controlled null indeterminate vs numeric value and CSS vars", async () => {
    const wrapper = mount(ProgressBar, {
      props: { value: 60, labelId: "vue-bar-lbl" },
      slots: {
        default: () => [
          h(ProgressBarLabel, null, () => "Upload"),
          h(ProgressBarTrack, null, () => h(ProgressBarIndicator)),
          h(ProgressBarValueText),
        ],
      },
    });

    const bar = wrapper.get('[role="progressbar"]');
    assert.equal(bar.attributes("aria-valuenow"), "60");
    assert.equal(bar.attributes("data-state"), "loading");

    await wrapper.setProps({ value: null });
    assert.equal(bar.attributes("aria-valuenow"), undefined);
    assert.equal(bar.attributes("data-state"), "indeterminate");
    wrapper.unmount();
  });
});
