# narration-subtitle-pipeline Specification

## Purpose
TBD - created by archiving change narration-subtitle-pipeline. Update Purpose after archive.

## Requirements
### Requirement: Narration generation requires current script approval
The system SHALL allow narration and subtitle generation only when the project has a valid active script artifact and a current script approval for that artifact version and hash.

#### Scenario: Generate after current script approval
- **WHEN** a caller requests narration generation for a project whose script artifact is ready and whose script approval is current
- **THEN** the system generates narration for the requested script segments and records the script approval metadata used for generation

#### Scenario: Block without approved script
- **WHEN** a caller requests narration generation without a current script approval
- **THEN** the system rejects the request with a guided missing-approval issue and does not write narration artifacts

#### Scenario: Report stale narration after script changes
- **WHEN** existing narration state was generated from an older script version or hash than the current approved script
- **THEN** the system reports narration readiness as stale or blocked with the script metadata mismatch

### Requirement: TTS providers generate script segments independently
The system SHALL generate narration through a pluggable TTS provider interface that supports independent segment generation and uses the selected `tts` provider from provider configuration.

#### Scenario: Use selected local TTS provider
- **WHEN** the free/local TTS provider is selected for the `tts` stage and a caller generates narration
- **THEN** the system invokes the local TTS provider adapter and records generated audio metadata for each requested segment

#### Scenario: Reject unavailable provider configuration
- **WHEN** the selected TTS provider is not configured or cannot be constructed
- **THEN** the system returns a provider issue with a remediation message and preserves existing valid narration state

#### Scenario: Generate one segment without touching others
- **WHEN** a caller requests generation for one script segment
- **THEN** the system writes or updates audio metadata for that segment without replacing audio metadata for other generated segments

### Requirement: Segment preview metadata is readable
The system SHALL expose segment-level preview metadata for generated and pending narration segments without requiring callers to inspect project file paths directly.

#### Scenario: Read generated segment preview
- **WHEN** a caller reads narration preview state after segment generation
- **THEN** the system returns each segment ID, source script label or text preview, provider ID, audio artifact reference, duration, timing state, generation status, and warnings

#### Scenario: Read pending segment preview
- **WHEN** a caller reads narration preview state before all segments have audio
- **THEN** the system returns pending segment entries with missing-audio issues for the ungenerated segments

### Requirement: Segment regeneration preserves unaffected narration
The system SHALL support regenerating a single segment while preserving valid audio, timing, and export metadata for unaffected segments.

#### Scenario: Regenerate existing segment
- **WHEN** a caller regenerates a segment that already has generated audio
- **THEN** the system replaces that segment audio metadata, recalculates downstream subtitle timing, and leaves other segment audio metadata intact

#### Scenario: Reject unknown segment regeneration
- **WHEN** a caller asks to regenerate a segment that is not part of the current approved script
- **THEN** the system rejects the request with an unknown-segment issue and preserves current narration state

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create subtitle timing cues from generated narration segment timing and SHALL NOT report subtitle readiness when required segment timing is missing.

#### Scenario: Generate subtitle timing from audio metadata
- **WHEN** all required narration segments have duration or timing metadata
- **THEN** the system writes subtitle cues whose start and end times are derived from the generated narration timing

#### Scenario: Block timing without required audio
- **WHEN** at least one required script segment lacks generated audio or timing metadata
- **THEN** the system reports subtitle timing as blocked with the affected segment IDs

### Requirement: Subtitle exports are written and registered
The system SHALL export generated subtitle cues to `.srt` and `.vtt` files and register those files as project artifacts.

#### Scenario: Export subtitle files
- **WHEN** subtitle cues exist for the current narration state
- **THEN** the system writes `.srt` and `.vtt` files and registers both export artifacts in the project manifest

#### Scenario: Reject export before cues exist
- **WHEN** a caller requests subtitle export before subtitle cues are generated
- **THEN** the system rejects the export with a missing-timing issue and does not register subtitle artifacts

### Requirement: Burned-in subtitle readiness is queryable
The system SHALL expose a readiness result that tells future render callers whether burned-in subtitle inputs are available for the current approved script.

#### Scenario: Ready for burned-in subtitles
- **WHEN** current narration audio, subtitle timing, and `.srt` and `.vtt` exports exist for all required segments
- **THEN** the system reports burned-in subtitle readiness as ready with the current narration artifact references

#### Scenario: Block burned-in subtitles for missing timing
- **WHEN** subtitle timing is missing for one or more required segments
- **THEN** the system reports burned-in subtitle readiness as blocked with the affected segment IDs

### Requirement: Render blocking rules distinguish required narration and subtitles
The system SHALL expose final-render preflight issues for narration/subtitles only when required audio or subtitle timing for the current approved script is missing, stale, or failed.

#### Scenario: Do not block render for completed narration readiness
- **WHEN** all required narration audio and subtitle timing are current
- **THEN** the system returns no narration/subtitle blocking issue for render preflight

#### Scenario: Block render for missing required narration
- **WHEN** one or more required script segments lack current narration audio
- **THEN** the system returns render preflight issues identifying the missing segment audio

#### Scenario: Block render for stale narration
- **WHEN** narration state was generated from a superseded or stale script approval
- **THEN** the system returns render preflight issues identifying the stale upstream script metadata

### Requirement: Narration operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for generating narration, regenerating one segment, reading previews, generating timing, exporting subtitles, and reading readiness.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the narration entrypoint
- **THEN** they can exercise generation, regeneration, preview reads, subtitle timing, subtitle export, provider recovery, and readiness validation without a browser UI or paid TTS service

#### Scenario: Entrypoint hides narration file layout
- **WHEN** callers use the narration entrypoint
- **THEN** callers receive structured generation, preview, export, and readiness results without needing to know project-local narration filenames
