/**
 * Defines the durable attempt repository and deterministic scheduler seams.
 * Adapters own persistence layout, atomic writes, and process scheduling;
 * renderer callers receive only layout-free attempt, log, and recovery data.
 */
import type {
  RenderActiveAttemptStatus,
  RenderAttemptStatus,
  RenderAttemptSummary,
  RenderIssue,
  RenderLogEntry,
  RenderProjectInput,
  RenderRuntimeOwnerEvidence
} from "./index.js";

/** Successful and recovery-oriented attempt reads. */
export type ReadRenderAttemptRepositoryResult =
  | { readonly status: "available"; readonly attempt: RenderAttemptSummary }
  | { readonly status: "none" }
  | {
      readonly status: "recovery";
      readonly issue: RenderIssue;
      readonly attemptId?: string;
      readonly lastKnownAttempt?: RenderAttemptSummary;
    };

/** Result of atomically creating one project attempt. */
export type CreateRenderAttemptRepositoryResult =
  | { readonly status: "created"; readonly attempt: RenderAttemptSummary }
  | { readonly status: "active-attempt"; readonly attempt: RenderAttemptSummary }
  | { readonly status: "recovery"; readonly issue: RenderIssue };

/** Result of claiming a queued attempt for one runtime owner. */
export type ClaimRenderAttemptRepositoryResult =
  | { readonly status: "claimed"; readonly attempt: RenderAttemptSummary }
  | { readonly status: "already-claimed"; readonly attempt: RenderAttemptSummary }
  | { readonly status: "not-claimable"; readonly attempt?: RenderAttemptSummary }
  | { readonly status: "recovery"; readonly issue: RenderIssue };

/** Atomic lifecycle update guarded by the attempt's expected current state. */
export interface TransitionRenderAttemptInput extends RenderProjectInput {
  readonly attemptId: string;
  readonly expectedStatuses: readonly RenderAttemptStatus[];
  readonly attempt: RenderAttemptSummary;
}

/** Durable repository boundary used by service and worker processes. */
export interface RenderAttemptRepository {
  createAttempt(input: RenderProjectInput & { readonly attempt: RenderAttemptSummary }): Promise<CreateRenderAttemptRepositoryResult>;
  readCurrent(input: RenderProjectInput): Promise<ReadRenderAttemptRepositoryResult>;
  readAttempt(input: RenderProjectInput & { readonly attemptId: string }): Promise<ReadRenderAttemptRepositoryResult>;
  listAttempts(input: RenderProjectInput): Promise<readonly RenderAttemptSummary[]>;
  claimAttempt(input: RenderProjectInput & {
    readonly attemptId: string;
    readonly expectedStatus: RenderActiveAttemptStatus;
    readonly owner: RenderRuntimeOwnerEvidence;
  }): Promise<ClaimRenderAttemptRepositoryResult>;
  transitionAttempt(input: TransitionRenderAttemptInput): Promise<ReadRenderAttemptRepositoryResult>;
  appendLog(input: RenderProjectInput & { readonly attemptId: string; readonly entry: RenderLogEntry }): Promise<void>;
  readLogs(input: RenderProjectInput & { readonly attemptId: string }): Promise<readonly RenderLogEntry[]>;
}

/** Stable identity passed from Start render to a background worker. */
export interface RenderScheduledAttempt extends RenderProjectInput {
  readonly attemptId: string;
}

/** Deterministic background boundary; production may enqueue, tests may drain. */
export interface RenderAttemptScheduler {
  schedule(input: RenderScheduledAttempt, run: (input: RenderScheduledAttempt) => Promise<void>): void;
}
