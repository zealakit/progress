import assert from "node:assert/strict";
import { test } from "node:test";
import { toReactProps } from "../dist/contract.js";
import { createStore } from "../dist/store/store.js";

test("[Plan15-§6] toReactProps resists __proto__ pollution and preserves explicit tabIndex", () => {
  const input = JSON.parse(
    '{"__proto__":{"polluted":true},"toString":"x","tabIndex":0,"tabindex":-1}',
  ) as Record<string, unknown>;
  const out = toReactProps(input);
  assert.equal(({} as { polluted?: unknown }).polluted, undefined);
  assert.equal(out["toString"], "x");
  assert.equal(out["tabIndex"], 0);
});

test("[Plan15-§6] createStore.flush() prevents re-entrant notification corruption", () => {
  const store = createStore({ count: 0 });
  const seen: number[] = [];
  store.subscribe((s) => {
    seen.push(s.count);
    if (s.count === 1) {
      store.set({ count: 2 });
    }
  });
  store.set({ count: 1 });
  assert.deepEqual(seen, [1, 2]);
});
