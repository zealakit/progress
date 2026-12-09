import { ProgressBar, ProgressCircle, Stepper } from "@zealakit/progress-react";
import { useEffect, useState } from "react";

const STEP_ITEMS = [
  { id: "account", title: "Account", description: "Create credentials" },
  { id: "workspace", title: "Workspace", description: "Pick your region" },
  { id: "billing", title: "Billing", description: "Optional plan" },
  { id: "review", title: "Review", description: "Confirm setup" },
] as const;

export function App() {
  const [upload, setUpload] = useState<number | null>(35);
  const [running, setRunning] = useState(false);

  const [linear, setLinear] = useState(true);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">(
    "horizontal",
  );
  const [stepError, setStepError] = useState(false);
  const [disableBilling, setDisableBilling] = useState(true);

  const isRunning = running && upload !== null && upload < 100;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setUpload((prev) => {
        if (prev === null) return 0;
        return Math.min(100, prev + 10);
      });
    }, 350);
    return () => clearInterval(timer);
  }, [isRunning]);

  const stepDescriptors = [
    { id: "account" },
    { id: "workspace", error: stepError },
    { id: "billing", disabled: disableBilling },
    { id: "review" },
  ];

  return (
    <main className="page">
      <h1>Zealakit Progress — React</h1>

      <section className="card">
        <h2>ProgressBar</h2>
        <ProgressBar value={upload} labelId="react-upload-lbl" announce>
          <div className="bar-header">
            <ProgressBar.Label>Archive Upload</ProgressBar.Label>
            <ProgressBar.ValueText />
          </div>
          <ProgressBar.Track>
            <ProgressBar.Indicator />
          </ProgressBar.Track>
        </ProgressBar>

        <ProgressBar
          value={384}
          min={0}
          max={512}
          labelId="react-quota-lbl"
          getValueText={(s) => `${s.value} / ${s.max} GB`}
        >
          <div className="bar-header">
            <ProgressBar.Label>Storage Quota</ProgressBar.Label>
            <ProgressBar.ValueText />
          </div>
          <ProgressBar.Track>
            <ProgressBar.Indicator />
          </ProgressBar.Track>
        </ProgressBar>

        <div className="row">
          <button
            type="button"
            onClick={() => {
              if (upload === null || upload >= 100) setUpload(0);
              setRunning(!isRunning);
            }}
          >
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => setUpload((v) => Math.min(100, (v ?? 0) + 15))}
          >
            +15%
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setUpload((v) => (v === null ? 35 : null));
            }}
          >
            {upload === null ? "Switch to Determinate" : "Indeterminate"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setUpload(0);
            }}
          >
            Reset
          </button>
        </div>
      </section>

      <section className="card">
        <h2>ProgressCircle</h2>
        <div className="circles">
          <ProgressCircle
            value={upload}
            size={64}
            strokeWidth={6}
            labelId="react-circle-lg"
          >
            <ProgressCircle.Ring>
              <ProgressCircle.Track />
              <ProgressCircle.Indicator />
            </ProgressCircle.Ring>
            <ProgressCircle.Label>Large (64px)</ProgressCircle.Label>
            <ProgressCircle.ValueText />
          </ProgressCircle>

          <ProgressCircle
            value={upload}
            size={48}
            strokeWidth={4}
            labelId="react-circle-md"
          >
            <ProgressCircle.Ring>
              <ProgressCircle.Track />
              <ProgressCircle.Indicator />
            </ProgressCircle.Ring>
            <ProgressCircle.Label>Default (48px)</ProgressCircle.Label>
            <ProgressCircle.ValueText />
          </ProgressCircle>

          <ProgressCircle
            value={null}
            size={24}
            strokeWidth={3}
            aria-label="Syncing"
          >
            <ProgressCircle.Ring>
              <ProgressCircle.Track />
              <ProgressCircle.Indicator />
            </ProgressCircle.Ring>
          </ProgressCircle>
        </div>
      </section>

      <section className="card">
        <h2>Stepper</h2>
        <div className="row">
          <button type="button" onClick={() => setLinear((v) => !v)}>
            Mode: {linear ? "Linear" : "Non-linear"}
          </button>
          <button
            type="button"
            onClick={() =>
              setOrientation((o) =>
                o === "horizontal" ? "vertical" : "horizontal",
              )
            }
          >
            Orientation: {orientation}
          </button>
          <button type="button" onClick={() => setStepError((e) => !e)}>
            {stepError ? "Clear Step 2 Error" : "Simulate Step 2 Error"}
          </button>
          <button type="button" onClick={() => setDisableBilling((d) => !d)}>
            {disableBilling ? "Enable Step 3" : "Disable Step 3"}
          </button>
        </div>

        <Stepper
          steps={stepDescriptors}
          linear={linear}
          orientation={orientation}
        >
          <Stepper.List>
            {STEP_ITEMS.map((step, i) => (
              <Stepper.Step
                key={step.id}
                index={i}
                error={i === 1 && stepError}
                disabled={i === 2 && disableBilling}
              >
                <Stepper.Trigger>
                  <Stepper.Indicator>{i + 1}</Stepper.Indicator>
                  <span>
                    <Stepper.Title>{step.title}</Stepper.Title>
                  </span>
                </Stepper.Trigger>
                {i < STEP_ITEMS.length - 1 ? <Stepper.Separator /> : null}
              </Stepper.Step>
            ))}
          </Stepper.List>

          {STEP_ITEMS.map((step, i) => (
            <Stepper.Content key={step.id} index={i}>
              <strong>{step.title}:</strong> {step.description}
            </Stepper.Content>
          ))}

          <div className="row">
            <Stepper.PrevTrigger>Back</Stepper.PrevTrigger>
            <Stepper.NextTrigger>Next</Stepper.NextTrigger>
            <Stepper.ResetTrigger>Reset</Stepper.ResetTrigger>
          </div>
        </Stepper>
      </section>
    </main>
  );
}
