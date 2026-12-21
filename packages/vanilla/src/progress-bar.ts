import {
  ATTR_SLOT,
  PROGRESS_SLOTS,
  VAR_PROGRESS_MAX,
  VAR_PROGRESS_MIN,
  VAR_PROGRESS_PERCENTAGE,
  VAR_PROGRESS_RATIO,
  VAR_PROGRESS_VALUE,
  createProgressBarController,
  type ProgressBarController,
  type ProgressBarOptions,
} from "@zealakit/progress";
import { applyCssVars, attachProgressBar } from "@zealakit/progress/attach";
import {
  ensureElementId,
  parseBoolAttr,
  parseNumberAttr,
  syncElementProps,
} from "./dom.js";

export type ProgressBarInstance = {
  readonly root: HTMLElement;
  readonly controller: ProgressBarController;
  setValue: (next: number | null) => void;
  reset: () => void;
  update: (nextOptions: ProgressBarOptions) => void;
  destroy: () => void;
};

function readDeclarativeOptions(root: HTMLElement): ProgressBarOptions {
  const valueAttr = root.getAttribute("data-value");
  const value =
    valueAttr === "null" ? null : parseNumberAttr(root, "data-value");
  const defaultValue = parseNumberAttr(root, "data-default-value");
  const min = parseNumberAttr(root, "data-min");
  const max = parseNumberAttr(root, "data-max");
  const indeterminate = parseBoolAttr(root, "data-indeterminate");

  return {
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(indeterminate !== undefined ? { indeterminate } : {}),
  };
}

export function initProgressBar(
  root: HTMLElement,
  options: ProgressBarOptions = {},
): ProgressBarInstance {
  const mergedOptions: ProgressBarOptions = {
    ...readDeclarativeOptions(root),
    ...options,
  };

  const track = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressBarTrack}"]`,
  );
  const indicator = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressBarIndicator}"]`,
  );
  const label = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressBarLabel}"]`,
  );
  const valueText = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressBarValueText}"]`,
  );

  const labelId =
    mergedOptions.labelId ??
    (label ? ensureElementId(label, "progress-label") : undefined);

  const controller = createProgressBarController({
    ...mergedOptions,
    ...(labelId !== undefined ? { labelId } : {}),
  });

  const syncDom = (): void => {
    syncElementProps(root, controller.getRootProps());
    syncElementProps(track, controller.getTrackProps());
    syncElementProps(indicator, controller.getIndicatorProps());
    if (label) {
      syncElementProps(label, controller.getLabelProps(labelId));
    }
    if (valueText) {
      const vt = controller.getValueTextProps();
      syncElementProps(valueText, vt.props);
      valueText.textContent = vt.text;
    }
  };

  syncDom();
  const unsub = controller.store.subscribe(syncDom);
  const detach = attachProgressBar({ root, indicator, controller });

  let currentOptions = mergedOptions;
  let destroyed = false;
  return {
    root,
    controller,
    setValue: (next) => controller.setValue(next),
    reset: () => controller.reset(),
    update(nextOptions) {
      currentOptions = {
        ...currentOptions,
        ...nextOptions,
        ...(labelId !== undefined
          ? { labelId: nextOptions.labelId ?? labelId }
          : {}),
      };
      controller.sync(currentOptions);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      detach();
      unsub();
      const cleared = {
        [VAR_PROGRESS_MIN]: undefined,
        [VAR_PROGRESS_MAX]: undefined,
        [VAR_PROGRESS_VALUE]: undefined,
        [VAR_PROGRESS_RATIO]: undefined,
        [VAR_PROGRESS_PERCENTAGE]: undefined,
      };
      applyCssVars(root, cleared);
      applyCssVars(indicator, cleared);
    },
  };
}
