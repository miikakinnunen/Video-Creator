## Why

Projects that successfully approve sources and import a valid editorial artifact bundle can still reopen on Sources because the shell derives progress from manifest stage identifiers that do not match its seven-stage vocabulary, does not compose current readiness into the dashboard, and refreshes only the selected stage after mutations. Operators also cannot curate automatically discovered candidates before capture, and unresolved blocking review flags have no frontend resolution path even though the artifact service supports resolving them.

## What Changes

- Establish one canonical shell workflow projection for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Review & Publish using durable domain evidence rather than raw manifest-stage key coincidence.
- Return composed stage readiness and a deterministic current/resume stage from project list, open, select, resume, and readiness routes.
- Reconcile the full dashboard after workflow-changing mutations and advance successful editorial import to Research Brief while preserving explicit operator navigation and keeping blocked stages inspectable.
- Expose blocking review flags in artifact review read models and provide an explicit, note-bearing resolution action that refreshes readiness and approval controls.
- Let operators remove any active discovered or manually added source, including a pending candidate before capture, while preserving its audit history and excluding it from capture and readiness.
- Add real-service regression coverage for source approval, pending-source removal, artifact import, reload/resume, review-flag resolution, and downstream progression.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `local-frontend-backend-shell`: Make dashboard stage state authoritative and mutation-aware, surface review-flag recovery, and add source curation controls for pending candidates.
- `source-discovery-capture`: Clarify that removal applies before or after capture, preserves source history, and excludes removed candidates from later capture and readiness.

## Impact

- Backend dashboard composition, project list/open/select/resume/readiness routes, and artifact/source mutation responses.
- Frontend reducer refresh behavior, workflow navigation, Sources controls, and editorial review controls.
- Shared shell DTOs and API client contracts for projected workflow state and review flags.
- Source collection removal semantics remain backward-compatible: removal is a durable status transition, not destructive deletion.
- Artifact and approval services remain the authorities for review-flag mutation, readiness, hashes, versions, and approval eligibility.
- No new external services, credentials, environment variables, or runtime dependencies are introduced.
