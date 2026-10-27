## MODIFIED Requirements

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


### Requirement: Pacing plan preserves source coverage and coordinated successors
The system SHALL persist a versioned plan binding source media, alignment, approved editorial identities, effective pacing policy, source sample ranges, inserted silence, derived media, production captions and scene visibility. It SHALL preserve every source sample exactly once and in order and count only newly inserted silence in added duration. Generation SHALL publish a consistent successor set or retain previous state with actionable failure; restart and concurrent mutations SHALL NOT expose mixed current artifacts.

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

