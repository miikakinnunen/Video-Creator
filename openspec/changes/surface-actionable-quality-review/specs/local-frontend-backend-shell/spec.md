## MODIFIED Requirements

### Requirement: Workspace guides the current production step

The frontend SHALL use existing dashboard, readiness, recovery, and stage action responses to explain the selected step's purpose, current status, lifecycle-valid recommended action when one exists, prerequisites or blockers, and completion condition without making browser-derived guidance authoritative for mutation validity.

Production guidance and project health SHALL incorporate current assessment, report blockers, review prerequisites and accepted-decision evidence independently from successful technical render status. Assessment, baseline and review controls SHALL remain in Render; Review & Publish SHALL remain the deliverable-consumption surface.

#### Scenario: Actionable stage presents one primary next action

- **WHEN** the selected stage exposes a currently valid recommended or primary operation
- **THEN** the workspace emphasizes that operation, explains why it is next, and retains supporting operations at lower visual priority

#### Scenario: Blocked stage explains prerequisites

- **WHEN** the selected stage has no valid mutation because required configuration, input, approval, or upstream evidence is missing or stale
- **THEN** the workspace identifies the blocker and required resolution instead of presenting an invalid primary action

#### Scenario: Completed stage explains continuation

- **WHEN** the selected stage satisfies its current completion condition
- **THEN** the workspace identifies it as complete and points to the next incomplete or needs-attention step using current backend state

#### Scenario: Guidance never overrides route-backed validity

- **WHEN** frontend presentation guidance and current route-backed action state are evaluated
- **THEN** mutation availability follows the route-backed state and the frontend does not enable an operation solely because a display heuristic recommends it

#### Scenario: Quality-aware next action and attention
- **WHEN** the current technical output is unassessed, actively assessed, quality-blocked, passing but unaccepted, or accepted
- **THEN** guidance respectively recommends assess, track/resume, correct findings, complete human review, or download, and health marks unresolved quality work as needing attention without erasing technical success

#### Scenario: Delivery links to the owning quality controls
- **WHEN** Review & Publish is opened before current quality or human-review gates are satisfied
- **THEN** it explains the unmet gate and provides navigation to the appropriate Render section without relocating controls or implying publish approval

#### Scenario: Unavailable quality evidence is explicit
- **WHEN** a quality subread is unavailable or stale while the technical output remains readable
- **THEN** projection preserves the output and exposes unknown/stale recovery state rather than zero quality attention or assumed completion

## ADDED Requirements

### Requirement: Quality report presentation preserves actionable evidence
The shell SHALL present a current assessment outcome and report identity/time, a compact check table with status, measured value, unit and effective threshold, and expandable findings grouped by check/cause/severity/recovery without losing individual identified evidence.

#### Scenario: Many repeated caption failures remain inspectable
- **WHEN** a report contains four failed checks, 47 reading-speed findings and 121 safe-area findings
- **THEN** the outcome counts four failed checks, groups repeated causes with affected cue/scene counts, and exposes every finding identity, severity, recovery and individual evidence on expansion

#### Scenario: Passing warnings and unavailable checks remain distinct
- **WHEN** a report passes blocking checks, retains warnings, or includes an unavailable measurement
- **THEN** the UI distinguishes pass, warning and unavailable states, preserves diagnostics and policy/tool context, and never labels unavailable evidence as passed

### Requirement: Quality recovery guidance binds exact production evidence
The production facade and shell SHALL expose typed actionable recovery guidance bound to project, selected task, package, output/attempt, report and policy identities, with affected scenes/cues, measurements, constraints and the subsequent explicit production sequence.

#### Scenario: Generate reviewable package correction brief
- **WHEN** the operator requests correction guidance for current package-related findings and a task matching the assessed package
- **THEN** the backend returns a copyable scoped brief identifying the current video-render-package request and exact evidence plus import, approval, render and reassess steps without mutating package, output or report

#### Scenario: Mixed upstream and package failures have separate recovery
- **WHEN** a current report includes caption-timing and package layout/motion findings
- **THEN** caption recovery navigates to Narration & Subtitles and explains refreshed upstream/request identities, while package recovery preserves supplied approved input bytes and describes scoped successor authoring

#### Scenario: Reject stale or mismatched correction scope
- **WHEN** report/output/package identities change or the selected task does not match the assessed package
- **THEN** guidance returns typed stale or task-mismatch recovery, preserves readable history and does not silently bind the findings to another task

#### Scenario: Unsupported recovery remains honest
- **WHEN** a finding recovery code lacks an implemented automatic operation or requires application audio mastering
- **THEN** the UI gives an actionable manual or mastering explanation without promising that package editing will repair every failure

### Requirement: Representative frame review explains baseline scope
The shell SHALL label representative frames with scene identity, semantic role and readable timestamp, expose exact-output seek/open, show available baseline comparison states, and explain that baseline acceptance records frame review separately from publish acceptance.

#### Scenario: Review an identified frame at its video moment
- **WHEN** a representative frame for the current exact output/report is displayed
- **THEN** its scene, role and timestamp are visible and its seek/open action targets only the displayed output through the typed media route

#### Scenario: Changed baseline remains explicit
- **WHEN** a successor report has changed, missing or added baseline evidence
- **THEN** the UI shows the available comparison states, requires explicit review and submits the exact frame/report hashes without automatically accepting a successor or publication
