## Context

The current Render and Outputs implementation composes package handoff, renderer, and quality resources in `App.tsx`. Durable domain state is identity-bound, but several React feedback values are not: instruction text, task status overrides, issues, frame object URLs, and shared refresh completion can outlive the task/report that produced them. The UI also renders backend enum fields directly, uses one publish-review predicate for every decision, and exposes discovered output paths without a route that can safely serve their bytes.

The existing backend already discovers successful outputs and captions through renderer-owned services, and the quality service owns immutable reports and exact-identity review decisions. This change preserves those ownership boundaries. It adds an output-delivery adapter at the shell edge and refines quality decision validation rather than letting React inspect arbitrary project files or weaken concurrency checks.

## Goals / Non-Goals

**Goals:**

- Ensure transient package and quality UI state never appears under a different task, report, project, or output identity.
- Make every completed mutation reconcile against an authoritative workflow snapshot before pending state clears.
- Present one lifecycle-valid primary action and explain unmet prerequisites for other actions.
- Distinguish active render progress from terminal outcome and keep diagnostic fields secondary.
- Support auditable rejection/change requests without requiring the positive evidence needed for acceptance.
- Fetch each representative frame at most once per assessment lifecycle and cancel obsolete work.
- Let operators preview and download discovered project outputs through a contained, range-capable backend route.
- Cover the reported transitions and races with deterministic component, service, route, and Playwright tests.

**Non-Goals:**

- Running or supervising Codex from the application.
- Changing render-package, render-attempt, quality-report, or output persistence formats.
- Adding cloud storage, transcoding, a general-purpose project file server, or a platform-specific reveal-in-folder command.
- Moving quality assessment or publish review into Outputs; Outputs consumes the resulting evidence and history.
- Deduplicating durable renderer log records whose repetition may be diagnostically meaningful.

## Decisions

### 1. Scope transient state by durable identity and ignore obsolete completions

Package feedback will carry `projectId` and `taskId`; local instruction, status override, issues, and operation state will reset when the displayed identity changes. Async task operations will capture their initiating identity and update state only if that identity is still current. Selection itself remains URL-backed and authoritative.

Representative-frame state will be a cache scoped to `projectId + assessmentId`, with an in-flight set and `AbortController`. A report change aborts obsolete requests, revokes obsolete object URLs, resets the cache, loads the assessment's unique missing frame IDs once, and commits resolved sources in one batched update. Failed IDs can be retried by an explicit refresh, but rerenders do not restart in-flight requests.

Keeping unkeyed component state and clearing it only when requests start was rejected because a selection change without a new action still exposes stale content. Remounting the entire stage by task ID was rejected because it also discards unrelated stable workflow state and obscures identity ownership.

### 2. Await authoritative reconciliation after mutations

Stage action completion will become awaitable. Package, render, assessment, baseline, and review handlers will keep their pending state until the shared loader has applied a workflow snapshot for the initiating project/task. Assessment completion will use the returned assessment/report identity when available and continue bounded reads while that exact assessment is non-terminal or its newly published report is not yet visible; a typed timeout leaves a visible refresh/recovery action instead of reverting to prior evidence as if current.

Backend mutation results remain domain-owned and exact-identity-bound. The shell may return a refreshed aggregate alongside a mutation result where this avoids an extra race, but React will not construct a synthetic report from POST data.

Fire-and-forget `onActionComplete()` was rejected because clearing pending state before the refresh is applied produces the observed stale page. Unbounded polling was rejected because local persistence failures need a terminal, actionable state.

### 3. Derive operator presentation and action eligibility from lifecycle state

Pure presentation helpers will translate task, render-attempt, report, baseline, and decision data into labeled status fields, current/last-completed step, a primary next action, secondary actions, and unmet-prerequisite messages. Queued/running attempts show their live stage. Succeeded attempts show `Render complete`, completion time, and output; failed/interrupted attempts show terminal recovery. An internal `lastStage` is diagnostic only after termination.

Package actions will be table-driven by selected task lifecycle and available prepared request/package evidence. The duplicate apparent execution control will be removed or labeled `Generate rerun instructions`; imported tasks will not offer import as the primary action. Disabled controls that remain visible will list the exact unmet prerequisites and focus/link to their corresponding evidence where practical.

Render-log rows will use a view identity composed from attempt identity and append-order index (with content retained for diagnostics), so byte-identical entries remain visible without duplicate React keys. A new durable log ID was rejected because the issue is view identity, not evidence identity, and changing persistence would add migration work without user value.

### 4. Validate publish-review decisions by outcome on both client and server

Acceptance requires a current passing report/review candidate, an accepted current representative-frame baseline, every positive checklist confirmation, all warning dispositions, exact displayed identities, and optional notes. Rejection and request-changes require a current report/output identity plus non-blank reason/notes, but do not require a positive checklist, accepted baseline, or positive warning dispositions. The quality service, not only React, will enforce this matrix and return typed missing-prerequisite or stale-identity issues.

Negative decisions remain immutable evidence and do not promote the output. Existing accepted decisions and reports need no migration. Applying the acceptance predicate to all outcomes was rejected because it prevents recording the very evidence that explains why a candidate should not advance.

### 5. Serve only discovered output identities through a contained shell adapter

The frontend will request media or download bytes by stable output/artifact identity, never by a client-supplied filesystem path. A shell output-delivery service will resolve that identity through the renderer's discovered successful outputs, resolve the stored project-relative artifact reference beneath the selected project root, reject traversal/symlink escape and unsupported artifact kinds, verify the file is a current regular file, and return metadata plus a readable stream.

The Fastify route will support `GET`/`HEAD`, MP4 byte ranges for browser seeking, appropriate `Content-Type`, `Content-Length`, `Accept-Ranges`, and an attachment disposition for explicit downloads. Caption tracks will be served only when referenced by the discovered output bundle and will use their supported text MIME types. Missing, stale, or unsafe artifacts return typed 404/409 responses without exposing absolute host paths.

A general static directory mount and a route accepting `artifactRef` were rejected because both expand the shell into an arbitrary project-file server. Platform-specific reveal-in-folder behavior is deferred; copy path uses the already displayed project-relative reference.

### 6. Make Outputs a consumer surface

Render retains request/import/approval, render start/progress, assessment, baseline, and publish-review controls. Outputs lists successful deliverables and their strongest honest classification/history, presents labeled attempt/storyboard/time/size/duration/caption metadata, embeds the selected MP4 with caption tracks when available, and provides Download and Copy path actions. It does not mount a second `ProductionQualityWorkflow`.

Keeping the full quality workflow duplicated on both tabs was rejected because it creates two action surfaces with independent transient state and makes Outputs less useful for its named purpose.

## Risks / Trade-offs

- **[A selected artifact is replaced between discovery and streaming]** → Resolve and revalidate the discovered identity for each request; return stale/not-found rather than serving unverified bytes.
- **[Symlink or encoded-path input escapes the project]** → Accept only server-discovered identities, canonicalize both project and artifact paths, require containment and regular-file checks, and never return absolute paths.
- **[Polling makes an assessment look permanently busy]** → Bound polling by attempts/time, preserve the exact assessment identity, and end with explicit delayed-publication guidance and manual retry.
- **[Strict lifecycle gating hides useful recovery operations]** → Keep valid secondary actions visible with clear labels and prerequisite explanations; retain raw diagnostics under progressive disclosure.
- **[Object URLs leak browser memory]** → Revoke URLs on assessment/project replacement and component unmount.
- **[Negative-decision contract broadening affects callers]** → Add service-level table tests for all outcomes and retain exact identity/staleness validation for every decision.

## Migration Plan

1. Refine quality decision validation and tests without changing stored report/decision schemas.
2. Add the contained output-delivery service, typed routes, range tests, and frontend client methods behind existing discovered identities.
3. Introduce identity-scoped state/reconciliation and presentation helpers with component regression tests.
4. Split Render and Outputs responsibilities, then add end-to-end playback/download and lifecycle tests.

Rollback removes the delivery routes and new UI controls while leaving output files and immutable quality history untouched. Existing output discovery, render execution, and stored decisions remain readable.

## Open Questions

No blocking product decisions remain. The first implementation can omit reveal-in-folder; adding it later requires a separately reviewed local-host capability and platform policy.
