## Context

Current numeric matching handles a small reviewed English digit/word family, while acoustic references require letters. Algorithm-3 caption units deliberately preserve some numeric display forms. The old proposal selected a spoken counterpart only when the script or recognition already provided one; `12`/`12` and `1989`/`1989` remained blocked. This revision supersedes that restriction and the old requirement to rewrite a script to repair pronunciation.

The existing narration service sends `segment.text` to its provider; a new speech plan must keep that approved display text separate from the provider's exact spoken request. Reconciliation v1/v2 and current algorithm-3 consumers, raw alignment and original measured support remain compatibility constraints. The [numeric issue](../../../../planning/issues/2026-10-27-numeric-acoustic-reference-blocker.md) establishes the historical regression, not proof of this design.

## Goals / Non-Goals

**Goals:** support digit-written narration and existing recordings across common numeric families; establish speech wording once and reuse it; preserve script/caption display, numeric meaning and measured source support; offer reachable pronunciation recovery; maintain explicit versions, provenance and safe audio cuts.

**Non-Goals:** arbitrary-language number reading; unrestricted text substitution; guessing what historical audio actually said; manual cut authorization; inventing internal timestamps; changing acoustic cut thresholds; implicit downloads/TTS/recognition during timeline generation; mutating historical WAVs, raw alignment or approved packages. Unsupported notation remains explicit, not silently stripped.

## Decisions

### 1. One semantic parser and reading policy

Create a pure shared numeric speech module alongside the existing lexical authority. The lexical matcher delegates numeric interpretation to it rather than maintaining a competing grammar. Input includes full original text, exact ranges and explicit English policy/version; output contains expression identity, semantic kind/value/unit, original character/token ranges, a finite ordered set of readings, default/selection reason or a typed unsupported/choice-required result. Parse longest complete expressions before tokenization; preserve sign, decimal precision, ordinal suffix, currency, percent, date and leading-zero information. Avoid floating-point value comparison: use decimal digit strings/integer arithmetic and explicit scale.

Initial policy is documented English (en-US conventions for decimal point and calendar rendering); it never uses workstation locale. Cardinal rendering supports absolute integer values through 999,999,999,999; decimals support up to six fractional digits and retain trailing zero pronunciation. Numeric notation is limited to 64 UTF-16 code units; complete English spoken expressions, candidate readings and custom readings are limited to 512 UTF-16 code units on either correspondence side. Beyond these limits or eight candidate readings, return bounded unsupported recovery without splitting or accepting a prefix of the expression. Full segment text remains under existing narration request limits. No scientific notation, automatic fraction reading or arbitrary alphanumeric identifier interpretation in this delivery.

| Expression family | Policy and examples | Ambiguity behavior |
|---|---|---|
| Cardinals/quantities | `0`, `12 years old`, `10000`, `1250000` → zero, twelve years old, ten thousand, one million two hundred fifty thousand | New narration uses the documented cardinal default unless a more specific expression kind or explicit choice applies |
| Ordinals | `21st century`, `100th` → twenty first century, one hundredth | Reject invalid suffixes; cardinal and ordinal are distinct meanings |
| Years | Explicit year cue/context or year choice for four-digit 1000–2099; `in 1989` → in nineteen eighty nine; `1905` → nineteen oh five; 2000/2010 variants are enumerated | Preserve quantity interpretation in quantity/unit contexts. Unmarked `1989` has a visible cardinal default for new synthesis and selectable year reading; historical audio never inherits that default as fact |
| Signed decimals | `-12.50`, `+1.2` → minus twelve point five zero, plus one point two | Retain sign and every fractional digit; decimal point policy is explicit |
| Percentages | `12.5%` → twelve point five percent | Percent is part of meaning; never match the bare quantity as equivalent |
| Money | ISO USD/EUR/GBP/JPY with valid minor-unit precision; `$12.50`, `£12`, `€12`; dollars/euros/pounds/yen and reviewed minor-unit wording | Bare `$` or `¥` requires currency selection unless an explicit stored currency context resolves it; never infer currency from OS locale. JPY fractional amounts require recovery |
| Dates | Valid ISO `1989-06-04` → June fourth nineteen eighty nine; written month dates are preserved/parsed | Slash dates such as `03/04/1989` require month/day versus day/month choice; reject impossible calendar dates rather than normalizing them |
| Digit sequences | Leading-zero `007` → zero zero seven; explicit digit mode for `1989` → one nine eight nine | Sequence mode is distinct from quantity mode; generic mixed identifiers such as `A12` need explicit supported segmentation or unsupported-content recovery |

Expose a preview of the chosen spoken form and alternatives. Deterministic defaults establish what future synthesis will be requested to say, not what a person intended or an existing recording said. Currency/date interpretation choices must be explicit before generating new audio. A custom entered reading must parse back to the same expression kind/value/unit/date/sequence under the shared authority; it is not an arbitrary pronunciation or numeric-value override. Invalid custom forms are rejected with supported alternatives. Each future family extends this one versioned policy with positive/negative examples.

### 2. A speech plan precedes new synthesis

Use a versioned project-local `artifacts/narration/numeric-speech.json` document for plans, pending requests, choice revisions and historical decisions. Each plan binds script approval/hash, section and original ranges, policy identity, selected readings and a content hash of the exact composed `spokenText`. Keep narration `segment.text` and editorial/storyboard/caption text as approved display text. All unchanged surrounding words must remain byte-equivalent in the speech plan; only the numeric ranges are expanded. Source-map each expansion back to the original expression.

Before generating the requested audio batch/segment, resolve all requested numeric readings. If a required choice is absent, return `numeric-pronunciation-required` before provider execution for that batch, expose the choices in the stage and retain previous audio. Otherwise call the selected provider with `spokenText` and persist its exact request/plan hash alongside independently verified audio hash and provider/model/voice provenance. Activation must not advertise audio with a different/missing speech-plan binding; follow existing atomic promotion, source recheck, history and recovery conventions. TTS request provenance records intent, not proof the engine actually spoke it; subsequent recognition/acoustic checks still run.

A changed pre-synthesis choice makes the old speech plan/narration stale for new production. Require explicit segment generation, then normal timing/export/timeline/package regeneration; do not silently rewrite an audio-bound plan or call TTS on save. Unchanged segments are retained under current service rules. Plans can be prepared/read without invoking models. A policy update does not reinterpret saved audio provenance on read.

### 3. Existing recordings get evidence-based resolution and in-app choice

Resolution precedence for current source-bound groups: (a) a current explicit existing-audio pronunciation choice; (b) exact saved TTS speech-plan provenance; (c) a uniquely validated approved/recognized spelled-out counterpart; (d) bounded reading-candidate evaluation against unchanged audio; (e) pronunciation-required review. Conflicting current authorities or mismatching recognition are blockers, never silently overridden by precedence. New-audio pending choices do not masquerade as retrospective listening confirmation.

For digit-only historical audio, generate complete candidate readings from the shared expression semantics. Keep the candidate list capped at eight, including relevant cardinal/year/digit alternatives where permitted. Evaluate them using the pinned independent worker, original complete group support and bounded contexts. A default or top score alone is not proof of wording: require an explicit versioned lexical-disambiguation policy with absolute support, separation from competing candidates, crop agreement and adversarial negative examples. Evaluate and freeze those numeric limits before enabling automatic historical selection; do not change existing cut-confidence/PCM limits. If the current model cannot reliably distinguish a candidate family, keep that family review-required while still supporting it via user confirmation. This is an empirical gate, not permission for an unbounded model search or new recognition/TTS fallback.

For unresolved readings, the Narration view shows the expression, segment, surrounding display text, candidate spoken forms and a contained bounded audio preview. The user listens, selects a candidate or enters a validated equivalent reading, and explicitly confirms that the recording uses it. Save a separate retrospective choice bound to current script range/hash, audio hash, raw alignment hash, original IDs/support, policy and expected revision. Saving never changes source audio, script approval, raw recognition or historical synthesis provenance. It invalidates relevant numeric resolution/correction/caption/timeline/package authority; cached source-caption refresh may rebuild affected display correspondence without ASR/TTS. The response identifies the actual next prerequisite, not a blanket instruction to regenerate narration.

If the audio actually says a different number/unit/sign/date, pronunciation selection cannot cure it. Direct the user to ordinary content correction/segment regeneration. If supported readings remain acoustically insufficient for a safe cut, retain the actual acoustic blocker. Manual pronunciation confirmation establishes reference wording only and never authorizes an insertion point or fabricates confidence.

### 4. Typed operations, persistence and reachable presentation

Expose a numeric speech service with `readNumericSpeech`, `setNumericPronunciation` and `revokeNumericPronunciation`, plus `readNumericPronunciationPreview` for existing audio. Read returns plans, expressions, readings, current/draft/stale/revoked choices, revision, capability/recovery and readiness. Set/revoke require expected document revision and expression/source binding; set carries mode `new-synthesis` or `existing-audio`, reading ID or validated custom text, currency/date/sequence interpretation when needed, and explicit listening confirmation for existing-audio mode. The server validates semantic eligibility and all current hashes before committing. No client-supplied path, timestamp or cut is accepted.

Use GET/POST/DELETE `/api/projects/:projectId/narration/numeric-speech` with typed expression IDs in mutation payloads (DELETE uses the client/server's supported typed request convention), and GET `/api/projects/:projectId/narration/numeric-speech/preview?expressionId=...&binding=...` for bounded audio. Implementation must settle exact transport conventions in the contract tests before wiring. Commands/public exports expose the same operations; normal startup constructs/injects the real service. No route returns an apparent success when an adapter is absent.

Contain preview reads to current registered source WAVs, server-derived ranges and source hash, with bounded response length, browser-playable PCM WAV, cancellation, missing-source and stale-binding failures. Use existing media/containment helpers and PCM slicing; this numeric preview is implemented here, not deferred to sibling boundary review. It does not expose a general audio/file server. Allow empty/absent support to produce a specific preview-unavailable state without inventing a range or permitting blind existing-audio confirmation.

Persist atomic revisioned updates under existing project mutation/locking conventions; check source freshness again at commit and handle concurrency, crash recovery, revoke and restart. Use immutable decision history with a selected current revision, actor/time/provenance, plan/audio bindings and revocation reason. Revocation does not delete historical evidence. Never apply a saved choice by text value alone: repeated `1989` occurrences have separate exact identities. Unsupported schema/policy versions get explicit recovery and read-only history, not auto-migration.

Mount these controls in Narration both before audio generation and after numeric/timeline failure. Keep script/caption display visible alongside spoken preview. Offer keyboard/narrow-layout accessible selection, custom validation, draft versus saved state, save/revoke, explicit generation and correct next action. Stage and workflow projections distinguish missing pronunciation, runtime setup, invalid semantic correspondence, stale choice and evaluated unsafe cut. Obsolete project/read/action responses must not overwrite current choices or previews. Only show script editing as recovery for unsupported content or actual meaning/speech errors, not routine `12`/`12` or year pronunciation.

### 5. Reconciliation and acoustic consumers share complete groups

Extend the existing lexical authority to consume normalized complete-expression semantics and approved-range speech mapping. Support display digits versus spoken words in both directions for all delivered families; guard signs, percent/currency units, date ordering, digit sequences and ordinal meaning. Existing legacy readers retain their recorded semantics; explicit refresh produces a new versioned correction result where needed. A saved choice cannot excuse `12` versus `13` or override an original measured lexical disagreement.

Keep caption display formatting and the current reconciliation representation policy. Do not expand captions into speech text solely for the model. Many spoken words may map to a single numeric display expression, or one recognized unit to several spoken reference words; preserve all original IDs, outer support and indivisibility. No internal timestamp or scene cut is invented. Recognition-only removals remain represented acoustically. Preserve anchored nonnumeric corrections and algorithm-3 missing-article behavior under their existing constraints.

A typed acoustic reference-group resolver consumes the shared numeric result plus validated effective-unit ranges/raw support and emits model-compatible references with provenance and exact ownership. Both crop construction and expected-endpoint lookup use the same groups. Accent decomposition and model alphabet validation remain shared. Return typed source-specific unsupported/choice-required failures, not a catch-all first-boundary `unsafe-scene-boundary`; include scene/side only when actually established. Global context validation remains conservative; boundary-local cropping refactors are separate scope.

### 6. Version all production authority and coordinate ownership

Bind normalization policy, plan/choice revision, selected text/provenance, expression semantics/ranges, source mapping and original group ownership into numeric resolution and acoustic evidence/context hashes. Include relevant authority in source correction validation and current narration/timeline/pacing readiness, so already-ready plans cannot bypass a changed pronunciation. Missing old provenance is a legacy mode with current-audio recovery, not proof audio is invalid or permission to synthesize automatically. Pause-only tuning can reuse compatible evidence. Choose exact schema/algorithm increments in task 1.1 before new writes.

Keep the complete reference authority in TypeScript contexts, context hashes and validated durable evidence. Worker requests project those contexts to their existing boundary/crop/reference/range fields, omitting the repeated full `referenceAuthority` snapshot, which the Python worker does not consume. This preserves the existing worker protocol and 4 MiB request limit without duplicating every source group at every boundary. Task 5.2 found this duplication blocked the real six-WAV source; the user approved this bounded transport correction as task 5.7 before 5.3. Evidence validation still recomputes full current authority, including changes after worker execution.

Within one synchronous evidence validation, reuse that fully recomputed authority for all expected endpoint reference lookups. Re-resolving the entire source for every endpoint/crop repeats original-group hashing and does not strengthen the same snapshot checks. The public reference resolver, validation conditions, context hash checks and persisted compatibility remain unchanged.

Historical WAVs, raw timing, choices, old plans and approved packages remain inspectable under recorded policy. Explicit generation/refresh creates successors. A changed existing-audio choice preserves the WAV while invalidating bound downstream authority; a changed new-synthesis plan requires explicit audio regeneration. Reject tampered/unknown versions and conflicting source revisions without partial publication.

This change owns numeric normalization, narration plans, pronunciation decisions/previews and reference integration. `improve-acoustic-boundary-recovery` consumes these identities for its contextual/explicit cut review and retains ownership of cut candidates, cut confirmations/revocations and confidence calibration for difficult boundaries. Its general encoder/presentation tasks must consume this policy rather than introduce a second numeric grammar. The completed algorithm-3 caption implementation is tested as current compatibility alongside legacy paths; no formal dependency on its unarchived proposal is introduced. Rebase overlapping full requirement deltas before archive.

## Risks / Trade-offs

- [A default reading differs from user intent] → visible spoken preview and explicit choices for ambiguous semantics before new synthesis; historical recordings require evidence or listening confirmation.
- [CTC forced alignment scores the wrong reading highly] → family-specific evaluated lexical-disambiguation gate, competing readings/negative audio and manual review when unproven; cut safety remains independent.
- [Normalization changes meaning] → complete-expression parsing, exact value/unit/sign/date/sequence validation and no arbitrary custom replacement.
- [Caption grouping fabricates word timing] → original measured support remains indivisible with all original IDs and outer bounds.
- [Pronunciation changes leave apparently current outputs] → versioned source-bound plans/decisions and readiness checks through caption publication, timeline and package preparation; test before generation shortcuts.
- [New persistence or preview leaks/races] → containment, bounded registered-audio ranges, revisions, commit-time source checks, cancellation and fault/restart tests.
- [Scope exceeds a local adapter patch] → three explicit phases: shared policy, producer/recovery integration, then independent real-runtime acceptance; no new model/provider required.

## Approved measured-piece refinement (task 5.5)

The real application probe found intact original phrase text `12.5%` with
measured pieces `12`, `.5`, `%`. User approval (2026-10-31: “ok do that”)
authorizes exact original phrase-to-piece mapping, not a relaxed numeric grammar.
`projectMeasuredNumericText` derives numeric-only separator joins after complete
ordered original phrase coverage, and remaps expression token ranges to original
measured lexical-piece indices. Current caption support includes standalone
numeric symbols in the same indivisible original group.

The acoustic input carries optional `measuredPhrases` proof (phraseId, original
text, ordered sourceWordIds) only for joined phrases. Both reference consumers
recompute/validate it against original source words; current group/source hashes
bind the proof. Existing nonsplit inputs retain their bindings. Split inputs had
no valid successful authority under the previous implementation, so this adds no
persisted schema/policy/algorithm migration. Raw phrase hashes already bind all
original text/measurements; source readers rederive rather than trust a cached
projection. Saved plans cannot override a conflicting or missing source symbol.
Full contract: [inventory](contract-inventory.md#approved-measured-piece-contract--task-55).
No worker payload, plan/choice format, model or cut-safety policy changes.

## Migration Plan

Task 5.6's approved [scene-piece contract](task-56-scene-piece-proposal.md)
extends the same original numeric phrase/piece proof to semantic scene matching.
Only source-proved complete numeric groups may contain otherwise nonlexical
pieces; all IDs, original outer support and unconditional timing/provenance
checks remain. Missing symbols/stale effective claims block, and downstream
complete-thought/acoustic/PCM checks still decide cut safety. No version change
or grammar relaxation is introduced. Default startup decision IDs are unique
across restart; previously saved IDs/history are preserved without migration.

Deploy legacy-aware readers before new plan/choice writes. Existing recordings remain intact and acquire separate current-audio resolution on explicit generation/review; never backfill fictional TTS provenance. New generation writes audio-bound speech plans. Refresh cached captions if numeric mapping changes, regenerate production successors and prepare/approve a new package through normal workflows. Policy updates stale affected authority without rewriting history. Rollback keeps newer artifacts inspectable as unsupported history; old consumers cannot authorize new versions by dropping their provenance fields.

## Open Questions

No user decision blocks revised planning. Task 1.1 fixes concrete version/transport contracts before writes. Task 2.7 must establish and document lexical-disambiguation thresholds and which candidate families qualify automatically using actual pinned-worker evidence; unsupported automatic families remain fully reachable through pronunciation review, not an ownerless deferral. The support matrix and all manual recovery paths are required scope.
