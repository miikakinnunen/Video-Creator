import { useCallback, useEffect, useRef, useState } from "react";

import {
  renderActiveAttemptStatuses,
  renderRecoveryActions,
  renderStageNames,
  renderTerminalAttemptStatuses,
  type RenderAttemptObservation
} from "../render/index.js";
import type { ShellApiClient } from "./api-client.js";

export interface TrackedRenderAttempt {
  readonly projectId: string;
  readonly attempt: RenderAttemptObservation;
  readonly phase: "live" | "retrying" | "paused" | "terminal";
  readonly checkedAt: number;
}

const observedStatuses: readonly unknown[] = [...renderActiveAttemptStatuses, ...renderTerminalAttemptStatuses];
const stageNames: readonly unknown[] = renderStageNames;
const recoveryActions: readonly unknown[] = renderRecoveryActions;
const observationDeadlineMs = 5_000;
const observationRetryDelaysMs = [1_000, 2_000] as const;

export function isActiveRenderAttempt(attempt: RenderAttemptObservation): boolean {
  return (renderActiveAttemptStatuses as readonly string[]).includes(attempt.status);
}

export function readObservedRenderAttempt(value: unknown): RenderAttemptObservation | undefined {
  if (!isRecord(value) || typeof value.attemptId !== "string" || value.attemptId.trim().length === 0
    || !observedStatuses.includes(value.status)
    || ![value.stage, value.lastStage].every((stage) => stage === undefined || stageNames.includes(stage))
    || ![value.queuedAt, value.startedAt, value.completedAt].every(isOptionalTimestamp)
    || ![value.blockingIssues, value.warnings].every(isOptionalIssueList)) return undefined;

  const recovery = value.recovery;
  if (recovery !== undefined && (!isRecord(recovery) || !recoveryActions.includes(recovery.action)
    || typeof recovery.message !== "string")) return undefined;
  return value as unknown as RenderAttemptObservation;
}

/** Owns progress reads and cancellation for the selected project's exact attempt. */
export function useRenderObservation(
  read: ShellApiClient["readRenderAttemptObservation"],
  projectId: string | undefined,
  enabled: boolean,
  intervalMs: number
) {
  const [tracked, setTracked] = useState<TrackedRenderAttempt>();
  const current = useRef<TrackedRenderAttempt | undefined>(undefined);
  const version = useRef(0);
  const resumePending = useRef<TrackedRenderAttempt | undefined>(undefined);

  const publish = useCallback((value: TrackedRenderAttempt | undefined) => {
    const previous = current.current;
    if (value?.projectId !== previous?.projectId || value?.attempt.attemptId !== previous?.attempt.attemptId
      || (value?.phase === "terminal" && previous?.phase !== "terminal")) {
      version.current++;
    }
    current.current = value;
    setTracked(value);
  }, []);

  const seed = useCallback((id: string, value: unknown, source: "start" | { readonly version: number }) => {
    if (source !== "start" && source.version !== version.current) return;
    const attempt = readObservedRenderAttempt(value);
    if (attempt === undefined) return;
    const previous = current.current?.projectId === id ? current.current : undefined;
    const active = isActiveRenderAttempt(attempt);
    if (!active && (source === "start" || previous === undefined)) return;
    if (previous?.attempt.attemptId === attempt.attemptId
      && (active || previous.phase === "terminal")) return;
    publish({ projectId: id, attempt, phase: active ? "live" : "terminal", checkedAt: Date.now() });
  }, [publish]);

  useEffect(() => {
    if (current.current !== undefined && current.current.projectId !== projectId) publish(undefined);
  }, [projectId, publish]);

  const observation = projectId === tracked?.projectId ? tracked : undefined;
  const attempt = observation?.attempt;
  const activeAttemptId = attempt !== undefined && observation?.phase !== "paused" && isActiveRenderAttempt(attempt)
    ? attempt.attemptId : undefined;
  useEffect(() => {
    if (!enabled || projectId === undefined || activeAttemptId === undefined || typeof read !== "function") return;
    const observationProjectId = projectId;
    const observedVersion = version.current;
    const controller = new AbortController();
    const ownsAttempt = () => !controller.signal.aborted && version.current === observedVersion;
    const resuming = resumePending.current !== undefined && resumePending.current === current.current;
    resumePending.current = undefined;
    let timer = setTimeout(poll, resuming ? 0 : intervalMs);
    let failures = 0;

    async function poll() {
      try {
        const response = await readBeforeDeadline((signal) => read(observationProjectId, { signal }), controller.signal);
        if (!ownsAttempt()) return;
        const attempt = response?.projectId === observationProjectId && response.status === "available"
          ? readObservedRenderAttempt(response.attempt) : undefined;
        if (attempt === undefined) throw new Error("Missing or invalid current render attempt evidence.");
        failures = 0;
        publish({
          projectId: observationProjectId, attempt, checkedAt: Date.now(),
          phase: isActiveRenderAttempt(attempt) ? "live" : "terminal"
        });
        if (attempt.attemptId === activeAttemptId && isActiveRenderAttempt(attempt)) {
          timer = setTimeout(poll, intervalMs);
        }
      } catch {
        const previous = current.current;
        if (!ownsAttempt() || previous === undefined) return;
        const retryDelay = observationRetryDelaysMs[failures++];
        publish({ ...previous, phase: retryDelay === undefined ? "paused" : "retrying" });
        if (retryDelay !== undefined) timer = setTimeout(poll, retryDelay);
      }
    }

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeAttemptId, enabled, intervalMs, projectId, publish, read]);

  function resume() {
    const previous = current.current;
    if (previous?.phase !== "paused" || previous.projectId !== projectId) return;
    const resumed = { ...previous, phase: "retrying" } as const;
    resumePending.current = resumed;
    publish(resumed);
  }

  return { observation, seed, version, resume, clear: () => publish(undefined) };
}

/** Bounds one request even when its transport ignores the abort signal. */
async function readBeforeDeadline<T>(read: (signal: AbortSignal) => Promise<T>, lifetime: AbortSignal): Promise<T> {
  const deadline = new AbortController();
  const signal = AbortSignal.any([lifetime, deadline.signal]);
  const timer = setTimeout(() => deadline.abort(), observationDeadlineMs);
  let onAbort: (() => void) | undefined;
  try {
    return await new Promise((resolve, reject) => {
      signal.throwIfAborted();
      onAbort = () => reject(signal.reason);
      signal.addEventListener("abort", onAbort, { once: true });
      Promise.resolve().then(() => {
        signal.throwIfAborted();
        return read(signal);
      }).then(resolve, reject);
    });
  } finally {
    clearTimeout(timer);
    if (onAbort !== undefined) signal.removeEventListener("abort", onAbort);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOptionalTimestamp(value: unknown): boolean {
  return value === undefined || (typeof value === "string" && Number.isFinite(Date.parse(value)));
}

function isOptionalIssueList(value: unknown): boolean {
  return value === undefined || (Array.isArray(value) && value.every((issue: unknown) =>
    isRecord(issue) && typeof issue.code === "string" && typeof issue.message === "string"));
}
