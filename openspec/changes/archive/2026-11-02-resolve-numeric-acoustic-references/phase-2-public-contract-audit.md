# Phase 2 public contracts and integration audit

Scope: Sections 3–4, tasks 3.1–3.6 and 4.1–4.7. This inventory records the
current public contracts and continuation rules. Gate commands/results are
recorded separately in [phase evidence](evidence/phase-2.md#task-33); this file
alone does not establish a passing gate or whole-change closure.

## Surface inventory and complete discriminants

Surface set reconstructed from Phase 2 task/contract evidence, the current
handoff and `git diff --name-only 92bb470..HEAD -- src scripts runtime package.json
package-lock.json`. The phase starts after commit `92bb470` (Phase 1). Current
implementation source is unchanged by verification tasks 4.7/3.3.

### Public numeric service and transport

`src/narration/numeric-speech-service.ts:21` and `:69` own the following complete
value sets and operations; shared HTTP DTOs alias these actual types rather than
maintaining a separate schema:

- `NumericPronunciationMode`: `new-synthesis | existing-audio`.
- `ReadNumericSpeechResult.status`: `ready | blocked`.
- `NumericSpeechReadState.decisions[].status`: `saved | stale | revoked`.
  UI-only wording also includes `Draft` and `Default preview`; they are not
  persisted decision statuses.
- `NumericSpeechBlocked.reason`: `invalid-request | not-found | conflict |
  unavailable | domain`.
- `MutateNumericSpeechResult.status`: `saved | revoked | blocked`.
- Successful mutation `nextAction`: `regenerate-audio | refresh-cached-captions`.
- `NumericPronunciationDecision.action`: `set | revoke`; schema version `1`.
- `NumericSpeechService` extends `NumericSpeechCurrentReader` and exposes
  `readNumericSpeech`, `setNumericPronunciation`, `revokeNumericPronunciation`,
  `readNumericPronunciationPreview`. `readCurrent.status`: `ready | blocked`.
- Source reader returns a current `NumericSpeechSource` or `undefined`. Registered
  audio reader returns `{ audioArtifactRef, inputAudioHash }` or `undefined`.
  These are server-owned snapshots, not client assertions.
- `NumericPronunciationPreviewAvailability.verify` returns boolean;
  preview result status is `ready | blocked`, content type `audio/wav` when ready.
- `runNumericSpeechCommand` operation: `read | set | revoke | preview`. Complete
  output code set: `numeric-speech-read | numeric-speech-set |
  numeric-speech-revoke | numeric-speech-preview | numeric-speech-invalid-command |
  numeric-speech-unavailable`; `ok` is boolean, false for blocked data.
- HTTP reason/status mapping: success or `domain` → 200; `invalid-request` → 400;
  `not-found` → 404; `conflict` → 409; `unavailable` → 503. Malformed JSON is a
  typed 400. Absent service is unavailable, never apparent success.
- Client methods `readNumericSpeech`, `setNumericPronunciation`,
  `revokeNumericPronunciation`, `readNumericPronunciationPreview` accept optional
  AbortSignal; non-2xx throws `ShellApiError` with typed payload. Domain-blocked
  HTTP 200 resolves normally. JSON request method set is `GET | POST | DELETE`.

`src/backend/numeric-speech-routes.ts:17` registers exactly
`/api/projects/:projectId/narration/numeric-speech` with GET/POST/JSON-body DELETE;
GET preview is the same path plus `/preview?expressionId=...&binding=...`.
URL project ownership wins; extra path/time/project override fields reject.
`src/backend/server.ts:135` exposes `x-numeric-preview` through CORS;
preview sends that metadata header plus `cache-control: no-store`.

Set requires expectedRevision, exact expressionId, mode-specific binding, actor,
exactly one readingId/customText, eligible interpretation, and existing-audio
listeningConfirmed. Revoke uses expectedRevision, expressionId, fresh
**decision-specific revokeBinding**, actor and reason. Revoke does not use the
expression's set/preview binding. Read adds `displayText` and derived
`interpretationOptions: { interpretation, expression }[]` at the exact occurrence.
Only this approved projection supplies currency/date alternatives to the browser.

### Policies, expression types and reference authority

The Phase 1 semantic value sets remain complete and are restated here because
Phase 3 consumes them. `src/shared/numeric-speech.ts` is the sole authority:

- Policy `english-numeric-speech-v1`; reference `numeric-acoustic-reference-v1`;
  candidate `numeric-lexical-candidates-v1`; encoder `english-acoustic-nfkd-v1`.
- `NumericSign`: `none | minus | plus`; currency `USD | EUR | GBP | JPY`.
- Meaning kind: `cardinal | ordinal | year | decimal | percentage | money | date |
  digits`. Exact digit strings/sign/fraction/unit/date/sequence establish identity.
- Interpretation numberMode: `cardinal | year | digits`; dateOrder:
  `month-day | day-month`; currency uses the full currency set above.
- Expression status: `parsed | unsupported | choice-required`.
- Reading selectionReason: `cardinal-default | year-context | digit-sequence |
  explicit-interpretation | ordinal | decimal-precision | percentage | currency |
  calendar-date`.
- Plan source-map selectionReason: `default | selected | custom`.
- Reading validation status: `valid | blocked`; plan result `resolved | blocked`.
  Plan/reading issue codes: `numeric-pronunciation-required |
  numeric-expression-unsupported | numeric-semantic-conflict | numeric-choice-stale`.
- Group supportKind: `measured | approved-gap | removed` (omission means measured).
- Authority kind: `speech-plan | existing-audio-choice`; reference selection
  provenance: `counterpart | speech-plan | existing-audio-choice`.
- Acoustic reference/authority resolution status: `resolved | blocked`.
- Candidate evaluation status: `blocked | review-required`; blocked reason
  `stale-or-invalid-evidence`; review reason `missing-competition |
  insufficient-absolute-support | insufficient-separation | crop-disagreement |
  unqualified-family`. **No selected/success variant**; eligibleFamilies is empty.
- Acoustic provider result: `verified | blocked`; boundary method remains
  `ctc-refined | aligned-quiet`. Numeric reference success adds no cut method.

Expression IDs are now bounded `numeric-expression-v1:<64 lowercase SHA-256 hex>`
over policy/source/full text/original range. This approved Phase 2 representation
supersedes Phase 1's source-bearing JSON ID. Ranges remain half-open UTF-16 and
source frame intervals remain half-open native frames. Repeated values have
separate IDs. No reader may match choices by numeric text/value alone.

`NumericReferenceAuthority` schema 1 carries normalization/reference/candidate/
encoder policy identities, complete groups and candidateEvidence plus
`authorityHash`. Portable shape/hash validation is weaker than source validation:
consumers must recompute current original ownership, plans/choices and source
hashes. `prepareTimelineAcousticReferenceInputs` in
`src/timeline/timeline-acoustic-reference-groups.ts:28` supplies original groups
without recursive choice-dependent caption/timeline readiness.

### Issues, versions and persistence

Complete numeric issue-code set from `src/shared/numeric-speech-issues.ts:16`:
`numeric-pronunciation-required | numeric-expression-unsupported |
numeric-semantic-conflict | numeric-choice-stale | numeric-preview-unavailable |
numeric-runtime-unavailable | numeric-storage-failed`.

Known diagnostics preserve actual expression, expressionId, segment, range,
groupId/bindingHash, original word/phrase IDs and outer support. Unknown global
ownership remains absent; never attribute it to scene 1. Stage/workflow action
`review-numeric-speech` is additive. The complete `narrationRecommendedNextActions`
set is `generate-audio | generate-timing | review-caption-failure |
review-numeric-speech | export-subtitles | generate-timeline | ready-for-render |
review-pacing-failure | prepare-package`. Saved wording remains separate from
`unsafe-scene-boundary` and `review-pacing-failure`.

- Numeric document: schema 1 at `artifacts/narration/numeric-speech.json`, bounded
  4 MiB, monotonic revision, immutable hash-linked decision history and plans.
- Pure speech plan schema 1; audio-bound `NumericAudioSpeechPlan` schema 1 includes
  exact `providerRequestText`, independently verified `inputAudioHash` and
  providerMetadata. It records request intent, not actual spoken correctness.
- Narration current schema 3; legacy schema 2 retained for mixed verified segments
  lacking historical plans. Legacy schema 1 remains readable under migration.
- Reconciliation: legacy schema 1 algorithms 1/2, anchored schema 2 algorithm 3,
  current numeric schema 3 algorithm 4 with `numericAuthority`.
- Acoustic evidence: legacy schema 1/algorithm 2; numeric schema 2/algorithm 3 with
  `referenceAuthority`. Current consumption revalidates source/context/authority.
- Pacing schema/algorithm 3 with `numericAuthorityHash`; old schema/algorithm 1/2
  remain historical readers. Policy algorithm union is `1 | 2 | 3`.
- Activation stamp result is `ready | blocked`; recovery returns blocked or
  `undefined`. `activateNarration` preserves its caller result status, commits only
  `generated` and otherwise rolls back; failures return `blocked`.
- Narration journals schema 1, status `pending | committed | rolled-back`, under
  `artifacts/narration/transactions/<uuid>/journal.json`, owned staging below that
  transaction and project `.narration-mutation.lock/owner.json`.
- Active narration: `artifacts/narration/active.json`; previous versions:
  `artifacts/narration/versions/vN/active.json`; generated verified audio:
  `artifacts/narration/audio/<segment>.<sha256-hex>.wav`.
- Exact registered original audio ID: `narration-audio-<segmentId>`, type
  `narration-audio`, stage `narration_subtitles`, matching recorded path.
  Legacy workspace registration hashes UTF-8-decoded contents; raw WAV hashes use
  bytes. Both are validated under their distinct contracts.

## Continuation rules that need explicit preservation

These rules can be violated by future untested paths while current tests/build
stay green; they remain required Phase 3 context:

1. Default startup `src/backend/start.ts:380` constructs one real numeric runtime
   and injects it into narration, production timing and timeline. Package/render
   use that graph. Standalone `src/entrypoint/render-package-visual-command.ts:85`
   also injects it. Do not add an alternate ready shortcut that omits authority.
2. Source snapshots use committed-document/activation barriers and current
   approval, registration, WAV and raw identities. They must not recursively read
   readiness that itself depends on choices, or include choices as original data.
3. Preflight the entire requested synthesis set before provider calls. Send exact
   spokenText; retain segment/script/caption display. Independently inspect/hash
   staged audio, bind exact request/plan/provider/script identities, and recheck
   sources before publication/commit. Content-addressed history remains immutable.
4. Pending synthesis intent is not historical pronunciation authority. Changed
   synthesis choices require explicit affected generation; retrospective choices
   preserve audio and permit current raw-cache refresh. Save/revoke performs
   neither TTS/ASR nor downstream generation and cannot authorize cuts.
5. New readers cannot drop unknown versions/policies to authorize production.
   Reads preserve recorded history; explicit regeneration/refresh creates current
   successors. Locks are never stolen. Confirm the owner stopped before documented
   stale-lock cleanup; divergent newer documents remain preserved and blocked.
6. Preserve all original IDs, timing/confidence/outer support, recognition removals,
   display text, source WAVs and approved packages. Whole numeric/replacement groups
   are indivisible; pronunciation cannot supply internal timestamps or cut points.
7. Browser consumes server-produced IDs/options as types, without importing Node
   hashing or duplicating grammar. App mounts the same panel in ready/blocked
   Narration keyed by project. Preview URLs/controllers belong to the UI lifecycle.
8. Obsolete replies are discarded; a cancelled write may already have committed.
   Reload before retrying uncertain mutations. Keep writes disabled through the
   accepted mutation's workflow refresh; preserve newer drafts and clear listening
   confirmation when wording changes. Real playback/confirmation is required.
9. Bound preview to current registered original support: PCM16 mono/stereo,
   8–96 kHz, 30 s complete group, 4 MiB response, 256 MiB source, 4096 RIFF chunks.
   Reject oversized groups whole. Server derives ranges, handles cancellation and
   returns in-memory WAV; it owns handles, UI owns Blob/object-URL disposal.
10. Automatic historical candidate eligibility stays empty unless independent
    evaluated policy is deliberately changed. Defaults/high scores/choices cannot
    waive model identity, independent confidence, crop, PCM or sample preservation.

Self-enforcing details (type importability, listed existing-route registration,
covered status mapping and tested source/revision guards) are checked by the
build/operation suites. They are not used as a substitute for the rules above.

## Dependency and configuration resweep

No formal `blocked-by` change is declared. Sibling
`improve-acoustic-boundary-recovery` is related work with explicit general cut
review/calibration ownership, not a shipped prerequisite. The current numeric
implementation consumes existing caption/reconciliation behavior directly; all
relevant operations remain reachable rather than hiding a partial dependency.

| Consumed surface | Reachability and proof owner |
| --- | --- |
| Lexical/original support/current and legacy reconciliation | Current/legacy public parser/reference/correspondence/publication tests; typed failures and original ownership retained; no parallel numeric grammar. |
| Narration/provider and verified-media adapter | Requested batch/segment preflight, exact speech request, atomic promotion, source/recovery/readiness tests; normal generation remains explicit; live-provider acceptance 5.5. |
| Timing/caption generation and exports | Normal timing, reuse-current refresh, JSON/SRT/VTT exports and restart tests preserve display/raw inputs; cache/package acceptance 5.1/5.2. |
| Timeline/acoustic provider/pacing | Normal runtime consumes source-bound groups; cache/freshness, pause-only tuning, cut negatives and publication tests; independent worker speech/cut proof 5.3. |
| Numeric service/storage/preview/transport/UI | All read/set/revoke/preview operations exposed through the normal graph; operation/race/restart/browser proof 4.7; independent legacy listening/browser/package proof 5.6. |
| Package preparation/import/approval/render | Existing graph/standalone authority wiring and package regression tests; no new numeric route or orphan operation; independent frozen-output/preflight acceptance 5.1/5.4–5.6. |

No relevant consumed dependency operation is intentionally unexposed. No new
planned deferral or ownerless capability is identified. Existing project Deferred
PIL-6/36/37 are unrelated and not consumed. No archived PIL closure is used as proof
of the new numeric semantics; new obligations are tracked in active numeric records.

| External requirement | Missing/invalid handling and setup proof |
| --- | --- |
| Existing selected TTS/Kokoro provider, model/voice and alignment runtime | Provider preflight/selection/runtime/media tests; docs/narration-runtime.md clean-machine setup and offline verifier; no implicit model calls on pronunciation operations. Independent provider speech/request proof 5.5. |
| Python/NumPy/ONNX and pinned acoustic assets | Existing NARRATION_PYTHON and XDG cache config; model hashes verified before execution; 4.4's nine real offline first-use probes and acoustic-provider/startup tests. Docs name exact pinned versions and explicit setup helper. |
| FFprobe/FFmpeg | Verified-media and pacing-process/tool tests, 4.4 direct missing/unusable FFprobe and missing FFmpeg probes, explicit PATH/version recovery in setup docs. Numeric preview itself performs native PCM slicing without conversion. |
| Project/temp storage and journals | Real permissions/containment/source-race/interruption recovery tests; narration activation recovery docs. Read/create/rename/remove rights, bounded regular WAV/document storage and retained history are explicit. |
| Browser, local HTTP and CORS | Existing development/browser setup, real ephemeral loopback operation test and 4.7 Chrome/Vite/Fastify smoke. No new application port or environment setting. |
| Locale/currency/date and numeric limits | Versioned English tables; no OS locale, new flag, credential or hidden switch. Explicit interpretations/custom semantic validation and operator family/default/limit guide. |

Phase 2 modifies no package lock, runtime package manifest, acoustic worker/model,
provider credential, database, bucket, webhook, external service or download path.
Audits rely on freshly executed phase suites plus exact 4.4 dependency probes;
a fresh offline probe/baseline resweep is recorded with this gate when run.

## Completion levels, design differences and ownership

Boundary implementation tasks 3.1/3.2/3.4/3.5/3.6/4.1/4.5/4.6 have their in-phase
startup/storage/transport/UI owners implemented by 4.2/4.3 and the operation loop
verified by 4.7. Runtime tasks 4.2/4.3/4.7 have real startup/registration/config/
HTTP/browser evidence; 4.4 is documentation, not a runtime implementation claim.
Task 3.3 is the verification gate. No missing phase wiring is carried under a
false runtime-complete claim. Independent real-speech/listening/frozen-output
acceptance is explicitly Phase 3, not a new deferral.

Design refinements: approved bounded expression IDs replace source-bearing IDs;
approved displayText/interpretationOptions are derived read projections, not a
persisted schema change. Preview limits/JSON-body DELETE/status conventions and
journaled narration ownership implement the approved contracts. No other Phase 2
contract divergence identified. Historical automatic candidate eligibility remains
empty, as permitted by the empirical/manual-review design. No cut limits changed.

All six ICL records remain **In progress** with concrete remaining owners:
ICL-1/2/5 and PIL-45/49/54 → independent 5.1–5.6 acceptance; ICL-3/6 and PIL-48/55
→ independent actual-audio/listening/browser/package 5.1/5.4–5.6; ICL-4 → real worker
speech/cut and final configuration/ownership/delta checks 5.3/5.4. Sibling contextual
cut confidence and general cut review remain separately owned. The complete
closure requirements remain in [local ledger](integration-ledger.md) and
[project index](../../../../planning/integration-ledger.md). No Closed/Deferred
transition is justified by a generic suite pass; actual final closure is Phase 3.


## Complete expanded issue-code unions

These enclosing unions gained numeric codes in Phase 2. The complete value sets
are retained here, including existing nonnumeric variants, so a later consumer
does not mistake the numeric subset for the whole transport contract.

`src/narration/index.ts:narrationValidationIssueCodes`:

```text
missing-script-approval
stale-script-approval
invalid-script-approval
superseded-script-approval
provider-not-configured
narration-python-missing
narration-package-missing
kokoro-model-missing
kokoro-voices-missing
kokoro-voice-missing
alignment-model-missing
language-tooling-missing
ffprobe-missing
runtime-verification-failed
provider-generation-failed
unknown-segment
mock-audio-not-renderable
legacy-metadata-audio
missing-audio
missing-timing
missing-export
caption-timing-unsatisfied
caption-correspondence-unresolved
caption-storage-failed
numeric-choice-stale
numeric-pronunciation-required
numeric-expression-unsupported
numeric-semantic-conflict
numeric-runtime-unavailable
numeric-storage-failed
numeric-preview-unavailable
unsupported-schema-version
malformed-field
```

`src/timeline/index.ts:productionTimelineIssueCodes`:

```text
numeric-pronunciation-required
numeric-expression-unsupported
numeric-semantic-conflict
numeric-choice-stale
numeric-preview-unavailable
numeric-runtime-unavailable
numeric-storage-failed
pacing-publication-failed
pacing-caption-formatting-failed
pacing-media-invalid
pacing-tool-unavailable
pacing-storage-failed
invalid-pacing-policy
pacing-regeneration-required
stale-pacing-policy
invalid-pacing-plan
unsafe-scene-boundary
unsupported-schema-version
malformed-field
missing-script-approval
stale-script-approval
missing-storyboard-approval
stale-storyboard-approval
missing-timeline
ambiguous-storyboard-linkage
missing-narration
non-renderable-audio
missing-speech-timing
stale-speech-timing
missing-caption-cues
stale-caption-cues
input-hash-mismatch
invalid-span-order
overlapping-spans
unexplained-gap
incomplete-scene-coverage
incomplete-script-coverage
incomplete-audio-coverage
incomplete-caption-coverage
duration-mismatch
persistence-failed
```

## Task 5.5 additive measured-piece source contract

The approved [contract inventory](contract-inventory.md#approved-measured-piece-contract--task-55)
adds optional `AcousticReferenceInput.measuredPhrases` original phrase proof only
for joined numeric source pieces. `src/shared/measured-numeric-text.ts` derives
numeric joins and original lexical-piece ranges; current caption support includes
symbols in the complete group. The reference adapter emits phraseId/text/ordered
sourceWordIds; the resolver verifies coverage, rederives the same text and binds
proof in source/group identities. No worker payload or persisted version changes;
old nonsplit bindings and legacy replay remain unchanged. This supplements,
rather than rewrites, the recorded Phase 2 gate's historical contract.
Current task proof is in [Phase 3](evidence/phase-3.md#task-55).
