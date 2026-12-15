## MODIFIED Requirements

### Requirement: Pronunciation choices are semantic and source bound
The system SHALL expose read/set/revoke operations with expected revision and exact expression/source binding. Set SHALL distinguish new-synthesis intent from existing-audio listening confirmation. New-synthesis review SHALL validate writes against the exact active script snapshot and decision revision. A valid review saved while approval is pending SHALL remain preparation until the applicable script is approved. The existing numeric-reading actions SHALL accept only supported readings or custom spoken text validated to the same numeric semantics. For new synthesis, set SHALL also support **Use wording as written** and **Set spoken wording** on an eligible rejected range without an available interpretation. An unchanged decision SHALL preserve the full range. Custom wording SHALL be nonempty and bounded and SHALL be validated against exact lexical or independently established complete constituent equivalence. Neither decision SHALL bypass an available required interpretation, change identifiable numeric meaning or accept an unsupported range with unresolved semantics and no safe unchanged comparison. Existing-audio confirmation SHALL require an available current bounded preview and explicit listening confirmation. Persisted plans/choices/history SHALL be atomic, revisioned and preserved across restart. Changing or revoking a choice SHALL invalidate dependent authority without silently changing script approval, existing audio, raw recognition or cut decisions.

#### Scenario: Confirm a recording reading without editing script
- **WHEN** an operator listens to a current preview of `1989`, chooses or enters a valid year reading and confirms it with the current revision/binding
- **THEN** the service saves a separate retrospective choice, keeps the WAV and displayed script intact and reports actual downstream refresh/generation prerequisites

#### Scenario: Invalid or stale mutation
- **WHEN** custom text changes meaning, a repeated expression is targeted by text alone, the source/audio/timing hash changes, or the expected revision is stale
- **THEN** the service rejects the mutation without changing active decisions or marking outputs ready

#### Scenario: Revoke and restart
- **WHEN** a saved pronunciation choice is revoked and the backend restarts
- **THEN** history retains the old decision, current resolution is recomputed from remaining compatible authorities and stale dependent captions/timeline/packages cannot authorize production

#### Scenario: Retrospective choice preserves historical provenance
- **WHEN** an existing recording receives a listening-confirmed pronunciation choice
- **THEN** that decision never rewrites or invents the historical TTS request or transforms manual confirmation into automatic acoustic confidence

Validation reuse SHALL preserve exact existing canonical binding bytes/hashes, historical event-chain validity, per-expression acceptance and current freshness outcomes. Shared pure preparation SHALL be reused within an operation for identical original evidence, and identical document validation SHALL be reused only after actual content equality is established. Claimed document hash/revision alone SHALL NOT authorize reuse. The compact current-authority reader SHALL avoid UI-only response construction while retaining source/document rereads, activation barriers, current-set/revocation semantics and stale-decision rejection. Mutation commit/source rechecks SHALL observe fresh evidence.

#### Scenario: Large histories reuse preparation without changing identities
- **WHEN** multiple history events reference identical original evidence in a representative segment with 553 measured groups
- **THEN** deterministic instrumentation shows shared canonical preparation is reused instead of recursively canonicalizing full evidence for each group/decision, and binding hashes and valid/invalid outcomes match the original algorithm, including optional phrase proof, escaping and Unicode

#### Scenario: Historical expression acceptance remains local
- **WHEN** a recorded choice is valid for its selected expression but reference resolution reports issues belonging only to another expression
- **THEN** replay preserves the existing selected-expression acceptance rule and still rejects issues for that expression or without expression ownership, including for replaced or revoked history entries

#### Scenario: Unchanged claimed revision does not conceal tampered bytes
- **WHEN** document bytes change while claimed hash and revision remain unchanged between read barriers
- **THEN** cached validation cannot authorize the changed document and the read returns current typed recovery without rewriting history

#### Scenario: Read and mutation races preserve freshness
- **WHEN** script approval, media bytes, timing, document content or narration activation changes between reads or before a mutation commits
- **THEN** UI and compact readers and mutation rechecks retain existing rejection behavior, both audio hash contracts remain enforced, and absence fast paths recheck absence and activation

#### Scenario: Compact reads omit discarded UI work
- **WHEN** a downstream readiness consumer requests current numeric authority
- **THEN** it receives the same current choices/authorities or stale blockers as the validated UI read without constructing interpretation alternatives or per-decision UI revocation bindings



Operation-scoped support/index reuse SHALL preserve duplicate detection, original source order, phrase proof and expression-specific diagnostics. Reuse SHALL NOT replace the distinct validation of current raw timing and persisted caption reconciliation with an unchecked cached acceptance result. Narration activation barriers SHALL continue detecting a transaction that starts and completes between source checks, including with accumulated journals.

#### Scenario: Indexed support preserves rejection semantics
- **WHEN** a representative segment is resolved using shared word/phrase indexes and invariant duplicate checks
- **THEN** duplicate, missing, reordered or inconsistent support yields the same rejection and expression ownership as before, while deterministic work counts demonstrate reduced repeated traversal

#### Scenario: Raw and persisted reconciliation remain independently checked
- **WHEN** latest raw timing is recoverable but the persisted correction envelope is stale or tampered, or the reverse
- **THEN** readiness remains blocked; reused pure preparation cannot substitute one successful check for the other

#### Scenario: Completed transaction remains visible across read barriers
- **WHEN** an activation transaction starts and finishes between a numeric reader's before/after checks in a project with accumulated journals
- **THEN** the reader detects changed activation identity and rejects a mixed snapshot rather than accepting it because current active files appear unchanged

#### Scenario: Retain the identity of multiple numbers in one rejected range
- **WHEN** the approved phrase contains `sixteen and seventeen` and the operator chooses **Use wording as written**
- **THEN** the saved decision retains the full phrase and its ordered identifiable numbers and connector, without equating it to a single value or silently dropping a number

#### Scenario: Save safe spoken wording without a supplied interpretation
- **WHEN** the rejected phrase `July twenty fourth` is given the equivalent spoken wording `July twenty-fourth`
- **THEN** the decision saves against the current occurrence, preserves the approved wording and date fields, and leaves generation to an explicit action

#### Scenario: A recovery decision cannot change protected meaning
- **WHEN** the submitted wording changes an identifiable value, order, qualifier, sign, unit, date identity, digit sequence or negation, or equivalence cannot be established within the supported bounds
- **THEN** the service rejects the mutation with specific correction guidance and leaves the current decision and reusable artifacts intact

#### Scenario: Decisions apply to one current occurrence
- **WHEN** the same source text appears twice, a submitted source snapshot or range is obsolete, or a stale editor attempts to overwrite a newer revision
- **THEN** a current decision applies only to its bound occurrence and a stale mutation reports actionable reload or review without applying elsewhere

## ADDED Requirements

### Requirement: Rejected numeric phrases can be reviewed as complete groupings

The system SHALL offer bounded grouped review for rejected English numeric candidates. A review SHALL identify the complete source phrase, the grouping and the role of each constituent, and use the exact source wording for synthesis. The validator SHALL account for the complete phrase and preserve its ordered values, signs, units, qualifiers, dates, digit sequences, lexical roles and negation. It SHALL preserve the normal parser behavior for supported expressions and keep genuine ambiguity in the existing interpretation or editorial workflow.

#### Scenario: Recover different kinds of valid English grouping
- **WHEN** the operator confirms validated groupings for “fifty-two seven-day weeks,” “the first seven weeks,” or “a hundred and eight chapters”
- **THEN** the service records, respectively, a count of fifty-two with a seven-day modifier, the first group of seven weeks, or a complete cardinal of one hundred and eight including its article
- **AND** the same validation works for other values in the supported constructions and preserves the exact reviewed source wording

#### Scenario: Reject incomplete or contradictory groupings
- **WHEN** a submission drops a unit, absorbs a distinct supported expression, overlaps another choice, changes meaning, splits an indivisible number, leaves the allowed source boundary, or lacks a complete valid interpretation
- **THEN** the service returns occurrence-specific recovery and retains existing decisions

### Requirement: New-synthesis reviews save and survive compatible editorial transitions

The system SHALL save a selected set of validated new-synthesis reviews atomically against one active script snapshot and expected decision revision. Unsubmitted blockers SHALL remain actionable. Saving SHALL preserve editorial versions and approval records and SHALL invoke neither synthesis nor recognition. New-synthesis reviews SHALL remain available for the readable active script while any required approval is pending. Generation SHALL consume the applicable reviews only with a current approved script, rebinding their effective authority to that exact approval and current occurrence.

The system SHALL revalidate saved and legacy new-synthesis decisions by source lineage, exact reviewed text, uniquely established occurrence and interpretation-relevant context. It SHALL preserve immutable decision and approval history. Changed, removed, ambiguous, conflicting, superseded or revoked decisions SHALL never be silently applied to a current occurrence. Existing-audio listening decisions SHALL retain their current strict source, audio and evidence bindings.

#### Scenario: Batch review remains usable with approval pending
- **WHEN** an operator submits several validated reviews while some other blockers remain and the active script awaits approval
- **THEN** all submitted reviews save together, the remaining blockers can still be reviewed, editorial approval state stays as it was, and the generation gate remains closed until approval

#### Scenario: Reapproval retains prior valid decisions
- **WHEN** older “point” reviews and new phrase groupings exist and the operator reapproves unchanged content or approves a revision with unrelated edits
- **THEN** compatible reviews remain resolved after reload and restart, including uniquely identified occurrences whose offsets moved
- **AND** generation binds them to the new current approval while retaining the original decision records

#### Scenario: Changed or duplicated source needs targeted recovery
- **WHEN** an edit changes a reviewed phrase or its meaning, removes its occurrence, or makes old-to-new ownership ambiguous
- **THEN** the service reports the affected items separately and preserves unrelated valid reviews

#### Scenario: Batch conflicts and retries preserve history
- **WHEN** a source or revision changes, a batch includes an invalid item, or the write fails before commit
- **THEN** none of that batch is partially applied, prior decisions remain recoverable, and reload exposes the authoritative state
- **AND** retry after an already committed save preserves a single committed set and cannot resurrect a revoked or superseded decision
