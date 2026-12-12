## Context

The shell currently polls the aggregate production workflow from the Render tab. A successful response updates the tab snapshot and schedules another poll. A rejection sets a shell error and leaves the snapshot in place. Switching tabs tears down the poll. The existing project status route also runs durable output discovery on every request. Review & Publish loads a separate snapshot and holds the operator's selected output in tab state.

## Goals / Non-Goals

**Goals**

- Give Render and the workflow navigator one bounded, recoverable observation of the current attempt.
- Surface a verified terminal result promptly and reconcile affected evidence without losing the operator's place.
- Keep package/start authority and output/quality authority in their existing domain paths.

**Out of scope**

- Issues 5–7, backend render execution deadlines, background tracking for closed projects, and changes to output promotion, quality assessment, or publication rules.

## Decisions

### Use a narrow current-attempt route

Expose a typed project-scoped GET at `/api/projects/:projectId/render/attempt-observation` through the default renderer and shell client. Reuse durable attempt lookup and restart reconciliation. Return the project identity and the lifecycle status, attempt ID, stage, timestamps and recovery evidence when available. Model no attempt, blocked repository state and unavailable renderer explicitly. Keep the existing status route for callers that need its combined attempt/output response. The aggregate workflow would repeat package and quality inspection, and the existing status route would repeat output discovery. The new reader can use the current repository without either recurring cost.

Steady-state observation performs zero writes. Discovery of a foreign-owned active attempt may run the existing restart repair, which durably records the interruption and appends its diagnostic log entry. This repair is the only permitted write on this GET.

### Let the selected project own the observer

Seed it with authoritative active-attempt evidence from Start (including an existing active-attempt response) or a normal Render read. Keep one observer per selected project, with project, attempt and generation guards on every update. Existing project-open or stage data may seed observation only when it contains exact active-attempt evidence. Returning to a project can acquire a fresh seed. A recommendation, a coarse dashboard stage state, or absence of an attempt in a failed read gives no observation authority.

Use the current healthy cadence (one second by default), a five-second browser deadline per status read, and up to two retries after consecutive read failures with one- and two-second backoff. Reset the failure count on a valid observation. Abort the request at expiry and invalidate late results even if a transport ignores abort. During retry or pause, retain the last successful status and check time and identify them as such. Resume immediately with a fresh retry budget and keep the last-known evidence visible until a valid response arrives. Cancel timers and browser requests on project exit, observer supersession or unmount. An observation deadline only governs the browser's status read.

Treat a blocked, unavailable, malformed, missing or mismatched observation as a read problem for the tracked identity. A valid response naming a different current attempt may supersede tracking and seed that new active attempt. It cannot resolve the old attempt as succeeded or failed. Reconcile current evidence separately when the project reports a different terminal attempt. Use the existing assessment tracker's cancellation and last-known status patterns where they fit; render has its own lifecycle and budget.

### Separate terminal status from refresh results

When a verified attempt reaches succeeded, failed or interrupted, stop progress polling and show its terminal status immediately. Reconcile the canonical dashboard and the evidence relevant to any selected Render or Review & Publish view with independently owned reads. Review & Publish should be able to show a newly discovered output even while another readiness resource is pending. Use the established read models and authority checks for package evidence and exact-output quality. Keep terminal refresh deadlines compatible with the existing backend readiness budget.

Bind dashboard publication to the project and reconciliation generation. Bind visible evidence to the current stage and, where relevant, package task or exact output identity. Coalesce terminal handling per attempt and let retries revisit only missing reads. Preserve readable prior evidence through failures, make those failures retryable, and display a terminal render outcome separately from a delayed output or readiness refresh. Keep an existing explicit historical selection using stable output identity while that output remains discoverable. A read that fails or is still pending cannot clear the selection.

The Render row exposes attempt status through text at wide and narrow widths. A recommended step uses its own label. Render launch remains disabled if an active attempt is known or status authority is unresolved. A terminal observation cannot by itself authorize a launch. Package approval and freshness, explicit recovery, and backend launch validation continue to govern Start.

## Risks / Trade-offs

- A client adds a new read during active renders. The narrow route and single in-flight observer bound repeated work, and route tests will pin the read surface.
- Terminal reconciliation can race with navigation, project switches, manual refresh and package-task changes. Each result checks its scope before publishing, and tests deliberately settle requests out of order.
- A render can finish before output or quality reads settle. Retained output evidence stays visible during refresh, and only authoritative discovery and exact-output quality data can advance their respective presentation.

## Migration Plan

Ship the backend reader, client and shell together through the default local startup. The read uses current persisted attempts and does not require a storage migration. Existing status route consumers can continue to use their existing response contract.
