## MODIFIED Requirements

### Requirement: Storyboard timeline validation gates render preparation
The system SHALL require a current valid production timeline bound to the approved storyboard and SHALL validate that canonical timeline before preparing or starting a render.

#### Scenario: Accept render-ready production timeline
- **WHEN** a caller validates a current production timeline with complete ordered scene, script, verified audio, caption, and explicit non-speech span coverage
- **THEN** the system returns a valid timeline result that can be used by render preflight

#### Scenario: Reject malformed production timeline
- **WHEN** a caller validates a timeline with malformed links, missing coverage, unexplained gaps, overlaps, stale hashes, or duration drift beyond tolerance
- **THEN** the system returns structured validation issues and does not prepare a render attempt

#### Scenario: Reject stale or unapproved storyboard for render
- **WHEN** the production timeline references a storyboard whose approval is missing, stale, invalidated, or not bound to the current storyboard artifact version and hash
- **THEN** the system returns a blocking approval/timeline issue and does not prepare a render attempt

### Requirement: Render preflight reports blocking issues and warnings
The system SHALL compute render preflight from current production-timeline validity, required assets, rights warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.

#### Scenario: Ready preflight includes render inputs
- **WHEN** the production timeline is valid and current, required assets exist, disk space is sufficient, FFmpeg/FFprobe are available, the HyperFrames CLI is available, and browser/Chrome requirements are satisfied
- **THEN** the system reports ready with the production timeline artifact/version/hash, duration and coverage summary, required asset IDs, current subtitle references, and detected tool metadata

#### Scenario: Missing required asset blocks render
- **WHEN** a production timeline scene references a required asset that is not present in the project asset registry
- **THEN** the system reports a blocking missing-asset issue identifying the scene and asset reference

#### Scenario: Rights-unclear media produces warning
- **WHEN** a production timeline scene references a registered asset whose rights status is unclear, rights-sensitive, unapproved, or otherwise warning-worthy
- **THEN** the system reports a non-blocking rights warning with asset ID, scene ID, rights status, and rights notes without representing the warning as a legal judgment

#### Scenario: Missing or stale production timeline blocks render
- **WHEN** the timeline or any bound narration audio, speech timing, caption export, script, or storyboard input is missing, stale, or failed
- **THEN** the system reports blocking production-timeline issues with the affected artifact and input identities and does not allow render start

#### Scenario: Tool or disk preflight failure blocks render
- **WHEN** FFmpeg, FFprobe, the HyperFrames CLI, HyperFrames browser/Chrome support, or required local disk space is unavailable
- **THEN** the system reports blocking environment issues with remediation text and does not start rendering

