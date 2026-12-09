import {
  createProgress,
  initProgressBar,
  initProgressCircle,
  initStepper,
} from "@zealakit/progress-vanilla";
import "./styles.css";

// 1. Auto-initialize declarative [data-progress-bar] & [data-progress-circle]
createProgress(document);

// 2. Programmatic ProgressBar + synced ProgressCircle
const barEl = document.getElementById("upload-bar");
const circleEl = document.getElementById("metric-circle");

let currentValue: number | null = 40;

const bar = barEl
  ? initProgressBar(barEl, {
      defaultValue: currentValue,
      min: 0,
      max: 100,
    })
  : null;

const circle = circleEl
  ? initProgressCircle(circleEl, {
      defaultValue: currentValue,
      min: 0,
      max: 100,
      size: 72,
      strokeWidth: 6,
    })
  : null;

function setProgress(next: number | null): void {
  currentValue = next === null ? null : Math.min(100, Math.max(0, next));
  bar?.setValue(currentValue);
  circle?.setValue(currentValue);
}

document.getElementById("btn-dec")?.addEventListener("click", () => {
  setProgress((currentValue ?? 0) - 10);
});

document.getElementById("btn-inc")?.addEventListener("click", () => {
  setProgress((currentValue ?? 0) + 10);
});

document.getElementById("btn-complete")?.addEventListener("click", () => {
  setProgress(100);
});

document.getElementById("btn-indeterminate")?.addEventListener("click", () => {
  setProgress(null);
});

document.getElementById("btn-reset")?.addEventListener("click", () => {
  currentValue = 40;
  bar?.reset();
  circle?.reset();
});

// 3. Programmatic Stepper with linear & orientation toggles
const stepperEl = document.getElementById("onboarding-stepper");
let linear = true;
let orientation: "horizontal" | "vertical" = "horizontal";

const stepper = stepperEl
  ? initStepper(stepperEl, {
      defaultActiveStep: 0,
      linear,
      orientation,
    })
  : null;

const linearBtn = document.getElementById("btn-toggle-linear");
linearBtn?.addEventListener("click", () => {
  linear = !linear;
  linearBtn.textContent = `Mode: ${linear ? "Linear" : "Non-linear"}`;
  stepper?.update({ linear, orientation });
});

const orientationBtn = document.getElementById("btn-toggle-orientation");
orientationBtn?.addEventListener("click", () => {
  orientation = orientation === "horizontal" ? "vertical" : "horizontal";
  orientationBtn.textContent = `Orientation: ${orientation === "horizontal" ? "Horizontal" : "Vertical"}`;
  stepper?.update({ linear, orientation });
});
