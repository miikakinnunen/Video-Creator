## ADDED Requirements

### Requirement: Authoring preparation initializes missing visual coverage explicitly
The system SHALL expose an explicit idempotent public preparation operation that binds a complete structurally valid ledger to the current approved storyboard and records every unfulfilled current requirement as unresolved without claiming visual readiness or inventing fulfillment.

#### Scenario: Initialize a graphics-only project
- **WHEN** a current approved storyboard has supported original graphic requirements and explicit package-request preparation runs with no visual ledger
- **THEN** the system ensures the project asset registry, persists and registers complete unresolved coverage with exact storyboard/approval identity, and leaves visual readiness blocked pending fulfillment

#### Scenario: Preserve current visual decisions
- **WHEN** preparation runs on a complete ledger with the same current storyboard/approval identity
- **THEN** it preserves fulfilled, unresolved, failed, attribution, and rights-warning entries and returns unchanged without creating a new semantic version

#### Scenario: Refuse stale or corrupt preparation
- **WHEN** the existing ledger is corrupt or bound to a different storyboard version/hash/approval, or required upstream approval is not current
- **THEN** preparation returns exact recovery issues, does not silently rebind previous fulfillment, and preserves prior valid versions and packages

#### Scenario: Retry after handoff allocation failure
- **WHEN** valid registry/ledger preparation succeeds but subsequent task creation fails
- **THEN** valid preparation remains inspectable and retry does not reset entries or generate redundant upstream versions

## MODIFIED Requirements

### Requirement: Visual materialization operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for explicit authoring preparation, ledger creation/readiness, candidate freezing, composition declaration, unresolved/failure recording, validation, and current-state reads.

#### Scenario: Exercise materialization through entrypoint
- **WHEN** automated tests call the visual-materialization entrypoint with injected workspace, file, registry, storyboard, and approval boundaries
- **THEN** they can exercise success, staleness, tamper detection, warnings, failed-update preservation, and idempotent reruns without a browser UI, network service, or installed agent skill

#### Scenario: Entrypoint hides storage layout
- **WHEN** callers use the visual-materialization entrypoint
- **THEN** callers receive structured state and recovery results without needing to know internal ledger, version, or frozen-media filenames

#### Scenario: Local producer command uses production dependencies
- **WHEN** an external producer invokes the documented local composition-recording command for a contained valid project/task request and a current authorized original graphic requirement
- **THEN** the command constructs production domain dependencies, records the declaration through the public boundary, and returns refreshed registered ledger/registry identities without requiring a browser, running server, provider credential, or direct JSON edits

#### Scenario: Local producer mutation rejects stale or unauthorized input
- **WHEN** the command receives a wrong project/task, stale storyboard approval, unknown requirement, unsupported kind, unsafe path, or missing bounded authorization
- **THEN** it returns structured subject-specific recovery, preserves existing fulfillment, and does not import, approve, render, or change task status/results

#### Scenario: Repeated and conflicting composition recording
- **WHEN** callers repeat an identical authorized declaration or attempt overlapping updates for the same project
- **THEN** identical recording is idempotent and conflicting updates are serialized or rejected with refresh guidance without losing unrelated entries

