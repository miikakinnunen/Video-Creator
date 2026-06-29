<!-- PHASE-PLAN sections=8 tasks=32 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Handoff data foundation (Sections 1–2 · medium · 8 tasks)
  · Section 1: Handoff Data Contract (4 tasks, medium)
  · Section 2: Persistence and Service Foundation (4 tasks, medium)

Phase 2 — Request and read lifecycle (Sections 3–4 · medium · 8 tasks)
  · Section 3: Task Request Creation (4 tasks, medium)
  · Section 4: Status and Result Reads (4 tasks, medium)

Phase 3 — Import validation and recovery (Sections 5–7 · heavy · 12 tasks)
  · Section 5: Output Import Validation (4 tasks, heavy)
  · Section 6: Previous Valid Preservation (4 tasks, medium)
  · Section 7: Rerun Instructions and Recovery Choices (4 tasks, medium)

Phase 4 — Entrypoint and verification (Sections 8–8 · medium · 4 tasks)
  · Section 8: Entrypoint, Exports, and Verification (4 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Strong cohesion, but the data and persistence contract is a useful handoff because request/status behavior depends on stable task file shapes.
- Phase 2 → Phase 3: Moderate cohesion; request and read lifecycle establishes task records, while import validation and recovery consume those records through distinct behavior.
- Phase 3 → Phase 4: Weak cohesion; command wiring, exports, integration tests, and suite verification are best handled after domain behavior is complete.

Why not an even split:
- Import validation and previous-valid preservation are the riskiest behavior, so they stay together even though that makes Phase 3 heavier than the entrypoint phase.
<!-- END-PHASE-PLAN -->

## 1. Handoff Data Contract

- [ ] 1.1 Add task kind, target skill, expected input, expected output, task status, result version, validation issue, rerun instruction, and recovery choice types under a new `src/agent-handoff` module
- [ ] 1.2 Add runtime validation for request, status, result, imported output, validation state, and recovery choice records
- [ ] 1.3 Add deterministic serialization and hashing helpers for agent handoff JSON artifacts
- [ ] 1.4 Add handoff fixtures and temp workspace helpers for deterministic tests

## 2. Persistence and Service Foundation

- [ ] 2.1 Create an `AgentSkillHandoffService` factory with injectable ID, clock, workspace, file-reference, and optional schema-validator dependencies
- [ ] 2.2 Persist project-local task files under a stable `agent-handoff/tasks/<taskId>/` layout
- [ ] 2.3 Register request, status, result, and companion artifacts through the workspace manifest where applicable
- [ ] 2.4 Preserve existing handoff files when validation, parsing, manifest registration, or file-reference checks fail

## 3. Task Request Creation

- [ ] 3.1 Write failing tests for creating research brief, script, storyboard, and source-claims-map task requests
- [ ] 3.2 Implement request creation with stable task IDs, task kind, target skill, expected inputs, expected outputs, project artifact references, timestamps, and pending status
- [ ] 3.3 Write failing tests for unsupported task kinds, unsupported target skills, invalid project artifact references, and unsupported expected output types
- [ ] 3.4 Implement request validation issues without mutating existing handoff task files on failure

## 4. Status and Result Reads

- [ ] 4.1 Write failing tests for reading pending, running, failed, recovery-required, and imported task status files independently
- [ ] 4.2 Implement status reads that return task ID, task kind, target skill, timestamps, validation state, recovery state, and latest result reference when present
- [ ] 4.3 Write failing tests for reading valid result files and unknown task IDs
- [ ] 4.4 Implement result reads for structured JSON references, Markdown companion references, result version metadata, validation state, and not-found states

## 5. Output Import Validation

- [ ] 5.1 Write failing tests for importing structured JSON plus declared Markdown companion artifacts for a matching task
- [ ] 5.2 Implement successful imports with parsed JSON metadata, companion references, valid validation state, status updates, result version metadata, and artifact registration
- [ ] 5.3 Write failing tests for missing output, invalid JSON, unsupported output type, mismatched output ID, and missing companion artifacts
- [ ] 5.4 Implement structured import validation states for missing-output, invalid-json, unsupported-output, output-mismatch, and companion-missing failures

## 6. Previous Valid Preservation

- [ ] 6.1 Write failing tests proving failed imports do not replace a previous valid structured JSON result or Markdown companions
- [ ] 6.2 Implement transactional import persistence that writes active results only after validation succeeds and records failed attempts separately
- [ ] 6.3 Write failing tests for successful reimport advancing the active result version while preserving previous version metadata
- [ ] 6.4 Implement result version history and previous-valid result reads for inspection and recovery

## 7. Rerun Instructions and Recovery Choices

- [ ] 7.1 Write failing tests for rerun instructions including target skill, request reference, expected outputs, project artifact references, and validation failure context
- [ ] 7.2 Implement rerun-instruction generation for pending, failed, and recovery-required tasks
- [ ] 7.3 Write failing tests for reimport, retry-rerun, manual-edit, and continue-with-warning recovery choices
- [ ] 7.4 Implement recovery choice recording with timestamps, operator notes, affected output IDs, warning state, and previous-valid preservation

## 8. Entrypoint, Exports, and Verification

- [ ] 8.1 Add a minimal agent handoff command entrypoint covering request creation, status reads, result reads, output import, rerun instructions, and recovery choice recording
- [ ] 8.2 Export handoff service, handoff command, serialization helpers, and public handoff types from `src/index.ts`
- [ ] 8.3 Add integration-style entrypoint tests proving handoff operations work without browser UI, network, or external AI service dependencies
- [ ] 8.4 Run the handoff test suite, full project test suite, and TypeScript build checks
