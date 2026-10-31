# Task 5.4 public contract, dependency and ownership audit

2026-10-31. This is the Section 5 audit at 28/31 tasks complete, before
independent application acceptance 5.5/5.6. Executed verification and current
closure decisions are recorded in [phase evidence](evidence/phase-3.md#task-54).
The Phase 2 [complete contract inventory](phase-2-public-contract-audit.md)
remains applicable, with task 5.7's bounded worker projection and task 5.3's
percentage sentence-completion correction. No public API, schema, model or
threshold changes occur in this audit.

## Public surfaces and continuation rules

Audited source set: `git diff --name-only 920e582..HEAD -- src scripts runtime
package.json package-lock.json`, plus current exports, callers and setup docs.
The following contracts were traced through their real consumer graph:

| Surface | Current contract and proof |
| --- | --- |
| Shared numeric and lexical authority | `src/shared/numeric-speech.ts` supplies complete expression semantics, bounded deterministic readings, exact ranges and occurrence identities. Lexical spans/equivalence and anchored/current reconciliation delegate to it. Parser/reading/plan/correspondence/reference matrices protect meaning, limits, repeated values and original support. |
| Public service and persistence | `numeric-speech-service.ts`, `numeric-speech-current.ts`, `numeric-speech-runtime.ts` and `numeric-pronunciation-preview.ts` retain exact source/revision guards, immutable history, validated semantics, registered-WAV containment and bounded native previews. Source reads use original committed approval/audio/raw support, avoiding choice-dependent readiness recursion. |
| Producer and activation | `narration-subtitle-service.ts` preflights the whole requested set, sends composed spoken text and independently verifies staged media. `narration-activation.ts` and state readers retain plan/request/audio/provider identity, source rechecks, atomic promotion and recoverable history. Saving future intent requires explicit regeneration. Task 5.5 still owns independent real-provider application acceptance. |
| Timing and caption publication | `production-speech-timing-service.ts`, reconciliation v4 and effective/paced caption consumers bind current numeric authority before publication/readiness. Reusable raw recognition remains separate from caption readiness; old schema semantics/history stay frozen. Retrospective changes permit explicit cached refresh without TTS/ASR. |
| Acoustic contexts and provider | `timeline-acoustic-reference-groups.ts` adapts complete original support for one resolver; request and expected evidence use identical groups/encoder. Local contexts/hashes and durable evidence retain full authority. Only its redundant wire copy is omitted; all crop/range/reference/IDs/context hashes and 4 MiB request/output limits remain. Synchronous expected lookups reuse freshly validated authority. |
| Timeline, pacing and package consumers | Default startup injects one numeric runtime into narration/timing/timeline; standalone `render-package-visual-command.ts` constructs the same authority. `timeline-input-reader.ts` and pacing validation compare current authority before ready-plan reuse. Package preparation and renderer preflight consume this graph; frozen history is preserved. A saved pronunciation never supplies a cut or confidence. |
| Exports, startup and transport | `src/index.ts` exports service/runtime/preview/commands. `backend/start.ts` constructs the runtime; `server.ts` registers numeric routes and CORS metadata. GET/POST/JSON-body DELETE plus GET preview retain the typed reasons/status mapping, route-owned project identity, server-owned media support and cancellation. `api-client.ts` handles typed bodies, binary preview, metadata and AbortSignal. |
| Mounted UI | Both Narration branches mount `NumericSpeechPanel` keyed by project. It keeps display/spoken text, purpose, interpretation, alternatives/custom entry, draft/saved/stale/revoked state and distinct save/revoke bindings. Current-project/request/mutation guards, uncertain-write reload, Blob cleanup and playback-confirmation guards remain. Real browser smoke covers desktop/narrow save/revoke/PCM playback and correct generation-versus-refresh guidance. Synthetic PCM is not real historical listening acceptance. |

Preserve the complete discriminants, policy/version values, journal ownership,
portable-versus-source validation distinction and original group/registration
hash contracts in the Phase 2 inventory. Current automatic historical eligibility
is empty. No default/high alignment score/manual wording confirmation grants
cut authorization. Pacing/model/PCM/displacement thresholds are unchanged.

## Complete dependency and configuration resweep

No `blocked-by` metadata is declared. Related unimplemented cut review is not a
shipped prerequisite. No consumed numeric operation is left unexposed or assigned
to an unnamed future owner. Unrelated project deferrals PIL-6/36/37 are not
consumed. No new planned deferral is introduced.

| Requirement | Setup and current verification |
| --- | --- |
| Node, repository dependencies, browser and local HTTP | Existing `.nvmrc`/package setup, Chrome/Vite/Fastify browser smoke and loopback tests; no new application port. Socket-denied sandbox runs are explicitly distinguished from the socket-enabled gate. |
| Selected Kokoro TTS, model/voice and alignment assets | Existing pinned manifest/uv environment and `docs/narration-runtime.md` setup. Fresh direct offline verifier reports usable; provider selection/preflight/media tests protect missing configuration. No pronunciation action triggers model/download fallback. Live application provider acceptance remains 5.5. |
| Python/NumPy/ONNX and acoustic model | Existing `NARRATION_PYTHON` and `XDG_CACHE_HOME` meanings and explicit setup helper. Nine fresh offline first-use cases cover missing/invalid model, Python/ONNX/package failures and tools. Task 5.3's durable actual-worker results remain real acoustic evidence; transport tests in the current suite execute installed-asset cases. |
| FFmpeg/FFprobe | Existing PATH setup, direct missing FFmpeg, missing/unusable FFprobe probes and independently inspected media tests. Preview slices PCM directly and adds no codec/process requirement. |
| Storage, mutation locks, journals, history and temporary files | Existing contained filesystem/permission/interruption/race/cancellation tests; documented create/read/rename/remove permissions and stopped-owner lock recovery. No new storage location, database, credential or bucket. Browser fixtures are disposable and cleaned. |
| Numeric defaults, limits, interpretation and locale | `docs/numeric-speech.md` enumerates all families, 64/512 UTF-16 limits, eight readings, currency/date choices, custom validation, new-versus-existing intent, revoke/history/migration and preview bounds. Shared English policy has no OS locale dependency or hidden switch. |

`package.json`, package lock, uv manifest/lock and acoustic worker have no changes
from the pre-implementation baseline `920e582`. No new network service, model,
provider, credential, env var, flag, port or implicit download is introduced.
The fresh dependency probes are [retained](evidence/task-54-runtime-results.json),
as is the [usable installed runtime](evidence/task-54-installed-runtime.json).

## Canonical and sibling delta reconciliation

Full MODIFIED blocks were compared by requirement/scenario against the current
canonical specs. Restored two verbatim scenarios omitted by the numeric delta:
**Valid recognition survives unresolved caption correspondence** and **Legacy
correction semantics remain frozen**. They preserve shipped behavior already
implemented/tested; no new runtime behavior or RED cycle is introduced.

Rebased only two overlapping sibling requirement blocks in
`improve-acoustic-boundary-recovery/specs/`: production timeline retains shared
numeric reference/authority, NFKD encoder, exact 25 ms bounds and actual-source
unsupported recovery; shell refinement retains typed numeric recovery and
pronunciation workflow reachability. Sibling contextual/review scenarios and
original/adjusted support provenance remain intact. Neither sibling task state,
implementation status, thresholds nor execution history changed. Both changes
pass strict validation. No canonical spec or archived caption evidence is edited.
The sibling still must rebase against the then-current canonical specs before
its own application/archive; this audit does not claim its implementation.

## Evidence preservation and remaining ownership

Fresh audit rehashes all six original operator WAVs against task 5.3's capture.
The retained `/tmp/numeric-52-project-sb3saW` copy is absent in this environment;
no fresh retained raw-cache/WAV hash claim is made. Durable 5.2/5.7/5.3 reports
and their exact inputs/outcomes remain authoritative for those recorded runs.
No ASR/TTS reacquisition occurs here, and no six-WAV project/package/render
success is asserted. The independent real-project scene-5 native quiet-interval
blocker remains owned by the existing acoustic safety path and sibling calibration.

| Record | Verified current disposition |
| --- | --- |
| ICL-1 / PIL-45 | Numeric reference/freshness/family proof and current audit verified; shared project record remains In progress for separately owned sibling contextual calibration and final acceptance closure. |
| ICL-2 / PIL-49 | Original support/sample preservation/current/legacy fixture and package regression verified; independent application acceptance 5.5/5.6 and sibling new cut consumers remain In progress. |
| ICL-3 / PIL-48 | Current actual-source recovery and browser regression verified; actual historical application/listening/package 5.6 and sibling general cut-review presentation remain In progress. |
| ICL-4 | Closed against the complete task 5.4 proof and six-point checklist; final gate still resweeps setup/documentation/extension/dependency/overlap after 5.5/5.6. |
| ICL-5 / PIL-54 | In progress; independent real application provider request/audio/provenance acceptance remains 5.5. |
| ICL-6 / PIL-55 | In progress; digit-only legacy actual-audio/browser/listening/save/reload/revoke/package acceptance remains 5.6. |
| ICL-7 / PIL-56 | Closed; current transport/source-drift regression plus inspected durable default-startup six-WAV worker result support transport-specific closure. Independent unsafe cuts remain separate. |

No full implementation, final gate, sibling closure or archive readiness is
claimed by task 5.4. Completion of 5.5/5.6 still precedes the whole-change final gate.
