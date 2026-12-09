import type {
  ProgressAnnounceConfig,
  ProgressCircleState,
  ProgressStateValue,
  ProgressValueSnapshot,
} from "@zealakit/progress";
import type { Politeness } from "@zealakit/ui-engine";

export type VueProgressCircleProps = {
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  min?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  indeterminate?: boolean | undefined;
  labelId?: string;
  getValueText?: (snapshot: ProgressValueSnapshot) => string;
  announce?: ProgressAnnounceConfig;
  announcePoliteness?: Politeness;
};

export type VueProgressCircleEmits = {
  "update:value": [value: number | null];
  valueChange: [details: ProgressCircleState];
  complete: [details: ProgressCircleState];
  stateChange: [state: ProgressStateValue, details: ProgressCircleState];
};
