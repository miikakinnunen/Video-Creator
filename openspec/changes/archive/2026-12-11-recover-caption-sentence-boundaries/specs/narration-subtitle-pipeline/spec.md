## MODIFIED Requirements

### Requirement: Anchored caption spans automatically use approved wording
The system SHALL automatically replace a bounded unmatched recognition passage with the exact approved script passage between uniquely matched original contextual anchors. Algorithm 3 SHALL support one-to-many, many-to-one, short adjacent substitutions and bounded recognition insertions/omissions. Each mismatched side SHALL contain at most four lexical tokens and measured conflict support SHALL be positive and at most three seconds. Interior conflicts SHALL have original matching anchors on both sides and at least four exact original contextual words in total within eight neighboring lexical positions per side, uniquely placed in both complete section sequences. Sentence-edge conflicts SHALL require four exact original anchors on the available side and an independently established measured sentence envelope. When recognizer punctuation alone leaves a sentence break unverified, the current policy SHALL allow the approved break to map between original measured words using two consecutive exact original words on each side, including the immediately adjacent words, within the existing context window. The placement SHALL be unique and ordered in both sequences and the adjacent words SHALL have distinct, nonoverlapping measurements. Each inferred break SHALL retain original neighboring word identities and measured support, and validation SHALL replay its recorded policy and evidence. Earlier proofs SHALL retain their original validation semantics. Corrected tokens SHALL NOT supply anchor evidence. The system SHALL reject protected numeric-value/negation differences except existing reviewed equivalences, ambiguous placement, section-crossing correspondence, overlapping replacements, unsafe timing or absent positive support. Decisions SHALL preserve raw recognition/audio and bind approved character/token ranges, original anchors/measurements, measured outer support, policy and source identities. Replacement spans SHALL NOT claim measured internal word timestamps.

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
