# Proposal integration audit

## Baseline and existing work

This revision is planning, not executed implementation proof. The canonical library was indexed by capability/requirement headings; relevant narration generation, timing, reconciliation, timeline, shell, editorial/approval and package contracts plus current producer/reference code constrain the design. Prior counterpart-only planning is superseded: digit-only scripts, years, decimals/percentages and existing-recording pronunciation recovery are required application scope.

The revision adds `numeric-speech-normalization` and modifies narration, timeline and shell capabilities. Every MODIFIED block copies the entire canonical requirement and retains its scenarios. New concerns have explicit added requirements. Numeric value/negation protection, anchored nonnumeric correction, immutable raw/audio support and independent cut safety remain mandatory. The current approved display text cannot be globally replaced with TTS speech text.

The original 18 task IDs and four Open ICL IDs remain; descriptions expand under the user's authorized revision, twelve new task IDs and two Open ICL records are appended. There are no checked tasks, inline ledger/handoff, implementation evidence or competing companion files in this change to migrate. No empty execution evidence or handoff is created. Shared ledger schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Sources: [issue analysis](../../../../planning/issues/2026-10-27-numeric-acoustic-reference-blocker.md), shared lexical authority, current TTS request `segment.text`, raw/effective-caption source ownership, evidence and readiness code. Prior diagnostic evidence demonstrates the old failure only; all revised policy/producer/review acceptance is unexecuted.

## Dependency-surface audit

No formal blocked-by change is declared. Current algorithm-3 compatibility is required alongside legacy paths; the completed unarchived caption proposal is not treated as a shipped prerequisite. Future contextual boundary review is neither a prerequisite nor a substitute for implementing numeric preview/review here.

| Producer/dependency surface | Full relevant operations/interface | Consumption or retained reachability |
|---|---|---|
| Existing lexical/effective-word authority | contextual tokenization, protected-edge approved/measured correspondence, numeric families, approved ranges and complete measured IDs/support; version-aware reconciliation | Tasks 1.1–2.6/3.6 extend one authority for all delivered numeric semantics; legacy validation preserved and explicit refresh upgrades current policy |
| Narration service/provider | generate all/requested segments, regenerate segment, read preview/stage/readiness, generate timing, cached refresh, export JSON/SRT/VTT; selected provider generateSegment request | Tasks 3.4–3.6 use speech plans in real requests/verified audio and source maps for captions; 4.1/5.1/5.5 expose choices/readiness and preserve all existing operations |
| New shared numeric service | readNumericSpeech, setNumericPronunciation, revokeNumericPronunciation, readNumericPronunciationPreview | Tasks 4.2/4.5–4.7 wire every operation through command/default startup/HTTP/client/UI. 4.3/5.6 prove listening, entry, save/reload/revoke and source guards; no orphan API |
| Timeline/acoustic service | generate/read/validate/readiness, provider verify, context construction, expected-reference lookup, evidence/cache validation, worker inference | Tasks 2.2–2.4/2.7/3.1–3.3 consume resolved groups and candidate policy, bind freshness and preserve cut checks; no generation-only cache patch |
| Shell/editorial workflow | narration actions/stage/outcomes, approval/inline edit and recovery/navigation projection | Tasks 4.1–4.7 give numeric-specific guidance without script rewrites; existing edit/reapprove/segment regenerate remains for actual meaning/content errors |
| Package/render lifecycle | prepare/read/create request, import/inspect/approve package, preflight and render frozen approved package | Tasks 3.2/5.1/5.4–5.6 verify authority propagation and stale/current behavior. Existing import/approval/render stay reachable and unchanged; no separate numeric package route |
| Proposed contextual cut review | read/confirm/revoke boundary candidate, cut preview and contextual/operator-reviewed evidence | Not shipped dependencies. Named sibling `improve-acoustic-boundary-recovery` retains these under PIL-46/47/48/49. Its consumers must bind numeric plan/choice policy from this change |

No shipped dependency operation is newly unexposed. No new planned deferral or ownerless interface is introduced. Families unqualified for automatic historical disambiguation still have required manual pronunciation recovery in this change; they are not an unimplemented future owner. Arbitrary languages, scientific notation and fraction/identifier interpretation are explicitly unsupported with actionable content guidance, not advertised capabilities.

## Ownership and overlap

Reuse existing Open PIL-45/48/49 and local ICL-1/2/3 for reference authority, numeric consumer compatibility and source-specific presentation. ICL-4 retains explicit runtime/configuration/extension checks. New PIL-54 / ICL-5 owns narration speech-plan/provenance and shared correspondence integration. New PIL-55 / ICL-6 owns source-bound choice persistence, contained numeric preview and all service/transport/UI operations.

Numeric preview and pronunciation save/revoke are fully owned here. They do not authorize a cut or depend on the sibling's future boundary preview/save/revoke. The sibling's tasks 2.1/3.1/5.4 consume this authority; its contextual calibration, cut candidates and cut review remain independent. The sibling proposal coordination note is updated without altering its task IDs/checkboxes, execution history or local ledger statuses. Rebase full overlapping requirements before archive to avoid overwriting either contract.

Previously Closed producer/consumer records remain historical proof of their recorded behavior, not proof of new speech-plan/choice semantics. This enhancement introduces new obligations rather than claiming old closures already cover it. No current closure/deferral is asserted or reopened by planning.

## External dependency and configuration audit

| Need | Setup/first-use plan | Required checks and owner |
|---|---|---|
| Existing selected TTS provider/runtime | Existing provider validation and explicit runtime docs; new unresolved-choice preflight precedes calls | 3.4–3.5/4.4/5.5 real request/plan/audio proof, missing provider and no implicit TTS-on-save |
| Pinned English CTC model/vocabulary/cache and Python/ONNX | Existing pinned hashes/runtime and explicit `NARRATION_PYTHON` setup; no new model/download | 2.7 evaluates bounded readings; 4.4 covers missing/invalid/offline setup; 5.3 records pinned real-worker outcomes |
| FFmpeg/FFprobe and PCM preview | Existing WAV validation/pacing tools plus contained PCM preview implementation here | 4.4/4.6/5.1/5.3 source probing, playable bounded response, missing-tool and stale-source handling |
| New plan/choice document, history, temporary audio | Contained project storage, atomic revision/locking/source rechecks and explicit permission recovery | 3.5/4.5–4.7 fault/concurrency/restart/size/cancellation cases; 4.4 setup and document history/migration |
| Locale/currency/date interpretation and limits | One application-versioned English policy, no OS locale or hidden env switch; ambiguous currency/date are stored explicit choices | 1.3/2.5–2.6/4.3–4.4 test/document finite numeric range/precision/candidate/preview limits and defaults |
| Credentials, database, network service, port, new library/model | None introduced | 5.4 final audit verifies no hidden setup prerequisite or silent network fallback |

All new runtime surfaces have first-use failures, setup documentation and named checks. No configuration gap is hidden behind optional injection or a stubbed route. All records remain Open pending actual implementation and acceptance.
