import { applyCssVars } from "@zealakit/progress/attach";
import { createId } from "@zealakit/ui-engine";

export function ensureElementId(element: Element, prefix = "progress"): string {
  const existing = element.getAttribute("id");
  if (existing && existing.length > 0) {
    return existing;
  }
  const generated = createId(prefix);
  element.setAttribute("id", generated);
  return generated;
}

export function syncElementProps(
  element: Element | null | undefined,
  props: Readonly<Record<string, unknown>>,
): void {
  if (!element) {
    return;
  }
  for (const [key, value] of Object.entries(props)) {
    if (key === "style") {
      if (
        (element instanceof HTMLElement || element instanceof SVGElement) &&
        typeof value === "object" &&
        value !== null
      ) {
        applyCssVars(
          element,
          value as Readonly<Record<string, string | undefined>>,
        );
      }
      continue;
    }
    if (value === undefined || value === false) {
      element.removeAttribute(key);
      if (key === "disabled" && element instanceof HTMLButtonElement) {
        element.disabled = false;
      }
      if (key === "hidden" && element instanceof HTMLElement) {
        element.hidden = false;
      }
      continue;
    }
    if (value === true) {
      element.setAttribute(key, "");
      if (key === "disabled" && element instanceof HTMLButtonElement) {
        element.disabled = true;
      }
      if (key === "hidden" && element instanceof HTMLElement) {
        element.hidden = true;
      }
      continue;
    }
    const str = String(value);
    if (element.getAttribute(key) !== str) {
      element.setAttribute(key, str);
    }
  }
}

export function parseBoolAttr(
  element: Element,
  name: string,
): boolean | undefined {
  if (!element.hasAttribute(name)) {
    return undefined;
  }
  const raw = element.getAttribute(name);
  if (raw === null || raw === "" || raw === "true") {
    return true;
  }
  if (raw === "false") {
    return false;
  }
  return undefined;
}

export function parseNumberAttr(
  element: Element,
  name: string,
): number | undefined {
  const raw = element.getAttribute(name);
  if (raw === null || raw === "") {
    return undefined;
  }
  const num = Number(raw);
  return Number.isNaN(num) ? undefined : num;
}

export function parseStringAttr<T extends string>(
  element: Element,
  name: string,
): T | undefined {
  const raw = element.getAttribute(name);
  return raw !== null && raw !== "" ? (raw as T) : undefined;
}
