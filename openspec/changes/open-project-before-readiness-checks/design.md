## Context

The project browser already lists manifests without invoking domain readiness. Selecting a card calls the canonical dashboard route, which waits for source and editorial evidence, Narration and timeline readiness, and production workflow inspection before the frontend mounts the workspace. The same canonical projection supports other callers, including refresh after mutations. The current browser deadline bounds the wait but cannot open the workspace when a read times out.

## Goals / Non-Goals

**Goals**

- Mount a navigable workspace once current project metadata is available.
- Apply current backend workflow guidance when it arrives and preserve any stage the operator explicitly selected.
- Keep the mounted workspace usable through readiness failures and retries, with actions tied to the authority they require.

**Non-Goals**

- Domain validation performance, backend inspection budgets, project file formats, and renderer execution policy are outside this change.
- Project creation and mutation acknowledgement keep their existing contracts. A retry of dashboard readiness after creation uses the confirmed project's ID.

## Decisions

1. **Add a lightweight project-entry route.** Use `GET /api/projects/:projectId/workspace` with a distinct typed response containing validated project ID, title, update metadata, and explicit pending workflow state. Use the existing workspace manifest loader with its project identity and recovery behavior. Return a scoped error for missing or invalid metadata and map it to the existing browser recovery UI. The route bypasses domain projection, provider validation, and readiness reads. Cached discovery cards can remain visible during this read. Reusing the card alone would miss manifest changes between discovery and Open. The existing `GET /api/projects/:projectId` remains the authoritative dashboard read.
2. **Track project identity separately from authoritative dashboard data.** Mount the workspace header and navigator once entry succeeds. Give it a neutral pending view until either the operator selects a stage or current readiness supplies a recommended one. Independent stage reads use the mounted project ID. Existing stage-specific pending and error handling applies to those reads. Derive action availability from current route-backed prerequisites and leave guidance that needs missing authority pending or unavailable. A fabricated dashboard DTO would let defaults for readiness or completion leak into action gating and guidance.
3. **Give the initial background readiness read a dedicated browser deadline.** Use the existing deadline and error helper with a 20-minute budget for the automatic dashboard read after mounting and for each retry of that read. Project entry, stage reads, post-mutation refreshes, and backend inspections use their own budgets. Abort obsolete reads where supported and use project identity, navigation ownership, and request generations to guard both results and errors. A retry replaces the active readiness observation and reads the canonical dashboard again without reloading entry metadata or repeating a mutation. On success, use the backend stage only before explicit stage selection. Keep the current selection and package-task context when applying later responses. Apply the same ordering guards against dashboard refreshes and newer mutation results.
4. **Preserve canonical projection and launch checks.** Existing canonical list, open, select, resume, readiness, and mutation-reconciliation consumers continue to use their normal contracts. Stage-specific authorization and backend prerequisites retain their current enforcement. Increasing the deadline alone would continue to tie navigation to the slowest read.

## Risks / Trade-offs

- Each open uses a manifest read and a separate dashboard request. The cheap request lets the workspace render even when the dashboard request exceeds its deadline.
- The background read can still use substantial backend resources. Avoid automatic retries and duplicate client observations. Client cancellation and response guards prevent obsolete feedback, while server operations retain their existing cancellation behavior.
- The 20-minute browser window gives long checks more time to return. Individual backend checks can still report their own timeouts, and Book of Enoch's completion time requires a manual check after implementation.
- Existing workspace components often derive identity and action availability from the full dashboard. Audit the pending shell and each stage entry so absence of the dashboard cannot accidentally enable an operation or prevent independent navigation.

## Migration Plan

Ship the additive backend route and its frontend caller together in the local app. Existing API consumers can continue to use the canonical endpoint. No project data migration or new runtime configuration is needed.

## Dependency and configuration audit

The change has no formal blocking change. The workspace manifest loader already provides project lookup and validation. The shell's shipped discovery, canonical projection, and bounded read behavior supply the other required interfaces. Tasks 1.1–1.2 consume the manifest and preserve discovery. Tasks 2.1–2.3 consume the canonical dashboard and bounded read recovery. Task 3.1 verifies that these reach the default app. No dependency capability requires a planned deferral or an ownership decision.

Both reads use the existing local backend, typed client, and frontend proxy. The entry route adds no environment variable, credential, tool, binary, port, feature flag, provider, model, or external service. The existing startup path supplies the required workspace configuration.
