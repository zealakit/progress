<script setup lang="ts">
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
} from "@zealakit/progress-vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";

const STEP_ITEMS = [
  { id: "account", title: "Account", description: "Create credentials" },
  { id: "workspace", title: "Workspace", description: "Pick your region" },
  { id: "billing", title: "Billing", description: "Optional plan" },
  { id: "review", title: "Review", description: "Confirm setup" },
] as const;

const upload = ref<number | null>(35);
const running = ref(false);
const linear = ref(true);
const orientation = ref<"horizontal" | "vertical">("horizontal");
const stepError = ref(false);
const disableBilling = ref(true);

let timer: ReturnType<typeof setInterval> | null = null;
watch(running, (active) => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (!active) return;
  timer = setInterval(() => {
    if (upload.value === null || upload.value >= 100) {
      running.value = false;
      return;
    }
    upload.value = Math.min(100, upload.value + 10);
  }, 350);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const stepDescriptors = computed(() => [
  { id: "account" },
  { id: "workspace", error: stepError.value },
  { id: "billing", disabled: disableBilling.value },
  { id: "review" },
]);
</script>

<template>
  <main class="page">
    <h1>Zealakit Progress — Vue 3</h1>

    <section class="card">
      <h2>ProgressBar</h2>
      <ProgressBar :value="upload" label-id="vue-upload-lbl" :announce="true">
        <div class="bar-header">
          <ProgressBarLabel>Archive Upload</ProgressBarLabel>
          <ProgressBarValueText />
        </div>
        <ProgressBarTrack>
          <ProgressBarIndicator />
        </ProgressBarTrack>
      </ProgressBar>

      <ProgressBar
        :value="384"
        :min="0"
        :max="512"
        label-id="vue-quota-lbl"
        :get-value-text="(s) => `${s.value} / ${s.max} GB`"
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
          @click="
            () => {
              if (upload === null) upload = 0;
              running = !running;
            }
          "
        >
          {{ running ? "Pause" : "Start" }}
        </button>
        <button
          type="button"
          @click="upload = Math.min(100, (upload ?? 0) + 15)"
        >
          +15%
        </button>
        <button
          type="button"
          @click="
            () => {
              running = false;
              upload = upload === null ? 35 : null;
            }
          "
        >
          {{ upload === null ? "Switch to Determinate" : "Indeterminate" }}
        </button>
        <button
          type="button"
          @click="
            () => {
              running = false;
              upload = 0;
            }
          "
        >
          Reset
        </button>
      </div>
    </section>

    <section class="card">
      <h2>ProgressCircle</h2>
      <div class="circles">
        <ProgressCircle
          :value="upload"
          :size="64"
          :stroke-width="6"
          label-id="vue-circle-lg"
        >
          <ProgressCircleRing>
            <ProgressCircleTrack />
            <ProgressCircleIndicator />
          </ProgressCircleRing>
          <ProgressCircleLabel>Large (64px)</ProgressCircleLabel>
          <ProgressCircleValueText />
        </ProgressCircle>

        <ProgressCircle
          :value="upload"
          :size="48"
          :stroke-width="4"
          label-id="vue-circle-md"
        >
          <ProgressCircleRing>
            <ProgressCircleTrack />
            <ProgressCircleIndicator />
          </ProgressCircleRing>
          <ProgressCircleLabel>Default (48px)</ProgressCircleLabel>
          <ProgressCircleValueText />
        </ProgressCircle>

        <ProgressCircle
          :value="null"
          :size="24"
          :stroke-width="3"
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
        <button type="button" @click="linear = !linear">
          Mode: {{ linear ? "Linear" : "Non-linear" }}
        </button>
        <button
          type="button"
          @click="
            orientation =
              orientation === 'horizontal' ? 'vertical' : 'horizontal'
          "
        >
          Orientation: {{ orientation }}
        </button>
        <button type="button" @click="stepError = !stepError">
          {{ stepError ? "Clear Step 2 Error" : "Simulate Step 2 Error" }}
        </button>
        <button type="button" @click="disableBilling = !disableBilling">
          {{ disableBilling ? "Enable Step 3" : "Disable Step 3" }}
        </button>
      </div>

      <Stepper
        :steps="stepDescriptors"
        :linear="linear"
        :orientation="orientation"
      >
        <StepperList>
          <StepperStep
            v-for="(step, i) in STEP_ITEMS"
            :key="step.id"
            :index="i"
            :error="i === 1 && stepError"
            :disabled="i === 2 && disableBilling"
          >
            <StepperTrigger>
              <StepperIndicator>{{ i + 1 }}</StepperIndicator>
              <StepperTitle>{{ step.title }}</StepperTitle>
            </StepperTrigger>
            <StepperSeparator v-if="i < STEP_ITEMS.length - 1" />
          </StepperStep>
        </StepperList>

        <StepperContent
          v-for="(step, i) in STEP_ITEMS"
          :key="step.id"
          :index="i"
        >
          <strong>{{ step.title }}:</strong> {{ step.description }}
        </StepperContent>

        <div class="row">
          <StepperPrevTrigger>Back</StepperPrevTrigger>
          <StepperNextTrigger>Next</StepperNextTrigger>
          <StepperResetTrigger>Reset</StepperResetTrigger>
        </div>
      </Stepper>
    </section>
  </main>
</template>
