# production-timeline Specification

## Purpose
Define the canonical, versioned production timeline that synchronizes approved editorial artifacts with verified narration, production speech timing, and formatted captions for rendering.
## Requirements
### Requirement: Production timeline is generated from current approved inputs
The system SHALL create a versioned canonical production timeline only from the current approved script and storyboard plus current renderable narration audio, production speech timing, and formatted caption cues.

#### Scenario: Generate current production timeline
- **WHEN** every approved script section and storyboard scene has current verified audio, production timing, formatted cues, and structured linkage
- **THEN** the system writes and registers a production timeline bound to the exact input artifact versions and hashes

#### Scenario: Block timeline with stale input
- **WHEN** any script, storyboard, narration, timing, or caption input is missing, estimated, invalid, or stale
- **THEN** the system returns structured issues identifying the affected inputs and does not replace the previous valid timeline

### Requirement: Production timeline links editorial and media identities
The system SHALL link every production scene span to stable storyboard scene IDs, approved script section IDs, narration segment IDs, audio artifact references, and caption cue IDs using structured fields.

#### Scenario: Trace scene inputs
- **WHEN** a caller reads a valid production timeline scene
- **THEN** the caller can resolve its approved script, narration audio, and caption inputs without parsing notes or matching free text

#### Scenario: Reject ambiguous scene linkage
- **WHEN** a storyboard scene has missing, duplicated, unknown, or text-divergent script-section linkage
- **THEN** timeline generation is blocked with scene- and section-specific recovery issues

### Requirement: Real narration audio is the canonical production clock
The system SHALL derive spoken spans from measured narration audio and SHALL represent pauses and transitions separately from spoken duration.

#### Scenario: Allocate scene spans within narration
- **WHEN** one approved script section is linked to one or more ordered storyboard scenes
- **THEN** the system allocates that section's measured spoken span across those scenes using approved scene narration matched to measured complete-thought boundaries, with deterministic positive editorial timing weights as secondary placement targets

#### Scenario: Preserve explicit non-speech time
- **WHEN** the production plan includes a pause or transition
- **THEN** the timeline stores it as an explicit non-speech span rather than extending or falsifying narration duration

#### Scenario: Explicit editorial intervals count toward total silence
- **WHEN** a scene boundary has 0.62 seconds of verified natural silence and a requested 0.5-second editorial interval with a 1.0-second scene target
- **THEN** the full editorial interval is preserved and the total silence is 1.12 seconds without an additional policy top-up

#### Scenario: Preserve trailing editorial intervals
- **WHEN** the caller requests non-speech time after the final scene or without a scene insertion anchor
- **THEN** the full trailing intervals retain their order and identities without an automatic trailing scene pause

#### Scenario: Proportional target falls inside a sentence
- **WHEN** a target scene cut falls inside “creates the bright and dark fringes” in a continuous section WAV
- **THEN** the system selects the compatible completed-thought boundary, preserves the entire sentence and source word order, and does not cut at the proportional timestamp

#### Scenario: Boundary cannot be established safely
- **WHEN** missing or conflicting alignment, silence evidence or scene narration prevents an unambiguous ordered complete-thought boundary
- **THEN** generation returns scene- and section-specific recovery without publishing a successor or silently inserting silence inside speech

#### Scenario: Measured words extend outside a phrase container
- **WHEN** current alignment contains lexically matching, ordered, non-overlapping, media-bounded words extending outside otherwise valid ordered phrase containers
- **THEN** semantic matching uses the measured word endpoints without shifting source timing, and acoustic boundary verification still requires a quiet gap

#### Scenario: Alignment uses equivalent numbers or reviewed compound spelling
- **WHEN** approved narration and measured alignment differ only by a unique supported digit/English-number representation or explicitly reviewed compound spelling
- **THEN** matching preserves original measured word IDs and endpoints through a complete monotonic correspondence without crossing approved scene/sentence boundaries or inventing word timings

#### Scenario: Alignment contains a genuine lexical substitution
- **WHEN** approved narration and measured alignment contain a substitution or missing word outside the approved isolated/anchor-span reconciliation family, or different numeric value
- **THEN** pacing blocks with affected scene/section, observed and approved text, and measured identity/time instead of silently correcting source narration or applying an overall text-similarity threshold

#### Scenario: Word order conflicts across phrase containers
- **WHEN** measured words overlap across phrases, have negative timestamps or exceed the source media duration
- **THEN** generation rejects unsafe timing even if the phrase containers are otherwise valid

#### Scenario: Interior replacement does not obstruct later scene matching
- **WHEN** current captions contain a validated token-count-changing replacement wholly within a scene and a later completed-thought boundary is uniquely established
- **THEN** semantic mapping consumes the effective script passage with its original support and can generate pacing at that later safe boundary without requiring recognition and script token counts to match

#### Scenario: Selected scene boundary lies inside a replacement
- **WHEN** approved scene linkage requires a boundary inside a replacement without independently measured internal endpoints
- **THEN** generation uses another compatible approved completed-thought boundary only where existing linkage permits it or returns a scene/span-specific issue; it never cuts using invented internal word timing

### Requirement: Timeline validation enforces complete synchronized coverage
The system SHALL validate ordering, overlap, explained gaps, scene coverage, audio coverage, caption coverage, and final duration agreement within an explicit tolerance.

#### Scenario: Accept synchronized coverage
- **WHEN** every scene, spoken audio interval, and required caption cue is covered exactly once and final durations agree within tolerance
- **THEN** timeline readiness is ready with total duration and coverage summaries

#### Scenario: Reject unexplained drift
- **WHEN** final scene end, measured audio plus explicit non-speech spans, caption coverage, or timeline duration disagree beyond tolerance
- **THEN** timeline readiness is blocked with the mismatched durations and affected identities

#### Scenario: Reject gaps or overlaps
- **WHEN** timeline spans overlap or contain a gap not represented by an explicit pause or transition
- **THEN** timeline readiness is blocked with the affected span and scene identities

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

### Requirement: Production timeline operations are scriptable
The system SHALL expose a minimal entrypoint for generating, reading, validating, and checking readiness of the production timeline without exposing project file layout.

#### Scenario: Exercise timeline through entrypoint
- **WHEN** automated tests call the production timeline entrypoint
- **THEN** they can generate and validate linkage, coverage, duration, and stale-input behavior using fake boundaries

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

### Requirement: Numeric acoustic references use shared complete expression resolution
The system SHALL consume the common normalization policy and validated complete-expression correspondence for new and existing recordings, including digit-only cardinal/year inputs and supported signed decimal, percentage, monetary, ordinal, date and digit-sequence forms. It SHALL preserve complete group ownership, all original measured IDs and outer support, and SHALL retain recognition-only removals acoustically. It SHALL reject changed meaning, partial/stale groups, invented internal boundaries and arbitrary value/project-specific reference exceptions. One shared resolved-group result SHALL drive request construction and expected-reference validation. Pronunciation saving and timeline consumption SHALL independently derive compatible bindings from validated original measured phrases, raw timing identity and original evidence duration. Effective caption wording and sample-exact playback duration SHALL remain separate and SHALL NOT replace original binding evidence. Missing or inconsistent original proof SHALL block with actionable typed recovery rather than trusting saved hashes or arbitrary historical raw files. The timeline SHALL construct and validate acoustic references from the same current audio-bound reviewed wording, confirmed phrase grouping and verified measured groups used by source timing and captions. It SHALL preserve approved display text and original measured support, and SHALL continue to require independent valid acoustic and PCM evidence for cuts. A stale decision, plan or measurement SHALL prevent affected successors from being current under the existing freshness contracts.

Within a pacing verification pass that evaluates saved acoustic evidence, the system SHALL construct the complete pronunciation reference once from that pass's validated input snapshot and use it for source binding, measurement reconstruction and boundary validation. It SHALL preserve exact identities, typed outcomes, native audio and per-boundary ownership/ordering checks, independent saved review/source rereads and final barriers. Each fresh verification pass SHALL derive its preparation from current inputs.

#### Scenario: Refined boundaries reuse project-wide pronunciation preparation
- **WHEN** pacing readiness verifies multiple refined boundaries from the same current validated source snapshot
- **THEN** the complete pronunciation reference is resolved once within that pass and every boundary still receives its individual evidence and native checks

#### Scenario: Fresh verification rejects a changed source or review
- **WHEN** relevant current pronunciation, source, or saved review evidence changes during a verification or between passes
- **THEN** currentness checks detect stale authority and no previously prepared reference authorizes the changed evidence

#### Scenario: Approved words and recognized digits
- **WHEN** approved twelve corresponds uniquely to recognized `12` under current or legacy reconciliation
- **THEN** both consumers use TWELVE with unchanged caption presentation, recognition and original support

#### Scenario: Digits on both sides have saved authority
- **WHEN** script/recognition contain `1989` or `12.5%` and a current audio-bound plan or listening choice supplies the compatible reading
- **THEN** both consumers use the resolved spoken words and continue ordinary cut verification without source regeneration

#### Scenario: Existing digit-only audio needs resolution
- **WHEN** no compatible spoken authority exists for an existing `1989` group
- **THEN** candidate disambiguation either establishes a supported reading under evaluated policy or returns pronunciation-required recovery without silently taking the new-synthesis default

#### Scenario: Repeated and bundled numeric groups retain ownership
- **WHEN** a segment repeats a number or one expression maps to multiple spoken/measured words or a replacement span
- **THEN** references bind exact ranges/IDs and preserve indivisible measured support rather than splitting a group or matching the first equal text value

#### Scenario: Revalidate numbers confirmed during caption review
- **WHEN** a current caption replacement carries a listening confirmation for an equivalent numeric representation
- **THEN** acoustic reference resolution independently verifies the same complete number and surrounding wording against the original measured text, retaining the original group support
- **AND** normal independent acoustic and PCM checks still govern scene cuts

#### Scenario: Unsupported lexical material remains audible
- **WHEN** caption reconciliation removes recognized speech from presentation
- **THEN** its original material/support remains represented in acoustic verification and cannot disappear to justify a cut

#### Scenario: Measured numeric symbols retain bound phrase evidence
- **WHEN** a complete numeric expression spans measured pieces including a standalone sign, currency symbol or percent marker
- **THEN** request and expected-reference resolution use the same source-validated phrase-to-piece mapping, include every original piece in one indivisible outer support group and reject missing, tampered or stale phrase proof

#### Scenario: Semantic scene matching retains original numeric symbols
- **WHEN** current source-proved numeric reconciliation spans original measured pieces such as `12`, `.5` and `%`
- **THEN** semantic scene matching retains all original IDs/outer support as an indivisible numeric group and continues ordinary complete-thought and acoustic/PCM verification without inventing an internal cut

#### Scenario: Copied effective groups cannot replace missing numeric source proof
- **WHEN** original numeric symbols/phrase coverage or effective group membership/support is missing, changed or inconsistent
- **THEN** semantic scene matching blocks despite copied effective claims and preserves all existing provenance/timing checks and legacy validation

#### Scenario: Corrected captions preserve saved original evidence identity
- **WHEN** a current listening-confirmed choice was saved from original raw phrases and unrelated caption words in the same segment are corrected
- **THEN** the real timeline input adapters independently reproduce its saved reference binding from current validated original support, preserve corrected caption presentation and keep the saved decision bytes unchanged

#### Scenario: Binding duration differs from sample-clock representation
- **WHEN** unchanged raw duration metadata is 23.722667 seconds and native playback duration is 23.722666666666665 seconds
- **THEN** original duration is used for pronunciation binding, timing and narration playback durations still satisfy the existing scene matcher tolerance, and sample-exact duration remains available for media/pacing validation without rounding playback globally

#### Scenario: Genuine evidence changes still invalidate authority
- **WHEN** audio, original raw measurements, approved ownership or group support changes, or required listening confirmation is absent
- **THEN** the choice cannot authorize current production even if a persisted reference binding claims to match

#### Scenario: Successful recovery publishes and clears obsolete blockers
- **WHEN** compatible confirmed choices and all independent acoustic, caption and coverage prerequisites permit generation
- **THEN** normal orchestration publishes a coherent timeline/media/caption successor and clears obsolete source/policy-bound pacing blockers, while unresolved independent prerequisites still block without partial activation


Saved pronunciation bindings SHALL retain compatibility for unchanged validated original evidence. Corrected production input representations SHALL remain fully bound into downstream pacing/evidence identities; existing artifacts with mismatched full-input hashes SHALL become stale with actionable explicit regeneration rather than be silently accepted, rewritten or regenerated on read. Pure performance changes SHALL preserve identities for identical validated inputs.

#### Scenario: Original evidence metadata changes a downstream cache identity
- **WHEN** the corrected adapter supplies original-evidence metadata that changes the full production/acoustic input hash while saved pronunciation bindings remain valid
- **THEN** mismatched prior plans/evidence remain historical, current readiness reports regeneration prerequisites, and explicit generation can produce a coherent successor without changing saved decisions or frozen package bytes

#### Scenario: Compatible cache reuse still requires complete current identity
- **WHEN** an existing cached artifact matches all current original evidence, authority, policy and full-input bindings
- **THEN** ordinary validated reuse remains available, while mismatched artifacts cannot authorize a cut or current package

#### Scenario: Numeric source reconstruction remains independent of production readiness
- **WHEN** production timing readiness obtains current numeric authority
- **THEN** numeric source reconstruction derives its original support without recursively invoking production timing or timeline readiness, while both paths retain their currentness checks

#### Scenario: A reviewed phrase participates in production reference construction
- **WHEN** current verified timing contains a reviewed pronunciation span and measured support at or near a scene boundary
- **THEN** production reference construction uses the agreed spoken wording and source support without reintroducing the original parser objection or inferring an internal cut from the mapping

#### Scenario: A later acoustic failure remains actionable
- **WHEN** current pronunciation and captions are valid but the boundary lacks required acoustic or PCM evidence
- **THEN** the existing boundary recovery remains active and the decision cannot authorize an unsafe cut or render-ready successor

#### Scenario: Reviewed grouping supplies the complete measured reference
- **WHEN** a current audio-bound grouped decision matches complete original measured speech
- **THEN** acoustic request and expected reference use the same approved/expected/observed correspondence and original outer support
- **AND** missing or changed grouping authority, conflicting measured values, or a failed acoustic or PCM check blocks the affected successor

#### Scenario: Revalidate a hyphen join in a reviewed numeric grouping
- **WHEN** current caption proof uses an original-phrase hyphen join for a reviewed numeric grouping
- **THEN** acoustic request and expected-reference resolution independently verify the same join against the original phrase and ordered measured pieces, retaining every original word ID and the group's outer measured support
- **AND** the join creates no internal cut point, and ordinary acoustic and PCM checks still apply

### Requirement: Numeric pronunciation authority participates in current production freshness
The system SHALL bind normalization/reference/candidate-policy identities, selected text/provenance, plan/choice revisions and exact original expression/group ownership into evidence/context identity and current pacing/timeline readiness. Legacy artifacts SHALL remain readable without mutation or fictional provenance. Explicit existing-audio choice updates SHALL preserve source WAVs while invalidating relevant downstream authority; new-synthesis choice updates SHALL require explicit audio regeneration. Pause-only tuning SHALL reuse compatible current evidence. Numeric reference success SHALL NOT establish acoustic or render readiness.

#### Scenario: Changed authority invalidates an already-ready plan
- **WHEN** normalization policy, spoken plan or existing-audio choice changes while display wording and source WAV bytes stay unchanged
- **THEN** previously ready dependent production state becomes stale before generation shortcuts and incompatible cached evidence cannot authorize a new successor

#### Scenario: Tampered reference or group identity
- **WHEN** selected text, policy, revision, provenance, range, raw hash, group IDs or support differs from recomputed current authority
- **THEN** cached evidence is rejected and no mixed successor is published

#### Scenario: Compatible pause tuning after restart
- **WHEN** current validated numeric/reference evidence survives restart and only pause/visual lead-in changes
- **THEN** explicit generation reuses that evidence without TTS or recognition and follows coordinated successor publication

#### Scenario: Numeric resolution succeeds but acoustic confidence fails
- **WHEN** a supported selected reading lacks sufficient independent edge/PCM evidence
- **THEN** the actual acoustic blocker remains and manual pronunciation cannot waive cut thresholds
