## MODIFIED Requirements

### Requirement: Refined scene boundaries require independent bound acoustic evidence
The system SHALL retain strict full-gap PCM verification where measured word
guards suffice. For conflicting or touching measured ranges, it SHALL accept
only a unique native quiet interval corroborated by independently aligned
boundary words under the reviewed acoustic contract. It SHALL keep original
recognition/audio immutable, record separately derived endpoints and native
insertion evidence, and reject uncertain, ambiguous, stale or excessive movement.

The English acoustic adapter SHALL consume the shared versioned numeric speech resolution and complete validated lexical groups, including digit-only expressions resolved through audio-bound plans, compatible spoken counterparts, verified candidate selection or source-bound listening choices. Context construction and expected-evidence validation SHALL use the same reference text/provenance/groups and Unicode compatibility decomposition, combining-mark removal and uppercasing. Approved/caption display, raw recognition and indivisible measured identities/support SHALL remain intact. Reference/normalization policy and plan/choice authority SHALL bind contexts, evidence and current production freshness. Unresolved pronunciation and unsupported syntax SHALL carry typed actual-source recovery rather than fabricated first-boundary attribution. Neither a speech plan nor a pronunciation choice SHALL waive acoustic confidence or PCM checks.

For the pinned model's 25 ms analysis-window support, an inferred acoustic interval crossing its owning source boundary by no more than 25 ms, with a numerical tolerance of 0.0000001 seconds, SHALL be intersected with that source's native duration. Nonfinite values, nonpositive duration, larger overruns or empty/reversed intersection SHALL be rejected. This adjustment SHALL NOT modify raw Whisper timestamps or source audio.

#### Scenario: Partial noisy gap has a corroborated quiet interval
- **WHEN** a uniquely matched completed thought has sound in its nominal aligned gap but independently corroborated edge words and one guarded native quiet interval satisfy all reviewed limits
- **THEN** generation uses that verified interval, counts only its actual natural silence, retains every source sample once and records original versus derived endpoints without rewriting recognition

#### Scenario: Measured boundary words touch
- **WHEN** original outgoing end equals incoming start but independent current evidence establishes one eligible quiet interval within bounded displacement
- **THEN** generation derives separate boundary endpoints and a native insertion point while preserving raw timestamps and rejecting invalid word order or duration

#### Scenario: Quiet phoneme or multiple candidates remain plausible
- **WHEN** a quiet interval overlaps independently aligned speech, edge character evidence is weak, crops disagree or more than one interval satisfies the complete ownership rules
- **THEN** generation blocks with scene/section/word recovery and does not select a cut solely by quiet duration or proximity

#### Scenario: Refined evidence becomes stale
- **WHEN** source audio, raw timing/reconciliation, approved wording/storyboard, semantic boundaries, detector limits, provider identity or acoustic algorithm changes
- **THEN** cached refined evidence cannot authorize a cut until explicitly regenerated, while existing approved package bytes remain intact

#### Scenario: Refined algorithm replaces an older pacing plan
- **WHEN** current production uses pacing algorithm 2 and an existing plan uses schema/algorithm 1
- **THEN** history remains readable and current readiness requests explicit regeneration without automatic mutation


#### Scenario: Supported accented reference retains caption spelling
- **WHEN** approved text contains a supported accented Latin name such as `Schrödinger`, including its canonically equivalent decomposed spelling
- **THEN** context construction and expected-reference validation both use `SCHRODINGER`, preserving the approved name and source word identities without automatically accepting weak acoustic evidence

#### Scenario: Unsupported acoustic reference identifies its origin
- **WHEN** shared resolution still leaves an unsupported reference or unresolved pronunciation, including an unsupported script
- **THEN** generation returns typed actual-expression/segment recovery, including pronunciation review where eligible, rather than rejecting literal digits without resolution or dropping speech

#### Scenario: Native model frame straddles a section join
- **WHEN** otherwise valid inferred acoustic word support starts about 13 ms before its owning section or ends within one 25 ms model window after it
- **THEN** acoustic support is intersected with that source's bounds and stays positive, while original recognition timing/audio remain unchanged and larger overruns or missing source support remain rejected

## ADDED Requirements

### Requirement: Numeric acoustic references use shared complete expression resolution
The system SHALL consume the common normalization policy and validated complete-expression correspondence for new and existing recordings, including digit-only cardinal/year inputs and supported signed decimal, percentage, monetary, ordinal, date and digit-sequence forms. It SHALL preserve complete group ownership, all original measured IDs and outer support, and SHALL retain recognition-only removals acoustically. It SHALL reject changed meaning, partial/stale groups, invented internal boundaries and arbitrary value/project-specific reference exceptions. One shared resolved-group result SHALL drive request construction and expected-reference validation.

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
