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
The system SHALL generate narration through a pluggable TTS provider interface that supports independent segment generation, uses the selected `tts` provider, and reports a segment as renderable only after a readable playable audio stream has been independently inspected.

#### Scenario: Use selected production local TTS provider
- **WHEN** `kokoro-local` is selected and a caller generates narration
- **THEN** the system invokes the Kokoro adapter, validates its temporary WAV with FFprobe, atomically promotes it, and records measured media and provider provenance for each requested segment

#### Scenario: Reject unavailable provider configuration
- **WHEN** the selected TTS provider is not configured or cannot be constructed
- **THEN** the system returns a provider issue with a remediation message and preserves existing valid narration state

#### Scenario: Generate one segment without touching others
- **WHEN** a caller requests generation for one script segment
- **THEN** the system writes or updates audio metadata for that segment without replacing audio metadata for other generated segments

#### Scenario: Reject invalid provider output
- **WHEN** a provider returns a missing, unreadable, path-escaping, empty, zero-duration, or unsupported audio output
- **THEN** the system rejects the result with a typed media-validation issue and does not promote it or report the segment as generated-renderable

#### Scenario: Mock output is non-renderable
- **WHEN** `mock-tts` generates deterministic development metadata
- **THEN** the system labels the result as mock and does not allow it to satisfy narration, subtitle, timeline, or render readiness

### Requirement: Segment preview metadata is readable
The system SHALL expose segment-level preview metadata for generated and pending narration segments, including audio validity and recovery, without requiring callers to inspect project file paths directly.

#### Scenario: Read generated segment preview
- **WHEN** a caller reads narration preview state after production segment generation
- **THEN** the system returns each segment ID, script preview, provider/model/voice metadata, project-relative audio reference, measured duration, codec/container/sample rate, timing provenance, generation status, and warnings

#### Scenario: Read pending segment preview
- **WHEN** a caller reads narration preview state before all segments have renderable audio
- **THEN** the system returns pending segment entries with missing-audio issues for the ungenerated segments

#### Scenario: Read legacy metadata-only segment
- **WHEN** persisted narration references a legacy `.local-tts.json` pseudo-audio artifact
- **THEN** the system preserves it for inspection, reports it as non-renderable, and returns a guided production-regeneration action

### Requirement: Segment regeneration preserves unaffected narration
The system SHALL support regenerating a single segment while preserving unaffected audio and invalidating every active downstream artifact bound to the replaced segment audio hash.

#### Scenario: Regenerate existing segment
- **WHEN** a caller regenerates a segment that already has generated audio
- **THEN** the system replaces that segment audio metadata, preserves other segment audio, and invalidates affected speech timing, all formatted subtitle exports, and the production timeline

#### Scenario: Reject unknown segment regeneration
- **WHEN** a caller asks to regenerate a segment that is not part of the current approved script
- **THEN** the system rejects the request with an unknown-segment issue and preserves current narration state

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata.

#### Scenario: Generate production timing from audio
- **WHEN** all required narration segments have verified audio streams
- **THEN** the system transcribes or aligns each segment into phrase timing with optional word timing, confidence, provenance, and bindings to current audio hashes

#### Scenario: Block timing without required audio
- **WHEN** at least one required script segment lacks verified renderable audio
- **THEN** the system reports subtitle timing as blocked with the affected segment IDs

#### Scenario: Reject stale timing after audio change
- **WHEN** stored speech timing references a superseded segment audio hash
- **THEN** the system reports that timing as stale and excludes it from subtitle and timeline readiness

### Requirement: Subtitle exports are written and registered
The system SHALL generate `.srt`, `.vtt`, and rich timing JSON from the same current formatted cue list and register only current active exports as project artifacts.

#### Scenario: Export subtitle files
- **WHEN** formatted cues exist for current production speech timing
- **THEN** the system writes and registers `.srt`, `.vtt`, and rich timing JSON whose cue identities and timing agree

#### Scenario: Reject export before cues exist
- **WHEN** a caller requests subtitle export before current formatted cues are generated
- **THEN** the system rejects the export with a missing-timing issue and does not register subtitle artifacts

#### Scenario: Supersede invalidated exports
- **WHEN** audio or speech timing changes after exports were registered
- **THEN** active export records and manifest registrations no longer advertise the superseded files even when historical files are retained for inspection

### Requirement: Burned-in subtitle readiness is queryable
The system SHALL expose readiness for burned-in subtitles only when verified narration audio, current production speech timing, readable formatted cues, and all registered exports agree.

#### Scenario: Ready for burned-in subtitles
- **WHEN** current verified audio, production timing, formatted cues, and `.srt`, `.vtt`, and rich timing JSON exist for every required segment
- **THEN** the system reports burned-in subtitle readiness as ready with current artifact references and timing provenance

#### Scenario: Block burned-in subtitles for missing timing
- **WHEN** production speech timing or formatted cues are missing or stale for one or more required segments
- **THEN** the system reports burned-in subtitle readiness as blocked with the affected segment IDs

#### Scenario: Block metadata-only audio
- **WHEN** all segments have legacy or mock metadata but no verified playable audio
- **THEN** the system reports burned-in subtitle readiness as blocked with a production-regeneration action

### Requirement: Render blocking rules distinguish required narration and subtitles
The system SHALL expose final-render preflight issues whenever required verified audio, production speech timing, formatted cues, exports, or their production timeline bindings are missing, stale, or failed.

#### Scenario: Do not block render for completed narration readiness
- **WHEN** all required verified audio, timing, cues, exports, and production timeline bindings are current
- **THEN** the system returns no narration/subtitle blocking issue for render preflight

#### Scenario: Block render for missing required narration
- **WHEN** one or more required script segments lack current verified narration audio
- **THEN** the system returns render preflight issues identifying the missing segment audio

#### Scenario: Block render for stale narration
- **WHEN** narration state or any downstream timing/export binding was generated from superseded upstream metadata
- **THEN** the system returns render preflight issues identifying the stale artifacts and changed inputs

### Requirement: Caption formatting is deterministic and readable
The system SHALL format production speech timing into non-overlapping caption cues using configured line length, line count, cue duration, reading speed, punctuation, and safe-gap rules.

#### Scenario: Split a long phrase
- **WHEN** a phrase exceeds configured line or reading-speed limits
- **THEN** the formatter creates ordered cues at deterministic word and punctuation boundaries with at most the configured characters and lines

#### Scenario: Preserve timing safety
- **WHEN** source word or phrase timestamps are short, overlapping, or separated by small gaps
- **THEN** the formatter produces positive non-overlapping cue durations within the audio bounds or returns a structured formatting issue

### Requirement: Narration operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for generating narration, regenerating one segment, reading previews, generating timing, exporting subtitles, and reading readiness.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the narration entrypoint
- **THEN** they can exercise generation, regeneration, preview reads, subtitle timing, subtitle export, provider recovery, and readiness validation without a browser UI or paid TTS service

#### Scenario: Entrypoint hides narration file layout
- **WHEN** callers use the narration entrypoint
- **THEN** callers receive structured generation, preview, export, and readiness results without needing to know project-local narration filenames
