export type ProgressErrorCode =
  | "INVALID_RANGE"
  | "INVALID_DIMENSION"
  | "INVALID_ORIENTATION"
  | "INVALID_STEP_COUNT"
  | "INVALID_LINEAR_CONFIG";

/** Typed configuration error thrown synchronously on invalid structural options. */
export class ProgressOptionsError extends Error {
  readonly code: ProgressErrorCode;

  constructor(code: ProgressErrorCode, message: string) {
    super(message);
    this.name = "ProgressOptionsError";
    this.code = code;
  }
}
