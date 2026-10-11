## Context

The application has two workflow vocabularies. Workspace manifests currently contain producer-oriented keys such as `source` and `artifacts`, while the shell renders `sources`, `research_brief`, `script`, `storyboard`, `narration_subtitles`, `render`, and `outputs`. Project list/open/resume derives its stage directly from matching manifest keys, the default startup does not configure downstream workspace dependencies, and the dashboard returns an empty readiness list. A successful artifact import therefore persists valid content but cannot advance the shell's current-stage marker; reopening defaults to Sources.

The source service already implements non-destructive removal for any known source by setting `status: "removed"`, and batch capture already selects only pending sources. The frontend exposes Remove only inside issue actions, so healthy pending discovery candidates cannot be curated. Likewise, the artifact service supports versioned review-flag resolution, but the shell read model and UI do not expose it.

This change crosses workspace summaries, source/artifact/approval services, backend routes, shared DTOs, React state, and integration tests. Existing project files must continue to load without migration.

## Goals / Non-Goals

**Goals:**

- Produce one deterministic seven-stage shell projection from current domain evidence.
- Resume at the earliest stage requiring operator work, including Research Brief after a successful editorial import.
- Refresh dashboard and selected-stage state coherently after progression-changing mutations.
- Expose blocking review flags and their existing versioned resolution behavior through typed shell controls.
- Allow removal of pending discovery candidates before capture without deleting audit history.
- Cover the real persistence and restart path rather than only fixture-shaped stage IDs.

**Non-Goals:**

- Automatically invoke `video-script` or another AI agent from the application.
- Change artifact validation, approval freshness, or source hashing rules.
- Physically delete removed source metadata or previously captured evidence.
- Add source ranking, bulk-selection, undo/restore, or provider-side deletion.
- Redesign narration, render-package, rendering, quality, or output workflows beyond consuming the corrected projection.

## Decisions

### 1. Project shell state is a projection, not a second persisted workflow

Create one backend projection boundary that gathers current source readiness/approval, active artifact readiness, editorial approvals, narration state, and available render/output state, then maps them into the canonical ordered shell stages. Manifest statuses remain supporting evidence for persisted failure/stale state; raw key equality is not used as the primary stage mapping.

The projection returns stage badges, readiness entries, and a resume stage together so they cannot disagree. The resume stage is the earliest stage that needs operator action after all prior prerequisites are satisfied. Examples:

- missing/currently unapproved sources → Sources;
- current source approval but no active bundle → Research Brief, with external-generation/import guidance;
- active bundle with unresolved blocking flags → Research Brief, where the issue can be reviewed;
- current research approval but missing script approval → Script;
- current script approval but missing storyboard approval → Storyboard;
- current storyboard approval → Narration/Subtitles until its production timeline is ready.

Existing `lastValidStage` remains populated for compatibility, but it is derived by this projection and used as the resume target. A future contract rename can be considered separately.

Alternative considered: write every shell stage transition into `project.json`. Rejected because it duplicates truth already owned by source, artifact, approval, narration, render, and quality services and would create more stale-state paths.

### 2. Dashboard composition uses service boundaries

Project list/open/select/resume/readiness share the same projection logic. The backend calls public service reads and summary adapters; it does not inspect project-local source or artifact files in route handlers. Partial or unavailable downstream services produce explicit blocked/unavailable evidence without erasing readable earlier stages.

Alternative considered: translate only `source → sources` and `artifacts → research_brief`. Rejected because it would still misrepresent Script and Storyboard approval progression and leave dashboard readiness empty.

### 3. Mutations reconcile the whole workflow

After source approval/removal, artifact import/edit/review-flag resolution, editorial approval/regeneration, and narration progression, the frontend obtains a fresh dashboard projection in addition to the selected stage read model. Explicit tab inspection remains possible. A successful editorial import selects Research Brief; a successful approval selects the newly recommended stage only when the operator was acting on the prior recommended stage. This prevents background refreshes from stealing an intentional inspection selection.

Alternative considered: keep stage-local refreshes and rely on reload. Rejected because reload currently masks successful actions and cannot produce a coherent navigator immediately.

### 4. Review flags receive a typed shell operation

Artifact review summaries include stage-relevant flags with stable ID, kind, message, blocking state, resolution state, and existing resolution notes/timestamp when present. A dedicated backend route accepts non-empty operator notes and delegates to the artifact service's `review_flag_resolution_notes` edit. The response includes the new artifact version and a refreshed dashboard/read model. Resolution advances the artifact hash/version and naturally invalidates affected approvals through existing artifact-change behavior.

The UI does not silently dismiss flags. It shows why approval is blocked and requires explicit resolution notes. Source-related flags may instruct the operator to update/reapprove sources and regenerate instead of asserting that acknowledgement makes evidence current.

Alternative considered: make review flags ordinary editable text fields. Rejected because resolution is a workflow decision with identity, audit metadata, versioning, and approval consequences.

### 5. Pending-source removal reuses the existing durable status transition

Every non-removed source row exposes Remove before approval, including pending candidates with no issue. The existing per-source route and service operation mark the record removed, preserve origin and any artifacts, invalidate source approval through the changed collection hash, and exclude the source from active readiness and capture selection. Repeated removal is handled idempotently or returned as an explicit no-op; the UI hides/disables removal for already removed records.

Alternative considered: delete the record from `source-list.json`. Rejected because it destroys provenance and makes discovery/capture behavior harder to audit.

### 6. Integration tests use default service wiring and persisted files

Add a temporary-workspace test that creates/discovers sources, removes a pending candidate, approves remaining sources, imports an artifact bundle, reopens the project, resolves a review flag, records editorial approvals, and verifies resume-stage progression. Focused unit/UI tests remain for display behavior, but fixtures must not be the only proof of stage interoperability.

## Risks / Trade-offs

- **[Risk] Projection reads increase dashboard work** → Gather independent reads concurrently and reuse the projection result within one request.
- **[Risk] Partial service failure could regress project opening** → Preserve readable stages and express unavailable later stages instead of failing the whole dashboard.
- **[Risk] `lastValidStage` has legacy naming that does not exactly describe “next operator stage”** → Preserve the field for compatibility, document its resume semantics, and keep one derivation point.
- **[Risk] Resolving a flag can change hashes and stale approvals** → Delegate through the existing artifact edit/version path and refresh approval state immediately.
- **[Risk] Removing a source after approval changes grounding** → Recompute collection hash, expose stale source approval/artifact readiness, and require reapproval/regeneration as existing contracts dictate.
- **[Risk] Auto-navigation can disrupt inspection** → Auto-select only after an explicit successful progression action on the current recommended stage.

## Migration Plan

1. Extend shell DTOs and summary projection with backward-compatible fields/read models.
2. Wire default backend project routes to the projection while preserving current route URLs.
3. Add review-flag resolution and universal active-source removal controls.
4. Change mutation reconciliation and navigation after backend behavior is covered.
5. Run focused and real-service workflow regression suites against both new and existing project manifests.

No project-file rewrite is required. Rollback restores the prior shell behavior without invalidating source collections or active artifact bundles produced while the change was deployed.

## Open Questions

None blocking. A later change may rename `lastValidStage` to `resumeStage`, but this proposal intentionally avoids a breaking public DTO rename.
