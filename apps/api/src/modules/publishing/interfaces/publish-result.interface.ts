export interface PublishResult {
  success: boolean;

  platformPostId?: string;
  platformPostUrl?: string;

  errorCode?: string;
  errorMessage?: string;

  retryable?: boolean;
  retryAfterSeconds?: number;

  rawResponse?: unknown;
  providerMetadata?: any;

  // ----- PATCH‑06: added for idempotent duplicate handling -----
  /** True when the result represents a duplicate publish that was ignored. */
  duplicate?: boolean;

  /** True when the publish operation was intentionally skipped (e.g., duplicate). */
  skipped?: boolean;

  /** Machine‑readable reason code – e.g., "DUPLICATE_PUBLISH". */
  reason?: string;
}

export class PublishingJobException extends Error {
  constructor(public readonly result: PublishResult) {
    super(result.errorMessage || "Publishing failed");
    Object.setPrototypeOf(this, PublishingJobException.prototype);
  }
}
