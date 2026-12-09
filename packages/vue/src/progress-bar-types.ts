import type {
  ProgressAnnounceConfig,
  ProgressStateValue,
  ProgressValueSnapshot,
} from "@zealakit/progress";
import type { Politeness } from "@zealakit/ui-engine";

export type VueProgressBarProps = {
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  min?: number;
  max?: number;
  indeterminate?: boolean | undefined;
  labelId?: string;
  getValueText?: (snapshot: ProgressValueSnapshot) => string;
  announce?: ProgressAnnounceConfig;
  announcePoliteness?: Politeness;
};

export type VueProgressBarEmits = {
  "update:value": [value: number | null];
  valueChange: [details: ProgressValueSnapshot];
  complete: [details: ProgressValueSnapshot];
  stateChange: [state: ProgressStateValue, details: ProgressValueSnapshot];
};
