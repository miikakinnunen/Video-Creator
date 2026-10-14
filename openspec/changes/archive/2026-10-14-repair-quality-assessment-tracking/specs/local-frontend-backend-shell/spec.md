## MODIFIED Requirements

### Requirement: Operator can assess and review candidate quality
The system SHALL show the strongest honest candidate classification for each output and provide assessment, representative-frame review, warning disposition, baseline decision, and decision-specific publish-review controls derived from current backend evidence on the Render tab.

The frontend SHALL track execution and successful report publication as distinct states, SHALL bound tracking by elapsed time with capped backoff, and SHALL release only its owning parent action on every exit. Rejection and change requests SHALL use current exact report/output evidence and a non-blank explanation without imposing acceptance-only prerequisites.

#### Scenario: Technical render is not overstated
- **WHEN** a successful output has no current passing quality report
- **THEN** Render and Outputs label it as a technical render, show assessment status or recovery, and do not present publish acceptance as available

#### Scenario: Completed assessment reconciles automatically
- **WHEN** assessment succeeds and its new report is published immediately or after a short persistence delay
- **THEN** the Render tab keeps the action pending until it applies the authoritative report/classification or reports a bounded delayed-publication recovery, without requiring a manual refresh or continuing to present prior evidence as current

#### Scenario: Review candidate displays complete evidence
- **WHEN** automated quality assessment passes
- **THEN** the UI labels the exact output a review candidate and displays policy/version, measurements, findings, warnings, attribution, tool versions, and representative thumbnails with timestamps and scene identities

#### Scenario: Publish review explains decision prerequisites
- **WHEN** acceptance, rejection, or change request is not currently eligible
- **THEN** the UI lists the unmet prerequisites for that specific decision and directs the operator to the relevant baseline, checklist, warning, current-evidence, or reason control

#### Scenario: Partial quality state remains recoverable
- **WHEN** assessment or one evidence read fails while the technical output, prior report, frames, or decision history remains readable
- **THEN** the UI preserves readable evidence, shows typed primary recovery, keeps raw diagnostics expandable, and does not render raw transport JSON

#### Scenario: Representative frames load once per assessment
- **WHEN** frame responses for one assessment resolve at different times while the component rerenders
- **THEN** each unique frame endpoint is requested at most once until explicit retry, resolved frames are committed in a batch, and requests for a replaced report are cancelled or ignored

#### Scenario: Production-duration running assessment remains truthful
- **WHEN** a selected exact assessment remains queued or running for 30 seconds within the execution budget
- **THEN** Render continues tracking its actual state, suppresses duplicate start, and automatically applies only the authoritative report bound to that assessment when it succeeds

#### Scenario: Tracking budget exhausts before execution finishes
- **WHEN** execution tracking reaches its elapsed budget with the assessment still queued or running
- **THEN** the UI reports the last-known state without claiming success, marks any previous report as prior evidence, clears its owned parent busy state, and enables resume or refresh without starting another job

#### Scenario: Publication budget starts after genuine success
- **WHEN** an assessment is succeeded but its exact authoritative report is not yet readable
- **THEN** a separate bounded publication reconciliation starts, retains truthful publication-pending state, and either applies the matching report or exposes enabled delayed-publication recovery with the assessment identity

#### Scenario: Terminal failure releases owned loading
- **WHEN** the tracked assessment fails, is interrupted, or its read fails
- **THEN** the UI shows the actual terminal or read-failure recovery, releases its owned global and local busy state, and preserves prior readable technical output and evidence

#### Scenario: Obsolete action cannot clear or overwrite newer work
- **WHEN** navigation, unmount, project/output replacement, or a newer action supersedes tracking before an old response completes
- **THEN** old reads are aborted or ignored, their owner is released without clearing a newer busy token, and they cannot apply stale report or classification state

#### Scenario: Failed current report permits negative review
- **WHEN** the current exact technical-render report has blocking findings and the reviewer supplies a non-blank rejection or change-request reason
- **THEN** the corresponding negative control is eligible and submits exact evidence while acceptance remains unavailable
- **AND** the recorded negative-decision response retains the failed report's `technical-render` classification rather than promoting it to `review-candidate`

#### Scenario: Negative review still guards missing and stale evidence
- **WHEN** a report is missing or stale, or a negative decision reason is blank
- **THEN** the UI identifies those specific missing prerequisites and submits no decision regardless of candidate classification
