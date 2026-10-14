# agent-skill-handoff Specification

## Purpose
Defines project-local task requests, validated skill-output imports, readable task state, and recovery guidance for handing structured work between the application and external AI skills.
## Requirements
### Requirement: Task requests declare expected handoff contract
The system SHALL allow callers to create project-local AI task request files that declare expected inputs, expected outputs, timestamps, project artifact references, task kind, target skill, and task instructions.

#### Scenario: Create task request
- **WHEN** a caller creates an agent handoff task request for a supported task kind and target skill
- **THEN** the system stores a request file with a stable task ID, task kind, target skill, expected inputs, expected outputs, project artifact references, created timestamp, updated timestamp, and pending status reference

#### Scenario: Reject unsupported task kind
- **WHEN** a caller creates a task request with an unsupported task kind
- **THEN** the system rejects the request with a structured validation issue and preserves existing handoff task files

#### Scenario: Reject unsupported expected output type
- **WHEN** a caller creates a task request with an expected output type outside structured JSON or Markdown companion artifacts
- **THEN** the system rejects the request with a structured validation issue and preserves existing handoff task files

### Requirement: Task status and result files are independently readable
The system SHALL store and read per-task status and result files without requiring callers to parse arbitrary skill directories.

#### Scenario: Read task status
- **WHEN** a caller reads the status for an existing handoff task
- **THEN** the system returns the task ID, task kind, target skill, current status, timestamps, validation state when present, and latest result reference when present

#### Scenario: Read imported result
- **WHEN** a caller reads the result for a task with a successful import
- **THEN** the system returns structured JSON output references, Markdown companion references, result version metadata, validation state, and imported timestamp

#### Scenario: Read missing task
- **WHEN** a caller reads status or result for an unknown task ID
- **THEN** the system returns a structured not-found state without creating new task files

### Requirement: Skill output import validates declared outputs
The system SHALL import explicit skill output references and validate them against the task request's expected output contract before marking a result valid.

#### Scenario: Import structured JSON and Markdown companions
- **WHEN** a caller imports a structured JSON result and declared Markdown companion artifacts for a matching task
- **THEN** the system stores the imported result, records the companion artifact references, marks validation valid, updates task status, and registers the active result artifacts

#### Scenario: Missing output produces validation state
- **WHEN** a caller imports outputs and one expected output is missing
- **THEN** the system records a missing-output validation state and does not replace the previous valid imported result

#### Scenario: Invalid JSON produces validation state
- **WHEN** a caller imports a structured JSON output that cannot be parsed
- **THEN** the system records an invalid-json validation state with the affected output ID and does not replace the previous valid imported result

#### Scenario: Unsupported output produces validation state
- **WHEN** a caller imports an output whose type is not supported by the handoff contract
- **THEN** the system records an unsupported-output validation state and does not replace the previous valid imported result

#### Scenario: Schema validation errors are recorded
- **WHEN** a caller imports parseable structured JSON that fails the declared schema validation
- **THEN** the system records schema-validation-error issues with the affected output ID and does not replace the previous valid imported result

### Requirement: Previous valid imported artifacts are preserved on failed import
The system SHALL preserve the latest valid imported result and its companion artifacts when a later import attempt fails validation.

#### Scenario: Failed reimport keeps previous valid result
- **WHEN** a task already has a valid imported result and a later import attempt fails validation
- **THEN** the system keeps the previous valid result readable, records the failed import attempt separately, and marks the task status as requiring recovery

#### Scenario: Successful reimport advances active result
- **WHEN** a task already has a valid imported result and a later import attempt succeeds
- **THEN** the system records a new result version as active while preserving previous version metadata for recovery and inspection

### Requirement: Rerun instructions identify skill and expected outputs
The system SHALL generate rerun instructions that identify the target skill, task request file, expected outputs, and project artifact references needed to retry AI work.

#### Scenario: Generate rerun instructions
- **WHEN** a caller requests rerun instructions for an existing task
- **THEN** the system returns the target skill, task kind, request file reference, expected structured JSON outputs, expected Markdown companions, project artifact references, and a concise instruction text

#### Scenario: Rerun instructions include validation failure context
- **WHEN** a task has a failed import attempt
- **THEN** the system includes the latest validation state and affected output IDs in the rerun instructions

### Requirement: Recovery choices are represented for failed or warning states
The system SHALL represent reimport, retry or rerun, manual edit, and continue-with-warning recovery choices for handoff tasks.

#### Scenario: Recovery choices after failed import
- **WHEN** a task import fails because outputs are missing, invalid, unsupported, or schema-invalid
- **THEN** the system returns recovery choices for reimport, retry-rerun, manual-edit, and continue-with-warning where applicable

#### Scenario: Select manual edit recovery
- **WHEN** a caller records a manual-edit recovery choice for a failed task
- **THEN** the system stores the recovery choice with timestamp, operator note when supplied, and affected output IDs without replacing the previous valid result

#### Scenario: Continue with warning records risk state
- **WHEN** a caller records a continue-with-warning recovery choice
- **THEN** the system stores the warning state and keeps the task readable for downstream callers without marking failed validation as a valid import

### Requirement: Handoff supports core downstream task families
The system SHALL support stable task request and result contracts for research brief, script, storyboard, and source-claims-map task kinds.

#### Scenario: Create core task family requests
- **WHEN** a caller creates requests for research brief, script, storyboard, or source-claims-map tasks
- **THEN** the system accepts the task kinds and stores expected input and output declarations for each request

#### Scenario: Import core task family result
- **WHEN** a caller imports declared outputs for a research brief, script, storyboard, or source-claims-map task
- **THEN** the system validates the handoff contract and stores the result without requiring task-family-specific implementation logic

### Requirement: Minimal entrypoint exposes handoff operations
The system SHALL expose a minimal scriptable entrypoint for task request creation, status reads, result reads, result import, rerun instruction generation, and recovery choice recording.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the handoff entrypoint
- **THEN** they can create task requests, read status and results, import structured JSON and Markdown companions, inspect validation states, generate rerun instructions, and record recovery choices without browser UI, network, or external AI service dependencies

#### Scenario: Entrypoint hides handoff file layout
- **WHEN** callers use the handoff entrypoint
- **THEN** callers receive structured task, status, result, validation, rerun, and recovery objects without needing to know internal handoff filenames beyond stable project and task identifiers

### Requirement: Handoff task creation never overwrites durable task identity
The system SHALL reserve a unique project-local task identity before publishing a request and MUST preserve every existing task artifact byte-for-byte when generated identities collide.

#### Scenario: Skip identities that already exist after restart
- **WHEN** task creation generates one or more IDs whose task workspaces already contain handoff artifacts
- **THEN** the system reserves a later unique ID, creates the new task there, and leaves every existing request, status, result, attempt, and version artifact unchanged

#### Scenario: Concurrent reservation collision is safe
- **WHEN** another caller reserves the same candidate task identity between allocation and creation
- **THEN** exclusive reservation prevents overwrite and task creation either selects another unique identity or returns a typed collision result

#### Scenario: Collision exhaustion preserves existing tasks
- **WHEN** the configured bounded allocation attempts cannot reserve a unique task identity
- **THEN** the system returns a typed creation failure and does not create, truncate, or re-register any existing task artifact

### Requirement: Existing handoff tasks are discoverable through the public boundary
The system SHALL list validated project-local handoff task summaries through the service and minimal entrypoint without requiring callers to know the handoff directory layout.

#### Scenario: List render-package tasks after restart
- **WHEN** a caller lists tasks for a loaded project filtered to `render-package`
- **THEN** the system returns stable summaries for every valid render-package request with task identity, target skill, timestamps, current status, validation state, and result availability

#### Scenario: Task listing preserves partial discovery
- **WHEN** one task contains missing or invalid request, status, or result metadata while other tasks are valid
- **THEN** the system returns the valid summaries plus typed issues for the invalid task without exposing private filesystem paths or rejecting the entire list

#### Scenario: Missing project does not create handoff storage
- **WHEN** a caller lists tasks for a project that cannot be loaded
- **THEN** the system returns typed not-found or dependency state and does not create a handoff directory

### Requirement: Handoff supports manifest-owned render-package work
The system SHALL support `render-package` task requests whose primary structured output declares schema ID `video-render-package.v1` and whose manifest owns the complete multi-file package membership.

#### Scenario: Create render-package task request
- **WHEN** a caller creates a `render-package` task with current project artifact inputs, a target skill, `render-package/manifest.json` as the primary structured output, and an optional Markdown report
- **THEN** the system stores the request and expected package contract without requiring callers to declare an opaque directory output

#### Scenario: Reject render-package request without manifest contract
- **WHEN** a `render-package` request omits the primary manifest, declares a different schema ID, or attempts to use an opaque directory as the package output
- **THEN** the system rejects the request with structured contract issues and preserves existing handoff task files

#### Scenario: Application-prepared task declares complete authoring inputs
- **WHEN** the production workflow creates a render-package handoff after current input preparation
- **THEN** every required editorial, timeline, narration, caption/export, audio, visual ledger, and asset registry artifact is declared with its exact normalized registered input identity, and deterministic instructions scope original-composition recording to eligible current scene/requirement IDs

#### Scenario: Producer refreshes identities after authorized resolution
- **WHEN** the producer fulfills explicitly unresolved supported graphics through the documented production-backed command
- **THEN** it rereads current visual-materialization, registry, and workspace identities before sealing the six-field package snapshot and does not treat the pre-resolution snapshot as current

#### Scenario: Unfulfilled evidence cannot produce a valid candidate
- **WHEN** a required input is absent, stale, failed, or still unresolved after bounded composition authoring, or the recording boundary is unavailable
- **THEN** producer guidance requires exact blocking recovery and prior-candidate preservation rather than a manifest claiming valid validation

#### Scenario: Legacy timeline-only request remains readable
- **WHEN** an existing task lacks preparation records or the new bounded authorization
- **THEN** it remains discoverable without rewriting request/status/result history and invocation or rerun guidance directs the operator to explicit preparation and a refreshed request

#### Scenario: Authorization does not broaden approved intent
- **WHEN** canonical request instructions authorize original graphic composition
- **THEN** they preserve compatible operator constraints and exclude unsupported requirement kinds, additional media acquisition, editorial/audio edits, task publication, import, approval, and final rendering

### Requirement: Render-package import validates and activates one complete package
The system SHALL delegate a render-package structured output to package manifest, member, containment, hash, and upstream-currency validation and SHALL publish the handoff result only when the complete package activates transactionally.

#### Scenario: Import valid multi-file package atomically
- **WHEN** a render-package task supplies a valid manifest whose current project-local members and upstream identities pass package validation
- **THEN** the system activates one package version, stores the imported manifest reference and active package identity in the handoff result, and marks the task imported

#### Scenario: Reject invalid member without partial import
- **WHEN** any manifest member is missing, changed, unsafe, undeclared, external, or otherwise invalid
- **THEN** the system records member-specific validation issues, does not publish a partial handoff result, and preserves the previous valid handoff result and active package

#### Scenario: Preserve safe in-project binary members
- **WHEN** valid large binary members already reside inside the validated project package candidate root
- **THEN** import validates and activates their manifest-owned identities without requiring redundant copies through generic handoff storage

### Requirement: Render-package rerun guidance identifies exact recovery inputs
The system SHALL include the package request, expected manifest, current upstream identity failures, and exact affected manifest members in rerun instructions after a render-package import failure.

#### Scenario: Generate member-specific rerun instructions
- **WHEN** a render-package import fails because members or references are missing, changed, unsafe, external, or undeclared
- **THEN** rerun instructions identify each affected member or reference, its validation issue, the target skill, request file, and expected manifest output

#### Scenario: Generate stale-input rerun instructions
- **WHEN** a candidate package is stale against one or more current upstream artifacts
- **THEN** rerun instructions identify the bound and current upstream identities that require the package to be regenerated
