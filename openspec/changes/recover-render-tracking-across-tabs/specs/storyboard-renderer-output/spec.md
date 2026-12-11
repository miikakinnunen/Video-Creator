## ADDED Requirements

### Requirement: The renderer exposes current-attempt observation independently of output discovery

The renderer SHALL expose a project-scoped read for current attempt observation through the local shell's typed API. It SHALL reuse durable attempt authority and restart reconciliation, expose exact identity and lifecycle or recovery evidence, and settle independently of package preflight, logs, quality and output discovery.

#### Scenario: Read a current attempt using the narrow operation

- **WHEN** the shell reads the current attempt for a project with an active or terminal attempt
- **THEN** the response identifies the project and attempt and supplies its authoritative lifecycle status, stage, known timestamps and recovery evidence
- **AND** the read does not run package preflight, read render logs, inspect quality, discover outputs, or start a render
- **AND** steady-state observation performs zero writes

#### Scenario: An active attempt from an earlier runtime requires restart repair

- **WHEN** the current durable attempt is active and belongs to an earlier runtime
- **THEN** the read uses the existing restart reconciliation to record the interruption and its diagnostic log entry and returns the repaired durable attempt

#### Scenario: No trustworthy attempt evidence is available

- **WHEN** the project has no attempt, the attempt repository requires recovery or the renderer is unavailable
- **THEN** the operation returns distinct typed outcomes for those conditions and does not invent an active or terminal observation

#### Scenario: Existing renderer read contracts remain available

- **WHEN** an existing caller reads combined status, logs or outputs
- **THEN** the existing route and response contract for that operation remain usable, including discovery of a previous successful output after a failed retry
