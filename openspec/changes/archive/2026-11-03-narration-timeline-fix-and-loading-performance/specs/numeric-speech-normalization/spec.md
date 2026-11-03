## MODIFIED Requirements

### Requirement: Pronunciation choices are semantic and source bound
The system SHALL expose read/set/revoke operations with expected revision and exact expression/source binding. Set SHALL distinguish new-synthesis intent from existing-audio listening confirmation and accept only supported readings or custom spoken text validated to the same numeric semantics. Existing-audio confirmation SHALL require an available current bounded preview and explicit listening confirmation. Persisted plans/choices/history SHALL be atomic, revisioned and preserved across restart. Changing or revoking a choice SHALL invalidate dependent authority without silently changing script approval, existing audio, raw recognition or cut decisions.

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
