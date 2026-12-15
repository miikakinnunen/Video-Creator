# Numeric Speech Normalization

## Purpose

Resolve numeric display text into source-bound English speech plans and pronunciation decisions shared by narration, captions and acoustic verification, while preserving numeric meaning, original audio and measured support.

## Requirements

### Requirement: Numeric speech has one shared contextual authority
The system SHALL parse complete numeric expressions under one explicit versioned English policy shared by synthesis planning, lexical correspondence and acoustic reference resolution. It SHALL retain exact original ranges, expression kind, exact value/sign/scale/unit/date/sequence identity, ordered bounded readings and selection provenance. It SHALL support signed cardinal integers through absolute 999999999999, valid ordinals, four-digit year readings 1000–2099, decimals with up to six fractional digits, percentages, USD/EUR/GBP/JPY money with valid minor-unit precision, valid ISO/calendar dates and explicit digit sequences. It SHALL cap numeric notation at 64 UTF-16 code units, complete English spoken expressions/candidate/custom readings at 512 UTF-16 code units on either correspondence side, and candidate readings at eight. It SHALL reject oversized complete expressions without splitting or accepting a prefix. Original notation SHALL remain visible in script/captions; unsupported notation and ambiguous semantics SHALL be explicit recovery rather than stripped punctuation, guessed locale or changed numeric meaning.

#### Scenario: An explicit decade matches its complete spoken form
- **WHEN** an explicit decade such as `1960s` or `mid-1980s` is compared with “nineteen sixties” or “mid nineteen eighties”
- **THEN** the system compares the complete decade start year and any early, mid or late qualifier without inferring a century from shorthand or treating century-opening notation such as `1900s` as a specific decade

#### Scenario: A hyphenated number matches without losing its suffix
- **WHEN** a supported numeric prefix and lexical suffix occur in a compound such as `11-dimensional` or `20-minute`
- **THEN** equivalent spoken and digit forms match while the suffix must agree, the approved compound stays intact in captions and ordinal readings such as “twenty-second” retain ordinal meaning

#### Scenario: Reuse recorded evidence from before compound numeric parsing
- **WHEN** existing recorded audio has a verified older plan or pronunciation decision created before explicit decades or hyphenated numbers were parsed
- **THEN** historical records retain their original semantics and current reconciliation uses original measured evidence to establish any newly parsed expression missing from the older plan

#### Scenario: Spoken expansion preserves bounded large-number correspondence
- **WHEN** `999999999999` corresponds to its complete 124-character English reading
- **THEN** both correspondence directions accept that semantic expression, while notation over 64 UTF-16 code units and spoken expressions over 512 UTF-16 code units remain unsupported as complete ranges

#### Scenario: Common digit-only scripts have spoken readings
- **WHEN** new narration contains `12 years old`, `in 1989`, `21st century` and `12.5%`
- **THEN** the policy produces twelve years old, in nineteen eighty nine, twenty first century and twelve point five percent with source maps and documented selection reasons even if recognition would also return digits

#### Scenario: Quantities and years remain distinct
- **WHEN** new narration contains `1989 items` or an unmarked `1989`
- **THEN** quantity context uses cardinal reading, unmarked new synthesis exposes its documented cardinal default and selectable year/digit alternatives, and neither default is asserted as fact about existing audio

#### Scenario: Large quantities and signed precision
- **WHEN** supported input contains `10000`, `1250000`, `-12.50` or `+1.2`
- **THEN** output retains the exact quantity/sign/decimal precision and does not round values or drop the spoken trailing zero

#### Scenario: Ambiguous currencies and dates need interpretation
- **WHEN** no currency context resolves `$12.50` or no date interpretation resolves `03/04/1989`
- **THEN** new synthesis requests an explicit currency/date choice before TTS while retaining the script notation and exact expression identity

#### Scenario: Calendar and numeric semantics remain protected
- **WHEN** an expression has an impossible date, invalid ordinal suffix, excessive precision/range, scientific notation, unsupported fraction or unsegmented alphanumeric identifier
- **THEN** the parser returns precise unsupported recovery and never treats a stripped numeric fragment as the whole expression

#### Scenario: Leading zeros preserve digit meaning
- **WHEN** `007` is parsed as a digit sequence
- **THEN** its reading is zero zero seven and it is not silently equated with the quantity seven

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

### Requirement: Existing audio resolves pronunciation without forced resynthesis
The system SHALL prefer compatible current listening-confirmed choices, saved audio-bound speech plans or uniquely validated approved/recognized spoken counterparts. Conflicting authorities or numeric meaning SHALL block. Without established speech, it SHALL evaluate at most eight equivalent readings using the pinned independent worker and original bounded audio support under a versioned empirically evaluated lexical-disambiguation policy. A default, highest score or successful forced alignment alone SHALL NOT prove pronunciation. Unsupported automatic families, insufficient evidence and ambiguity SHALL expose pronunciation review; they SHALL NOT force a script rewrite or implicit synthesis/recognition.

#### Scenario: Both sides contain 12 or a year
- **WHEN** current existing script and recognition both contain `12` or `1989` without saved speech provenance
- **THEN** resolution evaluates supported complete readings or requests a source-bound listening choice rather than rejecting digits solely because no side spells them out

#### Scenario: Existing evidence establishes a reading
- **WHEN** validated counterpart evidence establishes nineteen eighty nine or a current saved speech plan contains that reading for the bound audio
- **THEN** all consumers use that reading without model candidate search or source regeneration

#### Scenario: Model does not distinguish readings safely
- **WHEN** competing year/cardinal/digit candidates remain plausible or a family lacks a verified automatic acceptance policy
- **THEN** automatic selection remains disabled for that family and the same application exposes listen/select/enter/confirm recovery

#### Scenario: Numeric meaning actually differs
- **WHEN** approved twelve corresponds to measured thirteen, a different sign/unit/date or a conflicting established spoken reading
- **THEN** pronunciation selection cannot manufacture agreement and ordinary content/alignment recovery remains required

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

### Requirement: Pronunciation previews are bounded and contained
The system SHALL derive browser-playable audio previews from registered current source WAVs and server-owned original expression support, with path containment, hash/binding checks, bounded ranges/response sizes and cancellation. Client paths/timestamps SHALL NOT select audio. Missing or stale support SHALL yield explicit preview-unavailable recovery and SHALL NOT authorize blind existing-audio confirmation.

#### Scenario: Preview a current expression
- **WHEN** the caller requests a preview for a current expression identity and binding
- **THEN** only the bounded server-derived source interval is returned with current identity metadata and no arbitrary file access

#### Scenario: Source replaced or preview unavailable
- **WHEN** preview media/support is absent, out of bounds, changed or cancelled
- **THEN** the request fails with actionable recovery without synthesizing audio, inventing timing or saving listening confirmation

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
