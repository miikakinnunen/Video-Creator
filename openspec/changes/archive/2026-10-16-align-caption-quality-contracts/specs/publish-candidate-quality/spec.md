## MODIFIED Requirements

### Requirement: Quality assessment binds exact current technical-render evidence
The system SHALL assess only a successful technical render whose output bytes, durable attempt, approved render package, package members, and bound upstream identities are current, and SHALL preserve prior assessment evidence when those preconditions fail.

Caption quality input SHALL preserve the registered rich export's global start/end timestamps unchanged and use the canonical timeline only to associate known cue identities with scene identities. Nonfinite, nonpositive, out-of-range, unknown or ambiguous current cue evidence SHALL produce typed actionable input issues rather than invented offsets or scene fallbacks.

#### Scenario: Start assessment for current technical render
- **WHEN** an operator starts quality assessment for a successful technical render whose output hash, attempt evidence, package version and hash, approval, members, and upstream identities remain current
- **THEN** the system creates an assessment bound to those exact identities and does not modify the output or package

#### Scenario: Reject stale or changed assessment input
- **WHEN** the selected output bytes, package, approval, package member, policy, attribution, or bound upstream identity differs from the identity displayed to the operator
- **THEN** the system returns a typed stale-input issue, does not publish a new report, and preserves prior reports and publish decisions

#### Scenario: Preserve technical output after failed assessment
- **WHEN** quality analysis fails, is interrupted, or returns blocking findings
- **THEN** the successful technical render remains discoverable and is not represented as a review or publish candidate

#### Scenario: Later scene retains original global cue interval
- **WHEN** scene 3 begins at 36.395 seconds and its registered cue is globally timed at 36.435–38.435 seconds
- **THEN** quality input retains exactly 36.435–38.435 seconds and associates the cue with scene 3 without adding the scene start

#### Scenario: Later narration segment remains within canonical clock
- **WHEN** a registered cue in scene 15 is globally timed at 282.063–283.763 seconds on a 304.853-second timeline
- **THEN** quality input retains exactly that interval and validates timeline coverage without producing a timestamp beyond video duration

#### Scenario: Invalid cue linkage blocks honest assessment input
- **WHEN** a current rich cue is outside canonical video bounds or its timeline scene association is missing or ambiguous
- **THEN** assessment returns the exact cue-linked input issue and recovery and preserves previous report/output evidence without inventing a passing input
