## MODIFIED Requirements

### Requirement: Timeline freshness follows every bound input
The system SHALL mark the active production timeline stale when any bound script, storyboard, narration audio, speech timing, or caption artifact changes, or its effective pacing policy or algorithm version differs from the current production configuration, or a required automatic/contextual/operator-reviewed decision no longer matches its bound sources, review revision, reference encoder or acoustic policy version.

#### Scenario: Audio regeneration stales timeline
- **WHEN** a linked narration segment is regenerated with a new audio hash
- **THEN** the active production timeline becomes stale and identifies the changed segment

#### Scenario: Editorial change stales timeline
- **WHEN** the approved script or storyboard version/hash changes
- **THEN** the active production timeline becomes stale until current approved inputs are linked and regenerated

#### Scenario: Tune pause without changing TTS
- **WHEN** the runtime-selected scene pause changes from 1.0 to 0.9 seconds
- **THEN** readiness identifies the old pacing policy as stale and explicit generation rebuilds derived media, captions and timeline from unchanged original WAVs and current alignment without invoking TTS or alignment again

#### Scenario: Reviewed decision becomes stale
- **WHEN** approved wording/storyboard, audio, raw timing/reconciliation, boundary ownership or acoustic policy/model/reference version changes after explicit boundary confirmation
- **THEN** the decision cannot authorize a cut and normal generation requests fresh verification/review without modifying historical timeline/package bytes

#### Scenario: Revoke a decision
- **WHEN** an operator revokes a current boundary decision
- **THEN** dependent current timeline readiness becomes stale, the decision history remains inspectable and generation cannot reuse the revoked decision


### Requirement: Refined scene boundaries require independent bound acoustic evidence
The system SHALL retain strict full-gap PCM verification where measured word
guards suffice. For conflicting or touching measured ranges, it SHALL accept
only a unique native quiet interval corroborated by independently aligned
boundary words under the reviewed acoustic contract, including a calibrated contextual path when interior lexical uncertainty does not undermine endpoint support. Explicit operator review SHALL be a distinct source-bound evidence family limited to independently revalidated eligible native quiet intervals; it SHALL NOT bypass detected speech, missing runtime, unsupported reference, ambiguous ownership, source identity, coverage or displacement checks. It SHALL keep original
recognition/audio immutable, record separately derived endpoints and native
insertion evidence, and reject uncertain, ambiguous, stale or excessive movement.

#### Scenario: Partial noisy gap has a corroborated quiet interval
- **WHEN** a uniquely matched completed thought has sound in its nominal aligned gap but independently corroborated edge words and one guarded native quiet interval satisfy all reviewed limits
- **THEN** generation uses that verified interval, counts only its actual natural silence, retains every source sample once and records original versus derived endpoints without rewriting recognition

#### Scenario: Measured boundary words touch
- **WHEN** original outgoing end equals incoming start but independent current evidence establishes one eligible quiet interval within bounded displacement
- **THEN** generation derives separate boundary endpoints and a native insertion point while preserving raw timestamps and rejecting invalid word order or duration

#### Scenario: Quiet phoneme or multiple candidates remain plausible
- **WHEN** a quiet interval overlaps independently aligned speech, endpoint support remains weak after the bounded contextual checks, crops disagree or more than one interval satisfies the complete ownership rules
- **THEN** generation blocks with scene/section/word recovery and does not select a cut solely by quiet duration or proximity

#### Scenario: Refined evidence becomes stale
- **WHEN** source audio, raw timing/reconciliation, approved wording/storyboard, semantic boundaries, detector limits, provider identity or acoustic algorithm changes
- **THEN** cached refined evidence cannot authorize a cut until explicitly regenerated, while existing approved package bytes remain intact

#### Scenario: Refined algorithm replaces an older pacing plan
- **WHEN** current production uses pacing algorithm 2 and an existing plan uses schema/algorithm 1
- **THEN** history remains readable and current readiness requests explicit regeneration without automatic mutation

#### Scenario: Interior character uncertainty has sufficient boundary evidence
- **WHEN** an edge word has a low interior lexical score but the versioned calibrated contextual policy establishes both endpoints through reliable anchors, agreeing independent crops and one guarded native quiet interval within existing movement limits
- **THEN** generation accepts the cut with contextual evidence instead of rejecting solely on that interior character, while preserving all original recognition/audio and derived-endpoint provenance

#### Scenario: Runtime and unsupported reference are distinct
- **WHEN** required model assets are missing or an approved reference cannot be encoded by the configured English model
- **THEN** generation returns the distinct setup or unsupported-reference reason with exact affected identities, performs no automatic download and activates no successor

#### Scenario: Supported accented reference retains caption spelling
- **WHEN** approved text contains a supported accented Latin name such as “Schrödinger”
- **THEN** request construction and evidence validation use the same versioned model-compatible reference, while captions and approved text retain their spelling and all word IDs remain bound

#### Scenario: Native model frame straddles a section join
- **WHEN** an otherwise valid inferred word interval crosses its owning source boundary by at most one documented 25 ms analysis window
- **THEN** only its acoustic support is intersected with the native source bounds with original/adjusted support retained, and larger overruns, empty support or unsafe raw alignment remain blocked

#### Scenario: Listening review resolves lexical uncertainty
- **WHEN** automatic verification returns a reviewable candidate and the operator explicitly confirms a server-revalidated eligible quiet interval against current source bindings
- **THEN** generation can use a distinctly labelled operator-reviewed decision and still enforces speech guards, source coverage and coordinated successor activation

#### Scenario: Review cannot force a cut through speech
- **WHEN** a caller supplies an arbitrary point, a stale candidate, a quiet phoneme, ambiguous ownership or an interval lacking the required speech guards
- **THEN** confirmation is rejected without changing current decisions or active timeline/media/captions

