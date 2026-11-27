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
- **WHEN** approved wording/storyboard, audio, raw timing/reconciliation, boundary ownership or acoustic policy/model/reference version or actual review-document content changes after explicit boundary confirmation
- **THEN** the decision cannot authorize a cut and normal generation requests fresh verification/review without modifying historical timeline/package bytes

#### Scenario: Revoke a decision
- **WHEN** an operator revokes a current boundary decision
- **THEN** dependent current timeline readiness becomes stale, the decision history remains inspectable and generation cannot reuse the revoked decision


### Requirement: Refined scene boundaries require independent bound acoustic evidence
The system SHALL retain strict full-gap PCM verification and independently bound
acoustic refinement as the first attempts. For conflicting or touching measured
ranges, automatic refinement SHALL require one native quiet interval corroborated
by independently aligned boundary words and within the applicable movement and
ownership limits. Any derived speech endpoints and native insertion evidence SHALL
be recorded separately from the original measured support. Automatic contextual acceptance SHALL
require a separately qualified calibrated policy; no new automatic family is
qualified by the current evaluation. Explicit operator review SHALL be a distinct
source-bound evidence family in which listening to the original and proposed pause
may replace missing/inconclusive model endpoint/anchor proof and lexical confidence,
while server-native quiet, crop agreement, ownership, displacement/order, source
identity and coverage checks remain mandatory. Positive speech conflicts and
arbitrary forced coordinates SHALL NOT be reviewable. When insertion cannot be
verified or has no current eligible listening confirmation, the system SHALL permit
the explicitly defined unchanged-audio omitted-pause outcome only if all underlying
production prerequisites and original scene mapping remain valid. It SHALL keep
original recognition/audio immutable, record evidence authority honestly, and never
present omitted silence or human judgment as automatic model certainty.

The English acoustic adapter SHALL consume the shared versioned numeric speech resolution and complete validated lexical groups, including digit-only expressions resolved through audio-bound plans, compatible spoken counterparts, verified candidate selection or source-bound listening choices. Context construction and expected-evidence validation SHALL use the same reference text/provenance/groups and Unicode compatibility decomposition, combining-mark removal and uppercasing. Approved/caption display, raw recognition and indivisible measured identities/support SHALL remain intact. Reference/normalization policy and plan/choice authority SHALL bind contexts, evidence and current production freshness. Unresolved pronunciation and unsupported syntax SHALL carry typed actual-source recovery rather than fabricated first-boundary attribution. Neither a speech plan nor a pronunciation choice SHALL waive acoustic confidence or PCM checks.

For the pinned model's 25 ms analysis-window support, an inferred acoustic interval crossing its owning source boundary by no more than 25 ms, with a numerical tolerance of 0.0000001 seconds, SHALL be intersected with that source's native duration. Nonfinite values, nonpositive duration, larger overruns or empty/reversed intersection SHALL be rejected. This adjustment SHALL NOT modify raw Whisper timestamps or source audio.

#### Scenario: Partial noisy gap has a corroborated quiet interval
- **WHEN** a uniquely matched completed thought has sound in its nominal aligned gap but independently corroborated edge words and one guarded native quiet interval satisfy all reviewed limits
- **THEN** generation uses that verified interval, counts only its actual natural silence, retains every source sample once and records original versus derived endpoints without rewriting recognition

#### Scenario: Measured boundary words touch
- **WHEN** original outgoing end equals incoming start but independent current evidence establishes one eligible quiet interval within bounded displacement
- **THEN** generation derives separate boundary endpoints and a native insertion point while preserving raw timestamps and rejecting invalid word order or duration

#### Scenario: Quiet phoneme or multiple candidates remain plausible
- **WHEN** a quiet interval overlaps independently aligned speech, endpoint support remains weak after the bounded contextual checks, crops disagree or more than one interval satisfies the complete ownership rules
- **THEN** automatic insertion is rejected with scene/section/word diagnostics; positive speech conflicts, crop disagreement and ambiguous candidate ownership cannot be confirmed, and generation may use only the source-valid unchanged-audio omission outcome rather than selecting a cut by quiet duration or proximity

#### Scenario: Refined evidence becomes stale
- **WHEN** source audio, raw timing/reconciliation, approved wording/storyboard, semantic boundaries, detector limits, provider identity or acoustic algorithm changes
- **THEN** cached refined evidence cannot authorize a cut until explicitly regenerated, while existing approved package bytes remain intact

#### Scenario: Refined algorithm replaces an older pacing plan
- **WHEN** the revised recovery policy advances to pacing schema/algorithm 5 beyond current 3 and prior staged 4 and an existing plan uses a prior schema/algorithm, including retained versions 1, 2, 3 or staged 4
- **THEN** history remains readable and current readiness requests explicit regeneration without automatic mutation

#### Scenario: Interior character uncertainty has sufficient boundary evidence
- **WHEN** an edge word has a low interior lexical score but the versioned calibrated contextual policy establishes both endpoints through reliable anchors, agreeing independent crops and one guarded native quiet interval within existing movement limits
- **THEN** generation accepts the cut with contextual evidence instead of rejecting solely on that interior character, while preserving all original recognition/audio and derived-endpoint provenance

#### Scenario: Runtime and unsupported reference are distinct
- **WHEN** required model assets are missing or an approved reference cannot be encoded by the configured English model
- **THEN** generation returns the distinct setup or unsupported-reference reason with exact affected identities, performs no automatic download and activates no successor

#### Scenario: Supported accented reference retains caption spelling
- **WHEN** approved text contains a supported accented Latin name such as “Schrödinger”, including its canonically equivalent decomposed spelling
- **THEN** request construction and evidence validation use the same versioned model-compatible reference, while captions and approved text retain their spelling and all word IDs remain bound

#### Scenario: Native model frame straddles a section join
- **WHEN** an otherwise valid inferred word interval crosses its owning source boundary by at most one documented 25 ms analysis window
- **THEN** only its acoustic support is intersected with the native source bounds with original/adjusted support retained, and larger overruns, empty support or unsafe raw alignment remain blocked

#### Scenario: Listening review resolves lexical uncertainty
- **WHEN** model lexical confidence or qualified endpoint/anchor proof is insufficient but all retained native/source/crop/ownership/order guards pass, and the operator listens to the exact original and proposed-pause preview and explicitly confirms its marked eligible point against current bindings
- **THEN** generation can use distinctly labelled operator-reviewed speech-edge judgment without fabricated model endpoint/anchor fields, while independently enforcing retained native guards, source coverage, freshness and coordinated successor activation

#### Scenario: Review cannot force a cut through speech
- **WHEN** a caller supplies an arbitrary point, a stale candidate, a positively identified speech interior, ambiguous ownership or an interval failing retained native speech/ownership guards
- **THEN** confirmation is rejected without changing current decisions or active timeline/media/captions

#### Scenario: Unsupported acoustic reference identifies its origin
- **WHEN** shared resolution still leaves an unsupported reference or unresolved pronunciation, including an unsupported script
- **THEN** generation returns typed actual-expression/segment recovery, including pronunciation review where eligible, rather than rejecting literal digits without resolution or dropping speech


#### Scenario: Review changes during readiness inspection
- **WHEN** confirmation, revocation, source changes or changed actual review-document bytes invalidate a reviewed boundary during or after a readiness pass
- **THEN** direct, combined and narrow inspection consumers revalidate current authority in both fresh passes and final barriers, with independent enqueue/pre-command validation; neither a claimed stored hash nor a completed prior inspection authorizes the changed cut

#### Scenario: Readiness inspection preserves source and review state
- **WHEN** a render inspection worker reads timeline readiness containing boundary-review authority
- **THEN** worker-safe adapters validate current saved review/source bindings without running acoustic inference, repairing narration transactions, acquiring a recovery write lease or changing review documents; cancellation/timeout retains admission until actual cleanup

#### Scenario: Current formats remain the implementation baseline
- **WHEN** contextual or operator-reviewed acceptance is introduced
- **THEN** version selection starts from current acoustic evidence schema 2/algorithm 3, pacing schema/algorithm 3 and reconciliation schema 3/algorithm 4, preserves original measured groups and shared numeric authority, and does not reinterpret historical evidence as newly accepted contextual or reviewed proof

#### Scenario: New production requires timing provenance
- **WHEN** explicit generation receives older timing without the supported reconciliation and original timing provenance required by the new production binding
- **THEN** it returns actionable guidance to refresh captions from existing valid alignment, export subtitles and regenerate the timeline without publishing a successor, inventing provenance or adding a backward-compatibility binding variant


#### Scenario: Missing model endpoint proof can reach explicit listening review
- **WHEN** the original difficult transition has agreeing valid model crops, a unique native quiet run and all retained numeric/source/ownership guards but lacks qualified model endpoint/anchor observations
- **THEN** the server may offer a source-bound original/proposed listening candidate without declaring it automatically safe, and only an explicit current confirmation can authorize reviewed insertion

#### Scenario: Review is optional for finishing the video
- **WHEN** no safe insertion candidate exists or eligible listening review has no current confirmation, is skipped or declined, while current source/timing/editorial/caption and original scene-mapping prerequisites pass
- **THEN** explicit generation preserves original continuous audio at that boundary, adds zero silence there, reports the omitted requested pause and can publish a ready successor without requiring listening

#### Scenario: Hard prerequisites cannot become omitted pauses
- **WHEN** source media/current timing or approved ownership is missing, stale or invalid, semantic order/coverage is invalid, a reference is unsupported, required runtime is unavailable, review authority is corrupt or activation/storage fails
- **THEN** generation preserves prior state and returns the specific hard blocker rather than swallowing it as an omitted pause

#### Scenario: Stale or revoked reviewed insertion requires a new successor
- **WHEN** an existing timeline consumed review that becomes stale or revoked
- **THEN** readiness and independent launch checks reject that timeline; only explicit generation after revalidating current prerequisites may publish a new automatic, currently reviewed or omitted-pause successor


### Requirement: Scene pacing uses configurable total silence
The system SHALL try existing automatic verification, then consume a current
eligible operator-reviewed decision, to achieve at least `scenePauseSeconds` of
usable total silence, defaulting to 1.0 seconds, adding only the missing duration
and preserving longer natural silence. If no safe insertion is established or no
current eligible confirmation exists, generation SHALL preserve unchanged original
audio and natural gaps, add zero silence at that boundary and record a source-bound
pause-omitted reason when all other production prerequisites pass. It SHALL preserve
all source samples/intra-scene delivery, introduce no leading/trailing pause and
keep the target centralized in typed configuration. Omission SHALL NOT claim the
target was achieved or a measured quiet region was verified as safe insertion.

#### Scenario: Top up an existing pause
- **WHEN** a scene boundary has 0.62 seconds of usable silence and the configured target is 1.0 seconds
- **THEN** approximately 0.38 seconds is inserted, rounded up to sample frames, producing at least 1.0 seconds total within the documented measurement tolerance

#### Scenario: Preserve longer silence and scene internals
- **WHEN** a scene boundary already has 1.2 seconds of silence or an animation changes within a scene
- **THEN** the system adds no silence at that boundary or animation change and preserves the existing source timing within each uninterrupted source interval

#### Scenario: Scene boundary crosses audio segments
- **WHEN** consecutive scenes use different section WAVs
- **THEN** trailing and leading usable silence jointly count toward the same target without an additional duplicate section pause

#### Scenario: Section changes within one scene
- **WHEN** a scene spans two narration sections
- **THEN** the section join alone receives no scene pause

#### Scenario: Invalid pacing configuration
- **WHEN** pause duration is nonfinite or nonpositive or visual lead-in is nonfinite or negative
- **THEN** generation returns actionable configuration recovery and preserves the previous active successor

#### Scenario: Mixed verified and omitted pauses
- **WHEN** one boundary has verified safe support and another has only unresolved speech-edge uncertainty or no eligible quiet point
- **THEN** generation tops up the verified boundary to the configured total, adds nothing at the unresolved boundary, preserves all source samples and records each distinct outcome

#### Scenario: A shorter insertion does not cure an uncertain point
- **WHEN** the detector measures about 489 ms of quiet but insertion safety remains uncertain
- **THEN** the region remains diagnostic and unchanged unless explicitly confirmed under eligible review; generation cannot claim that adding less than the missing 511 ms makes the point safe

#### Scenario: Explicit editorial interval needs a verified insertion
- **WHEN** an explicitly requested editorial pause or transition is anchored to a scene boundary with no verified or currently reviewed insertion point
- **THEN** generation preserves the previous active successor and reports the interval and boundary, with recovery to remove or re-anchor the interval or confirm an eligible preview before regenerating


### Requirement: Scene visibility changes during boundary silence
The system SHALL, for boundaries with verified automatic or operator-reviewed usable silence,
declare visibility separately from spoken coverage and show the
incoming scene before speech by the lesser of configured visual lead-in (default
0.4 seconds) and half the actual usable silence. At an omitted-pause boundary it
SHALL retain original speech endpoints and switch visuals at the midpoint of the
validated ordered outgoing end/incoming start, or their shared touching point,
mapped through actual prior insertions. It SHALL NOT invent silence, apply an
assumed silence lead-in or cut/rewrite audio to create that switch. All visibility
intervals SHALL be positive, ordered and form complete non-overlapping video coverage;
invalid semantic mapping remains blocking.

#### Scenario: Default visual timing
- **WHEN** outgoing speech ends at 10.0 seconds and incoming speech resumes at 11.0 seconds
- **THEN** the outgoing scene remains visible until 10.6 seconds and the incoming scene appears at 10.6 seconds

#### Scenario: Shorter configured gap remains safe
- **WHEN** the target pause is 0.3 seconds and the actual gap is 0.3 seconds
- **THEN** the effective incoming visual lead-in is 0.15 seconds and the switch remains within the silence

#### Scenario: Visual transition with an omitted pause
- **WHEN** original scene ownership/endpoints are valid but no pause is inserted
- **THEN** the scene changes on the original mapped clock without interrupting audio, while later visual/caption times reflect only actual earlier added silence


### Requirement: Pacing plan preserves source coverage and coordinated successors
The system SHALL persist a versioned plan binding per-boundary automatic/operator-reviewed/omitted outcomes, requested targets, actual inserted frames and omission reasons as well as source media, alignment, approved editorial identities, effective pacing policy, source sample ranges, inserted silence, derived media, production captions and scene visibility. It SHALL preserve every source sample exactly once and in order and count only newly inserted silence in added duration. Generation SHALL publish a consistent successor set or retain previous state with actionable failure; restart and concurrent mutations SHALL NOT expose mixed current artifacts.

#### Scenario: Coverage and duration agree
- **WHEN** six source WAVs total 379.691 seconds and inserted silence totals D seconds
- **THEN** mapped source ranges cover those WAVs exactly once and production duration is 379.691 plus D within explicit sample/millisecond tolerance, without counting natural silence twice

#### Scenario: Repeat generation
- **WHEN** generation is repeated with identical source inputs and policy
- **THEN** it reuses the successor or produces equivalent media/timing and adds no further silence

#### Scenario: Activation failure or source race
- **WHEN** staging, validation, registration or activation fails or bound source inputs change before commit
- **THEN** no partial successor becomes ready and restart recovery preserves history and reports the exact regeneration prerequisite

#### Scenario: Legacy timeline
- **WHEN** a project has an older timeline without a pacing plan
- **THEN** it remains readable as history and current default-policy readiness requests explicit pacing regeneration without rewriting it on read

#### Scenario: Reconciled caption words and pacing agree
- **WHEN** current raw alignment has a validated isolated substitution or bounded anchor-span replacement with a validated script-bound reconciliation envelope
- **THEN** pacing and source/production captions consume the same effective wording and original measured IDs/endpoints or indivisible replacement support, preserve raw recognition, expose correction provenance and still verify PCM boundaries

#### Scenario: Replacement captions reach frozen production output
- **WHEN** a source replacement is mapped into a successful paced successor and a new render package is prepared and rendered
- **THEN** source and production captions share approved wording/provenance, mapped timing follows the canonical pause map, package inputs bind that successor, and prior approved package bytes remain unchanged

#### Scenario: Omitted pause has no cut authority
- **WHEN** a plan records a pause-omitted boundary
- **THEN** validation requires zero added silence there, original mapped speech endpoints, truthful target/actual diagnostics and no fabricated quiet insertion or reviewed cut authority; coherent audio/captions/timeline can reach package and render readiness with omission warnings

#### Scenario: Entire video uses original continuous narration
- **WHEN** every boundary is validly omitted and all other production prerequisites pass
- **THEN** generation retains every native source sample once and in order, publishes synchronized captions/visuals without scene-policy padding and permits normal package preparation and rendering
