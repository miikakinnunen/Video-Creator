## MODIFIED Requirements

### Requirement: New narration binds an exact numeric speech plan
The system SHALL resolve numeric choices before executing requested synthesis and SHALL compose spoken text using only mapped numeric or source-bound reviewed ranges while retaining approved display text and unchanged surrounding words. Required unresolved semantic choices and rejected ranges without valid recovery SHALL block the requested synthesis batch before provider execution. Verified narration SHALL persist the exact provider request text/plan hash, policy, approved script binding, reading choices, reviewed-range policy and decisions, and verified audio/provider identity as immutable provenance. That provenance SHALL record synthesis intent rather than waive subsequent speech validation.

#### Scenario: Generate narration without depending on recognition spelling
- **WHEN** a requested segment contains supported `12`, `1989` and `12.5%` with resolved readings
- **THEN** the provider receives spelled-out speech text, the plan is bound to the verified audio and original display expressions remain available for captioning

#### Scenario: Choice changes before or after synthesis
- **WHEN** an operator changes a new-synthesis reading after an audio-bound plan exists
- **THEN** the old plan/audio remain historical, current narration readiness requests explicit affected-segment regeneration and saving alone invokes neither TTS nor recognition

#### Scenario: Partial activation or concurrent source change
- **WHEN** plan/audio promotion fails or script/choice binding changes before commit
- **THEN** no mismatched plan/audio becomes current and prior valid history survives restart with actionable recovery

#### Scenario: Recover a false positive without changing the provider text
- **WHEN** an operator saves **Use wording as written** for the approved verb `point` in “Shadows point in different directions” and explicitly generates narration
- **THEN** the provider receives the original range unchanged, the verified plan identifies that occurrence and its matching policy, and other unresolved ranges still block the requested batch

#### Scenario: Bind a reviewed spoken rendering to the recording
- **WHEN** an eligible unsupported phrase receives a validated spoken rendering and the operator explicitly generates audio
- **THEN** the provider receives the exact saved spoken text for that range with surrounding planned speech intact, and the audio-bound plan retains both the approved display span and its effective spoken span

### Requirement: Pronunciation choices are semantic and source bound
The system SHALL expose read/set/revoke operations with expected revision and exact expression/source binding. Set SHALL distinguish new-synthesis intent from existing-audio listening confirmation. The existing numeric-reading actions SHALL accept only supported readings or custom spoken text validated to the same numeric semantics. For new synthesis, set SHALL also support **Use wording as written** and **Set spoken wording** on an eligible rejected range without an available interpretation. An unchanged decision SHALL preserve the full range. Custom wording SHALL be nonempty and bounded and SHALL be validated against exact lexical or independently established complete constituent equivalence. Neither decision SHALL bypass an available required interpretation, change identifiable numeric meaning or accept an unsupported range with unresolved semantics and no safe unchanged comparison. Existing-audio confirmation SHALL require an available current bounded preview and explicit listening confirmation. Persisted plans/choices/history SHALL be atomic, revisioned and preserved across restart. Changing or revoking a choice SHALL invalidate dependent authority without silently changing script approval, existing audio, raw recognition or cut decisions.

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
- **WHEN** the same source text appears twice, the current approval or range changes, or a stale editor attempts to overwrite a newer revision
- **THEN** a current decision applies only to its bound occurrence and a stale mutation reports actionable reload or review without applying elsewhere
