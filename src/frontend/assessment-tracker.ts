/** Observes one exact backend assessment; owns bounded reads, never starts or cancels backend jobs. */
export type AssessmentStatus = "queued" | "running" | "succeeded" | "failed" | "interrupted";
export interface AssessmentObservation {
  readonly assessmentId: string;
  readonly status: AssessmentStatus;
  readonly phase: "execution" | "publication" | "applied" | "terminal" | "suspended" | "read-error";
  readonly issues: readonly { readonly code: string; readonly message: string; readonly field?: string }[];
  /** Transport detail for an expandable inspector, never the primary recovery message. */
  readonly diagnostic?: string;
}
export interface AssessmentTrackingOptions {
  readonly executionBudgetMs: number;
  readonly publicationBudgetMs: number;
  readonly initialIntervalMs: number;
  readonly maxIntervalMs: number;
}
export const defaultAssessmentTrackingOptions: AssessmentTrackingOptions = {
  executionBudgetMs: 240_000, publicationBudgetMs: 90_000, initialIntervalMs: 500, maxIntervalMs: 2_000
};

/** Read-only resumption starts a fresh observation budget and retains the last genuine job status. */
export async function trackAssessment(input: {
  readonly initial: AssessmentObservation;
  readonly projectId: string;
  readonly outputHash: string;
  readonly controller: AbortController;
  readonly options: AssessmentTrackingOptions;
  readonly read: (signal: AbortSignal) => Promise<unknown>;
  readonly refresh: (signal: AbortSignal) => Promise<unknown>;
  readonly matchesReport: (value: unknown) => boolean;
  readonly observe: (value: AssessmentObservation) => void;
}): Promise<AssessmentObservation> {
  const { signal } = input.controller;
  let observation = input.initial;
  let publication = observation.status === "succeeded";
  let deadline = Date.now() + (publication ? input.options.publicationBudgetMs : input.options.executionBudgetMs);
  let interval = input.options.initialIntervalMs;
  const publish = (value: AssessmentObservation): AssessmentObservation => {
    observation = value;
    if (!signal.aborted) input.observe(value);
    return value;
  };
  try {
    publish({ ...observation, diagnostic: undefined, phase: publication ? "publication" : "execution" });
    for (;;) {
      if (signal.aborted) throw signal.reason;
      const response = await bounded(() => input.read(signal), deadline, signal);
      const record = assessmentRecord(response);
      const jobOutput = isRecord(record?.input) && isRecord(record.input.output) ? record.input.output.outputHash : undefined;
      if (record?.assessmentId !== observation.assessmentId ||
          (record.projectId !== undefined && record.projectId !== input.projectId) ||
          (record.outputHash !== undefined && record.outputHash !== input.outputHash) ||
          (jobOutput !== undefined && jobOutput !== input.outputHash) ||
          !isAssessmentStatus(record.status)) throw new Error("Missing or mismatched exact assessment evidence.");
      const status = record.status;
      const issues = Array.isArray(record.issues) ? record.issues.filter(isIssue) : [];
      if (status === "failed" || status === "interrupted") return publish({ ...observation, status, phase: "terminal", issues });
      if (status === "succeeded") {
        if (!publication) {
          publication = true;
          deadline = Date.now() + input.options.publicationBudgetMs;
          interval = input.options.initialIntervalMs;
        }
        publish({ ...observation, status, phase: "publication", issues });
        const value = await bounded(() => input.refresh(signal), deadline, signal);
        if (input.matchesReport(value)) return publish({ ...observation, phase: "applied", issues: [] });
      } else {
        if (publication) throw new Error("Assessment status regressed after success.");
        publish({ ...observation, status, phase: "execution", issues });
      }
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new TrackingBudgetExpired();
      // A positive delay also prevents a zero-cadence test override from spinning forever.
      await bounded(() => delay(Math.min(Math.max(1, interval), remaining), signal), deadline, signal);
      interval = Math.min(input.options.maxIntervalMs, Math.max(1, interval * 2));
    }
  } catch (error) {
    if (signal.aborted) throw error;
    const exhausted = error instanceof TrackingBudgetExpired;
    const result: AssessmentObservation = {
      ...observation, phase: exhausted ? "suspended" : "read-error",
      diagnostic: exhausted ? undefined : error instanceof Error ? error.message : String(error),
      issues: [{
        code: exhausted ? publication ? "assessment-publication-delayed" : "assessment-tracking-suspended" : "assessment-read-failed",
        field: "qualityReport",
        message: exhausted
          ? publication
            ? `Assessment ${observation.assessmentId} succeeded, but its authoritative report is not available yet. Resume assessment tracking or Refresh Render to retry.`
            : `Assessment ${observation.assessmentId} tracking paused; last-known status: ${observation.status}. Resume assessment tracking or Refresh Render to retry.`
          : `Assessment ${observation.assessmentId} could not be read. Resume assessment tracking or Refresh Render to retry.`
      }]
    };
    publish(result);
    input.controller.abort();
    return result;
  }
}

export function assessmentRecord(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined;
  const candidate = isRecord(value.value) ? value.value : isRecord(value.assessment) ? value.assessment : value;
  return typeof candidate.assessmentId === "string" ? candidate : undefined;
}
export function isAssessmentStatus(value: unknown): value is AssessmentStatus {
  return ["queued", "running", "succeeded", "failed", "interrupted"].includes(value as string);
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null; }
function isIssue(value: unknown): value is { code: string; message: string } {
  return isRecord(value) && typeof value.code === "string" && typeof value.message === "string";
}
class TrackingBudgetExpired extends Error {}

function bounded<T>(operation: () => Promise<T>, deadline: number, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const remaining = deadline - Date.now();
    if (remaining <= 0) { reject(new TrackingBudgetExpired()); return; }
    const onAbort = () => finish(() => reject(signal.reason));
    const timer = setTimeout(() => finish(() => reject(new TrackingBudgetExpired())), remaining);
    function finish(action: () => void) { clearTimeout(timer); signal.removeEventListener("abort", onAbort); action(); }
    signal.addEventListener("abort", onAbort, { once: true });
    Promise.resolve().then(operation).then(value => finish(() => resolve(value)), error => finish(() => reject(error)));
  });
}
function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener("abort", onAbort); resolve(); }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
