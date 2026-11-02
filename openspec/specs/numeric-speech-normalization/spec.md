# Numeric Speech Normalization

## Purpose

Resolve numeric display text into source-bound English speech plans and pronunciation decisions shared by narration, captions and acoustic verification, while preserving numeric meaning, original audio and measured support.

## Requirements

### Requirement: Numeric speech has one shared contextual authority
The system SHALL parse complete numeric expressions under one explicit versioned English policy shared by synthesis planning, lexical correspondence and acoustic reference resolution. It SHALL retain exact original ranges, expression kind, exact value/sign/scale/unit/date/sequence identity, ordered bounded readings and selection provenance. It SHALL support signed cardinal integers through absolute 999999999999, valid ordinals, four-digit year readings 1000–2099, decimals with up to six fractional digits, percentages, USD/EUR/GBP/JPY money with valid minor-unit precision, valid ISO/calendar dates and explicit digit sequences. It SHALL cap numeric notation at 64 UTF-16 code units, complete English spoken expressions/candidate/custom readings at 512 UTF-16 code units on either correspondence side, and candidate readings at eight. It SHALL reject oversized complete expressions without splitting or accepting a prefix. Original notation SHALL remain visible in script/captions; unsupported notation and ambiguous semantics SHALL be explicit recovery rather than stripped punctuation, guessed locale or changed numeric meaning.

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
The system SHALL resolve numeric choices before executing requested synthesis and SHALL compose spoken text by replacing only mapped numeric ranges while retaining approved display text and unchanged surrounding words. Required unresolved semantic choices SHALL block the requested synthesis batch before provider execution. Verified narration SHALL persist the exact provider request text/plan hash, policy, approved script binding, reading choices and verified audio/provider identity as immutable provenance. That provenance SHALL record synthesis intent rather than waive subsequent speech validation.

#### Scenario: Generate narration without depending on recognition spelling
- **WHEN** a requested segment contains supported `12`, `1989` and `12.5%` with resolved readings
- **THEN** the provider receives spelled-out speech text, the plan is bound to the verified audio and original display expressions remain available for captioning

#### Scenario: Choice changes before or after synthesis
- **WHEN** an operator changes a new-synthesis reading after an audio-bound plan exists
- **THEN** the old plan/audio remain historical, current narration readiness requests explicit affected-segment regeneration and saving alone invokes neither TTS nor recognition

#### Scenario: Partial activation or concurrent source change
- **WHEN** plan/audio promotion fails or script/choice binding changes before commit
- **THEN** no mismatched plan/audio becomes current and prior valid history survives restart with actionable recovery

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

### Requirement: Pronunciation previews are bounded and contained
The system SHALL derive browser-playable audio previews from registered current source WAVs and server-owned original expression support, with path containment, hash/binding checks, bounded ranges/response sizes and cancellation. Client paths/timestamps SHALL NOT select audio. Missing or stale support SHALL yield explicit preview-unavailable recovery and SHALL NOT authorize blind existing-audio confirmation.

#### Scenario: Preview a current expression
- **WHEN** the caller requests a preview for a current expression identity and binding
- **THEN** only the bounded server-derived source interval is returned with current identity metadata and no arbitrary file access

#### Scenario: Source replaced or preview unavailable
- **WHEN** preview media/support is absent, out of bounds, changed or cancelled
- **THEN** the request fails with actionable recovery without synthesizing audio, inventing timing or saving listening confirmation
