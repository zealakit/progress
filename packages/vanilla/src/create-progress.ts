import { initProgressBar, type ProgressBarInstance } from "./progress-bar.js";
import {
  initProgressCircle,
  type ProgressCircleInstance,
} from "./progress-circle.js";
import { initStepper, type StepperInstance } from "./stepper.js";

export type CreateProgressOptions = {
  root?: ParentNode | null;
};

export type ProgressController = {
  destroy: () => void;
  refresh: () => void;
};

const initializedRoots = new WeakSet<Element>();

function resolveRoot(
  input?: CreateProgressOptions | ParentNode | null,
): ParentNode {
  if (input == null) {
    return document;
  }
  if (typeof input === "object" && "nodeType" in input) {
    return input;
  }
  return input.root ?? document;
}

function depthOf(element: Element): number {
  let depth = 0;
  let current: Element | null = element;
  while (current) {
    depth += 1;
    current = current.parentElement;
  }
  return depth;
}

function collectRoots(scope: ParentNode, selector: string): HTMLElement[] {
  const roots =
    scope instanceof Element && scope.matches(selector)
      ? [scope as HTMLElement]
      : Array.from(scope.querySelectorAll<HTMLElement>(selector));
  return roots.sort((a, b) => depthOf(b) - depthOf(a));
}

export function createProgress(
  input?: CreateProgressOptions | ParentNode | null,
): ProgressController {
  if (typeof document === "undefined") {
    return {
      destroy() {},
      refresh() {},
    };
  }
  let bars: ProgressBarInstance[] = [];
  let circles: ProgressCircleInstance[] = [];
  let steppers: StepperInstance[] = [];
  let destroyed = false;

  const bind = (): void => {
    const scope = resolveRoot(input);
    for (const root of collectRoots(scope, "[data-progress-bar]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      bars.push(initProgressBar(root));
    }
    for (const root of collectRoots(scope, "[data-progress-circle]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      circles.push(initProgressCircle(root));
    }
    for (const root of collectRoots(scope, "[data-stepper]")) {
      if (initializedRoots.has(root)) continue;
      initializedRoots.add(root);
      steppers.push(initStepper(root));
    }
  };

  const destroy = (): void => {
    if (destroyed) {
      return;
    }
    destroyed = true;
    for (const b of bars) {
      b.destroy();
      initializedRoots.delete(b.root);
    }
    for (const c of circles) {
      c.destroy();
      initializedRoots.delete(c.root);
    }
    for (const s of steppers) {
      s.destroy();
      initializedRoots.delete(s.root);
    }
    bars = [];
    circles = [];
    steppers = [];
  };

  bind();

  return {
    destroy,
    refresh() {
      if (destroyed) {
        return;
      }
      bars = bars.filter((b) => {
        if (!b.root.isConnected) {
          b.destroy();
          initializedRoots.delete(b.root);
          return false;
        }
        return true;
      });
      circles = circles.filter((c) => {
        if (!c.root.isConnected) {
          c.destroy();
          initializedRoots.delete(c.root);
          return false;
        }
        return true;
      });
      steppers = steppers.filter((s) => {
        if (!s.root.isConnected) {
          s.destroy();
          initializedRoots.delete(s.root);
          return false;
        }
        return true;
      });
      bind();
    },
  };
}
