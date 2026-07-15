## MODIFIED Requirements

### Requirement: Render preflight reports blocking issues and warnings

The system SHALL compute render preflight from current production-timeline validity, current visual-materialization readiness, required registered assets and composition-generated declarations, rights warnings, disk space, FFmpeg/FFprobe availability, HyperFrames CLI availability, and HyperFrames browser/Chrome availability.

#### Scenario: Ready preflight includes render inputs

- **WHEN** the production timeline and visual-materialization ledger are valid and current, every scene requirement is fulfilled, required local assets match their recorded hashes, disk space is sufficient, FFmpeg/FFprobe are available, the HyperFrames CLI is available, and browser/Chrome requirements are satisfied
- **THEN** the system reports ready with the production timeline artifact/version/hash, visual-materialization artifact/version/hash, duration and coverage summary, exact registered asset and composition declaration identities, current subtitle references, and detected tool metadata

#### Scenario: Missing required asset blocks render

- **WHEN** a current materialization entry references a required asset that is absent from the project registry, missing on disk, outside the project, or different from its recorded content hash
- **THEN** the system reports a blocking missing/invalid-asset issue identifying the scene, requirement, asset, and failed identity check

#### Scenario: Composition-generated scene needs no external asset

- **WHEN** a current scene requirement is fulfilled by a valid composition-generated declaration
- **THEN** preflight accepts the declaration identity without requiring a synthetic or external media asset

#### Scenario: Missing or stale materialization blocks render

- **WHEN** any current storyboard scene is unresolved or failed, or the materialization ledger is missing, malformed, incomplete, or stale against its storyboard, approval, registry, or file inputs
- **THEN** the system reports blocking visual-materialization issues with affected scene and requirement identities and does not allow render start

#### Scenario: Rights-unclear media produces warning

- **WHEN** a fulfilled scene references a registered asset whose rights status is unclear, rights-sensitive, unapproved, or otherwise warning-worthy
- **THEN** the system reports a non-blocking rights warning with asset ID, scene ID, requirement ID, rights status, and rights notes without representing the warning as a legal judgment

#### Scenario: Missing or stale production timeline blocks render

- **WHEN** the timeline or any bound narration audio, speech timing, caption export, script, or storyboard input is missing, stale, or failed
- **THEN** the system reports blocking production-timeline issues with the affected artifact and input identities and does not allow render start

#### Scenario: Tool or disk preflight failure blocks render

- **WHEN** FFmpeg, FFprobe, the HyperFrames CLI, HyperFrames browser/Chrome support, or required local disk space is unavailable
- **THEN** the system reports blocking environment issues with remediation text and does not start rendering

### Requirement: HyperFrames composition workspace generation is deterministic

The system SHALL generate deterministic project-local HyperFrames composition files from the canonical production timeline and current structured visual fulfillment before invoking local rendering.

#### Scenario: Compose storyboard scenes into render plan

- **WHEN** a caller prepares a render from a valid approved production timeline and current visual-materialization ledger
- **THEN** the system creates a timeline plan and HyperFrames composition workspace containing intro title card, chapter or segment cards, scene layers bound to exact asset or composition declaration identities, lower-third source labels, burned-in subtitle cues, and outro or summary card

#### Scenario: Preserve source labeling and attribution context

- **WHEN** fulfilled scenes reference source captures, approved clips, or composition-generated visuals derived from approved sources
- **THEN** the timeline plan includes source labels, attribution references, and requirement identities needed by rendered lower thirds and later package inspection

#### Scenario: Generated simple visuals remain local and reproducible

- **WHEN** a scene is fulfilled by a composition-generated chart, timeline, map, diagram, or typography declaration
- **THEN** the system uses the current hashed declaration and approved input identities without keyword inference, remote media, or an invented external asset reference

