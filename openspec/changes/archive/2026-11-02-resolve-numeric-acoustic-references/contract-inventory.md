# Numeric speech contract inventory

## Approved scene-piece consumer contract — task 5.6

2026-10-31: user **“Approve this approach”** approves the complete
[scene-piece proposal](task-56-scene-piece-proposal.md). Existing public
`matchSceneSpeechBoundaries(ProductionTimelineCurrentInputs)` and
`matched | blocked` results remain. Current numeric reconciliation validates
original phrase/piece coverage and complete effective group IDs/outer support
before accepting nonlexical numeric pieces. Missing/tampered original symbols
or copied stale group claims block. All original timing/identity/provenance,
legacy behavior, indivisibility, complete-thought, acoustic and PCM checks stay.
No schema/policy/dependency change; no internal timing or cut authorization.
Startup also now uses restart-unique opaque `local-shell-<UUID>` IDs by default;
explicit ID injection and all existing persisted IDs/history remain unchanged.

Task 1.1 design output, 2026-10-27. These are implementation contracts, not
claims that the new formats or runtime operations already exist.

## Approved phase boundary

The user approved Phase 1, Sections 1–2, on 2026-10-27 after reviewing the
pure parser/reading authority, shared reference groups, separate speech plans,
injected candidate evaluation and boundary-only staging. Tests belong in
`tests/32_resolve-numeric-acoustic-references/`. Phase 2 owns persistence,
startup, transports, mounted controls and production freshness integration;
Phase 3 owns independent runtime acceptance. Build check: `npm run build`.

## Existing public surfaces and consumers

| Surface | Current behavior and required extension | Owner |
|---|---|---|
| `src/shared/speech-lexical-equivalence.ts`: `pacingLexicalTokens`, `isSpeechNumericToken`, `matchPacingLexicalUnits` | Owns reviewed correspondence, protected edges and indivisible measured units. Existing numeric grammar is bounded to four digits and cannot retain complete signed/unit/date semantics. Delegate new numeric semantics to one shared module; do not silently change recorded legacy reconciliation. | 2.1, 2.3, 3.6 |
| `src/narration/script-word-reconciliation.ts`: `reconcileScriptSpeechTiming`, `resolveReconciledSpeechTiming` | Generation selects algorithm 3; reads recompute algorithms 1/2/3 and compare complete timing hashes. Freeze legacy interpretation before sharing new grammar; explicit refresh alone selects new authority. | 2.3, 3.1, 3.6 |
| `src/narration/script-word-reconciliation-v3.ts`, `anchored-caption-correspondence.ts` | Effective caption units retain approved ranges, original IDs, outer support and replacement/removal provenance. Numeric display can remain `12` even when approved text said twelve. Missing-article bundles and recognition-only removals remain indivisible. | 2.2–2.4, 3.6 |
| `src/narration/index.ts`, `speech-timing.ts`, `narration-state.ts` | Narration schema 2, timing schema 1; reconciliation schema 1/algorithms 1–2 and schema 2/algorithm 3. Timing hash includes reconciliation; raw identity must be calculated from reusable raw timing, not a corrected successor. Narration meaningful hashing excludes transient timestamps/history. | 3.1, 3.5–3.6 |
| `src/narration/narration-subtitle-service.ts`: `generateNarration`, `generateSegment` | Selected segments are sent to `provider.generateSegment` with `text: segment.text`; no numeric batch preflight or exact speech-plan provenance exists. Providers can promote audio before final state persistence; multi-file numeric atomicity must be implemented, not assumed. | 3.4–3.5 |
| `src/narration/production-speech-timing-service.ts`: generation/readiness | Injected alignment and verified audio hashes establish raw timing; `reuse-current` caption refresh must use source-bound numeric correspondence without recognition/TTS. | 3.6 |
| `src/timeline/effective-caption-support.ts` | Accepts only schema-2/algorithm-3 proof and compares explicit versus recorded effective units. Must dispatch the new envelope without weakening old coverage checks. | 2.3, 3.1 |
| `src/timeline/speech-edge-contexts.ts`: `createSpeechEdgeContexts` | Current effective and legacy paths independently derive references from caption/approved tokens; letters-only check rejects digits. Retains removed recognized speech and checks complete support at boundaries. Consume resolved groups before cropping. | 2.2–2.4 |
| `src/timeline/scene-acoustic-boundaries.ts`: `sceneSpeechEdgeReference`, binding/evidence validation | Expected reference is derived independently from caption text. Replace the duplicated mapping with the same resolved-group authority as requests; bind selected wording/provenance/policy and exact support. Preserve all cut limits. | 2.2–2.4, 3.1 |
| `src/timeline/acoustic-reference.ts`: `englishAcousticReference` | NFKD, combining-mark removal, uppercase. Keep one shared alphabet normalization for both consumers; numbers need semantic resolution before encoding. | 2.2 |
| `src/timeline/scene-speech-edge-provider.ts` and pinned Python worker | Lazily verifies pinned model/runtime and emits schema-1/algorithm-2 evidence. Candidate lexical evaluation needs a distinct result/policy; successful forced alignment alone does not establish a reading. | 2.7, 3.1, 4.4, 5.3 |
| `src/timeline/timeline-input-reader.ts`, `production-timeline-runtime.ts` | Compose validated narration/timing/caption identities; no numeric authority input exists. Add explicit bound authority rather than reading choice storage from pure consumers. | 3.1–3.2 |
| `src/timeline/scene-speech-boundaries.ts`, `scene-pacing-planner.ts`, `pacing-validation.ts` | Match approved thoughts and validate persisted source ownership, evidence and current policy. Current schema/algorithm 2 must not accept new authority by dropping its fields. | 2.3, 3.1–3.2 |
| `src/timeline/production-timeline-service.ts`, `paced-timeline-generation.ts`, `pacing-successor-publication.ts` | Readiness, cached evidence and coordinated media/caption/timeline publication must recheck numeric authority before ready/reuse shortcuts and before commit. Pause-only changes may reuse compatible evidence. | 3.2, 5.1 |
| `src/timeline/pacing-captions.ts`, `paced-effective-captions.ts`, `paced-unit-timing.ts` and `src/narration/source-caption-publication.ts` | Propagate validated correspondence and source/publication hashes; never fabricate internal measured boundaries for expanded words. Source-caption partial-file rename is not a full plan/audio transaction. | 3.2, 3.5–3.6 |
| `src/render-package/render-package-input-reader.ts`, `pacing-package-inputs.ts`, `pacing-package-placement.ts` | Consume current upstream identity, mapped caption bytes and actual paced-composition inspection. Preserve frozen historical package bytes while rejecting stale current preparation/render inputs. | 3.2, 4.2, 5.1 |
| `src/backend/start.ts`, `server.ts`, `workflow-projection.ts`, `workflow-summaries.ts` | Construct real services, expose routes and compose stage/next-action state. Numeric diagnostics need actual expression/segment ownership; scene/side only when established. | 4.1–4.2, 4.7 |
| `src/entrypoint/narration-command.ts`, `timeline-command.ts`, `src/frontend/api-client.ts`, `src/shared/index.ts`, Narration view | Commands/DTOs/client/mounted controls must reach all four numeric operations. Client helper currently supports only GET/POST and always parses JSON; DELETE and binary preview need explicit support. | 4.2–4.7 |

## Phase 1 pure interfaces

Names below are the planned public boundary; implementation bodies remain private.

- `parseNumericSpeech(text, options)` returns versioned expressions in original
  UTF-16 half-open character ranges and lexical token ranges. Each expression
  carries a stable source-bound ID, original text, exact semantic identity,
  bounded readings and selection/recovery. IDs include occurrence/range and
  source identity, never just numeric value. Options explicitly identify English
  policy, context and supported interpretation choices; no environment locale.
- `composeNumericSpeechPlan(input)` returns `resolved` with exact `spokenText`,
  source maps, policy/choice identity and plan hash, or `blocked` with typed
  expression issues. Only numeric ranges change. This is pure planning, not an
  audio-provenance writer. `validateNumericReading` verifies custom words against
  complete original meaning and eligible interpretation, rather than arbitrary
  string substitution.
- `resolveAcousticReferenceGroups(input)` returns `resolved` with complete ordered
  groups plus authority hash, or `blocked` with actual-source issues. Inputs
  include approved display, immutable raw measured units, validated effective
  support and explicit optional plan/choice/candidate authority. Each group
  retains segment/expression/range identity, all source word/phrase IDs, native
  outer support, selected speech, model reference and provenance. Recognition-only
  removals participate. A group never acquires internal timing by word expansion.
- Candidate evaluation is injected at the model boundary; the pure resolver does
  not perform I/O. Candidate result identity binds the same audio/raw/support and
  policy. Plan, choice and counterpart conflicts block regardless of precedence.
  Default synthesis wording is never historical-audio evidence.

Numeric semantic identity uses decimal digit strings with explicit sign/scale,
ordinal/cardinal meaning, currency/unit, validated calendar date or digit sequence.
No float equivalence. Limits: 999999999999 absolute cardinal, six fractional
digits, 64 UTF-16 code units for numeric notation, 512 UTF-16 code units for
complete spoken expressions/candidate/custom readings on either correspondence
side, eight readings. The user approved these separate length limits on
2026-10-27; see [approval](evidence/phase-1.md#expression-limit-correction-approval).
Unsupported syntax remains a
complete expression error rather than a stripped supported fragment.

## Version allocation and frozen compatibility

These allocations reserve new formats before writes; they do not upgrade files
on read. Unknown versions are blocked/read-only history. Old policies must remain
independent of changes to the current shared numeric parser.

| Contract | Existing | New current contract |
|---|---|---|
| English numeric normalization | Small implicit grammar | `english-numeric-speech-v1`, explicit `en-US`; family/limit policy included in hashes |
| Acoustic reference groups | Implicit duplicated mapping | `numeric-acoustic-reference-v1`, including encoder identity and complete ownership |
| Candidate lexical policy | None | `numeric-lexical-candidates-v1`; no automatically eligible families until task 2.7 records real positive/competing/negative audio proof and absolute/separation/crop limits |
| Numeric document, plans, decisions | None | Document `schemaVersion: 1`; plan and decision `schemaVersion: 1`, monotonic document revision and immutable history; policy IDs independently version semantics |
| Narration state | Schema 2 (schema 1 migration reader exists) | Schema 3 for audio-bound speech-plan provenance; legacy remains readable without fabricated request text; new plan binding is a segment field, not a change to provider model metadata |
| Provider metadata | Schema 1 | Retain schema 1 for provider/model/voice identity; exact speech request belongs to the bound plan/provenance |
| Raw speech timing | Schema 1 | Retain schema 1 and raw words/confidence/endpoints; new authority resides in versioned reconciliation |
| Reconciliation | Schema 1/algorithms 1–2; schema 2/algorithm 3 | Schema 3/algorithm 4 adds numeric mapping/authority while retaining anchored support. Explicit refresh writes new authority; legacy recomputation uses frozen semantics |
| Acoustic edge evidence | Schema 1/algorithm 2 | Schema 2/algorithm 3 binds reference/normalization/candidate policy and exact authority/groups; legacy history remains inspectable but cannot authorize new-policy production |
| Pacing plan and policy | Schema/algorithm 1–2 | Schema/algorithm 3 for numeric authority; preserve silence/character/word/crop/displacement thresholds and native frame tolerance |
| Timeline/package outer formats | Existing envelopes | No gratuitous outer increment: existing artifact hashes bind the new validated pacing/narration identities. Unknown nested versions block; package snapshot history is immutable |

## Phase 2 transport and side-effect contract

- Service exports: `readNumericSpeech`, `setNumericPronunciation`,
  `revokeNumericPronunciation`, `readNumericPronunciationPreview`. Normal startup
  owns construction; inject project/source readers, storage/coordinator, verified
  audio/preview adapter and clock. Pure parsing cannot construct them.
- GET/POST/DELETE `/api/projects/:projectId/narration/numeric-speech` use JSON.
  DELETE carries a JSON body; extend the typed client method union and route tests
  before wiring. Mutation fields: `expectedRevision`, `expressionId`, `binding`;
  set additionally has `mode`, exactly one `readingId`/`customText`, supported
  interpretation where needed, and existing-audio listening confirmation.
- Approved 4.3 read projection (2026-10-30): each expression entry also returns
  approved complete `displayText` and derived `interpretationOptions` containing
  eligible interpretation plus the same occurrence reparsed by the server. Parsed
  options supply existing readings; unsupported options remain unselectable.
  These fields are not persisted; mutation contracts and numeric policy versions
  are unchanged. [Approval/proof](evidence/phase-2.md#task-43).
- Reads return `status: ready | blocked`, revision, plans, expression states and
  typed issues. Mutations return `status: saved | revoked | blocked` with current
  revision/state and next prerequisites. Invalid shape is HTTP 400, source/revision
  conflict 409, unknown project/expression 404, unavailable runtime/storage 503;
  domain pronunciation-required/semantic/unsupported results are typed blocked
  responses. Successful save never implies generated narration or a safe cut.
- GET `/api/projects/:projectId/narration/numeric-speech/preview` takes only
  `expressionId` and `binding`. Success is `audio/wav`, with current binding in
  response metadata; failures are typed JSON under the same error convention.
  Client reads success as binary, propagates AbortSignal, and revokes obsolete
  browser object URLs. No client path/time input is accepted.
- Issue family: `numeric-pronunciation-required`,
  `numeric-expression-unsupported`, `numeric-semantic-conflict`,
  `numeric-choice-stale`, `numeric-preview-unavailable`,
  `numeric-runtime-unavailable`, `numeric-storage-failed`. Include actual segment,
  expression, original ranges/IDs/support when known; do not invent scene 1.
- Store `artifacts/narration/numeric-speech.json` with immutable history,
  compare-and-set revision, contained paths and commit-time source checks.
  The narration transaction owner must coordinate plan/request/audio activation
  and recovery; source-caption rename alone is insufficient. Follow existing
  filesystem lease/journal conventions, with a narration-owned lock rather than
  assuming the visual mutation coordinator already protects narration.
- Existing-audio set requires current server-owned bounded preview support and
  explicit listening confirmation. Save/revoke never invokes TTS/recognition.
  Changed new-synthesis intent requires explicit affected audio generation;
  retrospective choices preserve WAV/raw/script and stale downstream authority.

## Integration and dependency disposition

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index: `planning/integration-ledger.md`; archive:
`planning/integration-ledger-closed.md`. Startup index has 55 IDs: 45 Closed,
3 Deferred, 7 Open. Local ledger has six Open records and links PIL-45/48/49/54/55;
each linked index and active record is Open. No formal `blocked-by` is declared.

- ICL-1/PIL-45: progress numeric reference/version inventory now; parser/resolver
  boundary owners 2.1–2.7, runtime freshness 3.1–3.2, real acceptance 5.1–5.4.
- ICL-2/PIL-49: current/legacy ownership inventory complete; actual correspondence
  and successor/package proof remain 2.1–2.6, 3.2/3.6, 5.1–5.6.
- ICL-3/PIL-48: retain Open; actual-source diagnostics and mounted recovery remain
  4.1–4.7 and Phase 3. Sibling general cut review remains separately owned.
- ICL-4: progress bounded/version/setup inventory now; family matrix, empirical
  candidate/setup evidence and documentation remain 1.3, 2.4–2.8, 4.4, 5.3–5.4.
- ICL-5/PIL-54: progress producer contract inventory now; pure plans 2.5–2.6,
  provider preflight/atomic provenance/caption correspondence 3.4–3.6, real 5.5.
- ICL-6/PIL-55: retain Open; service/persistence/transport/UI/preview proof remains
  4.2–4.7 and 5.6. This design inventory does not establish reachability.

The sibling proposal explicitly assigns numeric plans, decisions, preview and
reference authority here. It owns cut candidates, contextual calibration and cut
confirmation/revocation. PIL-45/48/49 cannot globally close until both portions
have proof. Existing archived caption closure remains unchanged.

No dependency is introduced by this document. Later implementation consumes the
existing selected TTS provider, pinned Python/ONNX/model assets, FFmpeg/FFprobe and
writable project storage. Setup/unavailability and no implicit download checks
retain their exact owners in planning-audit.md; no new model/service/credential
or locale environment variable is authorized by this inventory.

## Task-order issue and proposed correction

Tasks 1.2 and 1.3 currently demand failing behavioral tests before Section 2
contains their implementations. The apply protocol requires each behavior task
to reach GREEN before the next task, and forbids crossing section boundaries in
a bounded batch. Completing either task by checking in a failing regression or
marking its desired behavior `todo` would violate the approved verification rules.

Correction approved by the user (`i approve`, 2026-10-27) and applied to the task artifact:

1. Keep IDs/counts/phase boundaries. Make 1.2 a verification/investigation task:
   establish executable current-behavior characterization for the public
   twelve/12, 12/12 and 1989/1989 request/expected-reference paths, preserve raw
   identities and record the desired acceptance assertions for 2.2–2.3/2.5.
   The characterization explicitly documents the bug; it does not bless it as
   the final contract. Remove/replace those old failure expectations when fixed.
2. Make 1.3 an exploratory/contract task: commit the executable acceptance data
   matrix with original ranges, semantic identities, policies/readings and
   negative cases. Validate the data contract without pretending the behavior
   exists. No skipped/expected-failure test represents acceptance.
3. State in 2.1, 2.2–2.3, 2.5–2.6 and 2.7 that their corresponding matrix and
   public acceptance tests must show meaningful RED at the start of each
   coherent behavior cycle, then GREEN before each task completes. Task 2.4
   verifies table-wide/legacy/negative completeness, not a substitute for RED.

This preserves all requested scenarios and independent ownership while making
Section 1 a green, resumable inventory/characterization boundary. Alternatively,
the user can choose a larger task-plan restructuring; implementation should not
silently reinterpret the existing test-first task descriptions.

## Approved measured-piece contract — task 5.5

2026-10-31 user approval: “ok do that”, after the measured-piece proposal and
brief explanation. Current behavior family: original phrase numeric text can
span several original measured word objects, including standalone symbols.

- New pure shared projection: `projectMeasuredNumericText(phrases)` derives
  numeric-only separator joins from exact ordered phrase/piece coverage. Parser
  grammar remains unchanged. Parser expression token ranges are mapped back to
  original measured lexical-piece indices; nonnumeric matching remains unchanged.
- Caption matching and the current support engine share that projection. All
  original piece IDs/phrase IDs, confidence/timing and outer group support remain;
  nonlexical numeric symbols join the same indivisible group. Legacy algorithm-3
  replay without numericPolicy remains unchanged.
- `AcousticReferenceInput.measuredPhrases?` is an optional original-source
  projection: `{ phraseId, text, sourceWordIds }[]`, supplied only for phrases
  requiring numeric piece joins. Resolver validates exact original ordered IDs/
  text coverage, recomputes the projection and uses the corresponding source
  slice. No client timestamp/text override or trust in approved display/plan.
- Include this optional original phrase proof in current group/source bindings
  only when present. Source rawTimingHash already binds the complete original
  phrases; current readers rederive proof. Existing successful nonsplit inputs
  retain their original bindings. New split inputs had no successful current
  authority to reuse; no stored schema/policy/algorithm bump or migration is
  needed for this additive derived input. Shape/hash/source replay remain strict;
  absent proof cannot make split pieces ready. Existing document history stays
  byte-identical on read. This is not a new worker field or request schema.
- Provider/plan/choice formats, numeric reading grammar, cut/model/PCM thresholds
  and worker size limits are unchanged. Tests map all positive/negative scenarios
  through public reconciliation and reference consumers before completion.
