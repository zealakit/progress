/**
 * Write CSS custom properties safely via `style.setProperty()` and clear
 * undefined entries via `style.removeProperty()` (zero `NS3` sinks).
 */
export function applyCssVars(
  element: HTMLElement | SVGElement | null | undefined,
  vars: Readonly<Record<string, string | undefined>>,
): void {
  if (!element) {
    return;
  }
  for (const [name, value] of Object.entries(vars)) {
    if (value === undefined) {
      element.style.removeProperty(name);
    } else {
      element.style.setProperty(name, value);
    }
  }
}
