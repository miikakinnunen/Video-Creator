## Context

The local video creator now has a workspace manifest, source readiness, agent handoff artifacts, and a validated research/script/storyboard artifact model with active versions and deterministic hashes. The next workflow boundary is human approval: research brief/source summary must be approved before script generation, script before narration, and storyboard/video plan before render preparation.

The workspace manifest can store approval references, but it does not define the approval domain rules. This slice adds a focused approval workflow module that owns explicit approval records, version/hash matching, stale approval detection, regenerate invalidation, and unlock decisions for later frontend, narration, and renderer callers.

## Goals / Non-Goals

**Goals:**

- Define approval stages for `research_brief`, `script`, and `storyboard`.
- Validate approval records against current artifact version/hash metadata.
- Persist readable approval state in the project workspace and register manifest approval references.
- Detect stale approvals after artifact edits, source/artifact readiness changes, or regenerate requests supersede prior decisions.
- Expose stage unlock decisions for script generation, narration/subtitles, storyboard review, render preflight, and future frontend flows.
- Return stale-approval warnings with enough detail for callers to explain what changed.

**Non-Goals:**

- Do not build the frontend approval UI.
- Do not generate AI outputs or implement regeneration itself.
- Do not change artifact schemas beyond exposing the metadata and change information needed for approval checks.
- Do not implement legal or editorial judgment; this module records human decisions and workflow consequences.

## Decisions

### Store approval state as a project-local JSON bundle

Approval workflow state should live under an approval-specific project workspace, with active approval records keyed by approval stage and history records for invalidated or superseded approvals. This keeps approval reads independent of manifest layout while still registering approval references in the manifest for project summaries and stale-stage behavior.

Alternative considered: only storing approvals in the manifest. The manifest approval reference is useful for discovery, but it is too small to own stale warnings, invalidation reason history, and unlock diagnostics.

### Bind approvals to current artifact version and hash

Every approval creation operation should receive or resolve the current artifact version/hash for the target stage and reject mismatches. A record is active only when its stored artifact version/hash still matches the latest relevant artifact metadata and the target artifact readiness is not blocked or stale.

Alternative considered: approve by stage only. That would allow file existence or old approval state to unlock later work after a human edit, which violates the PRD approval-gate requirement.

### Model stale and invalidated as distinct states

The service should report stale when an approval record exists but no longer matches current artifact metadata. It should record invalidated or superseded when a caller explicitly requests regeneration or when accepted artifact changes require downstream approvals to be cleared. This gives the frontend a better recovery story: stale approvals can be re-approved after review, while invalidated approvals explain an intentional restart.

Alternative considered: delete invalid approvals. Deletion loses auditability and makes it harder to explain why a stage is locked.

### Compute unlock decisions from approval, artifact readiness, and dependencies

Unlock decisions should be read-only results that combine current approval state, artifact readiness, and ordered stage dependencies. Research approval unlocks script-generation requests; script approval unlocks narration/subtitle generation and storyboard planning inputs; storyboard approval unlocks render preflight/render preparation. Missing, stale, invalidated, or mismatched upstream approvals lock dependent stages with structured reasons.

Alternative considered: let each later module check approvals directly. Centralizing unlock decisions keeps later frontend/backend/render callers from reimplementing approval dependency rules.

### Route downstream stale behavior through workspace dependencies

When approvals are invalidated because an upstream artifact changed or regeneration was requested, the approval service should use the workspace stale-stage mechanism rather than inventing a second manifest status system. The approval state should record approval-specific diagnostics, and the workspace should remain the source for stage status summaries.

Alternative considered: approval-local stale stage flags only. That would fragment project stage state and make project reopening less predictable.

## Risks / Trade-offs

- [Risk] Stage dependency naming may drift as frontend and render modules arrive. → Mitigation: expose constants for approval stages, unlock targets, and invalidation reasons so future modules consume one contract.
- [Risk] Approval records can become stale from artifact changes the approval service did not initiate. → Mitigation: every approval read and unlock decision recomputes freshness from current artifact metadata instead of trusting persisted active flags.
- [Risk] Regenerate invalidation could clear too much downstream state. → Mitigation: accept an explicit target stage and invalidation scope, then rely on workspace dependency configuration for downstream stage status updates.
- [Risk] Audit history can grow without bound. → Mitigation: start with simple append-only history and keep retention/pagination out of scope until real project data requires it.

## Migration Plan

No migration is needed for existing projects. Projects without approval state should read as having no approvals and locked dependent stages. Rollback is to remove the approval module, command entrypoint, tests, and unarchived OpenSpec change before downstream slices depend on it.

## Open Questions

- Should approvals be kept in one approval-state file or one file per stage if later collaborative comments become large?
- Which exact workspace stage IDs should be marked stale for storyboard approval invalidation once narration, render, and frontend modules exist?
