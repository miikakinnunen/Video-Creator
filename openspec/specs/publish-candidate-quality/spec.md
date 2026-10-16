# publish-candidate-quality Specification

## Purpose
Define how successful technical renders are assessed, evidenced, reviewed, and promoted to review or publish candidates.

## Requirements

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

### Requirement: Versioned policy evaluates audiovisual and caption quality
The system SHALL evaluate each assessment with an identified versioned policy whose effective thresholds are recorded in the report and which checks expected duration, required audio/video streams, resolution, FPS, unexpected black and frozen spans, missing assets, caption safe area, caption reading speed, integrated loudness, true peak, and required attribution traceability.

#### Scenario: Pass all blocking automated checks
- **WHEN** analyzer measurements satisfy every blocking threshold for the exact package and timeline and all required assets and attribution records are traceable
- **THEN** the report records each measurement and policy threshold as passing and qualifies the technical render as a review candidate

#### Scenario: Detect audiovisual quality failure
- **WHEN** analysis finds missing streams, duration/resolution/FPS mismatch, an unexpected black or frozen span beyond policy tolerance, loudness outside the accepted range, or a peak above the accepted limit
- **THEN** the report records timestamped or measured blocking findings with actionable recovery and does not qualify the output as a review candidate

#### Scenario: Detect caption quality failure
- **WHEN** a caption exceeds the reading-speed threshold, enters a prohibited safe-area region, is missing from required coverage, or lacks enough structured placement evidence to verify layout
- **THEN** the report identifies the affected cue and scene with a blocking finding and does not guess that the caption passed

#### Scenario: Apply the versioned caption safe area
- **WHEN** structured caption placement is evaluated under `publish-candidate-quality-policy.v1`
- **THEN** each complete normalized caption region must fit inside the policy's 5% top, right, bottom, and left frame insets, and those effective insets are retained in the report

#### Scenario: Preserve rights uncertainty without legal judgment
- **WHEN** all technical and traceability checks pass but an asset has unresolved rights-sensitive metadata
- **THEN** the report preserves a non-blocking warning and required reviewer disposition without claiming legal clearance

#### Scenario: Missing analyzer capability is actionable
- **WHEN** FFmpeg, FFprobe, a required filter, or another local analyzer capability is unavailable
- **THEN** assessment returns a typed setup or compatibility issue naming the missing capability and does not advance candidate classification

### Requirement: Quality reports are immutable, durable, and auditable
The system SHALL publish a versioned `publish-candidate-quality-report.v1` only after analysis completes and SHALL bind the report hash to output, attempt, package, upstream, policy, tool-version, measurement, finding, warning, attribution, and representative-frame evidence while retaining historical reports across restarts.

#### Scenario: Publish complete assessment atomically
- **WHEN** every required analyzer completes and all report members are persisted successfully
- **THEN** the system writes an immutable report version, publishes its active identity last, and returns the deterministic report hash and candidate classification

#### Scenario: Failed publication preserves previous report
- **WHEN** analyzer execution, frame persistence, report validation, or active publication fails
- **THEN** the system preserves diagnostics and any prior current report without exposing a partial successor as active

#### Scenario: Read report after restart
- **WHEN** the backend restarts after a report or human review decision was durably written
- **THEN** callers can read the same report, findings, evidence members, classification, and decision history without process-local state

#### Scenario: Changed evidence stales report and decision
- **WHEN** output bytes, package or upstream identity, policy version, attribution, or representative-frame baseline changes after assessment
- **THEN** the system reports the assessment and any publish decision as stale with the bound and current identities and does not rewrite their history

### Requirement: Representative frames provide explicit visual regression evidence
The system SHALL extract deterministic review frames at declared timeline-relative timestamps, bind each frame to its scene and visual-requirement identity, compare it with an explicitly versioned baseline, and require an explicit operation to accept a changed baseline.

#### Scenario: Extract representative frames
- **WHEN** assessment reaches a declared sample scene review timestamp
- **THEN** the system stores a readable PNG with timestamp, scene identity, visual-requirement identity, dimensions, byte hash, tool version, and report membership

#### Scenario: Missing or unusable frame blocks review candidacy
- **WHEN** a required frame is missing, unreadable, black beyond policy, incorrectly sized, or cannot be linked to the declared scene
- **THEN** the report records a blocking representative-frame finding and does not qualify the output as a review candidate

#### Scenario: Frame hash change requires review
- **WHEN** a readable representative frame differs from its accepted baseline hash
- **THEN** the report marks the frame changed and review-required rather than silently updating the baseline or treating platform-sensitive pixels as an automatic editorial failure

#### Scenario: Explicitly accept baseline successor
- **WHEN** an authorized operator accepts reviewed changed frames for a current report
- **THEN** the system records a new baseline identity linked to the prior baseline, reviewer, timestamp, report, frames, and notes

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

### Requirement: Representative sample exercises the production workflow
The system SHALL provide a dedicated, repeatable 20–30 second Path of Exile representative-sample project/profile with 2–3 scenes covering kinetic typography, a generated diagram or timeline, and approved frozen media, SHALL preserve the separate full-length Path of Exile project's canonical timeline, and SHALL exercise the sample through the same package, approval, renderer, assessment, and review boundaries used by normal projects.

#### Scenario: Run sample from scriptable command
- **WHEN** an operator invokes the documented sample command on a machine with the required local tools and current pinned sample inputs
- **THEN** the system produces a technical MP4, automated quality report, representative frames, attribution evidence, and review-candidate state through production boundaries

#### Scenario: Run sample from frontend workflow
- **WHEN** an operator selects the sample project and completes its enabled request, import, preview, approval, render, and assessment actions
- **THEN** the frontend displays the same package, attempt, output, report, frames, findings, and candidate identities returned by the scriptable workflow

#### Scenario: Sample drift is explicit
- **WHEN** a pinned sample input, package member, tool prerequisite, or accepted frame baseline is absent or changed
- **THEN** the sample reports a blocking or review-required finding with regeneration or baseline-review guidance instead of silently replacing evidence

### Requirement: Quality operations are scriptable and hide persistence layout
The system SHALL expose stable scriptable operations for starting and reading assessment, reading current and historical reports, extracting or reading representative evidence, recording baseline decisions, recording publish-review decisions, and running the representative sample without exposing private project file layout.

#### Scenario: Exercise quality lifecycle through entrypoint
- **WHEN** automated tests use the quality entrypoint with injected repositories and analyzers
- **THEN** they can exercise current-input gating, policy checks, atomic publication, staleness, frame comparison, human decisions, restart reads, and sample orchestration without a browser or real encoder

#### Scenario: Entrypoint returns stable identities
- **WHEN** callers read assessment or decision state through the entrypoint
- **THEN** they receive project, output, attempt, package, report, frame, baseline, and decision identities plus typed evidence and recovery without private quality or render paths
