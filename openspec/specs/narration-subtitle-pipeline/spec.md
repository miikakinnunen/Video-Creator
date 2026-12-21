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
The system SHALL generate narration through a pluggable TTS provider interface that supports independent segment generation, uses the selected `tts` provider, and reports a segment as renderable only after a readable playable audio stream has been independently inspected. Numeric expressions SHALL be resolved through the shared speech-plan policy before requested provider execution. The provider SHALL receive exact composed spoken text while approved display text remains unchanged. Independently verified audio SHALL bind the exact speech plan/request, script approval and provider identity; unresolved required choices or activation races SHALL NOT produce a falsely current narration result.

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

#### Scenario: Numeric synthesis has durable spoken provenance
- **WHEN** approved display text contains `12`, `1989` or `12.5%` with resolved numeric readings
- **THEN** provider requests use composed speech words and verified audio records exact plan/request provenance while preview/caption display retains the approved numeric notation

#### Scenario: Pronunciation choice required before synthesis
- **WHEN** a requested synthesis batch contains unresolved required currency/date interpretation
- **THEN** generation returns numeric-pronunciation-required before provider calls for that batch and retains prior valid audio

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
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata. Effective caption wording SHALL consume the current validated script-word reconciliation result, preserve raw recognition and measured timing, and distinguish accepted replacements from unresolved correspondence. Numeric speech-plan/choice mappings SHALL be validated against current source identity and raw measured support before caption publication; speech words SHALL NOT replace numeric display solely to satisfy the acoustic model. Changed retrospective reference authority SHALL permit explicit cached caption refresh when current raw alignment is reusable, without implicit TTS/recognition. The system SHALL use the current audio-bound reviewed range in initial subtitle generation and cached caption refresh. It SHALL reconcile the expected spoken range against uniquely supported original measured recognition and publish the exact approved display wording in rich JSON, SRT and VTT under normal readability rules. The correspondence SHALL retain original measured IDs and outer support, grouping inseparable spans without fabricating internal word timings. The system SHALL preserve raw recognition, source audio and historical captions. A speech decision alone SHALL NOT establish what the recording said or waive a semantic mismatch, missing support, ambiguity or formatting failure.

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

#### Scenario: Accepted equivalent still uses approved spelling
- **WHEN** measured “Schrodinger” or a contextual recognition variant corresponds uniquely to approved “Schrödinger” or “Geiger”
- **THEN** the effective caption uses approved spelling even if lexical matching already accepted the variant, with recorded correction provenance and unchanged original measurements

#### Scenario: Cached refresh upgrades explicit correction policy
- **WHEN** an operator explicitly refreshes source captions from current unchanged alignment under the new reconciliation policy
- **THEN** generation writes a versioned correction/caption successor without TTS or Whisper calls and invalidates changed downstream bindings normally

#### Scenario: Existing-audio pronunciation refresh preserves measured support
- **WHEN** a current listening-confirmed numeric reading changes correspondence/reference authority for unchanged source WAVs and reusable raw alignment
- **THEN** explicit refresh creates correctly bound caption successors without changing original IDs/timing/confidence or invoking TTS/recognition and normally invalidates downstream production state

#### Scenario: Valid recognition survives unresolved caption correspondence
- **WHEN** structurally valid recognition for current verified audio cannot yet produce reconciled captions
- **THEN** the system retains source-bound reusable raw timing separately from caption readiness, preserves the original-location failure after reload, and permits explicit cached refresh without TTS or Whisper calls

#### Scenario: Export approved wording after pronunciation recovery
- **WHEN** an operator saves an eligible decision, generates narration, and recognition uniquely supports the recorded expected phrase with safe timing
- **THEN** subtitle timing and export succeed for the reviewed range and rich JSON, SRT and VTT use the approved wording with measured support and current provenance

#### Scenario: Recognition writes two spoken mission numbers as digits
- **WHEN** approved `sixteen and seventeen` has a current unchanged review and measured recognition returns `16 and 17` with unique original support
- **THEN** reconciliation verifies both ordered numeric meanings and the connector, preserves all measured IDs and exports the approved words

#### Scenario: Recorded speech or timing differs
- **WHEN** measured recognition says `16 and 19`, a known value is missing, or the reviewed phrase lacks uniquely established positive measured support
- **THEN** timing or export remains blocked with the specific mismatch, and earlier exports are not presented as current for that recording and plan

#### Scenario: Restart, cache refresh and revocation follow provenance
- **WHEN** the backend restarts with a current plan and verified cached measurement
- **THEN** explicit cached refresh retains the approved captions without rerunning recognition or synthesis
- **AND** after a decision changes or is revoked, dependent outputs become stale and the operator is directed to explicitly regenerate the affected narration before timing and export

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

#### Scenario: Paced production exports share the time map
- **WHEN** timeline generation inserts silence inside a narration segment
- **THEN** active production JSON, SRT and VTT use identical mapped global intervals and word order, retain source provenance, and bind to the same pacing successor without changing source alignment

#### Scenario: Source export invalidates paced outputs
- **WHEN** source timing or source caption export is regenerated after a paced successor exists
- **THEN** production readiness becomes stale until pacing is rebuilt and does not mix source-clock exports with the previous paced timeline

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
The system SHALL format the validated effective caption-unit stream derived from production speech timing into non-overlapping caption cues using configured line length, line count, cue duration, reading speed, punctuation, and safe-gap rules.

Production formatting SHALL consume an explicit shared publication-compatible readability contract, defaulting to the existing 20 characters/second ceiling, and SHALL validate the analyzer-compatible text count against the final millisecond-exported cue intervals after clipping, rounding and safe-gap allocation. It SHALL preserve effective approved text and audio bounds and SHALL return actionable cue/segment timing issues when that contract cannot be satisfied rather than reporting invalid exports ready.

Production formatting SHALL prefer coherent groups of approximately five or more whitespace-delimited words and display intervals of at least one second when feasible. These SHALL be soft viewing preferences, not additional validity thresholds. Among complete schedules satisfying hard constraints, the formatter SHALL prefer natural sentence/pause boundaries, reduce avoidable short-group word and display-time deficits, and reduce unnecessary cue changes with deterministic ties. An earlier completion time alone SHALL NOT outrank a better complete grouping.

Formatting SHALL retain a complete feasible continuation under the existing hard constraints and SHALL NOT report otherwise feasible speech as unsatisfied merely because preferred grouping cannot be met. The system SHALL preserve effective text in order, original aligned word timing and replacement-span outer support, measured audio bounds, configured synchronization windows and safe gaps, and final exported-clock readability. It SHALL allow grouping across artificial transcription phrase boundaries within one narration segment, retain all contributing phrase identities in order, and SHALL NOT combine narration segments or invent timing evidence.

Display intervals SHALL be independent of exact source word spans under a documented synchronization policy. The default SHALL permit up to 300 ms edge displacement into neighboring speech, including delayed starts and early ends, and borrowing of actual adjacent silence within the configured maximum cue duration. Every display SHALL positively intersect its own aligned speech span, remain inside its measured segment, and preserve every effective unit in order and original measured provenance without changing source timing or audio. Candidate grouping SHALL retain all contributing phrase identities in order. Existing callers without synchronization options SHALL receive this default.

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

#### Scenario: Replacement span is formatted as one timed unit
- **WHEN** a validated replacement maps measured “to” to approved “but a”
- **THEN** caption grouping and line layout use the approved wording while timed grouping treats its measured outer support as indivisible and records both the replacement identity and original support

#### Scenario: Indivisible replacement cannot fit publication limits
- **WHEN** no complete legal allocation can display an indivisible replacement under existing line, speed, duration, gap and synchronization limits
- **THEN** generation reports the replacement text, actual interval and violated constraint without inventing internal measured times or relaxing publication limits

### Requirement: Narration operations are scriptable
The system SHALL expose a minimal scriptable entrypoint for generating narration, regenerating one segment, reading previews, generating timing, exporting subtitles, and reading readiness.

#### Scenario: Use entrypoint in automated tests
- **WHEN** automated tests call the narration entrypoint
- **THEN** they can exercise generation, regeneration, preview reads, subtitle timing, subtitle export, provider recovery, and readiness validation without a browser UI or paid TTS service

#### Scenario: Entrypoint hides narration file layout
- **WHEN** callers use the narration entrypoint
- **THEN** callers receive structured generation, preview, export, and readiness results without needing to know project-local narration filenames

### Requirement: Paced production audio derives from immutable source narration
The system SHALL materialize inspected immutable PCM WAV chunks from explicit source sample ranges and schedule inserted silence according to the canonical pacing plan. It SHALL preserve original WAVs, source alignment and source-to-production provenance. Pause-only regeneration SHALL reuse current source audio/alignment without invoking TTS or alignment models. Acoustic refinement and listening review SHALL require a candidate quiet interval to end no more than 200 ms before the independently measured incoming word, subject to all other insertion checks.

#### Scenario: Pause tuning preserves speech
- **WHEN** the pause target changes from 1.0 to 1.2 seconds with current source alignment
- **THEN** only derived scheduling/media/export identities change and every original source sample is retained once, without resynthesis, stretching or changed intra-scene delivery

#### Scenario: Reject unusable derived media
- **WHEN** a source chunk is missing, altered, unreadable or inconsistent with its declared source range
- **THEN** production readiness is blocked with the affected media identity and recovery and no mixed successor is activated

#### Scenario: Omit extra silence when a quiet interval ends too early
- **WHEN** an incoming distance beyond 200 ms prevents using the quiet interval and no alternative insertion qualifies
- **THEN** timeline generation SHALL use the omitted-pause fallback if current source audio, timing, scene mapping and other fallback prerequisites pass
- **AND** Narration & Subtitles SHALL report the distance reason and zero added silence for that transition
- **AND** invalid source ownership, invalid timing and other hard prerequisites SHALL still block generation

### Requirement: Caption allocation respects paced scene speech boundaries
The system SHALL format production captions through the shared source-to-production map with selected scene speech boundaries constraining grouping. It SHALL preserve all effective caption units, original measured-word provenance and replacement-span support, final serialized readability, safe gaps, duration bounds and permitted synchronization slack. Outgoing captions SHALL clear by the scene switch, incoming captions SHALL NOT appear before the incoming scene, and no cue SHALL bridge an inserted scene pause. It SHALL distinguish source formatting inputs from paced production outputs to avoid cyclic readiness.

#### Scenario: Cue crosses a selected transition
- **WHEN** a previously grouped source cue contains words on both sides of a selected scene boundary
- **THEN** production allocation regroups at the boundary and validates each resulting cue against the existing publication-compatible constraints without stretching it across the artificial silence

#### Scenario: Retimed captions cannot satisfy constraints
- **WHEN** boundary-aware allocation cannot meet current synchronization and readability requirements
- **THEN** generation returns a structured cue/segment issue with scene recovery context, preserves prior successful history and does not report production exports or timeline ready

#### Scenario: Replacement remains intact during pause insertion
- **WHEN** a validated replacement span belongs wholly to one side of an independently verified scene boundary
- **THEN** pacing maps the entire span through the source-to-production map with the same approved wording and proof, without a word-count mismatch or a caption crossing inserted silence

### Requirement: Bounded script-word reconciliation preserves recognition
The system SHALL apply the approved isolated-substitution and bounded anchor-span contracts, preserve raw timing and bind validated correction provenance to raw timing and approved wording. Reads SHALL NOT rewrite legacy data. Accepted one-to-one reviewed spelling equivalents SHALL also select the approved script token for effective captions and record the replacement even when correspondence already reports a match. The reviewed equivalence families currently include `Schrödinger`/`Schrodinger` and the complete instrument name `Geiger counter`/`jiger counter`. Eligible short token-count mismatches and adjacent substitutions SHALL use version-3 anchor spans with approved script wording and unchanged measured outer support, without claiming individual replacement-word measurements. Generic isolated substitutions SHALL use the sentence-edge bounded unique context policy without requiring a name-specific exception. One-to-one spelling replacements SHALL require individual measured words and finite positive corrected-segment duration, with unsafe measurements remaining blocked; bundled replacement spans SHALL be represented explicitly rather than as individual measured words. Supported numeric expressions SHALL use the shared versioned normalization and complete-expression meaning, including valid selected speech-plan/choice mappings; compound expressions retain their reviewed matching. Different token counts SHALL retain indivisible measured timing and current display representation behavior. Numeric sign/value/unit/ordinal/date/sequence differences SHALL remain protected. Legacy correction envelopes retain their recorded semantics on read; explicit refresh creates new authority without rewriting recognition or inventing internal timings.

#### Scenario: Refresh captions from cached alignment
- **WHEN** explicit source-caption generation selects reuse-current with current verified raw timing
- **THEN** it reconciles and formats captions without alignment or TTS calls, preserves raw recognition/history, and stales prior paced outputs when source identities change

#### Scenario: Unsafe or stale correction
- **WHEN** correspondence is ambiguous, missing/extra words are outside the bounded anchor-span contract, protected numeric values/negations differ, timing is unsafe or a correction envelope no longer matches raw timing or approved text
- **THEN** consumption blocks with measured identities, observed/approved text and actionable recovery rather than inventing timestamps or silently invoking a model

#### Scenario: Correction remains visible on reload
- **WHEN** a current source timing document records an accepted substitution
- **THEN** caption and pacing reads consistently resolve its effective wording after reload and the narration stage warns that intended caption correction does not establish spoken-audio correctness

#### Scenario: Accepted spelling equivalence still replaces caption wording
- **WHEN** approved `Schrödinger` corresponds to measured `Schrodinger`, or approved `Geiger counter` corresponds to measured `jiger counter`, including near sentence boundaries
- **THEN** the effective caption uses the approved spelling with correction provenance, while raw words, confidence, identities and measured endpoints remain unchanged

#### Scenario: Reviewed instrument equivalence requires the complete name
- **WHEN** a measured `jiger` lacks the corresponding `counter` token and does not qualify for the existing isolated-substitution contract
- **THEN** recognition remains unresolved rather than treating every isolated `jiger` as an accepted substitute

#### Scenario: Numeric punctuation carries meaning through reconciliation
- **WHEN** current approved `12.5%`, USD money or an ISO date corresponds uniquely to the established spoken expression
- **THEN** reconciliation maps the complete expression through shared semantic authority, retains display notation and original group support and never strips symbols to match a bare numeric fragment

#### Scenario: Changed numeric meaning is not a caption correction
- **WHEN** speech changes a sign, percentage/currency unit, ordinal, date interpretation or digit sequence
- **THEN** surrounding anchors or a pronunciation choice cannot authorize that semantic substitution

#### Scenario: Legacy correction semantics remain frozen
- **WHEN** algorithm-1 or algorithm-2 correction data is read after algorithm 3 is available
- **THEN** the reader validates it under its original semantics without rewriting it, and explicit generate/refresh is required to produce a version-3 successor

#### Scenario: Recognition splits a complete numeric expression into measured pieces
- **WHEN** original recognition phrase text contains `12.5%` and exact ordered measured pieces are `12`, `.5` and `%`
- **THEN** current correspondence uses the original phrase-to-piece proof to retain numeric display with all three original IDs and full outer support as one indivisible group, without rewriting raw text, confidence or timing

#### Scenario: Numeric piece joining lacks original source proof
- **WHEN** original phrase text disagrees with measured pieces, a required numeric symbol is missing, or the original phrase itself has unsupported spaced notation
- **THEN** a saved synthesis plan cannot manufacture agreement and current correspondence remains blocked without globally relaxing numeric grammar

### Requirement: Refined production captions preserve raw and derived timing separately
The system SHALL bind production-only edge endpoint changes to validated
independent acoustic evidence and original measured identities/ranges. It SHALL
validate source-clock displacement separately from existing production display
slack, preserve source recognition/captions/audio and all word identities/order,
and publish derived captions only with the matching timeline/media successor.

#### Scenario: Native insertion lies inside a measured edge word range
- **WHEN** verified acoustic evidence derives compatible outgoing/incoming endpoints around a selected quiet interval
- **THEN** production formatting uses the separately derived endpoints before source-to-production mapping, no cue spans inserted silence, and rich JSON preserves original range and evidence provenance

#### Scenario: Derived captions cannot satisfy publication constraints
- **WHEN** endpoint displacement, positive word duration/order, readability, synchronization, scene clearing or serialized intervals cannot all be satisfied
- **THEN** generation returns structured caption recovery and activates no partial successor or relaxed caption limit

#### Scenario: Pause tuning reuses validated acoustic evidence
- **WHEN** only pause duration or visual lead-in changes while all acoustic/semantic input bindings remain current
- **THEN** generation reuses validated cached edge evidence without TTS or alignment inference and derives new production scheduling/captions from unchanged source inputs

### Requirement: Sentence-edge caption correction uses bounded unique context
The system SHALL permit an isolated nonnumeric, non-negation one-to-one substitution using at least four exact original lexical anchor words within the same approved sentence, at most eight neighboring positions on each side, including at least two consecutive anchors on one side. It SHALL allow all required anchors on the available side at a sentence start or end. It SHALL require unique monotonic correspondence and qualifying anchor placement in both full narration segment sequences. Corrected tokens SHALL NOT become evidence for neighboring substitutions. Insufficient context, repeated candidate placement, missing/extra words or adjacent substitutions outside the bounded anchor-span contract, protected differences or unsafe measured timing SHALL remain blocked with observed/approved words, measured IDs/time and actionable recovery.

#### Scenario: Correct a sentence-start name without a name exception
- **WHEN** a previously unlisted name at sentence start has one measured substitute and at least four following exact original anchor words establishing a unique placement
- **THEN** captions use the approved name, preserving original word ID/time/confidence, with sentence-start correction provenance

#### Scenario: Correct a word near a sentence end
- **WHEN** “Geiger” is recognized as “jiger” before “counter.” and at least four qualifying preceding original anchors establish unique placement
- **THEN** correction succeeds without needing two following words and without adding an instrument-specific exception

#### Scenario: Preserve interior correction
- **WHEN** an isolated substitution has two unique exact original words on each side and valid timing
- **THEN** correction remains accepted with the same effective script word and immutable measured evidence

#### Scenario: Insufficient or repeated context
- **WHEN** a short sentence has fewer than four exact anchors or qualifying context occurs in multiple candidate locations in either segment sequence
- **THEN** correction blocks rather than taking the first match or crossing a sentence boundary

#### Scenario: Protect meaning and measured evidence
- **WHEN** correspondence changes a negation or numeric value, inserts/deletes words or contains adjacent unresolved substitutions that do not satisfy the version-3 bounded anchor-span contract, or uses overlapping/out-of-bounds/duplicate measured words
- **THEN** generation blocks with precise recovery, preserves prior valid history and invents no timestamp

#### Scenario: Old correction remains readable without reinterpretation
- **WHEN** a persisted version-1 envelope is read after algorithm version 2 is introduced
- **THEN** its original semantics are validated without rewriting it, while an unsupported or stale envelope yields explicit refresh guidance

#### Scenario: Correction survives export and restart
- **WHEN** source captions with a version-2 replacement are exported and consumed by pacing after restart
- **THEN** source and paced captions use the same effective spelling and measured identities, retain raw recognition and expose one correction decision per replaced word

### Requirement: Anchored caption spans automatically use approved wording
The system SHALL automatically replace a bounded unmatched recognition passage with the exact approved script passage between uniquely matched original contextual anchors. Algorithm 3 SHALL support one-to-many, many-to-one, short adjacent substitutions and bounded recognition insertions/omissions. Each mismatched side SHALL contain at most four lexical tokens and measured conflict support SHALL be positive and at most three seconds. Interior conflicts SHALL have original matching anchors on both sides and at least four exact original contextual words in total within eight neighboring lexical positions per side, uniquely placed in both complete section sequences. Sentence-edge conflicts SHALL require four exact original anchors on the available side and an independently established measured sentence envelope. When recognizer punctuation alone leaves a sentence break unverified, the current policy SHALL allow the approved break to map between original measured words using two consecutive exact original words on each side, including the immediately adjacent words, within the existing context window. The placement SHALL be unique and ordered in both sequences and the adjacent words SHALL have distinct, nonoverlapping measurements. Each inferred break SHALL retain original neighboring word identities and measured support, and validation SHALL replay its recorded policy and evidence. Earlier proofs SHALL retain their original validation semantics. Corrected tokens SHALL NOT supply anchor evidence. The system SHALL reject protected numeric-value/negation differences except existing reviewed equivalences, ambiguous placement, section-crossing correspondence, overlapping replacements, unsafe timing or absent positive support. Decisions SHALL preserve raw recognition/audio and bind approved character/token ranges, original anchors/measurements, measured outer support, policy and source identities. Replacement spans SHALL NOT claim measured internal word timestamps.

For current-policy generation, the system SHALL omit a single extra recognized lexical word at an approved sentence boundary when it occupies one whole, independently timed measurement and meets the existing protected-wording, unique-placement, timing and measured-envelope checks. A zero-width approved range at an internal boundary or section start SHALL belong to the following sentence. At section end it SHALL belong to the preceding sentence. Matching and persisted proof SHALL use the same ownership rule, based on the original section. The one-sided search for this removal SHALL be allowed to traverse a complete exactly matched group sharing one original measurement in the same sentence and within the existing lexical search window. The group SHALL contribute zero independent anchors. The system SHALL retain the four independently measured anchors and bind the removal to its original text, word and phrase identities, measured interval, sentence envelope and recorded policy. Earlier proofs SHALL replay their original rules.

#### Scenario: Automatically repair two script words recognized as one
- **WHEN** recognized “Two people pass him by to Samaritan stops.” uniquely corresponds to approved “Two people pass him by, but a Samaritan stops.” with qualifying original context
- **THEN** generation succeeds automatically with the script wording and punctuation, replacing “to” with “but a” within its original measured support and retaining the original “by” and “Samaritan” measurements

#### Scenario: Automatically repair one script word recognized as two
- **WHEN** one approved word corresponds to two recognized words inside a qualifying bounded conflict
- **THEN** generation replaces both recognized words with the approved word as one span over their combined measured support and preserves both raw word identities

#### Scenario: Short adjacent substitutions use one bounded replacement
- **WHEN** two adjacent mistaken recognition words have a qualifying uniquely anchored approved passage
- **THEN** generation repairs them as one span without using either corrected word as independent context

#### Scenario: An equivalent year separates a conflict from exact context
- **WHEN** an interior caption conflict is next to a complete, verified numeric equivalent such as `1968` and “nineteen sixty-eight”
- **THEN** current numeric reconciliation may look past the equivalent within the same sentence and search window to find exact original anchors, while the expression itself contributes zero anchors
- **AND** the existing exact-anchor count, sidedness, uniqueness and timing checks still apply, and saved reconciliation without this policy replays its original matching rules

#### Scenario: An exact connector separates two short interior conflicts
- **WHEN** an interior substitution lacks exact outer context and is separated from the following substitution by a single independently measured exact `and`, `or`, `to` or `with`
- **THEN** current reconciliation may evaluate both substitutions and the connector as one indivisible span, subject to the existing token, timing, protected meaning and uniquely placed outer-anchor limits
- **AND** a fully exact grouped measurement in the surrounding context may be traversed within the same sentence and search window, contributing zero anchors. Saved reconciliation without the combined-conflict policy uses its original rules.

#### Scenario: Recognition omitted an intended word
- **WHEN** a bounded script-only passage has unique qualifying anchors and positive measured support between them
- **THEN** generation records that support as an indivisible replacement span without assigning invented individual word measurements

#### Scenario: Recognition added an extra word
- **WHEN** a bounded observed-only passage has unique qualifying anchors and safe measured support
- **THEN** captions omit that extra text, retain an auditable removal mapping to its original support, and preserve source audio and all raw measurements

#### Scenario: Resolve a sentence-edge conflict
- **WHEN** a sentence-start or sentence-end mismatch meets the one-sided context, measured-envelope and bounded-span rules
- **THEN** generation uses approved wording within that envelope without crossing another sentence or narration section

#### Scenario: Ambiguous anchors or unsupported timing require recovery
- **WHEN** anchors repeat without unique context, a region exceeds the token/time bounds, or a missing word has no positive bounded timing support
- **THEN** generation reports the original unmatched passage, original anchors, affected segment and available measured identities/interval with a specific reason and recovery

#### Scenario: Missing word does not shift later diagnostics
- **WHEN** recognition contracts “but a” into “to” before a later unchanged “who cannot” passage
- **THEN** matching repairs the original bounded conflict or reports that original conflict and never reports the unchanged later negation as the root mismatch

#### Scenario: Binding or proof changes
- **WHEN** audio, raw timing, approved wording, anchor identity, span bounds or recorded policy/proof is changed
- **THEN** validation rejects the stale or tampered span and preserves historical valid artifacts without reporting a mixed successor ready

#### Scenario: Cached refresh and restart preserve span decisions
- **WHEN** current raw alignment is explicitly refreshed into algorithm-3 spans and the backend restarts
- **THEN** source JSON/SRT/VTT retain identical approved text and timing, raw recognition/audio remain unchanged, cached refresh invokes no models, and changed downstream identities request normal regeneration

#### Scenario: Recover a period recognized as a comma
- **WHEN** an edge mismatch corresponds to approved “Kaysing pointed to the empty sky. One theory says …” and recognized “Cacing pointed to the empty sky, one theory says …” with unique original timed words around the break and otherwise eligible correspondence
- **THEN** timing generation and cached caption refresh publish the approved name and period with evidence for the inferred break, preserving the original “Cacing” and comma in raw alignment
- **AND** the current proof replays after restart and the verified caption text reaches subtitle exports without new inference on cached refresh

#### Scenario: A sentence break has multiple placements or shares a measurement
- **WHEN** the proposed break maps to multiple placements, falls inside a single measured word, or lacks safe measured support
- **THEN** the system SHALL report the unresolved conflict with existing recovery guidance and preserve the original measurements

#### Scenario: Omit a measured extra word before an approved sentence
- **WHEN** an internal sentence boundary is supported by original measurements and recognition has one independently measured extra word before the next approved word, with two exact anchors followed by a fully matched shared measurement and two more exact independent anchors within the search window
- **THEN** the system uses the following sentence for matching and proof, omits the extra text, preserves its original measured evidence and starts the next sentence's caption at the measured start of its first retained word

#### Scenario: Reconcile an extra measured word at a section edge
- **WHEN** a single extra word qualifies for automatic removal at the original start or end of a narration section
- **THEN** matching and proof use the first or last approved sentence respectively, with four qualifying anchors from the available side and no correspondence across sections

#### Scenario: Keep unsafe sentence-edge removals blocked
- **WHEN** a proposed removal lacks original boundary support, has ambiguous placement, lacks four independent anchors within the search window, only partially matches a shared measurement required to reach those anchors, changes protected wording or relies on overlapping or unsafe timing
- **THEN** the system retains the localized unresolved conflict and existing recovery without activating partial captions

#### Scenario: Publish and replay a verified removal
- **WHEN** fresh timing or explicit cached refresh resolves a verified sentence-edge removal
- **THEN** source captions publish approved wording and measured timing, JSON/SRT/VTT and production timeline generation consume the verified result after restart, and cached refresh preserves audio and raw timing without synthesis or recognition
- **AND** validation rejects changed removal evidence or policy, and earlier saved proofs replay with their recorded semantics

### Requirement: Operators can confirm bounded caption mismatches against original audio
The system SHALL offer listening review for eligible caption blockers with current measured support. A nonnumeric wording decision SHALL require a bounded mismatch with insufficient exact context for automatic correction or a single unverified sentence break with a unique, safe measured candidate. For the latter, the review SHALL require explicit confirmation of the wording and break together after playback of the original excerpt covering the mismatch and original words on both sides of the break. The decision SHALL bind the candidate and original measurements to the current project, segment, approved script, verified recording and raw timing. Ambiguous placement, conflicting break evidence or unavailable excerpt coverage SHALL leave ordinary timing or narration recovery available. Numeric confirmation SHALL require exactly one complete supported number on each side with identical meaning and surrounding lexical wording. Changed numbers, signs, units, decade qualifiers and negation SHALL remain blocked. Review SHALL preserve sentence and section containment, safe measured support and bounded replacement size.

#### Scenario: Apply a listening decision during cached caption refresh
- **WHEN** the operator listens to the original excerpt, explicitly confirms the mismatch and refreshes captions from existing alignment
- **THEN** the system uses the approved wording over the verified original support and preserves the registered recording, raw recognition and editorial approvals without invoking synthesis or recognition
- **AND** the decision remains usable across restart only for the same project, approved script, segment, raw timing and measured conflict

#### Scenario: Confirm an equivalent possessive number
- **WHEN** the approved and recognized forms differ in the presentation of a single cardinal number and both retain the possessive ending, as with approved `eleven’s` and recognized `11's`
- **THEN** the system offers **Confirm equivalent number** after playback of the original excerpt if the measured span meets the existing review conditions
- **AND** cached caption refresh applies the approved possessive wording over the original measured interval after confirmation

#### Scenario: Block a changed value or missing possessive ending
- **WHEN** approved `eleven’s` is recognized as `12's` or `11`
- **THEN** the conflict remains blocked and ineligible for numeric confirmation

#### Scenario: Preserve an exact neighbor that shares a measured word
- **WHEN** a listening-confirmed mismatch shares a measured word with adjacent exact text, such as a recognized “a super” interval in the approved “a superstring” passage
- **THEN** the replacement includes that adjacent text when the complete span satisfies the existing bounds and uses the shared support once, with no fabricated internal measurements

#### Scenario: Keep caption decisions separate from anchor and cut evidence
- **WHEN** a listening-confirmed caption span is used for refreshed captions or production timing
- **THEN** the span retains its original measured word and phrase identities and supplies no independent automatic anchor evidence or scene cut

#### Scenario: Confirm an eligible proposed break and name
- **WHEN** a single safe measured break is uniquely identified but lacks sufficient exact context for automatic break inference and the operator confirms the displayed wording and break after listening
- **THEN** cached caption refresh applies the decision using the original measurements and replays the saved confirmation across reload
- **AND** a changed break, script approval, recording, or alignment requires current evidence before applying a decision

### Requirement: Missing indefinite articles may share following-word support
For policy `following-measured-word-v1`, the system SHALL bundle a single missing
approved `a` or `an` with the following exact individually measured nonprotected
word when no positive anchor gap exists. It SHALL use that word's unchanged
positive support of at most three seconds as one indivisible replacement span,
retain unique original contextual anchors and sentence/section containment, and
SHALL NOT require evidence that the article was spoken or operator approval.
The absorbed word SHALL NOT double as an outside anchor. Other missing words,
unsafe or ambiguous support, and impossible publication/scene allocations SHALL
remain blocked. Reads without the explicit policy marker SHALL retain the
original strict algorithm-3 semantics; only explicit generation upgrades policy.

#### Scenario: Missing article has touching anchors
- **WHEN** approved “caring for a neighbor” corresponds to measured “caring for” ending at 13.98s and “neighbor” at 13.98–14.26s with qualifying original context
- **THEN** effective captions use “a neighbor” as a single span at 13.98–14.26s, retain raw measurements and approved script unchanged, and do not block because the article lacks separate timing

#### Scenario: Preserve strict omissions and historical decisions
- **WHEN** a zero-gap omission is not a single `a` or `an`, lacks valid following-word support or unique context, or a saved proof lacks the new marker
- **THEN** current generation rejects unsupported omissions and historical reads retain their original policy without invented timestamps

### Requirement: Confirmed phrase groupings reach approved synthesis and measured captions

The system SHALL load the applicable grouped new-synthesis decisions against the current approved script before provider execution. It SHALL bind the exact display-to-spoken mapping and validated grouping to the plan and verified audio. The requested synthesis set SHALL remain blocked for any unresolved required item in that set or a missing current script approval. Caption reconciliation and refresh SHALL verify the complete grouped speech against original measurements with uniquely attributable support. Published JSON, SRT and VTT SHALL preserve approved display text and SHALL retain original measured identities and timing.

#### Scenario: Approved grouped wording reaches the provider and exports
- **WHEN** an applicable grouped review confirms “fifty-two seven-day weeks,” narration is explicitly generated under the current approval, and measured recognition renders it as “52 seven-day weeks” with sufficient uniquely attributable support
- **THEN** the provider receives the original grouped wording and caption exports display the approved phrase with current verified provenance and original support

#### Scenario: Recover a reviewed hyphenated compound from measured pieces
- **WHEN** current caption generation or cached refresh matches an audio-bound grouped review and the original recognition phrase proves that adjacent measured pieces form a hyphenated compound
- **THEN** reconciliation uses the compound to verify the complete reviewed phrase and retains every original word ID, phrase ID and timing interval
- **AND** cached refresh reuses the saved alignment without synthesis or recognition, and published captions retain the approved wording
- **AND** replay revalidates the join from the original phrase and measurements when the proof records that policy. Earlier proofs retain their recorded matching rules.

#### Scenario: Reject an unproven hyphen join
- **WHEN** a proposed join lacks matching original phrase text or unambiguous measured support
- **THEN** reconciliation leaves the mismatch blocked

#### Scenario: A saved review cannot replace script approval or measured speech
- **WHEN** a review is saved against an unapproved active script, or approved synthesis later produces recognition with a different value, missing or different unit, or ambiguous support
- **THEN** the applicable generation or caption gate remains blocked and reports the missing approval or measured mismatch

### Requirement: Long narration sections use bounded caption correspondence windows

For current source caption generation and cached refresh, the system SHALL process sections that exceed the existing whole-section correspondence budget using bounded windows when the original evidence supports a safe partition. The system SHALL use uniquely placed, ordered anchors validated against both complete sequences, retain complete measured and reviewed spans, and apply the existing correction rules using original context. The system SHALL preserve the existing matching behavior for sections within the whole-section budget. Window selection and matching SHALL enforce per-window and aggregate work bounds.

#### Scenario: Publish captions for a long section from existing alignment

- **WHEN** an approved section exceeds the whole-section budget and current raw timing provides uniquely anchored windows and sufficient correspondence
- **THEN** cached refresh produces one complete source result for the original section without invoking synthesis or speech recognition or requiring editorial reapproval
- **AND** JSON, SRT and VTT use approved display wording and preserve original measured support through publication and restart

#### Scenario: Preserve the existing short-section path

- **WHEN** the approved and observed sequences fit within the existing whole-section budget
- **THEN** the system uses the existing correspondence rules and emits equivalent captions, diagnostics and review eligibility for the same source, policy and decisions

#### Scenario: Preserve a reviewed phrase or replacement near a seam

- **WHEN** a proposed seam would divide a reviewed phrase, replacement span or original measured unit or omit required original context
- **THEN** the system uses a safe partition with sufficient context or returns a localized blocker
- **AND** a published result retains original word and phrase identities, order, original timings and current review bindings without inventing timestamps or anchors

#### Scenario: Reject ambiguous or unsupported partitions

- **WHEN** anchors are repeated, contradictory or insufficient, or the remaining region exceeds the bounded work allowance
- **THEN** the system identifies the affected region with an actionable diagnostic and activates no partial caption successor
- **AND** a localized wording mismatch uses the existing eligibility rules and remains separate from an inability to prove a safe partition

#### Scenario: Validate long-section proof for current consumers

- **WHEN** a windowed source caption result is read after restart, consumed by the production timeline or presented with changed source timing, approval or review evidence
- **THEN** readers validate the recorded window policy and original source bindings, preserve immutable history and reject stale or inconsistent results under the existing freshness rules
