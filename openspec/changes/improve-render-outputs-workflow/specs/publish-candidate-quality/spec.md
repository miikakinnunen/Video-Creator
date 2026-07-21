## MODIFIED Requirements

### Requirement: Publish candidacy requires current automated and human evidence
The system SHALL distinguish `technical-render`, `review-candidate`, and `publish-candidate` states, SHALL create a publish-candidate only from acceptance of a current passing report with all acceptance evidence, and SHALL allow rejection or change-request decisions against current exact report/output evidence with an explicit reason even when acceptance-only evidence is incomplete.

#### Scenario: Automated pass creates review candidate
- **WHEN** a current assessment has no blocking findings and every required representative frame is reviewable
- **THEN** the output is classified as a review candidate but not a publish candidate

#### Scenario: Human acceptance creates publish candidate
- **WHEN** a reviewer accepts the current review candidate, has accepted the current representative-frame baseline, confirms narration intelligibility, caption readability, visual intention, representative frames, attribution, and each warning disposition, and submits the displayed output and report hashes
- **THEN** the system records an immutable accepted decision and classifies that exact output as a publish candidate

#### Scenario: Acceptance reports missing positive evidence
- **WHEN** acceptance lacks a current passing report, accepted current baseline, required checklist confirmation, or warning disposition
- **THEN** the system rejects the operation with typed unmet prerequisites and records no accepted decision

#### Scenario: Human rejection preserves evidence and routes recovery
- **WHEN** a reviewer rejects a current report/output identity with a non-blank reason while the positive checklist, warning dispositions, or representative-frame baseline are incomplete or unacceptable
- **THEN** the system records an immutable rejected decision with that reason, preserves the technical render and report, does not promote the output, and returns package-regeneration or rerender/reassessment recovery as appropriate

#### Scenario: Human change request preserves evidence and routes recovery
- **WHEN** a reviewer requests changes for a current report/output identity with non-blank requested-change notes while acceptance-only evidence is incomplete or unacceptable
- **THEN** the system records an immutable request-changes decision and its notes, preserves the technical render and report, does not promote the output, and returns the appropriate regeneration or reassessment recovery

#### Scenario: Negative decision requires explanation
- **WHEN** a reviewer rejects or requests changes without a non-blank reason or notes
- **THEN** the system returns a typed missing-reason prerequisite and records no decision

#### Scenario: Concurrent evidence change rejects review submission
- **WHEN** the output, report, package, policy, or upstream identity changes between display and any publish-review submission
- **THEN** the system rejects the decision as stale and requires the operator to reload current evidence
