import type { Cleanup } from "@zealakit/ui-engine";
import { getProgressCssVars } from "../progress-bar/prop-getters.js";
import type { ProgressBarController } from "../progress-bar/controller.js";
import { createProgressAnnouncer } from "../shared/announcer.js";
import { devWarn } from "../shared/dev-warn.js";
import { applyCssVars } from "./apply-css-vars.js";

export type AttachProgressBarOptions = {
  root: HTMLElement;
  indicator?: HTMLElement | null;
  controller: ProgressBarController;
};

function warnMissingAccessibleName(root: HTMLElement): void {
  const hasLabel = root.hasAttribute("aria-label");
  const hasLabelledBy = root.hasAttribute("aria-labelledby");
  const hasTitle = root.hasAttribute("title");
  if (!hasLabel && !hasLabelledBy && !hasTitle) {
    devWarn(
      "MISSING_LABEL",
      'Progress element with role="progressbar" has no accessible name (aria-label, aria-labelledby, or title).',
      "progress-bar:missing-label",
    );
  }
}

export function attachProgressBar(options: AttachProgressBarOptions): Cleanup {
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
    const snapshot = controller.getSnapshot();
    const vars = getProgressCssVars(snapshot);
    applyCssVars(root, vars);
    applyCssVars(indicator, vars);
    const currentOpts = controller.getOptions();
    announcer.sync(currentOpts.announce, currentOpts.announcePoliteness);
    announcer.notify(snapshot);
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
