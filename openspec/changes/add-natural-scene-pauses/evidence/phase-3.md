# Phase 3 evidence

## Resume audit

2026-10-23: selected completed-phase resume from the authoritative Phase 2
handoff. Branch `add-natural-scene-pauses`, schema `spec-driven`, CLI/task
progress 13/19 complete, six pending in Sections 5–6. No implementation task
started and no Phase 3 interface approval recorded. Build remains `npm run build`.
Test directory remains `tests/29_add-natural-scene-pauses/`.

Read complete proposal, design, tasks, delta capability specs, planning audit,
current handoff and local ledger; read required Phase 1/2 public-surface
inventories and relevant task/gate evidence. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; current local ledger
`integration-ledger.md`. Project counts: 35 Closed, three Deferred, three
In progress, one Open; local: three In progress, one Open. PIL-39–42 match
ICL-1–4 and reciprocal links. No formal blocked-by change; no archive closure
is used as proof of pacing. Statuses unchanged.

Cross-checks: default policy remains 1.0/0.4/algorithm 1; runtime factory
selects it and constructs real pacing/media/publication adapters. Source ranges
retain half-open sample bounds and derivedMedia identities, independently of
sceneVisibility. Publisher registers mapped exports/timeline while original
narration remains source-clock data. Producer request builder still gathers
original spoken-span audio references; producer inspect lacks explicit pacing
placements. Existing structural package helper schedules original audio and
derives scene edges from spoken spans. These are expected pending 5.1–5.2
obligations, not new verified package capabilities.

Executed outside sandbox:

- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-2-runtime-smoke.mts`
  exited 0, all five acceptance statements passed: selected-policy restart and
  regeneration; real registration failure with HTTP 409 and exact rollback;
  source-export invalidation; typed override without alignment; source audio
  regeneration prerequisites and approved/history-byte preservation. Disposable
  fixture cleaned by its finally block. Synthetic speech/structural package;
  does not prove paced composition placement or real rendering/listening.
- `npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation tests/27_scene-image-intake --maxWorkers=2`
  did not pass: image `package-image-lifecycle.test.ts` exceeded its original
  60,000ms timeout; `production-visual-producer.test.ts` reported two 5,000ms
  timeouts (inspection and recording), with ten other cases passing. Stopped
  this owned run and its workers after those failures (exit 143), rather than
  claiming an incomplete selection passed. Log:
  `/tmp/pacing-phase3-resume-tests.log`. Root cause not established; do not
  classify as infrastructure or increase timeouts without further evidence.

- Diagnostic isolation: `npm test -- tests/27_scene-image-intake/package-image-lifecycle.test.ts --maxWorkers=1`
  outside sandbox exited 0: one file / one test passed, test 17.41s, total
  20.03s, with original timeout/assertions unchanged. The first selection
  overlapped the separate runtime smoke. This establishes a passing isolated
  lifecycle, not the cause of the first timeouts or a complete focused pass.

- Repeated exact focused command above after the separate smoke completed,
  unchanged `--maxWorkers=2`, assertions and timeout limits, outside sandbox:
  exit 0, 81 files passed / three opt-in files skipped; 568 tests passed /
  four opt-in tests skipped, 124.79s. Both previously timed-out files passed.
  Log `/tmp/pacing-phase3-resume-serial-smoke.log`. Initial timeout cause is
  unproven; overlapping proof processes were removed from the successful run.
- Index audit found 42 unique project rows with counts above, verified
  reciprocal PIL-39–42/local statuses and handoff Markdown file targets.
  `git diff --check` passed. Repository status contains only this new evidence
  file; no dev-server changes or generated repository smoke artifacts remain.

Resume checks now pass. Previous Phase 2 handoff remains authoritative; no new
implementation or completed-phase claim replaces it. Implementation waits for
the required new-phase interface approval below.

## Approved Phase 3 interfaces

User approved this checkpoint with “it does” on 2026-10-23. The approval
covers the following phase scope and interfaces; it does not authorize a
multi-task bounded batch or waive the section-continuation checkpoint.

Scope: Phase 3, Sections 5–6, tasks 5.1–6.3. Begin with 5.1 only; no bounded
batch. Behavior tasks use public RED–GREEN–REFACTOR; verification/documentation
tasks use their smallest reliable checks. Build remains `npm run build`.

1. Prepared authoring inputs / producer inspection: expose an optional typed
   pacing snapshot derived from the current timeline, retaining plan schema 1,
   policy/hash, ordered sourceRanges with verified derivedMedia, explicit
   inserted/editorial intervals, sceneVisibility and mapped caption identities.
   Original WAVs remain provenance; derived chunks are executable inputs.
   Add deterministic content-bound chunk registrations to coordinated successor
   publication where needed by the existing expectedInputs/registration
   contract; include those writes in existing rollback/recovery ownership.
   Keep inspect results current|blocked|conflict and six upstream identities.
   Stale prepared requests require refresh through the existing workflow.
2. Package import/readiness: pass the current canonical pacing snapshot through
   the upstream-reader boundary. A dedicated placement inspector receives
   inspected frozen members and the plan, resolves package-local HTML/nested
   compositions using structured parsing, and checks actual audio start/duration
   and chunk hashes, scene identity/visibility and caption text/global intervals.
   Declared metadata alone cannot prove placements. Missing, duplicate,
   continuous-original, shifted or unverifiable canonical placements block with
   scoped package issues and regenerate-render-package recovery. Use explicit
   declarative timing/identity markers for paced scene/audio/caption elements;
   unsupported dynamic scheduling must fail actionably rather than be trusted.
   Preserve video-render-package.v1, byte identities, approval and frozen retry.
3. Inject file/reference inspection at the package boundary; keep the canonical
   plan-to-placement comparison cohesive and free of persistence side effects.
   Default adapter/backend startup owns registration of the actual inspector.
   Producer finalize uses the same contract where practical; application import
   independently validates it. Audit quality and scene-image consumers against
   sceneVisibility/captionMappings instead of raw cumulative segment offsets.
4. Media proof: use existing FFprobe/FFmpeg/HyperFrames/browser adapters on
   disposable fixtures, same-WAV and cross-section boundaries; retain measured
   silence, exact source sample/hash proof, before/during/after visual frames
   and mapped caption intervals. Task 6.1 uses only a disposable double-slit
   copy and produces 0.9/1.0/1.2 previews, retaining the 1.0 default. Owned
   temporary output cleanup belongs to each proof; retain reviewable evidence.

Obligations: ICL-4/PIL-42 progresses through 5.1 authoring, 5.2 actual import
validation and 5.3/6.1 render/listening proof; 6.3 owns final closure. ICL-1–3 /
PIL-39–41 retain media acceptance/setup/final owners 5.3/6.1–6.3; source,
publication and startup regressions must remain green. No closure transition
until actual acceptance evidence and required gates pass. No new model,
credential, environment variable or settings screen is proposed.

## Task 5-1

Classification: behavior; completion level: runtime capability. Public scenarios:
prepared inputs/real producer expose all derived chunks and canonical timing;
finalization preserves exact mapped exports/chunk identities; existing paced
successors can explicitly upgrade registrations; quality and image/visual
planning consume mapped clocks. Actual composition-placement validation remains
5.2; real speech/render/listening remains 5.3/6.1.

Public RED commands:
- `npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts`
  outside sandbox failed one: prepared request omitted paced audio inputs.
- `npm test -- tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts`
  failed three / passed one: shifted/wrong-scene rich cues were accepted and
  visual planning used spoken boundaries 2.31/2.69 instead of visibility 2.6.
- Package finalization regressions failed two: source media substitution was
  accepted as a successor. First audio fixture later proved an entire unsplit
  source WAV was byte-identical to its valid derived chunk (idempotent success
  was correct); changed substitution to a different original section WAV rather
  than rejecting equal bytes or weakening the media identity requirement.
- Explicit-regeneration regression failed with HTTP 409: identical-successor
  reuse could not add missing chunk registrations. Upgrade now requires all
  existing timeline/export/media checks before journaled successor publication.

Focused GREEN:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts`
outside sandbox -> five files / 37 tests passed, 29.84s. `npm run build`
passed after adding explicit narrowing for the optional producer snapshot in
the test. Stronger media/generated-visual/caption-plan assertions were added
after this run and are included in the subsequent integration selection.

Public changes: producer `CurrentRenderPackageVisualInputs.pacing?: ScenePacingPlan`
is an immutable schema-1 snapshot, preserving existing result discriminants and
six identities. Requests pin deterministic `production-pacing-audio-<raw-hash>` /
`paced-narration-audio` workspace registrations. Coordinated publisher owns
these registrations in the existing project.json journal, rollback and restart
contract; retains immutable historical chunks. Workspace registration hash is
UTF-8; media/member identity is independently raw-byte SHA-256. Source WAVs
remain provenance, unchanged. Finalizer requires range-ID narration tracks with
exact derived member hashes and byte-identical mapped subtitle tracks, including
before idempotent return. Does not yet prove actual HTML placement.

Consumer audit: production request builder/producer now supply chunks/plan;
shared package fixture schedules each range once, uses sceneVisibility and
mapped global cues with explicit source-range/scene/cue markers. Quality reader
checks pacing mapping identity/interval and visibility instead of accepting
midpoint-only drift; preserves legacy midpoint behavior. Renderer public plan
uses canonical visibility for segment/image/generated layers and mapped caption
intervals. Frozen execution already copies approved members and transforms URLs
without retiming; source formatting/stage measured totals intentionally remain
on the source clock. No other raw offset/one-file-per-segment production
package consumer found in src/render, src/quality or src/production-workflow;
legacy source-clock formatter offsets are not production scheduling. Producer
skill/contract/command guidance documents markers, chunks, gaps and source
versus production identity. Actual import enforcement is the exact next task.

Ledger delta: ICL-4/PIL-42 Open -> In progress; authoring path verified,
actual placement/import/render/listening remains 5.2–5.3/6.1, final closure 6.3.
Project counts now 35 Closed, three Deferred, four In progress, zero Open;
local four In progress. ICL-1–3 remain unchanged. No new tools, credentials or
configuration; existing Node/tsx, FFprobe, contained storage and producer setup
remain applicable, pacing setup docs owned by 6.2. Disposable workspaces cleaned
by fixture finally blocks; no original external project changes.

Task 5.1 final integration selection:
`npm test -- tests/29_add-natural-scene-pauses tests/13_production-narration-timeline tests/23_repair-render-package-input-preparation tests/27_scene-image-intake tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=2`
outside sandbox -> exit 0, 85 files / 595 tests passed, three opt-in files /
four opt-in tests skipped, 171.28s. Includes stronger image/generated visual
and mapped caption interval assertions. Log `/tmp/pacing-5-1-regression.log`.
`npm run build` passed; `git diff --check` passed. Task 5.1 checked after
proof/ledger updates; overall 14/19, Phase 3 1/6.

## Task 5-2

Classification: behavior; completion: runtime capability. Public RED:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts`
outside sandbox failed: normal selected-task import accepted HTML with an
unrecognized source-range marker. No producer declaration or member hash was
invalid: the test recomputed actual member/package hashes independently.

GREEN: `npm test -- tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts`
outside sandbox -> three files / 13 tests passed, 34.41s. `npm run build`
and `git diff --check` passed. Expanded existing-surface selection:
`npm test -- tests/15_render-package-handoff-lifecycle tests/17_complete-local-render-runtime tests/23_repair-render-package-input-preparation tests/27_scene-image-intake tests/29_add-natural-scene-pauses --maxWorkers=2`
-> 95 files / 660 tests passed, one existing 48kHz stereo media test exceeded
its unchanged five-second limit; four opt-in files / five opt-in tests skipped.
No placement/lifecycle assertion failed. Diagnostic unchanged-limit recheck
`npm test -- tests/29_add-natural-scene-pauses/pacing-media.test.ts --maxWorkers=1`
outside sandbox -> 11 tests passed, 13.94s. This is focused task verification
with an isolated timeout recovery, not a claimed clean final full-suite gate.
Logs: `/tmp/pacing-5-2-focused.log`, `/tmp/pacing-5-2-regression.log`,
`/tmp/pacing-5-2-media-recheck.log`.

Scenario map: normal production import/readiness and producer finalizer check
actual reachable HTML plus copied-byte identities. Ten import mutations cover
missing range, shifted audio, wrong scene edge, forged/shifted cue, missing clip
class, wrapped audio, source trimming, runtime scheduling and absent track.
Same-WAV inspector matrix verifies source-chunk identity/duration despite equal
root duration, missing/duplicate ranges, wrong caption text, nonnumeric timing
and unreachable decoy markup. Positive standalone/nested scene/caption clocks
resolve document-relative member paths and offsets; narration remains a direct
host-root child. Caption text/global intervals and mapped subtitle hashes agree.
Every prior approved member stays byte-identical. Existing exhaustive-inventory
gating intentionally blocks retry while new undeclared candidate files remain;
after removing only the owned rejected candidate, exact approved retry resolves
ready. No weakening of this established contract. Handoff issue DTO retains its
existing shape (code/field/member/output); package service separately verifies
the exact regenerate-render-package recovery field.

Public changes: `RenderPackageUpstreamReadResult.current.pacing?` carries
`RenderPackagePacingInputs` (plan, cue IDs/text, SRT/VTT hashes); current mapped
exports are loaded contained and rechecked against the canonical export identity.
`RenderPackageInputReaderDependencies.pacingInspector?` is injected, required
for a current paced timeline; missing configuration blocks actionably.
`createPacingPackagePlacementInspector` / `RenderPackagePacingInspector` are
root exports. Default production factory/backend owns actual registration.
New package issue `pacing-placement-mismatch`, recovery regenerate-render-package.
Manifest schema remains video-render-package.v1. Stale timeline identities stay
stale before current-plan placement comparisons; approved execution remains
read-only. Inspector resolves only reachable standalone/template documents,
checks unique IDs/direct clip registration and audio/range/scene/cue placements,
rejects explicit dynamic timing and recognized authored runtime scheduling.
It is structured static contract validation, not a sandbox or general proof of
arbitrary JavaScript/CSS behavior; actual rendered visibility/audio remains 5.3.
Internal visual animation remains permitted.

No new tool/configuration: reuse pinned parse5, contained file reads and existing
production factories. Temporary roots clean through finally blocks. ICL-4/PIL-42
remains In progress: actual authoring/import enforcement verified; real rendered
speech/listening remains 5.3/6.1, final closure 6.3. Other statuses unchanged.
Task 5.2 checked after proof/ledger update: overall 15/19, Phase 3 2/6.

## Task 5-3

Classification: verification; completion: runtime capability. No new test suite:
execute a saved disposable operation recipe. Skipped-RED risk: normal timeline
generation, producer/finalizer/import/approval, renderer startup and independent
decoded audio/frame assertions fail if canonical timing is not actually reached.
Integration delta progresses ICL-1/PIL-39 and ICL-4/PIL-42; reported double-slit
listening acceptance remains 6.1, documentation 6.2, whole-change closure 6.3.

Exact final commands:
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-render-smoke.mts`
  outside sandbox -> exit 0. HyperFrames lint, runtime validate and inspect pass;
  real selected-task import, explicit package approval and default production
  render succeed. Six actual decoded silent boundary windows, eight rendered
  before/outgoing-gap/incoming-gap/after frames, exact native source coverage
  and unchanged frozen member checks pass. Original external/project narration
  files are read-only; disposable workspace is cleaned in finally.
- `NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts`
  -> exit 0. Seven audible source ranges independently correlate with decoded
  video speech, minimum normalized correlation 0.999983085630527, all RMS >0.01;
  five source-only quiet pieces remain covered. Every source frame is also
  independently recovered byte-for-byte by concatenating native derived PCM.
- `npm run build`, `openspec validate add-natural-scene-pauses --strict` and
  `git diff --check` passed. No full-suite/final gate is claimed at this section.

Retained artifacts (relative to this change):
- [Preview](render-fixture/preview.mp4), 1280x720 / 30fps, plan 27.020s,
  measured container 27.051s (within one video-frame tolerance).
- [Complete numerical proof](render-fixture/proof.json): input/excerpt hashes,
  initial fixture alignment, exact sample/range inventory, all six quiet windows,
  eight identical global JSON/SRT/VTT cue intervals, 17 unchanged frozen member
  hashes, effective policy and full plan, actual FFprobe streams/duration.
- [Decoded speech proof](render-fixture/decoded-speech-proof.json),
  [codec control](render-fixture/codec-control.json),
  [approved HTML](render-fixture/approved-index.html),
  [approved manifest](render-fixture/approved-manifest.json), exact mapped
  `render-fixture/captions.json`, `.srt`, `.vtt`, three immutable source fixture
  WAVs, lint/validate/inspect JSON, render status/logs, and eight PNGs under
  `render-fixture/frames/`.

Boundary table (canonical seconds):

| Transition | Source files | Native usable quiet | Outgoing speech end | Visual switch | Incoming speech | Added quiet |
|---|---|---|---|---|---|---|
| Scene 1 → 2 | Same hook WAV | 0.20 | 5.53 | 6.13 | 6.53 | 0.80 |
| Scene 2 → 3 | Hook → context WAV | 0.31 | 10.79 | 11.39 | 11.79 | 0.69 |

All six boundary interiors measured below decoded peak 0.005 independently of
plan metadata (first two peaks 0.000926 / 0.000897 over 0.94s windows, excluding
30ms per codec edge). Default outgoing/incoming visual ownership is 0.6/0.4s.
Decoded color pixels prove before/during/after scene ownership; gap caption
pixels match the scene field. Visually inspected outgoing/incoming silence and
after-speech frames: correct outgoing/incoming text and incoming captions, no
caption across the artificial pause. Source files total 22.4s; new silence 4.62s;
12 native ranges preserve all six source WAVs once, including source-only tails.

Fixture scope and limits: real speech excerpts come from the existing local
Path of Exile narration, not the reported double-slit project. The recipe creates
new fixture source WAVs by copying exact selected sample ranges and provides
explicit conservative initial fixture word/phrase bounds, manually checked
against PCM (e.g. 5.53–5.73 is quiet). It does not edit original WAVs or source
alignment and does not claim production alignment-model execution. Cached input
adapters run six times during initial fixture construction; counts do not
increase during package authoring/rendering. Real reported-project alignment and
0.9/1.0/1.2 listening comparisons still belong to 6.1.

Decoded-audio investigation: the initial ±10ms waveform comparison failed at
0.689 correlation. A broader diagnostic found a consistent 512/24000 = 21.333ms
shift, with >0.99998 correlation after alignment. Independent FFmpeg control
(`source-0.wav` -> 48kHz stereo AAC 192k ADTS -> M4A stream-copy -> 24kHz mono
f32) reproduces the exact 512-frame priming; ordinary direct M4A encoding gives
zero lag. Retain strict waveform and audible-energy checks, and independently
assert synchronization drift <=1/30s. No application code, word timing, decoder
output or accuracy threshold was weakened. This is AAC mux priming within the
explicit final-frame tolerance, not missing/reordered source speech.

Underlying render logs retain the existing execution-copy multiple-root lint
warning; the original candidate's lint/validate/inspect pass. Compiled audio
count is exactly the 12 planned chunks, decoded speech and gap evidence pass,
and no duplicate/omitted audio is inferred from the warning. No renderer or
approved package bytes were modified to obtain success.

Task 5.3 completed only after the final retained render and decoded speech checks.
Overall 16/19; Phase 3 3/6. Section 5 complete. ICL-1 and ICL-4 remain In progress
for reported-project acceptance/setup/final closure; all four local records
remain In progress. No Closed/Deferred transition or whole-change completion.

## Section 5 continuation checkpoint

Current session loaded new package contracts, registration/upgrade and static
placement implementation, regression timeout investigations, real-speech fixture
construction and codec/media evidence. No platform context meter is available;
no percentage is inferred. Recommend a fresh-session handoff to reduce context
quality risk before the final acceptance/closure sweep.

Next section has three tasks: 6.1 verification on a disposable copy of the
reported double-slit inputs with three listening targets; 6.2 mechanical setup,
policy/restart and recovery documentation; 6.3 full focused/project tests, build,
strict validation and entire-change dependency/configuration/public-surface
closure audits. Exact external double-slit source location still needs to be
resolved from local context or the operator. Do not substitute this PoE fixture
for that acceptance requirement. No new major seam is planned.

Handoff is recoverable: approved interfaces, all current source/public contracts,
exact commands, passing scenario evidence, initial timeout/codec investigations,
retained media and explicit remaining owners are durable here and in code/ledgers.
Build stays `npm run build`; test directory remains tests/29_add-natural-scene-pauses.
Next task is exactly 6.1. The user chose “write the handoff” on 2026-10-23.
Section 6 remains unstarted; the mid-phase handoff is written after that choice.

## Section 5 handoff verification

User choice: write a mid-phase handoff and stop for a fresh session. Phase 3
interface approval remains valid and unchanged; no new scope/batch approval.
Last task 5.3; next task 6.1. Progress 16/19 overall and 3/6 Phase 3. Build
command remains `npm run build`, passed at the Section 5 completion check.
No production code changed since that check; only evidence, task/ledger state
and the handoff were updated.

Executed focused handoff command outside sandbox:
`npm test -- tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-placement-inspector.test.ts tests/29_add-natural-scene-pauses/pacing-consumer-clock.test.ts tests/29_add-natural-scene-pauses/pacing-publication.test.ts tests/26_align-caption-quality-contracts/global-caption-quality-clock.test.ts tests/10_storyboard-renderer-output/renderer-timeline-validation.test.ts --maxWorkers=1`
-> exit 0, seven files / 46 tests passed, 54.14s; no skips or failures. Log
`/tmp/pacing-section5-handoff-check.log`. Existing broader-run timeouts and
isolated unchanged-limit recovery remain documented under Tasks 5.1–5.2;
this focused pass is not a final full-project gate.

`NODE_ENV=test node --import tsx openspec/changes/add-natural-scene-pauses/evidence/phase-3-audio-proof.mts`
passed again: seven audible ranges correlate with retained source fixtures,
minimum >0.99998 and drift within one 30fps frame. No source or render writes
in this read-only check except refreshing decoded measurement JSON.
`openspec validate add-natural-scene-pauses --strict` and `git diff --check`
passed. Retained preview, eight frame PNGs, mapped exports, source fixtures,
approved HTML/manifest and all proof targets exist.

Ledger reconciliation: 42 unique indexed project records: 35 Closed, three
Deferred, four In progress, zero Open. Four local records In progress.
PIL-39–42 and ICL-1–4 reciprocal links/statuses match; active/archive locations
are unchanged. Reported-project acceptance 6.1, setup 6.2 and final closure
6.3 remain owned as described in the current records. No status/closure
transition for this documentary handoff.

The complete previous handoff is preserved, with verified reversible relative
link rebasing, at [historical Phase 2 handoff](phase-2.md#superseded-handoff-phase-2-completed-phase).
The new handoff preserves default/source/map/editorial/public/startup contracts,
Phase 3 interface approval, exact build/test commands, current proof limits,
remaining owners and the unresolved double-slit input location. A temporary
sibling is verified before replacing the sole active handoff. Section 6 was
not classified, tested or implemented as part of writing this checkpoint.
