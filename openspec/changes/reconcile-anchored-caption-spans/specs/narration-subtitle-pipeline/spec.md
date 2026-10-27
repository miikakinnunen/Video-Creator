## MODIFIED Requirements

### Requirement: Subtitle timing is generated from narration timing
The system SHALL create versioned production speech timing from verified narration audio and SHALL NOT report subtitle readiness from estimated duration-only metadata. Effective caption wording SHALL consume the current validated script-word reconciliation result, preserve raw recognition and measured timing, and distinguish accepted replacements from unresolved correspondence.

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

#### Scenario: Valid recognition survives unresolved caption correspondence
- **WHEN** structurally valid recognition for current verified audio cannot yet produce reconciled captions
- **THEN** the system retains source-bound reusable raw timing separately from caption readiness, preserves the original-location failure after reload, and permits explicit cached refresh without TTS or Whisper calls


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
The system SHALL apply the approved isolated-substitution and bounded anchor-span contracts, preserve raw timing and bind validated correction provenance to raw timing and approved wording. Reads SHALL NOT rewrite legacy data. Accepted one-to-one reviewed spelling equivalents SHALL also select the approved script token for effective captions and record the replacement even when correspondence already reports a match. The reviewed equivalence families currently include `Schrödinger`/`Schrodinger` and the complete instrument name `Geiger counter`/`jiger counter`. Eligible short token-count mismatches and adjacent substitutions SHALL use version-3 anchor spans with approved script wording and unchanged measured outer support, without claiming individual replacement-word measurements. Generic isolated substitutions SHALL use the sentence-edge bounded unique context policy without requiring a name-specific exception. One-to-one spelling replacements SHALL require individual measured words and finite positive corrected-segment duration, with unsafe measurements remaining blocked; bundled replacement spans SHALL be represented explicitly rather than as individual measured words. Supported numeric/compound expressions with different token counts SHALL retain their indivisible measured timing and existing representation behavior.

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

#### Scenario: Legacy correction semantics remain frozen
- **WHEN** algorithm-1 or algorithm-2 correction data is read after algorithm 3 is available
- **THEN** the reader validates it under its original semantics without rewriting it, and explicit generate/refresh is required to produce a version-3 successor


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

## ADDED Requirements

### Requirement: Anchored caption spans automatically use approved wording
The system SHALL automatically replace a bounded unmatched recognition passage with the exact approved script passage between uniquely matched original contextual anchors. Algorithm 3 SHALL support one-to-many, many-to-one, short adjacent substitutions and bounded recognition insertions/omissions. Each mismatched side SHALL contain at most four lexical tokens and measured conflict support SHALL be positive and at most three seconds. Interior conflicts SHALL have original matching anchors on both sides and at least four exact original contextual words in total within eight neighboring lexical positions per side, uniquely placed in both complete section sequences. Sentence-edge conflicts SHALL require four exact original anchors on the available side and an independently established measured sentence envelope. Corrected tokens SHALL NOT supply anchor evidence. The system SHALL reject protected numeric-value/negation differences except existing reviewed equivalences, ambiguous placement, section-crossing correspondence, overlapping replacements, unsafe timing or absent positive support. Decisions SHALL preserve raw recognition/audio and bind approved character/token ranges, original anchors/measurements, measured outer support, policy and source identities. Replacement spans SHALL NOT claim measured internal word timestamps.

#### Scenario: Automatically repair two script words recognized as one
- **WHEN** recognized “Two people pass him by to Samaritan stops.” uniquely corresponds to approved “Two people pass him by, but a Samaritan stops.” with qualifying original context
- **THEN** generation succeeds automatically with the script wording and punctuation, replacing “to” with “but a” within its original measured support and retaining the original “by” and “Samaritan” measurements

#### Scenario: Automatically repair one script word recognized as two
- **WHEN** one approved word corresponds to two recognized words inside a qualifying bounded conflict
- **THEN** generation replaces both recognized words with the approved word as one span over their combined measured support and preserves both raw word identities

#### Scenario: Short adjacent substitutions use one bounded replacement
- **WHEN** two adjacent mistaken recognition words have a qualifying uniquely anchored approved passage
- **THEN** generation repairs them as one span without using either corrected word as independent context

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
