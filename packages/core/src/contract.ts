/** Public contract version; increments on getter/instance contract changes. */
export const CONTRACT_VERSION = "1.0.0";

/** DOM attribute -> React prop name for adapters spreading getter props. */
export const REACT_PROP_NAMES: Readonly<Record<string, string>> = Object.freeze(
  {
    tabindex: "tabIndex",
    readonly: "readOnly",
    viewbox: "viewBox",
    "stroke-width": "strokeWidth",
    "stroke-dasharray": "strokeDasharray",
    "stroke-dashoffset": "strokeDashoffset",
  },
);

/** Map DOM-shaped getter output to React props (camelCase where React expects it). */
export function toReactProps(
  props: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const mapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const targetKey = Object.hasOwn(REACT_PROP_NAMES, key)
      ? (REACT_PROP_NAMES[key] as string)
      : key;
    mapped[targetKey] = value;
  }
  return mapped;
}
