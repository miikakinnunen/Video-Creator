## Context

The research/script/storyboard artifact service already validates and persists a complete artifact set as `artifacts/research-script-storyboard/active.json`. The frontend artifact tabs, however, do not consume the raw artifact service result. They expect a shell read model with `artifacts`, `approvals`, and `handoffs` arrays. The current backend route returns the raw `loadActiveArtifactSet` result, so valid imported artifacts are invisible in the browser even though the file exists on disk.

The narration tab has a related shell-boundary problem. The narration service represents missing audio as a structured `blocked` state, and the frontend can render blocked preview issues. The backend wraps all blocked narration results as HTTP 409, so preview reads throw through the API client and appear as a transport failure instead of normal workflow guidance.

## Goals / Non-Goals

**Goals:**

- Make imported Research Brief, Script, and Storyboard artifacts visible in the browser review tabs.
- Keep the raw artifact-set JSON as the domain persistence format; add a shell read-model adapter instead of changing `active.json`.
- Expose stage-specific editable fields using edit paths already supported by the artifact service.
- Include approval and handoff summaries in artifact stage reads so existing approval/regeneration controls have the data they expect.
- Render missing narration audio as an in-tab blocked state when reading preview data.
- Preserve HTTP 409 behavior for mutating narration operations that fail because the workflow is blocked.

**Non-Goals:**

- Do not change the artifact-set schema or generated JSON format.
- Do not add in-app AI generation of research/script/storyboard artifacts.
- Do not redesign the visual layout of the shell beyond making the existing controls reachable.
- Do not bypass script approval requirements for narration generation.
- Do not introduce new external providers, credentials, binaries, or local tools.

## Decisions

### Decision 1: Adapt artifact service results at the shell boundary

`GET /api/projects/:projectId/artifacts/active` should return the `ShellActiveArtifactsResponse` shape that the frontend already consumes, not the raw domain result. This keeps the artifact service focused on persistence and validation while letting the shell own view-oriented fields.

Alternatives considered:

- Change the frontend to parse the raw artifact set directly. Rejected because it leaks domain file shape into the browser and bypasses existing `ShellArtifactSummaryDto` contracts.
- Change `active.json` to match the frontend shape. Rejected because `active.json` is the durable artifact bundle and is already valid input for downstream artifact, approval, narration, and render services.

### Decision 2: Build one stage summary per reviewable artifact

The adapter should emit `research_brief`, `script`, and `storyboard` entries when the active artifact set is loaded. Each entry should carry the artifact kind, artifact ID, artifact version/hash metadata when available, readiness status, validation issues, and editable field summaries.

Editable fields should map to existing edit operations:

- Research brief summaries map to `research_summary` fields keyed by `summaryId`.
- Script sections map to `script_section_text` fields keyed by section kind.
- Storyboard scene fields map to `storyboard_scene_field` paths such as `<sceneId>.visualDescription`, `<sceneId>.narration`, `<sceneId>.onScreenText`, and `<sceneId>.notes`.
- Review flag resolution should be exposed only where the current edit contract supports it.

Alternatives considered:

- Show a single large JSON editor. Rejected because the spec calls for inline view/edit/annotate behavior and the service already has structured edit operations.
- Emit only the selected stage. Rejected because the frontend refresh path currently reads all reviewable artifacts and can reuse that response across tabs.

### Decision 3: Read approval and handoff summaries alongside artifact stage data

The artifact tab already expects `approvals` and `handoffs` in the same stage payload. The shell route or a nearby adapter should compose those summaries so approval controls reflect current approval state immediately after import, edit, approve, or regenerate actions.

The supported workflow for this change imports the artifact set manually after an operator runs the `video-script` Codex skill. That path does not create an agent-handoff task. The route therefore returns `handoffs: []` as the explicit no-handoff state. Task creation, project task discovery, pending-status reads, and handoff-backed artifact import are deferred to the future `wire-agent-handoff-local-shell` change documented in `planning/issues/2026-07-08-handoff-workflow-issues.md`.

Alternatives considered:

- Require each tab to call approval and handoff routes separately. Rejected for this change because existing frontend tests and component contracts already assume a combined payload.

### Decision 4: Treat narration preview blocked states as readable state

`GET /narration/preview` should return structured blocked preview payloads with HTTP 200 for expected read states such as missing audio or unavailable approved script. Mutating narration routes (`generate`, `segments/:id/generate`, `timing`, `export`) should continue to use blocking HTTP status when an operation cannot proceed.

Alternatives considered:

- Teach the API client to unwrap 409 for all narration routes. Rejected because it would blur read and mutation semantics and could hide failed operations as normal data.
- Leave the 409 and render route errors. Rejected because missing audio before generation is an expected workflow state, not an exceptional transport failure.

## Risks / Trade-offs

- Backend adapter field coverage may initially expose only the fields supported by current edit operations. Mitigation: make unsupported fields visible as text only if needed, and record future expansion separately.
- Approval summaries currently compute `canApprove` conservatively in workflow summary code. Mitigation: include tests that prove ready imported artifacts enable approval controls for review stages.
- Returning HTTP 200 for blocked preview reads changes route status expectations. Mitigation: scope the behavior to preview reads only and update backend route tests explicitly.
- Combined artifact/approval/handoff reads may duplicate summary logic. Mitigation: prefer a small shared adapter in the backend shell layer over scattering transformations through route handlers.
