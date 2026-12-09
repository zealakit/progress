const seenWarnings = new Set<string>();

type RuntimeHost = {
  readonly process?: {
    readonly env?: Readonly<Record<string, string | undefined>>;
  };
  readonly console?: {
    readonly warn?: (message: string) => void;
  };
};

function isProduction(): boolean {
  try {
    const host = globalThis as RuntimeHost;
    return host.process?.env?.["NODE_ENV"] === "production";
  } catch {
    return false;
  }
}

/** Emit a dev-only warning once per unique code+message key. */
export function devWarn(
  code: string,
  message: string | (() => string),
  onceKey?: string,
): void {
  if (isProduction()) {
    return;
  }
  const resolved = typeof message === "function" ? message() : message;
  const key = onceKey ?? `${code}:${resolved}`;
  if (seenWarnings.has(key)) {
    return;
  }
  seenWarnings.add(key);
  const warn = (globalThis as RuntimeHost).console?.warn;
  if (typeof warn === "function") {
    warn(`[@zealakit/progress:${code}] ${resolved}`);
  }
}

/** Clear deduplicated warning cache (test helper). */
export function resetDevWarnings(): void {
  seenWarnings.clear();
}
