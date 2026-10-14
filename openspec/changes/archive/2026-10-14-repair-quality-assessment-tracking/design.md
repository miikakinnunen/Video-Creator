## Context

Issues 1–3 reproduce against a five-minute successful technical render. `App.tsx` uses eight 250 ms polls and `reconcileAssessmentPublication` assumes success after exhaustion; the timeout path leaves `stage-action-start` unmatched in `app-state.ts`. A shared passing-report predicate also contradicts the synced quality service's decision-specific contract. Existing report publication, stale guards, duplicate suppression, and negative-decision operations remain the authority.

## Goals / Non-Goals

**Goals:** honest job state through a 30-second assessment, automatic exact-report replacement, balanced parent loading ownership, usable resumption, and frontend/backend decision parity.
**Non-Goals:** policy changes, new analyzer jobs, moving controls out of Render, or changing the MP4 during assessment.

## Decisions

1. Model tracking by project/output/assessment/action generation. Execution (`queued`/`running`/terminal) and successful-but-unpublished evidence are separate phases. Default execution tracking uses a 120-second elapsed budget, 500 ms initial interval, exponential backoff capped at 2 seconds; publication reconciliation gets a separate 30-second budget starting only after genuine success. These are injectable test/runtime options, never evidence of success. A poll-count extension alone would still conflate states.
2. At a budget boundary retain exact assessment identity and last observed status, label prior report as prior evidence, release owned busy state, and expose Resume/Refresh. Resume reads the existing assessment; it does not enqueue another. Revalidate active work before enabling a new assessment; backend duplicate protection stays authoritative.
3. Parent busy state uses an ownership token. Completion happens in every exit/finally path, independently from evidence refresh; a late completion cannot clear a newer action. Abort outstanding reads and ignore late results on unmount, project/output replacement, or superseding tracking generation. Navigation detaches observation, never cancels the backend job.
4. Separate current exact report/output eligibility from passing acceptance eligibility. Negative decisions require current evidence plus trimmed reason; acceptance adds report pass, current baseline, checklist, and warning dispositions. Existing typed service conflicts remain the final gate.
   Approved implementation amendment: recorded negative-decision responses retain the current report's candidate classification (`technical-render` for failed reports, `review-candidate` for passing reports); accepted decisions return `publish-candidate`. Extend `SubmitQualityReviewDecisionResult` to admit `technical-render`. This changes no persisted schema or quality threshold.
5. Preserve the complete existing shell requirement in the delta and add regression scenarios. The separate review-presentation proposal extends report/guidance concerns without replacing this same requirement.

## Risks / Trade-offs

- Longer tracking increases reads → capped backoff, one observer per identity, cancellation, and deterministic fake-time tests.
- A suspended job may continue server-side → show last-known status, offer read-only resume, and keep duplicate-start suppression.
- Parent refresh races may strand or clear loading → token-aware reducer transitions and tests with overlapping generations.

## Migration Plan

No persisted quality schema changes. Introduce the tracker and token transitions behind current assessment actions, then verify existing immediate/delayed cases plus production-duration cases. Rollback restores frontend behavior without altering reports, attempts, or decisions.

## Integration and dependency audits

No declared blocking change: this consumes synced shell and publish-quality contracts, not the unarchived package-preparation change. Public operations used are assessment start/read, exact-output/current report read, frame read, baseline decision, and decision-specific review submission. Existing sample and historical reads remain available through their established owners. PIL-22 is reopened because its prior frontend closure is contradicted by these reproductions; preserve its historical verification. No new binary, credential, port, flag, or provider is required.

## Open Questions

None blocking proposal readiness; tune polling budgets only from runtime evidence while preserving bounded truthful states.

