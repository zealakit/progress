import {
  ATTR_SLOT,
  PROGRESS_SLOTS,
  VAR_CIRCLE_CIRCUMFERENCE,
  VAR_CIRCLE_DASHOFFSET,
  VAR_CIRCLE_RADIUS,
  VAR_CIRCLE_SIZE,
  VAR_CIRCLE_STROKE_WIDTH,
  VAR_PROGRESS_MAX,
  VAR_PROGRESS_MIN,
  VAR_PROGRESS_PERCENTAGE,
  VAR_PROGRESS_RATIO,
  VAR_PROGRESS_VALUE,
  createProgressCircleController,
  type ProgressCircleController,
  type ProgressCircleOptions,
} from "@zealakit/progress";
import { applyCssVars, attachProgressCircle } from "@zealakit/progress/attach";
import {
  ensureElementId,
  parseBoolAttr,
  parseNumberAttr,
  syncElementProps,
} from "./dom.js";

export type ProgressCircleInstance = {
  readonly root: HTMLElement;
  readonly controller: ProgressCircleController;
  setValue: (next: number | null) => void;
  reset: () => void;
  update: (nextOptions: ProgressCircleOptions) => void;
  destroy: () => void;
};

function readDeclarativeOptions(root: HTMLElement): ProgressCircleOptions {
  const valueAttr = root.getAttribute("data-value");
  const value =
    valueAttr === "null" ? null : parseNumberAttr(root, "data-value");
  const defaultValue = parseNumberAttr(root, "data-default-value");
  const min = parseNumberAttr(root, "data-min");
  const max = parseNumberAttr(root, "data-max");
  const size = parseNumberAttr(root, "data-size");
  const strokeWidth = parseNumberAttr(root, "data-stroke-width");
  const indeterminate = parseBoolAttr(root, "data-indeterminate");

  return {
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(size !== undefined ? { size } : {}),
    ...(strokeWidth !== undefined ? { strokeWidth } : {}),
    ...(indeterminate !== undefined ? { indeterminate } : {}),
  };
}

export function initProgressCircle(
  root: HTMLElement,
  options: ProgressCircleOptions = {},
): ProgressCircleInstance {
  const mergedOptions: ProgressCircleOptions = {
    ...readDeclarativeOptions(root),
    ...options,
  };

  const svg = root.querySelector<SVGElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressCircleRing}"]`,
  );
  const track = root.querySelector<SVGElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressCircleTrack}"]`,
  );
  const indicator = root.querySelector<SVGElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressCircleIndicator}"]`,
  );
  const label = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressCircleLabel}"]`,
  );
  const valueText = root.querySelector<HTMLElement>(
    `[${ATTR_SLOT}="${PROGRESS_SLOTS.progressCircleValueText}"]`,
  );

  const labelId =
    mergedOptions.labelId ??
    (label ? ensureElementId(label, "progress-circle-label") : undefined);

  const controller = createProgressCircleController({
    ...mergedOptions,
    ...(labelId !== undefined ? { labelId } : {}),
  });

  const syncDom = (): void => {
    syncElementProps(root, controller.getRootProps());
    syncElementProps(svg, controller.getRingProps());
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
  const detach = attachProgressCircle({ root, indicator, controller });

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
        [VAR_CIRCLE_SIZE]: undefined,
        [VAR_CIRCLE_STROKE_WIDTH]: undefined,
        [VAR_CIRCLE_RADIUS]: undefined,
        [VAR_CIRCLE_CIRCUMFERENCE]: undefined,
        [VAR_CIRCLE_DASHOFFSET]: undefined,
      };
      applyCssVars(root, cleared);
      applyCssVars(indicator, cleared);
    },
  };
}
