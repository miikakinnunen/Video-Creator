# Phase 1 public-surface and integration audit

Scope: Sections 1–2 of `fix-caption-display-allocation`, tasks 1.1–2.3.
This audit covers the current code and the task evidence in `phase-1.md`.
It does not claim Phase 2 UI or saved-media acceptance.

## Public contracts carried to Phase 2

No new discriminant or persisted schema was introduced in Phase 1. Relevant
complete existing value sets, which callers must continue to handle:

- `CaptionFormattingResult.status`: `formatted` (cues) | `failed` (issues).
- `CaptionFormattingIssue.code`: `missing-word-timing` | `word-too-long` |
  `timing-limits-unsatisfied` (`src/narration/caption-formatter.ts:31`).
- `SubtitleExportBundleResult.status`: `generated` (richJson/srt/vtt) | `failed`
  (issues). Export issue codes: `cue-outside-audio` | `cue-order-invalid` |
  `timing-limits-unsatisfied` (`src/narration/subtitle-export-bundle.ts`).
- The narration service maps formatter/export issues to the existing persisted
  `caption-timing-unsatisfied`. `captionFormattingIssues` remains optional and
  uses the existing narration schema. Absence and empty arrays remain accepted;
  malformed/negative/nonfinite duration evidence is rejected by state validation.
- `ShellNarrationIssueDto` (`src/shared/shell-contracts.ts:457`) carries `code`,
  `message`, optional `field`, `segmentId`, `cueId`, `measuredDurationSeconds`,
  `requiredDurationSeconds`, `remediation`, `segmentIds`, `providerId`.
  Numeric fields are independent optional evidence, not universal prerequisites
  for displaying an issue. Existing saved issues remain accepted.
- Existing `NarrationRecommendedNextAction` values, unchanged here:
  `generate-audio` | `generate-timing` | `export-subtitles` | `generate-timeline` |
  `ready-for-render`. Phase 2 owns its approved distinct failure-review addition;
  do not infer success or alignment absence from a missing cue count alone.
- Typed mutation responses remain `succeeded` (outcome/stage) | `blocked`
  (issues/stage). Blocked HTTP operations return 409 and the typed client throws
  `ShellApiError` carrying that payload. `lastSuccess` describes an earlier named
  operation, not the status of a blocked retry (`src/backend/server.ts:826`).

The compiler and tests enforce these existing union spellings. The convention
that later UI code must retain is semantic: show every issue without requiring
numbers, respect current readiness over historical success, and preserve the
meaning of named candidate measurements instead of inventing a duration deficit.

## Allocation and diagnostic conventions

`formatCaptionCues(segments, options)` remains exported from `src/index.ts:276`.
Its injected optional `synchronizationToleranceSeconds` defaults to 0.3 and must
be finite/nonnegative. No production UI/config toggle is introduced. Defaults
remain 42 characters/line, two lines, 20 cps, 0.4–7 s, and 40 ms gaps
(`src/narration/narration-subtitle-service.ts:1326`). The shared 20 cps constant
is `src/shared/caption-readability.ts`; analyzer text count remains JS length.

The source words, phrase membership, audio bytes/duration and canonical clock
are immutable allocation inputs. Candidate windows borrow actual adjacent
silence or allow at most the configured edge displacement across speech, stay
within their own segment and positively intersect their own speech. One global
integer-ms predecessor DP retains a complete witness, with stable tie-breaking
and preferences constrained by the next witness. No heuristic infeasibility cap
was added. Complexity and the exact-threshold search limitation remain in
[task 1.3](phase-1.md#task-1-3).

Formatter returns are segment-relative. A fractional cumulative audio offset
therefore permits fractional-ms relative values; do not round them before adding
the original offset exactly once. Service globalization only translates and
serializes to three decimals (`narration-subtitle-service.ts:1336`). The quality
reader consumes those global serialized intervals directly; containing scene
start times are never added. Timeline linkage assigns a cue by midpoint and may
accept a cue crossing a scene boundary within canonical tolerance.

Task 2.3 diagnostics identify a named first-word candidate at the farthest
reachable word boundary, not an alleged uniquely failing complete grouping.
The phrase/segment suffix is not counted as a local reading requirement. Numeric
fields are emitted only when the candidate's synchronization/gap/max-duration
upper bound proves a reading/min-duration deficit; the message says "at most".
The defensive final service gap guard also omits duration fields; a valid global
witness cannot reach it. Synchronization/positive-intersection/final-clock conflicts and layout/missing
word timing need no invented numbers. Export duration measurements apply only
to an actual serialized reading-speed failure, not audio bounds/order. Source
word-timing absence explicitly requests word-level alignment. An unchanged
allocation retry may repeat the failure; re-alignment is not promised to help.

## Runtime roots, exact identities and reachability

Inspected current `src/backend/start.ts:337–387`: actual production timing with
hashing/file-backed timing store is injected into narration, and the same timing
service is injected into `createProductionTimelineRuntime`. Narration uses real
workspace registrations and timeline readiness. No shadow registry or alternate
runtime implementation was introduced. Root construction's normal entrypoint
listener is guarded by existing `NODE_ENV=test`; the explicit service smoke
sets that guard before importing it and uses Fastify `inject`.

Inspected `src/backend/server.ts:581–629`, `src/frontend/api-client.ts:337–346`,
and `src/entrypoint/narration-command.ts`: normal timing, export, timeline,
readiness and preview operations remain registered and scriptable. Typed DTO
fields propagate without a narrowed diagnostic projection. Current requests
reach the changed formatter through real startup construction; route evidence
is the 27-call smoke in [task 2.3](phase-1.md#task-2-3).

Exact portable file paths from `src/narration/narration-subtitle-service.ts`:

- `artifacts/narration/active.json`
- `artifacts/narration/speech-timing.json`
- `artifacts/narration/subtitles.json`
- `artifacts/narration/subtitles.srt`
- `artifacts/narration/subtitles.vtt`
- `artifacts/narration/versions/v<version>/` (state plus immutable export snapshots)
- `artifacts/production-timeline/active.json` (timeline runtime/persistence)

Exact active artifact IDs: `narration-state`, `narration-audio-<segmentId>`,
`narration-speech-timing`, `narration-subtitles-rich`, `narration-subtitles-srt`,
`narration-subtitles-vtt`, `production-timeline`. Stage ID is
`narration_subtitles`. Failure withdraws current captions/exports; preserved bytes
are historical only. Success clears persisted failure and re-registers current
successors; export/timeline regeneration remains required before readiness.

## Dependency surface and configuration resweep

No declared `blocked-by` metadata or dependency on an active unshipped change.
The complete relevant narration delta, design decisions 1–4 and shipped timeline
spec were rechecked against current implementation. Shipped narration timing,
exports/history/readiness, canonical timeline linkage/freshness, quality global
input/analyzer, scriptable commands and shell mutation boundaries are consumed
through their normal existing interfaces. Public export/factory/provider registry
and shell route/client surfaces were inspected; no new dependency capability is
silently unexposed. Package generation/render execution/quality review remain
their existing owners; this phase verifies caption-dependent stale/preflight
behavior, not a new render. UI rendering/recovery ownership is ICL-2/tasks 3.1–3.3.

No package, binary, credential, port, model/provider selection or application env
var was introduced. Existing Node/tsx are pinned project tools. Existing optional
production narration requires Python/uv, cached Kokoro/Whisper assets and FFprobe;
`docs/narration-runtime.md` documents setup, offline verification and exact cache
layout. Current empty-cache verification observes exit 1, blocked status, missing
model/voice/alignment codes, nonempty remediation and that setup-document path.
Production provider startup tests observe actionable missing-Python/FFprobe
issues and no mock fallback. No model is downloaded implicitly. The explicit
saved-media/source-directory preflight and actual-model acceptance remain
ICL-3/tasks 4.1–4.3; synthetic smoke is not presented as that proof.

## Closure checklist and carried ownership

ICL-1 checklist: implemented (global allocation and truthful durable evidence),
reachable (normal startup graph and typed routes), verified (exact task/scenario
proof plus phase suite/build), configuration-safe (no new production dependency;
existing offline missing-cache/setup tests), dependency-complete (all relevant
current boundaries exposed, ICL-2/3 own the remaining scope), and current
verification (linked task and phase-gate evidence). Transition to Closed is
permitted only after the recorded phase suite/build pass.

PIL-31 remains In progress: Phase 2 still owns distinct shell failure review,
mounted UI recovery, saved double-slit-copy acceptance and final whole-application
verification. ICL-2 and ICL-3 remain Open with exact owners above. Existing unrelated
Deferred PIL-6/36/37 retain their named future triggers; no status/evidence is
borrowed from those records to close caption work. All three local records link
to active PIL-31; its reciprocal link remains ICL-1 and records the aggregate
remaining obligations. No archived project record is relied on for new closure.

Design divergence: none for Phase 1 decisions 1–4. The diagnostic names a failing
candidate rather than claiming a unique impossible grouping; the global clock
requires unrounded segment-relative returns for fractional offsets. These are
implementations of the approved design, not a new product contract. No migration,
production schema version or original-project rewrite occurs.

Completion-level audit: 1.1 and 1.4 verification-only; 1.2/1.3 formatter boundary
implementation, integrated by 2.1–2.3; 2.1 boundary implementation, normal runtime
chain proved by 2.2/2.3; 2.2 and 2.3 synthetic runtime capability. Current startup,
registration, missing-runtime recovery and reachability have concrete evidence.
Actual saved-media/model execution remains separately owned by ICL-3/4.2, and
operator presentation by ICL-2/3.1–3.3. The phase gate does not claim full change
completion.
