# Whole-change public surface and integration audit

2026-10-25, `add-natural-scene-pauses`, spec-driven, approved suffix branch.
Gate status: verified. Full suite 356 files / 1,794 passed / six existing opt-in skips; post-suite npm run build, strict OpenSpec validation and final consistency checks pass. Exact commands and subject-specific closure are in phase-3.md#final-gate.

## Reconstructed scope and runtime reachability

Re-read the complete proposal/design/current delta specs and phase task plan,
current handoff/approved acoustic, lexical and script reconciliation contracts,
Phase 1 and Phase 2 public inventories, Phase 3 approved interfaces, task 5.1–5.3
and 6.0a–6.2 proofs, and current code/diff. Earlier phase inventories are historical
where they say algorithm/schema 1 or leave later runtime work pending. The
following current contracts supersede those pending statements.

| Boundary | Current source and concrete proof |
|---|---|
| Shared policy, full inputs and safe plan | `src/timeline/scene-pacing-policy.ts:13`, `timeline-input-reader.ts:22`, `scene-speech-boundaries.ts:38`, `scene-silence-planner.ts:273`, `scene-pacing-planner.ts:60`; public planner/policy/coverage/media tests and all 14 real boundaries. |
| Default startup/provider | `src/backend/start.ts:129` and `:403`, `src/timeline/production-timeline-runtime.ts:65`, `scene-speech-edge-provider.ts:42`; normal real HTTP route, worker, warm restart reuse and 15 fault cases in [6.0d](phase-3.md#task-6-0d-resumed-fault-and-consumer-verification). |
| Route/typed command/client | `src/backend/server.ts:597`, `src/entrypoint/timeline-command.ts:30`, `src/frontend/api-client.ts:342`; generate/read/validate/readiness unchanged, default route and command tuning/restart/source mutations covered by runtime tests. |
| Narration stage/UI | `src/narration/narration-stage.ts:26`, `narration-subtitle-service.ts:417`, `src/shared/shell-contracts.ts:540`, `src/frontend/App.tsx:1671`; mounted success/failure/reload/retry, effective policy and prepare-package guidance. No new screen or route. |
| Source refresh/reconciliation | `src/narration/script-word-reconciliation.ts:21`, `narration-subtitle-service.ts:670`, `src/shared/speech-lexical-equivalence.ts`; raw/effective timing distinction, source history and explicit provider-free refresh regressions, actual cached refresh. |
| Media/caption/publication | `src/timeline/pacing-media-adapter.ts:220`, `pacing-captions.ts:58`, `pacing-derived-timing.ts:12`, `pacing-successor-publication.ts:128`; native exact-once samples, source/derived/production clocks, real export equality, schema-2 rollback/registration/source races/concurrency/restart. |
| Package preparation/producer | `src/production-workflow/production-package-request-builder.ts:57`, `render-package-visual-producer.ts:111`, `src/render-package/production-upstream-reader.ts:76`, `.codex/skills/video-render-package/scripts/finalize-manifest.ts:224`; real inspect/finalize/import/approval/execution-ready schema-2 successor with 20 chunks and 90 historical members unchanged. |
| Independent package validation | `src/render-package/production-render-package-adapters.ts:132`, `render-package-input-reader.ts:24`, `pacing-package-placement.ts:25`; actual reachable HTML placement checks, same-WAV and nested-clock rejection matrices, fixed manifest v1. |
| Quality/scene images/render | `src/quality/production-quality-runtime.ts:203`, `src/render/storyboard-renderer-service.ts:1319`; canonical visibility and mapped cues, legacy+refined tests, original full package render proof [5.3](phase-3.md#task-5-3), nine current decoded double-slit transitions in [6.1](phase-3.md#task-6-1-actual-double-slit-pause-comparison). |
| Public exports/config/setup | `src/index.ts:1242`, `src/timeline/scene-acoustic-boundaries.ts:14`, `src/narration/narration-process.ts:15`, Python worker/setup scripts, pinned manifest/pyproject/lock; real model/runtime identity, setup and failure checks plus [operator docs](../../../../docs/narration-runtime.md). |

## Complete result and discriminant sets

- Policy resolver and derived word resolver: `resolved | blocked`.
- Semantic and bounded lexical matcher: `matched | blocked`.
- Silence/pacing planners: `planned | blocked`.
- Acoustic provider/native resolver: `verified | blocked`.
- PCM reader: `read | unavailable`; source inspector: `inspected | blocked`;
  materializer: `materialized | blocked`; paced formatter: `formatted | blocked`.
- Upstream input readers: `current | blocked`; composed inputs: `ready | blocked`.
- Publication: `published | blocked`; inspect: `ready | missing | blocked`;
  recovery: `recovered | blocked`. Journal: `pending | committed | rolled-back`;
  fault seam: `after-staging | after-timeline-write | after-registration`.
- Timeline generation: `generated | blocked`; persisted read:
  `current | stale | missing | invalid`; validation `valid: true | false`;
  readiness `ready | blocked | stale`.
- Command operations: `generate | read | validate | readiness`; result code:
  `command-not-provided | timeline-generated | timeline-read | timeline-validated | timeline-readiness-read`.
- Worker protocol schema 1: `synthesize | align | verify-scene-edges`.
  Process: `exited | timed-out | cancelled`; transport: `completed | failed`;
  acoustic data: `verified | failed`; data failure issue:
  `source-media-invalid | model-unavailable`; invalid top-level requests exit 1.
  Transport issues: `worker-timeout | worker-cancelled | worker-failed | worker-response-invalid | worker-output-escaped`.
- Boundary decision methods: `aligned-quiet | ctc-refined`.
- Timeline root schema 1, pacing schemas `1 | 2`, policy algorithms `1 | 2`,
  current defaults 2/2; acoustic envelope schema 1 / algorithm 2;
  reconciliation schema/algorithm 1; manifest video-render-package.v1 schema 1.
- Reconciliation: `resolved | blocked`; timing mode `generate | reuse-current`;
  timing generation `generated | blocked`, export `exported | blocked`.
- Shell pacing `missing | current | stale | blocked`; timing
  `missing | current | stale`; readiness `ready | blocked | stale | warning`;
  mutation response `succeeded | blocked` (HTTP 200/409).
- Producer inspection `current | blocked | conflict`, record `saved | unchanged`
  with current snapshot; no new producer result discriminant. Package upstream
  `current | blocked`, package input `ready | blocked`. Existing package
  readiness `ready | stale | blocked`, state `missing | active | failed`.

The extended public constant unions below were read directly from final source;
this is a complete inventory, not only newly added literals.

- `productionTimelineSpanKinds` (`src/timeline/index.ts`): `spoken` | `pause` | `transition`.

- `productionTimelineReadinessStatuses` (`src/timeline/index.ts`): `ready` | `blocked` | `stale`.

- `productionTimelineIssueCodes` (`src/timeline/index.ts`): `pacing-publication-failed` | `pacing-caption-formatting-failed` | `pacing-media-invalid` | `pacing-tool-unavailable` | `pacing-storage-failed` | `invalid-pacing-policy` | `pacing-regeneration-required` | `stale-pacing-policy` | `invalid-pacing-plan` | `unsafe-scene-boundary` | `unsupported-schema-version` | `malformed-field` | `missing-script-approval` | `stale-script-approval` | `missing-storyboard-approval` | `stale-storyboard-approval` | `missing-timeline` | `ambiguous-storyboard-linkage` | `missing-narration` | `non-renderable-audio` | `missing-speech-timing` | `stale-speech-timing` | `missing-caption-cues` | `stale-caption-cues` | `input-hash-mismatch` | `invalid-span-order` | `overlapping-spans` | `unexplained-gap` | `incomplete-scene-coverage` | `incomplete-script-coverage` | `incomplete-audio-coverage` | `incomplete-caption-coverage` | `duration-mismatch` | `persistence-failed`.

- `renderPackageIssueCodes` (`src/render-package/index.ts`): `unsupported-schema` | `malformed-field` | `inconsistent-render-contract` | `duplicate-package-member` | `duplicate-track-identity` | `missing-member-reference` | `unsafe-member-path` | `missing-member` | `changed-member-size` | `changed-member-hash` | `undeclared-package-file` | `external-render-reference` | `package-hash-mismatch` | `missing-upstream-input` | `stale-upstream-input` | `member-inspection-failed` | `package-not-ready` | `package-approval-missing` | `package-approval-stale` | `package-approval-invalidated` | `package-approval-superseded` | `package-version-conflict` | `package-persistence-failed` | `package-registration-failed` | `package-publication-failed` | `pacing-placement-mismatch`.

- `renderPackageRecoveryActions` (`src/render-package/index.ts`): `regenerate-render-package` | `repair-render-package-manifest` | `restore-package-member` | `remove-undeclared-package-file` | `freeze-external-render-input` | `refresh-upstream-inputs` | `import-render-package` | `approve-render-package` | `inspect-failed-package-attempt`.

- `narrationRecommendedNextActions` (`src/shared/shell-contracts.ts`): `generate-audio` | `generate-timing` | `review-caption-failure` | `export-subtitles` | `generate-timeline` | `ready-for-render` | `review-pacing-failure` | `prepare-package`.

- `narrationActionKinds` (`src/shared/shell-contracts.ts`): `generate-audio` | `regenerate-segment` | `generate-timing` | `export-subtitles` | `generate-timeline`.

## Exact contracts and conventions to preserve

- The sole pause default remains `scenePauseSeconds: 1`, requested incoming
  lead-in `0.4`; tuning does not mutate source narration or already frozen media.
  Switch at next speech minus min(requested lead-in, half actual total gap).
  Editorial intervals keep full IDs/order/duration; only new top-up samples add
  duration. No leading/trailing/intra-scene automatic pause.
- Native frame ranges are half-open, interleaved across all channels, byte- and
  format-bound, covered once in source order. `mapPacingSourceTime` uses explicit
  start/end edge ownership. Chunks are immutable inspected WAVs; provenance raw
  WAV references never authorize continuous raw-section substitution.
- Timeline `sourceInputs.captions` binds source exports (including sourceExportHash);
  timeline inputs.captions and plan.productionCaptions bind mapped production
  exports. Never remap an already paced output. Source export regeneration must
  stale production even if the alignment stayed identical.
- `PacingWordTiming` retains wordId/phraseId, original/derived source endpoints,
  mapped production support and optional evidenceHash. Raw displacement and
  display slack are separate validations; 20cps, 0.4–7s duration, 40ms gaps,
  42-character/two-line publication limits remain unchanged.
- Refined evidence binds complete source timing/reconciliation, approvals,
  ordered boundaries, detector limits, pinned model/hash/runtime and crop
  contextHash. Cache identity excludes pause/visual tuning. Canonical JSON
  hashing survives key reordering. No confidence fabrication or longest-gap
  fallback. Context scores and native PCM jointly constrain the cut.
- Provider returns typed failures; it does not own activation. Evidence lives
  in the published timeline; no acoustic-cache side file. Reads do not write,
  infer or download. The existing journal/lease owns coordinated activation,
  history, actual upstream rechecks, rollback and stopped-owner recovery.
- Stable storage: `artifacts/production-timeline/active.json`, `versions/`,
  `media/`, `captions/<content-hash>/subtitles.{json,srt,vtt}`,
  `transactions/<id>/journal.json`, `pacing-blocker.json`; shared lease
  `.render-package-visuals.lock`. Only owned partials are cleaned; never steal
  a live lease or overwrite divergent state. Blockers bind policy/source and
  survive reload, while obsolete blockers do not govern new inputs.
- Deterministic workspace chunk registrations use `production-pacing-audio-`
  with content hash and type `paced-narration-audio`; workspace UTF-8 hashes
  are distinct from raw-byte member/media SHA-256 identities.
- Producer request is `render-package`; output is `render-package/manifest.json`
  with video-render-package.v1. Mark actual declarative HTML with
  `data-source-range-id`, `data-scene-id`, `data-cue-id`, finite data-start/
  data-duration/track, unique IDs and direct-root audio. Use sceneVisibility
  separately from source/spoken spans; only reachable nested clocks count.
  Import/finalize check placements independently of producer declarations.
- Programmatic service/planner/provider calls accept AbortSignal, which reaches
  the process boundary and commit rechecks. Existing HTTP operation has no new
  cancellation/settings endpoint; normal route/command operation sets are intact.

## Dependency and configuration resweep

No declared blocked-by change; no roadmap ownership inferred from thematic
similarity. Consumed scope is complete: approved artifact/section/narration
linkage and review/edit/approval freshness; source audio generation/preview/
regeneration and cached timing; source/production export readiness; existing
workspace registration/lease; timeline generate/read/validate/readiness; package
request/prepare/producer/import/inspect/approve/immutable execution; quality and
image scene timing; shell stage/client/mounted controls. No consumed capability
is silently unexposed or assigned to an unnamed later change.

| Requirement | Verified usable/failure/setup proof |
|---|---|
| Pause/lead-in/algorithm configuration | Public invalid finite/range tests, runtime restart staleness and typed override; docs name one default edit/restart/successor sequence. |
| Source WAVs, complete timing and approvals | Real sample/hash checks and original media proof; missing/stale/ambiguous/corrected-input tests; immutable raw recognition and history. |
| Node >=22, npm/tsx, FFprobe | Current full suite's actual producer/media command tests and task 6.0d package smoke; native rate/stereo and missing/invalid probe/media/storage tests; README/narration/render setup. |
| Python 3.12.13, NumPy 2.2.6, ONNX Runtime 1.27.0 | Real worker fingerprint/inference, missing/invalid Python/ONNX/worker and runtime mismatch; explicit uv sync and manifest/lock pins. No package upgrades hidden in the pin. |
| New pinned CPU acoustic model | Explicit installer download with all four hashes, positive offline-source install/reuse, incorrect/missing bytes and owned partial cleanup; lazy missing-model failure through route/restart; no runtime network download. |
| FFmpeg | Actual model resampling and preview encode/decode; explicit missing-FFmpeg worker test returns actionable tool setup. |
| Writable project/temp/registration/lease/journal | Real and injected fault tests, schema-2 rollback/restart/concurrency/source-race tests; typed storage recovery, stopped-owner journal instructions and cleaned temp directories. |
| HyperFrames/Chrome/parse5/frozen renderer | Existing installed pinned parser/factories; real producer/import and previous full-package render plus current three preview lint/validate/inspect/render/frame/audio checks; render-tool preflight/setup retained. |

No new credential, GPU, external service, port, application env var, flag,
database, bucket or webhook. Source TTS/alignment dependencies retain shipped
provider setup/graceful failure; pause-only work explicitly throws if invoked.
Existing cache/Python configuration is reused. Optional acoustic inference is
needed only on strict-gap conflicts and absence remains an actionable blocker,
never an unverified cut.

## Archived dependencies and unrelated deferrals

Project index/archive/local records were cross-checked by ID/title/status/
location and reciprocal PIL-39–42 links. Audit startup counts were 35 Closed, three Deferred and four In progress.
After the verified final gate: 39 Closed, three Deferred, no Open/In progress;
local ICL-1–4 all Closed. Index/archive/reciprocal links agree.

PIL-31 and PIL-38 shipped caption closure proofs resolve via exact archive
fallback to `2026-10-21-fix-caption-display-allocation` and
`2026-10-22-improve-caption-phrase-grouping`; their final-gate sections and
required closure were read. Existing allocation/grouping/readability/global
clock interfaces remain implemented/reachable/configuration-safe and are
revalidated by current full tests and actual mapped exports; historical media
results are not substituted for current pacing proof. No dependency record is
reopened or silently weakened. Package/image dependencies are exercised by
current producer/import/image tests and native smoke, rather than claiming
old gates prove new acoustic behavior.

Unrelated Deferred PIL-6: explicit manual artifact import/readable empty handoff
collection until named `wire-agent-handoff-local-shell` work. PIL-36: image-only
intake with explicit video rejection until operator video intake. PIL-37:
metadata-only screenshot recording until real source-screenshot byte upload.
Their owners/triggers and graceful boundaries remain intact and are covered by
current existing route/intake tests; no new deferral or ownerless path.

## Design consistency and completion levels

No unapproved design divergence. The approved bounded lexical equivalence,
isolated script substitution and word-container compatibility amendments remain
explicit, preserving conservative outside-family rejection. The independently
approved acoustic amendment adds the model/separate endpoints/schema 2/cache
contract, replacing the initial proposal's no-new-model assumption. Final audit
mechanically reconciled that stale proposal impact sentence and planning audit
with the already approved design/contract; no new behavior or decision.

Task 1.1 is mechanical fixture work; 1.2–1.3/2.1–2.3 are boundary contracts and
planning now reached by actual runtime 3.4/4.1–4.3. Tasks 3.1–3.3 boundary
implementation is consumed by coordinated production. Tasks 5.1–5.3 provide
actual authoring/import/real render; 6.0a is exploratory, 6.0b/c boundary
implementation now consumed by real 6.0d worker/publication/startup. Task 6.1
provides actual reported-project previews/source/media proof, 6.2 operator
documentation. Task 6.3 owns the final whole-change verification and closure.
No completed boundary has an unfinished runtime owner after the current proofs.

All four closure requirements are implemented and reachable. Subject-specific
verification and current setup are present; no remaining dependency is unowned.
The complete final suite/build and all six closure items pass; ICL-1–4 and
PIL-39–42 are Closed, with exact proof in [the final gate](phase-3.md#final-gate).
