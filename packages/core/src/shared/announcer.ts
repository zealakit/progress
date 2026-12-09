import { announce, type Politeness } from "@zealakit/ui-engine";
import type { ProgressValueSnapshot } from "./progress-value.js";

export type ProgressAnnounceOptions = {
  /** Percentage thresholds (0..100) that trigger an announcement when crossed. Defaults to `[25, 50, 75, 100]`. */
  milestones?: readonly number[];
  /** Whether entering `"indeterminate"` announces once. Defaults to `false`. */
  announceIndeterminate?: boolean;
  /** Custom formatter. Returning null/undefined/empty suppresses the announcement. */
  format?: (snapshot: ProgressValueSnapshot) => string | null | undefined;
};

export type ProgressAnnounceConfig = boolean | ProgressAnnounceOptions;

export type ProgressAnnouncer = {
  notify: (snapshot: ProgressValueSnapshot) => void;
  reset: () => void;
  sync: (
    config: ProgressAnnounceConfig | undefined,
    politeness?: Politeness,
  ) => void;
};

const DEFAULT_MILESTONES: readonly number[] = [25, 50, 75, 100];

function normalizeMilestones(
  milestones: readonly number[] | undefined,
): readonly number[] {
  if (!milestones) {
    return DEFAULT_MILESTONES;
  }
  return milestones
    .filter((m) => Number.isFinite(m) && m >= 0 && m <= 100)
    .sort((a, b) => a - b);
}

function defaultFormat(snapshot: ProgressValueSnapshot): string {
  if (snapshot.isIndeterminate) {
    return "Loading";
  }
  if (snapshot.isComplete) {
    return "Complete";
  }
  return `${snapshot.percentage ?? 0}% complete`;
}

/**
 * Coordinates opt-in milestone & completion announcements via `@zealakit/ui-engine`
 * without creating per-component live regions (`NQ2`).
 */
export function createProgressAnnouncer(
  initialConfig: ProgressAnnounceConfig | undefined,
  initialPoliteness: Politeness = "polite",
): ProgressAnnouncer {
  let config = initialConfig;
  let politeness = initialPoliteness;
  const announcedMilestones = new Set<number>();
  let announcedIndeterminate = false;
  let lastPercentage: number | null = null;

  function reset(): void {
    announcedMilestones.clear();
    announcedIndeterminate = false;
    lastPercentage = null;
  }

  function notify(snapshot: ProgressValueSnapshot): void {
    if (!config) {
      return;
    }

    const opts = typeof config === "object" ? config : {};
    const format = opts.format ?? defaultFormat;

    if (snapshot.isIndeterminate) {
      announcedMilestones.clear();
      lastPercentage = null;
      if (opts.announceIndeterminate === true && !announcedIndeterminate) {
        announcedIndeterminate = true;
        const msg = format(snapshot);
        if (typeof msg === "string" && msg.trim() !== "") {
          announce(msg, { politeness });
        }
      }
      return;
    }

    announcedIndeterminate = false;
    const pct = snapshot.percentage ?? 0;

    if (lastPercentage !== null && pct < lastPercentage) {
      for (const m of Array.from(announcedMilestones)) {
        if (m > pct) {
          announcedMilestones.delete(m);
        }
      }
    }
    lastPercentage = pct;

    const milestones = normalizeMilestones(opts.milestones);
    let highestCrossed: number | null = null;
    for (const m of milestones) {
      if (pct >= m && !announcedMilestones.has(m)) {
        announcedMilestones.add(m);
        highestCrossed = m;
      }
    }

    if (highestCrossed !== null) {
      const msg = format(snapshot);
      if (typeof msg === "string" && msg.trim() !== "") {
        announce(msg, { politeness });
      }
    }
  }

  return {
    notify,
    reset,
    sync(nextConfig, nextPoliteness = "polite") {
      config = nextConfig;
      politeness = nextPoliteness;
    },
  };
}
