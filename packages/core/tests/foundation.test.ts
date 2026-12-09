import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CONTRACT_VERSION,
  ProgressOptionsError,
  boolAttr,
  createControllable,
  createStore,
  pct,
  px,
  ratioStr,
  resetDevWarnings,
  round,
  toReactProps,
} from "../dist/index.js";

describe("core foundation", () => {
  it("exposes contract version and maps SVG/DOM props to React props", () => {
    assert.equal(CONTRACT_VERSION, "1.0.0");
    assert.deepEqual(
      toReactProps({
        tabindex: 0,
        readonly: true,
        viewbox: "0 0 48 48",
        "stroke-width": 4,
        "stroke-dasharray": 138.23,
        "stroke-dashoffset": 69.12,
        "aria-valuenow": "50",
      }),
      {
        tabIndex: 0,
        readOnly: true,
        viewBox: "0 0 48 48",
        strokeWidth: 4,
        strokeDasharray: 138.23,
        strokeDashoffset: 69.12,
        "aria-valuenow": "50",
      },
    );
  });

  it("formats attributes and numeric helpers safely", () => {
    assert.equal(boolAttr(true), "");
    assert.equal(boolAttr(false), undefined);
    assert.equal(round(12.3456, 2), 12.35);
    assert.equal(round(Number.NaN, 2), 0);
    assert.equal(round(Number.POSITIVE_INFINITY, 2), 0);
    assert.equal(px(48), "48px");
    assert.equal(pct(33.333), "33.33%");
    assert.equal(ratioStr(1.5), "1");
    assert.equal(ratioStr(-0.2), "0");
    assert.equal(ratioStr(0.12345), "0.1235");
    assert.equal(ratioStr(Number.NaN), "0");
  });

  it("supports Store batching, shallow-equal skip, and subscriber removal", () => {
    const store = createStore({ count: 0, label: "idle" });
    let notifications = 0;
    let unsub: (() => void) | null = null;
    unsub = store.subscribe(() => {
      notifications += 1;
      unsub?.();
    });

    store.set({ count: 0 });
    assert.equal(notifications, 0);

    store.batch(() => {
      store.set({ count: 1 });
      store.set({ label: "loading" });
    });
    assert.equal(notifications, 1);

    store.set({ count: 2 });
    assert.equal(notifications, 1);
  });

  it("treats null as controlled and undefined as uncontrolled in createControllable", () => {
    resetDevWarnings();
    const changes: Array<number | null> = [];
    const ctrlNull = createControllable<number | null>({
      value: null,
      defaultValue: 0,
      onChange: (next) => changes.push(next),
    });
    assert.equal(ctrlNull.isControlled(), true);
    assert.equal(ctrlNull.get(), null);
    ctrlNull.set(50);
    assert.equal(ctrlNull.get(), null);
    assert.deepEqual(changes, [50]);

    const unctrlChanges: Array<number | null> = [];
    const unctrl = createControllable<number | null>({
      value: undefined,
      defaultValue: 10,
      onChange: (next) => unctrlChanges.push(next),
    });
    assert.equal(unctrl.isControlled(), false);
    assert.equal(unctrl.get(), 10);
    unctrl.set(25);
    assert.equal(unctrl.get(), 25);
    assert.deepEqual(unctrlChanges, [25]);
    unctrl.setSilently(30);
    assert.equal(unctrl.get(), 30);

    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (msg: string) => warnings.push(msg);
    try {
      ctrlNull.sync(undefined);
      unctrl.sync(40);
    } finally {
      console.warn = origWarn;
    }
    assert.equal(warnings.length, 2);
  });

  it("preserves name and code on ProgressOptionsError", () => {
    const err = new ProgressOptionsError("INVALID_RANGE", "min >= max");
    assert.equal(err.name, "ProgressOptionsError");
    assert.equal(err.code, "INVALID_RANGE");
    assert.equal(err instanceof Error, true);
  });
});
