import type { Cleanup } from "@zealakit/ui-engine";
import type { ProgressCircleController } from "../progress-circle/controller.js";
import { getProgressCircleCssVars } from "../progress-circle/prop-getters.js";
import { createProgressAnnouncer } from "../shared/announcer.js";
import { devWarn } from "../shared/dev-warn.js";
import { applyCssVars } from "./apply-css-vars.js";

export type AttachProgressCircleOptions = {
  root: HTMLElement;
  indicator?: SVGElement | HTMLElement | null;
  controller: ProgressCircleController;
};

function warnMissingAccessibleName(root: HTMLElement): void {
  const hasLabel = root.hasAttribute("aria-label");
  const hasLabelledBy = root.hasAttribute("aria-labelledby");
  const hasTitle = root.hasAttribute("title");
  if (!hasLabel && !hasLabelledBy && !hasTitle) {
    devWarn(
      "MISSING_LABEL",
      'Progress circle with role="progressbar" has no accessible name (aria-label, aria-labelledby, or title).',
      "progress-circle:missing-label",
    );
  }
}

export function attachProgressCircle(
  options: AttachProgressCircleOptions,
): Cleanup {
  const { root, indicator, controller } = options;
  warnMissingAccessibleName(root);

  const initialOpts = controller.getOptions();
  const announcer = createProgressAnnouncer(
    initialOpts.announce,
    initialOpts.announcePoliteness,
  );

  let destroyed = false;
  const syncDom = (): void => {
    if (destroyed) {
      return;
    }
    const state = controller.getSnapshot();
    const vars = getProgressCircleCssVars(state);
    applyCssVars(root, vars);
    applyCssVars(indicator, vars);
    const currentOpts = controller.getOptions();
    announcer.sync(currentOpts.announce, currentOpts.announcePoliteness);
    announcer.notify(state);
  };

  syncDom();
  const unsubscribe = controller.store.subscribe(syncDom);

  return () => {
    if (destroyed) {
      return;
    }
    destroyed = true;
    unsubscribe();
    announcer.reset();
  };
}
