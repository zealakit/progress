import type { CSSProperties } from "react";

function composeHandlers(
  first: ((event: unknown) => void) | undefined,
  second: ((event: unknown) => void) | undefined,
): ((event: unknown) => void) | undefined {
  if (!first) return second;
  if (!second) return first;
  return (event: unknown) => {
    first(event);
    second(event);
  };
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function assignProp(
  target: Record<string, unknown>,
  key: string,
  value: unknown,
): void {
  if (FORBIDDEN_KEYS.has(key)) {
    return;
  }
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    configurable: true,
    writable: true,
  });
}

/**
 * Merge engine-generated props with consumer JSX props:
 * - Engine `--progress-*` CSS vars are placed first, consumer `style` overrides second.
 * - Event handlers (`on*`) compose with consumer handler running first.
 */
export function mergeProps(
  engineProps: Readonly<Record<string, unknown>>,
  userProps: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(engineProps)) {
    if (value !== undefined) {
      assignProp(merged, key, value);
    }
  }

  for (const [key, value] of Object.entries(userProps)) {
    if (value === undefined || FORBIDDEN_KEYS.has(key)) {
      continue;
    }
    if (key === "style") {
      const baseStyle =
        typeof merged["style"] === "object" && merged["style"] !== null
          ? (merged["style"] as CSSProperties)
          : undefined;
      const userStyle =
        typeof value === "object" && value !== null
          ? (value as CSSProperties)
          : undefined;
      assignProp(merged, "style", { ...baseStyle, ...userStyle });
      continue;
    }
    if (
      key.startsWith("on") &&
      typeof value === "function" &&
      typeof merged[key] === "function"
    ) {
      assignProp(
        merged,
        key,
        composeHandlers(
          value as (e: unknown) => void,
          merged[key] as (e: unknown) => void,
        ),
      );
      continue;
    }
    assignProp(merged, key, value);
  }

  return merged;
}
