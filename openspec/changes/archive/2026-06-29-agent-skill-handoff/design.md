## Context

The repo already has project workspace manifests, provider configuration, source discovery/capture, and asset rights registry modules. Later video creation stages need to delegate bounded work to Codex or Claude skills, but callers should not parse skill directories or rely on conversational state. The handoff layer should expose stable project-local request, status, result, validation, and recovery artifacts that can be read by backend, frontend, tests, and future skill runners.

This change should follow the existing TypeScript library shape: a domain module under `src/`, deterministic Vitest coverage, project-local JSON persistence, manifest registration, runtime validation, and a minimal scriptable entrypoint. The handoff contract must support research brief, script, storyboard, and source-claims-map task kinds without implementing those skills or their full artifact schemas.

## Goals / Non-Goals

**Goals:**

- Provide a project-local agent handoff service for creating task requests, reading task status/results, importing outputs, generating rerun instructions, and recording recovery choices.
- Persist request files with expected inputs, expected outputs, timestamps, project artifact references, task kind, target skill, and optional Markdown instructions.
- Persist independent per-task status and result files so callers can inspect progress and last import state without loading arbitrary skill output directories.
- Validate missing outputs, invalid JSON, unsupported output types, and schema validation failures into stable machine-readable states.
- Preserve the previous valid imported artifact set when a later import fails.
- Support structured JSON outputs plus Markdown companion artifacts.
- Keep the public contract deterministic and scriptable for tests and later UI/backend callers.

**Non-Goals:**

- Implement Codex or Claude skills, skill invocation, or subscription/API access.
- Define full research brief, script, storyboard, or source-claims-map schemas.
- Build inline artifact editing UI, approval gates, narration, rendering, or final review workflows.
- Parse arbitrary skill directories beyond explicit import inputs supplied to the handoff service.
- Require live network, browser automation, or external AI services in automated tests.

## Decisions

1. Add a dedicated `src/agent-handoff` module with an `AgentSkillHandoffService`.

   Rationale: AI task handoff has its own lifecycle and artifact contract. Keeping it separate mirrors `src/sources` and `src/assets`, and avoids mixing skill result validation into workspace, source, or asset services.

   Alternative considered: store handoff data directly on source or workspace services. That would make research/script/storyboard tasks inherit source-specific assumptions and would grow the core manifest with task-specific result data.

2. Persist task data under a project-local `agent-handoff/` artifact tree.

   Rationale: per-task files need to be inspectable, recoverable, and easy for future skills to target. A predictable tree such as `agent-handoff/tasks/<taskId>/request.json`, `status.json`, `result.json`, and `companions/*.md` lets callers read one task without loading all handoffs.

   Alternative considered: store every task in a single registry JSON file. That is simpler initially, but would make Markdown companion management and previous-valid preservation more awkward as task outputs grow.

3. Model task kinds, target skills, expected outputs, validation states, import states, and recovery choices as explicit unions.

   Rationale: frontend and backend callers need stable states for expected task families and recovery choices. Explicit unions keep runtime validation and test fixtures predictable while still allowing task-specific schema IDs to be added later.

   Alternative considered: use arbitrary strings for all task and output states. That would be flexible but would make typo handling and unsupported-output detection fragile.

4. Treat output import as a transactional operation.

   Rationale: a failed import must not destroy the last valid structured JSON or Markdown companions. The service should validate supplied outputs into a candidate result first, then persist active results only after validation succeeds, keeping the previous valid set available on failure.

   Alternative considered: overwrite the result file and mark it invalid in place. That would be simpler but would violate the recovery requirement and make downstream continuation less safe.

5. Keep artifact schema validation shallow and schema-ID based for this slice.

   Rationale: this slice owns the handoff contract, not the full research brief or storyboard data models. It should validate required JSON shape, task/output matching, supported output type, and declared schema ID, while recording schema validation issues supplied by task-specific validators or fixtures.

   Alternative considered: implement full validators for every downstream artifact type now. That would exceed the slice scope and duplicate future domain-specific schema work.

6. Provide a minimal `agent-handoff-command` entrypoint.

   Rationale: existing slices expose scriptable command entrypoints for tests and future callers. Matching that pattern gives later frontend/backend work a stable surface without requiring browser UI or live AI execution.

   Alternative considered: export only the service factory. That would work for TypeScript callers but would make integration-style command tests and future automation less direct.

## Risks / Trade-offs

- Task-specific schemas are intentionally incomplete -> Store schema IDs and structured validation issues now, then let later artifact slices provide deeper validators.
- Markdown companions can drift from structured JSON -> Import them as explicit expected outputs tied to the result version rather than scanning arbitrary directories.
- Future skill runners may prefer different folder layouts -> Keep service callers responsible for passing explicit output references, and keep persisted task paths stable.
- Recovery choices may gain richer UI metadata later -> Start with machine-readable choice codes, messages, and optional instructions so later UI can decorate without changing semantics.
- Previous-valid preservation creates extra files or result versions -> Use deterministic version metadata and manifest registration so stale or invalid attempts remain inspectable.

## Migration Plan

This is a new capability with no existing handoff data to migrate. Implementation should add the handoff module, persistence helpers, service, command entrypoint, exports, tests, and manifest artifact registration. Rollback is limited to removing the new module, command, tests, and generated project-local handoff artifacts.

## Open Questions

- Later task-specific slices will decide the full JSON schemas for research briefs, scripts, storyboards, and source-claims maps.
- Later orchestration work will decide whether Codex/Claude skills are run by a human, a CLI wrapper, or another local automation layer.
