# Final public-surface and integration audit

## Scope and current gate

Change `improve-caption-boundary-reconciliation`, schema `spec-driven`, matching
branch, one phase / 12 tasks. This audit reconstructs the whole change from
proposal, complete design/specs, tasks, phase evidence, current diff and baseline
history. Task-specific proof is recorded once in [phase evidence](phase-1.md).

Current full gate: `npm test -- --maxWorkers=2`, outside sandbox with output in
`/tmp/caption-boundary-final-tests-rerun.log` → exit 0, 366 files / 1,857 tests
passed, five files / six existing opt-in tests skipped, 280.16 seconds.
Post-suite `npm run build` passed. Supplementary Vite production build to
`/tmp/caption-boundary-shell-dist` passed (52 modules). Earlier sandbox failure
and the subsequent fixture cleanup failure/correction remain in
[task 4.2](phase-1.md#task-42). No assertion or timeout was weakened.

## Whole-change public surface and complete discriminants

| Surface | Audited contract and intended reachability |
|---|---|
| `src/narration/index.ts` | Timing schema 1; reconciliation schema 1; algorithm **1 or 2**; correction fields segmentId, phraseId, wordId, observedText, approvedText, startSeconds, endSeconds, contextWordIds; additive basis and approvedTokenIndex are required by v2 recomputation and absent from v1 proof. Complete basis set: **exact-spelling, reviewed-spelling, sentence-start, interior, sentence-end**. |
| `src/narration/script-word-reconciliation.ts` | Public producer/resolver result **resolved or blocked**; resolved exposes timing/effective segments, blocked exposes issues with optional segmentId and recovery message. Producer emits algorithm 2; reader dispatches algorithm 1 to frozen policy and algorithm 2 to current deterministic validation. Unsupported envelope/algorithm versions and proof/hash drift block. |
| `src/narration/script-word-reconciliation-v1.ts` | Internal legacy validation only, not a new root export or generation path. Its policy body exactly matches committed baseline after the function rename. |
| `src/index.ts`, `src/shared/index.ts` | Existing root producer/resolver/service/reader/typed-command exports retained. Shared index exports the additive request DTO through shell-contracts. No new service-only operator capability. |
| `src/shared/shell-contracts.ts` | GenerateSubtitleTimingRequestBody has optional alignmentMode with full value set **generate, reuse-current**. Existing mutation outcomes remain **succeeded or blocked**, action **generate-timing**; no new review/action authority discriminant. |
| `src/backend/server.ts:581` | Existing POST `/api/projects/:projectId/narration/timing`; absent body/mode keeps generation, explicit reuse-current forwards that selection. Invalid mode/body shape → HTTP 400 malformed-field; missing/stale/unsafe cache → HTTP 409 with recovery; deliberately absent narration service retains HTTP 501. Successful normal/refresh operations return HTTP 200 plus refreshed stage/outcome. |
| `src/frontend/api-client.ts:171` | generateSubtitleTiming(projectId, optional body), no body for existing callers; explicit body preserved. Existing JSON transport retains blocked payloads in ShellApiError. |
| `src/frontend/App.tsx:1557`, `:1582`, `:1675` | Both Narration render paths call explicit reuse-current. Button ID refresh-source-captions, label Refresh captions from existing alignment, secondary styling and described prerequisite; production audio and action busy state gate it. Failed refresh explicitly labels the failure and retains the prior result as Earlier successful action. |
| `src/entrypoint/narration-command.ts` | Existing typed command `timing` accepts GenerateSubtitleTimingInput and forwards alignmentMode through the real service. Command envelope retains ok/code/data; domain blocked state remains in data, without inferred success from files. |
| `src/backend/start.ts:331`, `:352`, `:387`, `:403` | Default timing store/service injected into narration and timeline. Live source hashes are checked; old timing archived before atomic replacement. No alternate reconciliation or inference construction for refresh. |
| `src/narration/production-speech-timing-service.ts` | Generation and reuse-current use the same producer; readiness checks raw/audio bindings and dispatches existing envelopes through the versioned resolver. Envelope-free historical reads remain nonmutating; explicit refresh is the migration operation. |
| `src/narration/narration-subtitle-service.ts`, `src/narration/speech-timing.ts` | Same effective segments drive formatting/export; cue, timing and approval identities rechecked before publication; source caption history, export invalidation and listening warnings retained. Deterministic serialization/hash binds raw and correction proof. |
| `src/timeline/production-timeline-runtime.ts`, `timeline-input-reader.ts`, `pacing-captions.ts` | Default timing reader forwards effectiveSegments and the envelope to pacing; caption bindings reject mixed/stale correction identities. Mapped JSON/SRT/VTT preserve effective text and original word IDs. |
| `src/timeline/speech-edge-contexts.ts`, `scene-acoustic-boundaries.ts`, `acoustic-reference.ts`, `src/shared/speech-lexical-equivalence.ts` | Existing lexical/numeric/compound/reference and cut authority remain unchanged; corrected words are lexical inputs, never independent acoustic cut proof. |
| `docs/narration-runtime.md` | Exact policy, setup/recovery, UI/HTTP/client/service/command modes, version migration, history and successor sequence are discoverable; no automatic model download or read-time upgrade. |

Self-enforcing type/route/UI checks are mapped in tasks 2.1–4.1. Future-extension
conventions that a compiler alone cannot enforce: retain original measurement
and audio authority; never use corrected lexical substitutes as new anchors;
version policy changes; never turn refresh failure into implicit inference;
keep frozen v1 semantics when extending shared lexical equivalences; preserve
listening warnings and explicit downstream successor/approval workflows.

## Baseline and specification merge

The new narration delta now also modifies the complete canonical **Bounded
script-word reconciliation preserves recognition** body. This removes its old
generic-edge prohibition consistently with the approved new requirement while
retaining reviewed spelling, complete-instrument and numeric/compound scenarios.
This was the planned task 1.1/4.3 reconciliation, not a new policy decision.

A Python merge simulation parsed whole requirement bodies and asserted every
original scenario body remains present; all unaffected requirement bodies are
byte-equal after surrounding whitespace normalization. Simulated artifacts are
under `/tmp/caption-boundary-merged-*.md`; source specs remain unchanged for normal
OpenSpec sync/archive.

| Capability | Requirements before → after | Original scenarios retained | Scenarios after |
|---|---:|---:|---:|
| narration-subtitle-pipeline | 14 → 15 | 65 / 65 | 74 |
| local-frontend-backend-shell | 39 → 39 | 175 / 175 | 177 |

Modified existing bodies are only Subtitle timing, Bounded script-word
reconciliation, and Narration actions. Publication readability/global clocks,
grouping, original recognition/audio, approved package/history and acoustic safety
contracts are retained. The archived add-natural-scene-pauses tasks, proof and
ledgers, all canonical specs, and the shared lexical matcher have no diff against
HEAD. Frozen v1 policy body was compared directly with `git show HEAD:...` and
matches exactly after its rename. Strict validation of both current proposals
passes. No sync/archive or commit is performed by this apply run.

## Dependency and configuration audit

No formal blocking change is declared; recommended sibling ordering is not a
blocker. Consumed editorial approval, verified audio, raw alignment, source
formatting/exports, global production clock/pacing and package invalidation
interfaces are already exposed by normal routes/commands/read models. New
refresh uses those same paths; none is left injectable-only.

No package, model, binary, environment variable, credential, provider selection,
port, feature flag, storage service or deployment dependency is introduced.
Existing Kokoro/Whisper/FFmpeg/Python/cache prerequisites retain setup in
docs/narration-runtime.md and actionable provider/runtime verification. The full
suite covers missing/invalid narration runtime, source media, approval and
acoustic provider setup; explicit refresh tests prove absent/stale cache returns
recovery without inference. Timing/caption history uses existing project storage
and preserves write-failure recovery. No implicit setup/download is added.

Existing acoustic unsupported-reference and cut uncertainty remain distinct;
task 3.4's public probe verifies rejection independently of caption correction.
New acoustic calibration/evidence/review/package consumers remain with the named
sibling tasks, tracked separately as PIL-45–49. This change does not implement or
defer those sibling capabilities.

Relevant archived baseline records PIL-7/8/9/31/38/39–42 remain indexed Closed.
Their current closure summaries and required proof were inspected, recovering
old change paths at the unique dated archive locations. In particular retained
caption/global-clock and pacing closure audits were inspected; current full
tests and new runtime probes substantiate continued use. Historical real-media
proof is not presented as new algorithm-2 speech/cut acceptance.

Unrelated Deferred PIL-6/36/37 retain exact owners/triggers and graceful manual
JSON/empty-handoff, image-only/video-rejection and metadata-only screenshot
behavior. Current full-suite coverage preserves those boundaries. No unrelated
status or archived baseline record is changed.

## ICL-1 and PIL-43

All six closure items pass. Implemented: bounded correspondence, approved words,
v2 proof and compatible reads. Reachable: public resolver, normal startup timing
generation/refresh, exports, timeline and existing acoustic consumer. Verified:
task 2.1–2.4 public RED/GREEN matrices, task 3.1 real route/command/mounted UI,
task 3.2 two-restart source/paced equality with 66 original word IDs and unchanged
raw timing/six WAVs, task 3.3 history/warnings, task 3.4 reference/unsafe-cut
separation, task 4.1 completeness checks, and current whole suite/build.
Configuration-safe: existing setup plus explicit cache/invalid-proof recovery.
Dependency-complete: existing consumer proof closed here; new reviewed acoustic
and package consumption belongs to sibling ICL-5/PIL-49. Verification is current
and links the subject-specific evidence. Transition to Closed is justified.

## ICL-2 and PIL-44

All six closure items pass. Implemented/reachable: existing timing service,
typed command, default startup, shared mode DTO, HTTP/client and secondary
Narration action. Verified: task 3.1 default 409/200/200 missing-cache/generate/
refresh route sequence, invalid inputs 400, stale cache 409 with no model calls,
mounted UI recovery, typed production command; task 2.4 legacy/tamper/explicit
upgrade; task 3.3 immutable history/invalidation/warning/restart and honest failed
refresh; current suite/build. Configuration-safe: no new dependency and explicit
normal-generation prerequisite guidance. Dependency-complete: all intended
operator surfaces wired. Current evidence observes each claim. Closed justified.

## ICL-3

All applicable closure items pass. Baseline inventory and original failure/
spelling protection are durable in task 1.1; delta simulation retains every
canonical scenario and unaffected requirement, legacy reader is frozen and
tested, archived baseline/canonical files are untouched, both proposals pass
strict validation. This is an artifact/verification obligation, not a new
runtime capability or external configuration. Closed justified.

## Ownership reconciliation, completion levels and limits

Sibling ICL-5 previously shared PIL-43 despite owning its new review/package
path. PIL-49 now tracks that still-Open capability with unchanged sibling tasks
2.1, 3.1, 4.4 and 6.2. PIL-43 closes the existing caption/pacing boundary only;
no sibling task or acceptance is marked complete. This is a ledger separation,
not a new runtime deferral or product decision.

Boundary-only tasks 2.1–2.4 are wired/verified by tasks 3.1–3.4. Runtime task
claims have real default-startup/service/command/HTTP/client/mounted UI/restart
evidence. No current task has unowned reachability or configuration work.
All three local obligations can close; project PIL-43/44 move to the archive
with reciprocal evidence links and active anchor forwarders. Independent
acoustic PIL-45–49 remain Open under their sibling owner; three unrelated
Deferred records retain their validated behavior and triggers.

No material design divergence: producer policy, additive v2 provenance, legacy
semantics, explicit refresh and existing consumer contract follow approval.
Operational details chosen within that contract are nearest-four deterministic
anchor selection, additive basis/index fields, and mutation-time cache checking
with a secondary prerequisite explanation rather than inferring raw cache
currentness from formatted cue availability.

Opt-in real renders/sample execution and the separate Playwright suite are not
claimed run. No actual user project, source audio or approved frozen package is
modified. Synthetic audio proves wiring, preservation and safety rejection; it
does not prove spoken wording or safe cuts for actual narration. Temporary test
projects clean up in finally; the cleanup fixture now drains HTTP writes before
removal. The supplementary compiled frontend stays under /tmp.
