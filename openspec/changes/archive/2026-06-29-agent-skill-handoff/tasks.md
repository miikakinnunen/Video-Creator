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

- [x] 1.1 Add task kind, target skill, expected input, expected output, task status, result version, validation issue, rerun instruction, and recovery choice types under a new `src/agent-handoff` module
- [x] 1.2 Add runtime validation for request, status, result, imported output, validation state, and recovery choice records
- [x] 1.3 Add deterministic serialization and hashing helpers for agent handoff JSON artifacts
- [x] 1.4 Add handoff fixtures and temp workspace helpers for deterministic tests

## 2. Persistence and Service Foundation

- [x] 2.1 Create an `AgentSkillHandoffService` factory with injectable ID, clock, workspace, file-reference, and optional schema-validator dependencies
- [x] 2.2 Persist project-local task files under a stable `agent-handoff/tasks/<taskId>/` layout
- [x] 2.3 Register request, status, result, and companion artifacts through the workspace manifest where applicable
- [x] 2.4 Preserve existing handoff files when validation, parsing, manifest registration, or file-reference checks fail
<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 108 tests passing · build clean · branch: 05-agent-skill-handoff
**Build check:** npm run build
**Test directory:** tests/05_agent-skill-handoff/

**Decisions carried forward:**
- src/agent-handoff/index.ts:8: `agentHandoffSchemaVersion` is `1`.
- src/agent-handoff/index.ts:11: `agentHandoffTaskKinds` full value set is `research-brief`, `script`, `storyboard`, `source-claims-map`.
- src/agent-handoff/index.ts:14: `agentHandoffTargetSkills` full value set is `codex`, `claude`.
- src/agent-handoff/index.ts:17: `agentHandoffTaskStatuses` full value set is `pending`, `running`, `failed`, `recovery-required`, `imported`.
- src/agent-handoff/index.ts:20: `agentHandoffOutputTypes` full value set is `structured-json`, `markdown-companion`.
- src/agent-handoff/index.ts:23: `agentHandoffValidationIssueCodes` full value set is `unsupported-task-kind`, `unsupported-target-skill`, `invalid-project-artifact-reference`, `unsupported-output-type`, `missing-output`, `invalid-json`, `unsupported-output`, `output-mismatch`, `companion-missing`, `schema-validation-error`.
- src/agent-handoff/index.ts:37: `agentHandoffRecoveryChoiceKinds` full value set is `reimport`, `retry-rerun`, `manual-edit`, `continue-with-warning`.
- src/agent-handoff/index.ts:140: `AgentHandoffValidationState.status` full value set is `valid`, `invalid`, `warning`.
- src/agent-handoff/index.ts:221: `AgentHandoffResult.status` full value set is `missing`, `failed`, `recovery-required`, `imported`.
- src/agent-handoff/agent-skill-handoff-service.ts:267: service capability string is `agent-skill-handoff`.
- src/agent-handoff/agent-skill-handoff-service.ts:293: handoff stage/root key is `agent-handoff`.
- src/agent-handoff/agent-skill-handoff-service.ts:297: task collection path root is `agent-handoff/tasks`.
- src/agent-handoff/agent-skill-handoff-service.ts:340: request path pattern is `agent-handoff/tasks/<taskId>/request.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:341: status path pattern is `agent-handoff/tasks/<taskId>/status.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:342: active result path pattern is `agent-handoff/tasks/<taskId>/result.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:343: Markdown companion directory pattern is `agent-handoff/tasks/<taskId>/companions`.
- src/agent-handoff/agent-skill-handoff-service.ts:344: structured output directory pattern is `agent-handoff/tasks/<taskId>/outputs`.
- src/agent-handoff/agent-skill-handoff-service.ts:345: failed attempt directory pattern is `agent-handoff/tasks/<taskId>/attempts`.
- src/agent-handoff/agent-skill-handoff-service.ts:346: versioned result directory pattern is `agent-handoff/tasks/<taskId>/results`.
- src/agent-handoff/agent-skill-handoff-service.ts:361: manifest artifact IDs for base task files are `agent-handoff-<taskId>-request`, `agent-handoff-<taskId>-status`, and `agent-handoff-<taskId>-result`.
- src/agent-handoff/agent-skill-handoff-service.ts:365: manifest artifact type for request files is `agent-handoff-request`.
- src/agent-handoff/agent-skill-handoff-service.ts:370: manifest artifact type for status files is `agent-handoff-status`.
- src/agent-handoff/agent-skill-handoff-service.ts:375: manifest artifact type for result files is `agent-handoff-result`.

**Patterns established:**
- Public handoff operations return structured result objects rather than throwing for workspace, manifest-registration, or file-reference boundary failures.
- Boundary dependencies are injected through `AgentSkillHandoffDependencies`; do not construct workspace services, clocks, IDs, file checks, or schema validators inside the handoff service.
- `ensureTaskWorkspace` registers base task artifacts only when `fileReferences.exists` returns true for that path; later phases should write files before relying on manifest registration.
- Handoff JSON serialization uses deterministic recursive object-key sorting and a trailing newline through `serializeAgentHandoffArtifact`.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Task Request Creation; Status and Result Reads
**Resume:** Clear context → `/opsx:apply agent-skill-handoff`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Task Request Creation

- [x] 3.1 Write failing tests for creating research brief, script, storyboard, and source-claims-map task requests
- [x] 3.2 Implement request creation with stable task IDs, task kind, target skill, expected inputs, expected outputs, project artifact references, timestamps, and pending status
- [x] 3.3 Write failing tests for unsupported task kinds, unsupported target skills, invalid project artifact references, and unsupported expected output types
- [x] 3.4 Implement request validation issues without mutating existing handoff task files on failure

## 4. Status and Result Reads

- [x] 4.1 Write failing tests for reading pending, running, failed, recovery-required, and imported task status files independently
- [x] 4.2 Implement status reads that return task ID, task kind, target skill, timestamps, validation state, recovery state, and latest result reference when present
- [x] 4.3 Write failing tests for reading valid result files and unknown task IDs
- [x] 4.4 Implement result reads for structured JSON references, Markdown companion references, result version metadata, validation state, and not-found states
<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 112 tests passing · build clean · branch: 05-agent-skill-handoff
**Build check:** npm run build
**Test directory:** tests/05_agent-skill-handoff/

**Decisions carried forward:**
- src/agent-handoff/agent-skill-handoff-service.ts:171: `CreateAgentHandoffTaskResult.status` full value set is `created`, `invalid`, `not-found`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/agent-skill-handoff-service.ts:191: `ReadAgentHandoffStatusResult.status` full value set is `read`, `not-found`, `invalid`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/agent-skill-handoff-service.ts:213: `ReadAgentHandoffResult.status` full value set is `read`, `not-found`, `invalid`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/agent-skill-handoff-service.ts:408: `createTaskRequest` ignores caller-supplied task IDs/timestamps/status refs and creates them from injected `createId`, injected `now`, and `agent-handoff/tasks/<taskId>/status.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:430: newly created task status files start with `status: "pending"` and no `latestResultRef`.
- src/agent-handoff/agent-skill-handoff-service.ts:439: newly created result files start with `status: "missing"`, empty `structuredOutputs`, empty `markdownCompanions`, empty `versionHistory`, and valid empty validation state.
- src/agent-handoff/agent-skill-handoff-service.ts:548: project artifact validation checks the union of `request.projectArtifacts` and `request.expectedInputs[].artifactId` against the loaded workspace manifest artifact map.
- src/agent-handoff/agent-skill-handoff-service.ts:606: status/result reads return task-level `not-found` with `taskId` for missing files and do not create task directories.

**Patterns established:**
- Create operations validate request shape and project artifact references before writing request/status/result files.
- Read operations load the project, derive the established task path, parse JSON, run runtime validators, and return structured result objects instead of throwing for missing or invalid handoff artifacts.
- Phase 2 tests use `tests/05_agent-skill-handoff/` and public service calls only; later phases should keep extending that directory.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–7 — Output Import Validation; Previous Valid Preservation; Rerun Instructions and Recovery Choices
**Resume:** Clear context → `/opsx:apply agent-skill-handoff`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Output Import Validation

- [x] 5.1 Write failing tests for importing structured JSON plus declared Markdown companion artifacts for a matching task
- [x] 5.2 Implement successful imports with parsed JSON metadata, companion references, valid validation state, status updates, result version metadata, and artifact registration
- [x] 5.3 Write failing tests for missing output, invalid JSON, unsupported output type, mismatched output ID, and missing companion artifacts
- [x] 5.4 Implement structured import validation states for missing-output, invalid-json, unsupported-output, output-mismatch, and companion-missing failures

## 6. Previous Valid Preservation

- [x] 6.1 Write failing tests proving failed imports do not replace a previous valid structured JSON result or Markdown companions
- [x] 6.2 Implement transactional import persistence that writes active results only after validation succeeds and records failed attempts separately
- [x] 6.3 Write failing tests for successful reimport advancing the active result version while preserving previous version metadata
- [x] 6.4 Implement result version history and previous-valid result reads for inspection and recovery

## 7. Rerun Instructions and Recovery Choices

- [x] 7.1 Write failing tests for rerun instructions including target skill, request reference, expected outputs, project artifact references, and validation failure context
- [x] 7.2 Implement rerun-instruction generation for pending, failed, and recovery-required tasks
- [x] 7.3 Write failing tests for reimport, retry-rerun, manual-edit, and continue-with-warning recovery choices
- [x] 7.4 Implement recovery choice recording with timestamps, operator notes, affected output IDs, warning state, and previous-valid preservation
<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 5–7 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 118 tests passing · build clean · branch: 05-agent-skill-handoff
**Build check:** npm run build
**Test directory:** tests/05_agent-skill-handoff/

**Decisions carried forward:**
- src/agent-handoff/agent-skill-handoff-service.ts:240: `ImportAgentHandoffOutputResult.status` full value set is `imported`, `invalid`, `not-found`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/agent-skill-handoff-service.ts:262: `GenerateAgentHandoffRerunInstructionResult.status` full value set is `generated`, `not-found`, `invalid`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/agent-skill-handoff-service.ts:284: `RecordAgentHandoffRecoveryChoiceResult.status` full value set is `recorded`, `not-found`, `invalid`, `dependency-missing`, `dependency-failed`.
- src/agent-handoff/index.ts:23: `agentHandoffValidationIssueCodes` used by import validation are `missing-output`, `invalid-json`, `unsupported-output`, `output-mismatch`, `companion-missing`, and `schema-validation-error`.
- src/agent-handoff/agent-skill-handoff-service.ts:625: versioned active result path pattern is `agent-handoff/tasks/<taskId>/results/<version>/result.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:632: successful reimport sets `previousValidResultRef` from the prior active result version ref when one exists.
- src/agent-handoff/agent-skill-handoff-service.ts:705: rerun instruction text format is `Run <targetSkill> for <taskKind> task <taskId> using <requestRef>; produce structured JSON outputs <ids> and Markdown companions <ids>.`
- src/agent-handoff/agent-skill-handoff-service.ts:730: recovery recording ignores caller-supplied `recordedAt` and replaces it with injected `dependencies.now()`.
- src/agent-handoff/agent-skill-handoff-service.ts:750: `continue-with-warning` recovery choices store `warningState` as task status validation; other choices preserve the existing validation state.
- src/agent-handoff/agent-skill-handoff-service.ts:793: failed import attempt path pattern is `agent-handoff/tasks/<taskId>/attempts/<attemptVersion>/result.json`.
- src/agent-handoff/agent-skill-handoff-service.ts:1107: manifest artifact ID for versioned result files is `agent-handoff-<taskId>-result-v<version>`.
- src/agent-handoff/agent-skill-handoff-service.ts:1109: manifest artifact type for versioned result files is `agent-handoff-result-version`.
- src/agent-handoff/agent-skill-handoff-service.ts:1112: manifest artifact ID for imported structured JSON and Markdown companion files is `agent-handoff-<taskId>-<outputId>`.
- src/agent-handoff/agent-skill-handoff-service.ts:1114: manifest artifact type for imported structured JSON files is `agent-handoff-structured-json`.
- src/agent-handoff/agent-skill-handoff-service.ts:1119: manifest artifact type for imported Markdown companion files is `agent-handoff-markdown-companion`.

**Patterns established:**
- Import operations validate request, status, and current result files before reading supplied outputs; malformed or missing handoff files return structured `not-found`/`invalid` results.
- Successful imports write the active `result.json`, a versioned result copy, imported status, and then register imported artifacts; failed imports do not replace active `result.json`.
- Failed imports record an invalid attempt separately, set task status to `recovery-required`, and keep `latestResultRef` pointing at the previous active result when one exists.
- Structured JSON may declare an `outputId`; if present, it must match the expected output declaration or import returns `output-mismatch`.
- Rerun and recovery behavior remains service-only in this phase; Phase 4 command wiring should call the public service methods rather than duplicating file layout logic.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 8–8 — Entrypoint, Exports, and Verification
**Resume:** Clear context → `/opsx:apply agent-skill-handoff`
<!-- END-PHASE-HANDOFF:3 -->

## 8. Entrypoint, Exports, and Verification

- [x] 8.1 Add a minimal agent handoff command entrypoint covering request creation, status reads, result reads, output import, rerun instructions, and recovery choice recording
- [x] 8.2 Export handoff service, handoff command, serialization helpers, and public handoff types from `src/index.ts`
- [x] 8.3 Add integration-style entrypoint tests proving handoff operations work without browser UI, network, or external AI service dependencies
- [x] 8.4 Run the handoff test suite, full project test suite, and TypeScript build checks
