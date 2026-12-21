## MODIFIED Requirements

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
