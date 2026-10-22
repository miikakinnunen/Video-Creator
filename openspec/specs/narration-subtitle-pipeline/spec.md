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

#### Scenario: Distinguish formatting failure from alignment absence
- **WHEN** alignment exists for verified unchanged audio but bounded caption allocation fails
- **THEN** the system persists a specific formatting blocker, preserves successful history and audio, withdraws invalid active caption registrations, and keeps export/timeline/render readiness blocked after restart without claiming that alignment is merely absent

#### Scenario: Successful caption successor clears failure
- **WHEN** normal timing generation subsequently produces valid current captions and export/timeline regeneration completes
- **THEN** durable formatting failures clear, successor artifacts are registered with matching current identities, previous successful history remains inspectable, and readiness reflects the current successor inputs

### Requirement: Subtitle exports are written and registered
The system SHALL generate `.srt`, `.vtt`, and rich timing JSON from the same current formatted cue list and register only current active exports as project artifacts.

SRT, VTT and rich timing exports SHALL use one explicit global video timestamp domain for the current canonical cue list. Regeneration SHALL register successor identities and invalidate dependent timeline/package readiness rather than rewriting historical approved exports.

#### Scenario: Export subtitle files
- **WHEN** formatted cues exist for current production speech timing
- **THEN** the system writes and registers `.srt`, `.vtt`, and rich timing JSON whose cue identities and timing agree

#### Scenario: Reject export before cues exist
- **WHEN** a caller requests subtitle export before current formatted cues are generated
- **THEN** the system rejects the export with a missing-timing issue and does not register subtitle artifacts

#### Scenario: Supersede invalidated exports
- **WHEN** audio or speech timing changes after exports were registered
- **THEN** active export records and manifest registrations no longer advertise the superseded files even when historical files are retained for inspection

#### Scenario: Rich cues and visible subtitles share global clock
- **WHEN** a cue belongs to a later scene or later narration segment
- **THEN** the rich JSON, SRT and VTT carry the same globally timed start and end without requiring a containing-scene offset

#### Scenario: Caption successor refreshes production request inputs
- **WHEN** caption regeneration produces changed exports
- **THEN** the current timeline and dependent package become stale until normal timeline generation and request preparation bind the new export identities, while prior approved history remains available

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

Production formatting SHALL consume an explicit shared publication-compatible readability contract, defaulting to the existing 20 characters/second ceiling, and SHALL validate the analyzer-compatible text count against the final millisecond-exported cue intervals after clipping, rounding and safe-gap allocation. It SHALL preserve source text and audio bounds and SHALL return actionable cue/segment timing issues when that contract cannot be satisfied rather than reporting invalid exports ready.

Production formatting SHALL prefer coherent groups of approximately five or more whitespace-delimited words and display intervals of at least one second when feasible. These SHALL be soft viewing preferences, not additional validity thresholds. Among complete schedules satisfying hard constraints, the formatter SHALL prefer natural sentence/pause boundaries, reduce avoidable short-group word and display-time deficits, and reduce unnecessary cue changes with deterministic ties. An earlier completion time alone SHALL NOT outrank a better complete grouping.

Formatting SHALL retain a complete feasible continuation under the existing hard constraints and SHALL NOT report otherwise feasible speech as unsatisfied merely because preferred grouping cannot be met. The system SHALL preserve source text in order, aligned word timing, measured audio bounds, configured synchronization windows and safe gaps, and final exported-clock readability. It SHALL allow grouping across artificial transcription phrase boundaries within one narration segment, retain all contributing phrase identities in order, and SHALL NOT combine narration segments or invent timing evidence.

Display intervals SHALL be independent of exact source word spans under a documented synchronization policy. The default SHALL permit up to 300 ms edge displacement into neighboring speech, including delayed starts and early ends, and borrowing of actual adjacent silence within the configured maximum cue duration. Every display SHALL positively intersect its own aligned speech span, remain inside its measured segment, and preserve every aligned word in order without changing source timing or audio. Candidate grouping SHALL retain all contributing phrase identities in order. Existing callers without synchronization options SHALL receive this default.

Allocation SHALL find a complete feasible ordered display allocation whenever one exists within the declared candidate grouping and timing windows, with stable deterministic selection. Punctuation or local display preferences SHALL NOT discard the only feasible continuation. The same synchronization, readability, duration and gap constraints SHALL hold after global offset and cross-segment allocation.

#### Scenario: Split a long phrase
- **WHEN** a phrase exceeds configured line or reading-speed limits
- **THEN** the formatter creates ordered cues at deterministic word and punctuation boundaries with at most the configured characters and lines

#### Scenario: Preserve timing safety
- **WHEN** source word or phrase timestamps are short, overlapping, or separated by small gaps
- **THEN** the formatter produces positive non-overlapping cue durations within the audio bounds or returns a structured formatting issue

#### Scenario: Production defaults agree with publication
- **WHEN** normal production speech timing is formatted and exported with default options
- **THEN** every ready cue is non-overlapping and at or below the current publication reading-speed ceiling under the same measurement convention

#### Scenario: Millisecond rounding preserves threshold compliance
- **WHEN** a cue lies at the reading-speed boundary before serialization or has duration affected by clipping and safe gaps
- **THEN** the formatter validates its final serialized interval and adjusts deterministic allocation within real available timing or returns an unsatisfied-timing issue without exporting a ready over-limit cue

#### Scenario: Fast speech cannot fit unchanged timing
- **WHEN** all permitted splitting and available slack cannot fit a cue within the publication-compatible speed and audio bounds
- **THEN** generation reports the affected cue/segment, measured and required timing and upstream remediation, preserves previous valid history, and does not extend the video or drop text

#### Scenario: Custom production options remain policy compatible
- **WHEN** injected caption options allow faster reading than the effective publication contract
- **THEN** the service returns actionable incompatible-option evidence or enforces the compatible limit before marking production exports ready

#### Scenario: Touching phrases remain feasible
- **WHEN** a two-second segment contains separate phrases `One.` aligned at 0–1 seconds and `Two.` aligned at 1–2 seconds under production limits
- **THEN** formatting succeeds deterministically with unchanged text/alignment, positive 0.4–7 second display durations and at least a 40 ms gap within the audio, allowing a display such as 0–1 and 1.04–2 seconds

#### Scenario: Earlier display preserves a feasible continuation
- **WHEN** a later group requires earlier display within its allowed window or an alternative split to leave a readable suffix
- **THEN** the formatter retains and reconstructs a complete feasible allocation instead of rejecting it after a locally preferred allocation

#### Scenario: Synchronization bounds prevent arbitrary displacement
- **WHEN** satisfying numeric reading limits would require displacement across speech beyond the 300 ms production tolerance or a display with no intersection with its own speech span
- **THEN** generation remains blocked with synchronization-specific segment/cue recovery evidence without moving source words, dropping text or increasing the tolerance automatically

#### Scenario: Actual silence remains available
- **WHEN** a readable cue requires more than 300 ms of genuine preceding or trailing silence and fits configured duration and segment bounds
- **THEN** formatting can borrow that adjacent silence without shifting across additional neighboring speech

#### Scenario: Segment join preserves a feasible suffix
- **WHEN** neighboring segments require sharing display slack to reserve a 40 ms gap and a feasible continuation exists within their own segment bounds and synchronization windows
- **THEN** the final globally timed allocation preserves the gap and every downstream cue's readability without changing audio duration or applying the segment offset twice

#### Scenario: Failure measurements describe the constrained content
- **WHEN** no permitted allocation exists because of a duration, layout, synchronization or missing-word-timing constraint
- **THEN** failure identifies affected content and the constraint, includes available/required seconds only when meaningful for that constrained content, and does not represent an aggregate remaining-text estimate as a proven local duration deficit

#### Scenario: Continuous speech stays in a coherent group
- **WHEN** the aligned phrase “Keep three parts of the apparatus in view,” has a complete one-cue allocation satisfying hard timing, two-line capacity and reading-speed limits
- **THEN** production formatting emits that phrase as one cue with a comfortable feasible interval rather than successive “Keep three”, “parts of”, “the apparatus” and “in view,” fragments merely to finish earlier

#### Scenario: Soft word target avoids artificial fragments
- **WHEN** continuous speech has both a feasible grouping with at least five words per cue and a more fragmented schedule with avoidable one- or two-word cues, without a difference in natural sentence/pause boundary crossings
- **THEN** the formatter selects the less fragmented complete grouping even if it finishes slightly later

#### Scenario: Genuine short utterance remains valid
- **WHEN** a short utterance such as “Yes.” is separated from subsequent speech by a sentence boundary and real pause and can satisfy hard timing independently
- **THEN** formatting preserves a valid short cue rather than joining unrelated speech only to reach five words or rejecting the utterance for missing a soft target

#### Scenario: Timing constraints force a short cue
- **WHEN** every complete hard-feasible allocation requires a short group or a sub-one-second display due to audio/segment boundaries, line capacity or synchronization constraints
- **THEN** formatting returns a valid deterministic complete allocation with that exception rather than dropping words, changing audio or returning a preference-only failure

#### Scenario: Comfortable dwell wins when slack exists
- **WHEN** a cue can be displayed for at least one second within the unchanged hard timing bounds and the complete schedule can reduce its dwell deficit without worsening higher-priority natural-boundary or word-group preferences
- **THEN** formatting prefers that interval over an unnecessary 0.4-second flash and preserves a feasible suffix

#### Scenario: Artificial phrase boundaries do not force short captions
- **WHEN** adjacent transcription phrases belong to continuous speech in one narration segment with no natural sentence ending or substantial pause between them and a combined cue satisfies hard limits
- **THEN** formatting can combine their contiguous words into a preferred readable group and records every contributing phrase ID in order without modifying alignment

#### Scenario: Longer prefix does not hide a feasible suffix
- **WHEN** a locally attractive long caption would leave no valid allocation for later words but another complete schedule exists
- **THEN** formatting selects a complete valid schedule using the best feasible grouping rather than committing the local preference or reporting false infeasibility

#### Scenario: Defaults preserve existing production and injected callers
- **WHEN** production or injected callers omit the new optional grouping preferences
- **THEN** the formatter applies documented soft defaults without changing existing hard duration, layout, reading-speed, synchronization or safe-gap limits and still handles feasible custom timing scales

### Requirement: Narration operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for generating narration, regenerating one segment, reading previews, generating timing, exporting subtitles, and reading readiness.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the narration entrypoint
- **THEN** they can exercise generation, regeneration, preview reads, subtitle timing, subtitle export, provider recovery, and readiness validation without a browser UI or paid TTS service

#### Scenario: Entrypoint hides narration file layout
- **WHEN** callers use the narration entrypoint
- **THEN** callers receive structured generation, preview, export, and readiness results without needing to know project-local narration filenames
