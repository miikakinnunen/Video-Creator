# Whole-change public-surface and integration audit

Change: `fix-caption-display-allocation`, schema `spec-driven`, both phases.
Current exact commands/scenario mapping: [final gate](phase-2.md#final-gate).
Earlier allocator/diagnostic contracts: [Phase 1 audit](phase-1-public-surface-audit.md).
Real-model report: [disposable media acceptance](caption-media-copy-report.json).

## Whole-change surface set and complete discriminants

Constructed from proposal/design/both complete delta specs/tasks, current Phase 1
handoff, both phase evidence files, the Phase 1 surface audit, current diff and
prior implementation history. Current working diff alone was not used as scope.
Re-read relevant shipped narration, shell, canonical timeline and quality contracts.

- `src/narration/caption-formatter.ts:11`: public options retain all existing
  limits plus optional finite/nonnegative `synchronizationToleranceSeconds`,
  default 0.3. `formatCaptionCues(segments, options)` is exported by
  `src/index.ts:276`. Result: `formatted` | `failed`. Issue codes:
  `missing-word-timing` | `word-too-long` | `timing-limits-unsatisfied`.
- `src/narration/subtitle-export-bundle.ts`: result `generated` | `failed`;
  issue codes `cue-outside-audio` | `cue-order-invalid` |
  `timing-limits-unsatisfied`. Public export remains in `src/index.ts`.
- `src/narration/index.ts`: unchanged persisted narration schema 2, timing schema 1.
  Segment states `pending` | `generated` | `failed` | `stale`; timing quality
  `exact` | `estimated`; subtitle formats `srt` | `vtt`; provenance
  `provider-native` | `transcribed` | `forced-aligned` | `estimated`;
  readiness `ready` | `blocked` | `stale` | `warning`.
- `src/shared/shell-contracts.ts:61`: recommended actions are exactly
  `generate-audio` | `generate-timing` | `review-caption-failure` |
  `export-subtitles` | `generate-timeline` | `ready-for-render`.
  Mutation kinds remain `generate-audio` | `regenerate-segment` |
  `generate-timing` | `export-subtitles` | `generate-timeline`.
  Mutation responses: `succeeded` (outcome/stage) | `blocked` (issues/stage).
  Preview: `ready` (segments/warnings/optional stage) | `blocked`
  (issues/optional stage). Stage timing: `missing` | `current` | `stale`.
- Existing issue code `caption-timing-unsatisfied` and optional
  `captionFormattingIssues` are retained. Shell diagnostic fields remain code,
  message, optional field/segmentId/cueId/measuredDurationSeconds/
  requiredDurationSeconds/remediation/segmentIds/providerId. No new issue
  discriminant or persisted field. Earlier valid absence/empty arrays remain valid.
- New explicit acceptance CLI `verify-caption-media-copy.ts`: `verified` exit 0,
  `blocked` exit 1, `unavailable` or `skipped` exit 2; help exit 0. Missing opt-in,
  source or runtime is `executed: false`. `--run --source-directory <directory>`
  is required for actual media. It is not an automatic test or production setting.

Compiler/enumeration tests enforce exhaustive labels; semantic conventions below
remain important even where a future change could still compile.

## Conventions and exact identities

The allocator preserves source words, phrase identity, timing, WAVs and measured
segment duration. Defaults stay 42 characters × two lines, 20 cps, 0.4–7 s and
40 ms gaps. Actual adjacent silence is available beyond 300 ms; across-speech
edge displacement stays bounded and displays positively intersect their own speech.
The common integer-ms predecessor allocation retains a complete feasible suffix.
Complexity/no-cutoff contract remains [task 1.3](phase-1.md#task-1-3).

Formatter times are segment-relative and may have fractional milliseconds due to
fractional cumulative offsets. Add the original offset once, then serialize;
do not round relative values first. Service globalization does not independently
repair joins. Rich/SRT/VTT share final intervals, and the production quality reader
retains those global values. Canonical scene membership is by linked midpoint,
including valid scene-crossing cues; never add a scene offset or invent a fallback.

Diagnostic seconds describe a named candidate upper bound or an actual serialized
reading-speed interval. They do not universally exist, and a remaining-text lower
bound does not prove a local deficit. Rendering keeps missing numeric evidence
absent. Review is primary for a persisted caption blocker with verified audio;
secondary retry requires audio and does not promise improvement. Earlier named
success is historical when current subtitles are blocked. Optional lastSuccess is
not fabricated or newly persisted on reload.

Exact artifacts and registrations remain:

- `artifacts/narration/active.json`, `artifacts/narration/speech-timing.json`,
  `artifacts/narration/subtitles.json`, `artifacts/narration/subtitles.srt`,
  `artifacts/narration/subtitles.vtt`, `artifacts/narration/versions/v<version>/`.
- `artifacts/production-timeline/active.json`; artifact ID `production-timeline`.
- `narration-state`, `narration-audio-<segmentId>`, `narration-speech-timing`,
  `narration-subtitles-rich`, `narration-subtitles-srt`, `narration-subtitles-vtt`.
- Shell stage `narration_subtitles`; guided review anchor `#caption-failure-review`;
  timing/retry button `#generate-subtitle-timing`.
- `/api/projects/:projectId/narration/preview`, `/generate`,
  `/segments/:segmentId/generate`, `/timing`, `/export`, `/timeline`, `/readiness`,
  `/render-preflight` under the same narration prefix. Blocked mutations return
  HTTP 409; `ShellApiError` retains the typed stage/issue payload.

## Startup, registrations and reachability

Re-read `src/backend/start.ts` default factory/DI/timing store/hash/adapter and
narration/timeline construction, `src/backend/server.ts` preview/mutation/readiness
routes and outcome mapping, `src/frontend/api-client.ts` client and error mapping,
`src/narration/narration-stage.ts`, `src/backend/workflow-projection.ts`, and App
primary navigation, labels, gates, summary and blocked response handling.
Every recommended-action consumer found in src was accounted for. Production
provider registry/factory remain unchanged. `runNarrationCommand` and
`runTimelineCommand` retain their public scriptable operations and exports.

Production timing is injected into both narration and canonical timeline; the
formatter reaches normal timing, persisted current exports/registrations,
readiness and quality. The production quality runtime injects
`createProductionCaptionQualityInputReader` into the structured analyzer;
its global-clock/link validation was inspected and tested. Package lifecycle
and renderer readiness consume canonical identities through existing roots.
No shadow registry, new route, startup service or schema migration is introduced.

Current reachability proof: normal-startup 27-route synthetic service chain,
real typed-route mounted failure/reload/retry/recovery, and actual local-model
10-route double-slit copy through two normal successor cycles. Source documents,
WAVs, editorial approvals and generated history are preserved. Failed captions
withdraw current registrations, block export/timeline/preflight after restart and
clear only on a successful successor. Downstream stale package/request behavior
is covered by current full-suite lifecycle/quality/input-preparation regressions.

## Dependency and configuration completeness

No declared blocked-by change. Archived `align-caption-quality-contracts` is
shipped and its complete relevant global-clock/readability/history obligation
is re-audited here; its earlier pending final application audit is satisfied by
this whole-change gate. Original unique PIL-31 proof remains intact. Shipped
narration/timing/export/readiness, shell actions, timeline generation/read/
validation/readiness, quality reader/analyzer and package/preflight capabilities
are exposed through their normal existing boundaries. Nothing relevant is
silently consumed but unexposed. Full render/assessment/review/baseline/sample
operations retain their existing owners; this correction creates no new
render-package or publication obligation.

No new package, binary, application env var, credential, provider/model, port,
database, feature flag, storage or webhook. Existing Node/tsx and local
Python/uv/cache/FFprobe prerequisites are documented in `docs/narration-runtime.md`.
Existing runtime verifier checks pinned packages/model/voice and actionable setup.
Current command regression proves missing Python is unavailable with setup and no
copy; existing missing-cache/provider tests in the full suite cover model/tool
absence. Actual offline verification is usable and actual alignment succeeds.
No sync/model download is implicit. Source-directory opt-in and missing-source
recovery are documented/tested. Normal startup uses the installed local model
path; no new cache/model selection occurs.

Verifier ownership: copies/hashes regular source files, rejects unsafe links,
operates on a separate writable temporary root, uses normal services, scopes
worker OS TMPDIR to that owned root and restores it, then closes its in-process
server and removes the root. No listener, original-project mutation or forced
approval/current artifact state. Its diagnostic analyzer uses synthetic,
nonpersisted assessment/layout context around real exported cues and canonical
links; no authored-layout, render or human-playback gate is claimed.

## Closure checklists, deferrals and completion levels

ICL-1: implemented bounded allocation/global integration; reachable normal startup,
registered timing/export/timeline/quality; verified oracle, joins, diagnostics,
exact exports/history/failure/restart/recovery; configuration-safe with existing
runtime setup/unavailable proof; dependency-complete; current full-suite/build
and actual-model acceptance support prior task-specific evidence. Remains Closed.

ICL-2: implemented typed review/guidance/diagnostics/historical-success distinction;
reachable via real routes/client and mounted App; verified missing alignment,
block/reload/retry/successor; no new config/dependency; current full-suite/build
and exact Section 3 evidence. Remains Closed.

ICL-3: documented source/runtime preflight; reachable explicit CLI with tested
skip/unavailable/help and real-model copy execution; verified original/WAV/history,
exact exported clock/analyzer limits, complete current timeline/registrations and
numeric tight boundaries; configuration-safe and no implicit downloads;
dependency-complete; current whole-change suite/build/audit plus durable report.
Transition to Closed is justified after final evidence/ledger reconciliation.
PIL-31 aggregate original and corrective requirements are all verified; transition
to Closed/archive, retaining all unique earlier evidence and an active anchor
forwarder for prior links.

Completion levels: tasks 1.1/1.4/4.1 are verification/documentation, not runtime
claims. Formatter/task 2.1 boundaries are wired by 2.2–2.3; Section 3 boundary work
is closed by 3.3. Task 4.2 is actual-model runtime capability on a disposable copy;
4.3 is whole-change verification. No incomplete boundary has an unowned runtime
path or an unsupported capability claim.

Unrelated Deferred records remain active with verified graceful behavior and
named owners/triggers, rechecked against the current full suite:

- PIL-6: readable empty research/script/storyboard handoffs plus manual import;
  owner `wire-agent-handoff-local-shell` in the named issue. Current active-artifact
  route/full-suite coverage retains this deliberate unavailable capability.
- PIL-36: current image-only workflow rejects video and exposes no clip-audio
  controls; trigger operator video intake after image-first delivery. Current
  image-route/UI/full-suite proof covers the graceful boundary.
- PIL-37: source screenshot control explicitly records metadata, not bytes or
  scene assignment; trigger actual source-evidence screenshot byte upload.
  Current source route/UI/full-suite proof preserves the label/behavior.

No substantive Open/In progress/ownerless record remains after the audited
transitions. Project index: 34 Closed / 3 Deferred; local: three Closed.
Archive contains the full PIL-31 record; its index/status/location and all local
PIL links/reciprocal references are checked. No unrelated record is modified.

## Design comparison and limits

No divergence from design decisions 1–6. Global fractional relative offsets,
constrained-candidate wording and optional measurements implement the approved
contracts. Double-slit transcript text differences are explicitly reported and
accepted through normal alignment/timeline checks; exact transcript equality is
not inferred. Actual source history was empty, so a second normal successful
successor proves immutable export history. Numeric synchronization inspection
is not human playback review. Six existing opt-in render/sample tests remain
skipped, not passed; the separately executed real-media caption check passed.
No technical render, authored package or publication quality gate is claimed.
