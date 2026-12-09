<script lang="ts">
import {
  ProgressBar,
  ProgressBarIndicator,
  ProgressBarLabel,
  ProgressBarTrack,
  ProgressBarValueText,
  ProgressCircle,
  ProgressCircleIndicator,
  ProgressCircleLabel,
  ProgressCircleRing,
  ProgressCircleTrack,
  ProgressCircleValueText,
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperList,
  StepperNextTrigger,
  StepperPrevTrigger,
  StepperResetTrigger,
  StepperSeparator,
  StepperStep,
  StepperTitle,
  StepperTrigger,
} from "@zealakit/progress-svelte";

const STEP_ITEMS = [
  { id: "account", title: "Account", description: "Create credentials" },
  { id: "workspace", title: "Workspace", description: "Pick your region" },
  { id: "billing", title: "Billing", description: "Optional plan" },
  { id: "review", title: "Review", description: "Confirm setup" },
] as const;

let upload = $state<number | null>(35);
let running = $state(false);
let linear = $state(true);
let orientation = $state<"horizontal" | "vertical">("horizontal");
let stepError = $state(false);
let disableBilling = $state(true);

$effect(() => {
  if (!running) return;
  const timer = setInterval(() => {
    if (upload === null || upload >= 100) {
      running = false;
      return;
    }
    upload = Math.min(100, upload + 10);
  }, 350);
  return () => clearInterval(timer);
});

const stepDescriptors = $derived([
  { id: "account" },
  { id: "workspace", error: stepError },
  { id: "billing", disabled: disableBilling },
  { id: "review" },
]);
</script>

<main class="page">
  <h1>Zealakit Progress — Svelte 5</h1>

  <section class="card">
    <h2>ProgressBar</h2>
    <ProgressBar value={upload} labelId="svelte-upload-lbl" announce>
      <div class="bar-header">
        <ProgressBarLabel>Archive Upload</ProgressBarLabel>
        <ProgressBarValueText />
      </div>
      <ProgressBarTrack>
        <ProgressBarIndicator />
      </ProgressBarTrack>
    </ProgressBar>

    <ProgressBar
      value={384}
      min={0}
      max={512}
      labelId="svelte-quota-lbl"
      getValueText={(s) => `${s.value} / ${s.max} GB`}
    >
      <div class="bar-header">
        <ProgressBarLabel>Storage Quota</ProgressBarLabel>
        <ProgressBarValueText />
      </div>
      <ProgressBarTrack>
        <ProgressBarIndicator />
      </ProgressBarTrack>
    </ProgressBar>

    <div class="row">
      <button
        type="button"
        onclick={() => {
          if (upload === null) upload = 0;
          running = !running;
        }}
      >
        {running ? "Pause" : "Start"}
      </button>
      <button
        type="button"
        onclick={() => {
          upload = Math.min(100, (upload ?? 0) + 15);
        }}
      >
        +15%
      </button>
      <button
        type="button"
        onclick={() => {
          running = false;
          upload = upload === null ? 35 : null;
        }}
      >
        {upload === null ? "Switch to Determinate" : "Indeterminate"}
      </button>
      <button
        type="button"
        onclick={() => {
          running = false;
          upload = 0;
        }}
      >
        Reset
      </button>
    </div>
  </section>

  <section class="card">
    <h2>ProgressCircle</h2>
    <div class="circles">
      <ProgressCircle
        value={upload}
        size={64}
        strokeWidth={6}
        labelId="svelte-circle-lg"
      >
        <ProgressCircleRing>
          <ProgressCircleTrack />
          <ProgressCircleIndicator />
        </ProgressCircleRing>
        <ProgressCircleLabel>Large (64px)</ProgressCircleLabel>
        <ProgressCircleValueText />
      </ProgressCircle>

      <ProgressCircle
        value={upload}
        size={48}
        strokeWidth={4}
        labelId="svelte-circle-md"
      >
        <ProgressCircleRing>
          <ProgressCircleTrack />
          <ProgressCircleIndicator />
        </ProgressCircleRing>
        <ProgressCircleLabel>Default (48px)</ProgressCircleLabel>
        <ProgressCircleValueText />
      </ProgressCircle>

      <ProgressCircle
        value={null}
        size={24}
        strokeWidth={3}
        aria-label="Syncing"
      >
        <ProgressCircleRing>
          <ProgressCircleTrack />
          <ProgressCircleIndicator />
        </ProgressCircleRing>
      </ProgressCircle>
    </div>
  </section>

  <section class="card">
    <h2>Stepper</h2>
    <div class="row">
      <button type="button" onclick={() => (linear = !linear)}>
        Mode: {linear ? "Linear" : "Non-linear"}
      </button>
      <button
        type="button"
        onclick={() =>
          (orientation = orientation === "horizontal" ? "vertical" : "horizontal")
        }
      >
        Orientation: {orientation}
      </button>
      <button type="button" onclick={() => (stepError = !stepError)}>
        {stepError ? "Clear Step 2 Error" : "Simulate Step 2 Error"}
      </button>
      <button type="button" onclick={() => (disableBilling = !disableBilling)}>
        {disableBilling ? "Enable Step 3" : "Disable Step 3"}
      </button>
    </div>

    <Stepper steps={stepDescriptors} {linear} {orientation}>
      <StepperList>
        {#each STEP_ITEMS as step, i (step.id)}
          <StepperStep
            index={i}
            error={i === 1 && stepError}
            disabled={i === 2 && disableBilling}
          >
            <StepperTrigger>
              <StepperIndicator>{i + 1}</StepperIndicator>
              <StepperTitle>{step.title}</StepperTitle>
            </StepperTrigger>
            {#if i < STEP_ITEMS.length - 1}
              <StepperSeparator />
            {/if}
          </StepperStep>
        {/each}
      </StepperList>

      {#each STEP_ITEMS as step, i (step.id)}
        <StepperContent index={i}>
          <strong>{step.title}:</strong> {step.description}
        </StepperContent>
      {/each}

      <div class="row">
        <StepperPrevTrigger>Back</StepperPrevTrigger>
        <StepperNextTrigger>Next</StepperNextTrigger>
        <StepperResetTrigger>Reset</StepperResetTrigger>
      </div>
    </Stepper>
  </section>
</main>
