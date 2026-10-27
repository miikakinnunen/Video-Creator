# Phase 2 evidence

## Approved phase and interfaces

User approved the Phase 2 interface checkpoint with “sure”. Scope: Sections
3–4, tasks 3.1–4.5 (nine tasks); no bounded batch. Build check remains
`npm run build`; phase/final suite `npm test -- --maxWorkers=2`.
Test directory: `tests/31_reconcile-anchored-caption-spans/`.

Approved seams: timeline inputs retain raw measured phrases and separately carry
validated effective units; semantic matching maps complete approved ranges to
whole units. Acoustic contexts/references/cache identities use original support,
never synthetic internal word measurements, preserving independent acoustic/PCM
checks. Paced captions map whole units with span provenance through the canonical
pause map and shared formatter into JSON/SRT/VTT/frozen inputs. Existing typed
service/HTTP/client/stage results and both Narration render paths expose accepted
replacement details and durable original-conflict recovery. Existing injected
alignment/hash/store/media dependencies and default startup own I/O; read-time
legacy migration, mutation of raw clocks and approved package bytes are forbidden.
Any materially new persisted/protocol contract requires a further seam check.

Startup: branch matches; clean worktree because commit `73a8bbb` committed the
Phase 1 work after the handoff. Completed-phase resume cross-checked proposal,
design, three complete change capability specs, v3 contract, public sweep, task
1.3/2.1–2.5/recovery/current gate evidence and relevant source types/dispatch/
service/default storage. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`, archive
`planning/integration-ledger-closed.md`; local `integration-ledger.md`.
Index: 42 Closed / 3 Deferred / 7 Open / 1 In progress. Local: 1 Closed /
2 Open / 1 In progress. Reciprocal PIL-50–53 links/statuses agree; archived
PIL-50 source proof inspected. No formal blocked-by change; sibling PIL-45–49
remain owned by `improve-acoustic-boundary-recovery`. ICL-2/PIL-51 will progress
through tasks 3.1–3.4/4.3–4.4; ICL-3/PIL-52 through 4.1–4.2/4.5; ICL-4/PIL-53
retains remaining history/package/full acceptance at 3.4/4.3–4.5.

## Task 3.1

Classification: behavior; completion level: boundary implementation. Tasks
3.2–3.4 own acoustic, paced publication and frozen-output reachability.
Scenario: a validated interior token-count mismatch consumes its approved range
and leaves a later completed-thought boundary at original measured endpoints.

Public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/semantic-spans.test.ts --maxWorkers=2`
→ exit 1, four failed / six passed. The prior matcher rejected the original
“to”/“but a” conflict rather than reaching the later boundary.

GREEN: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/semantic-spans.test.ts tests/31_reconcile-anchored-caption-spans/span-runtime-inputs.test.ts tests/29_add-natural-scene-pauses/pacing-boundaries.test.ts tests/29_add-natural-scene-pauses/pacing-lexical-equivalence.test.ts --maxWorkers=2`
→ exit 0, four files / 72 tests passed. `npm run build` → exit 0 after
semantic/input implementation.

Acceptance map: semantic-spans covers one-to-many, many-to-one, positive-support
omission and audited removal with later original word IDs/endpoints, immutable
input and complete approved range coverage. Missing/disagreeing explicit fields,
text/range/support/identity/order mutations block. Runtime adapter test retains
explicit units and proof separately from original phrases. Its first fixture
omitted rich reconciliation and was correctly rejected as stale-caption-cues;
adding matching rich proof fixed the fixture. Existing lexical and semantic tests
protect numeric/compound, phrase-only, scene linkage and strict raw timing rules.

Public surfaces: optional `ProductionTimelineSpeechTimingInput.effectiveCaptionSegments`
from the validated source service; default runtime adapter threads it; semantic
matching consumes whole approved ranges with no synthetic replacement word ID.
Source service recomputes proof before the adapter exposes it; parallel units
must match that proof and cover the approved section. No new persisted schema,
external dependency/configuration or user-project write.
Ledger delta: ICL-2/PIL-51 → In progress; acoustic/paced/package/full runtime
proof remains tasks 3.2–3.4/4.3–4.4. ICL-3/PIL-52 Open, ICL-4/PIL-53 In progress.

## Task 3.2

Classification: behavior; completion level: boundary implementation. Existing
provider/default registration stays in place; paced publication/package/runtime
acceptance remains tasks 3.3–3.4/4.3–4.4. No new external requirement.

Public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
→ exit 1, four failures (context construction rejected the token-count mismatch;
internal-span recovery omitted its identity). Additional forged internal endpoint
case → exit 1, one failed / four passed before enforcing whole support edges.

GREEN: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/31_reconcile-anchored-caption-spans/semantic-spans.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts --maxWorkers=2`
→ exit 0, six files / 69 tests passed. `npm run build` → exit 0.

Scenario map: acoustic-spans proves interior and sentence-end replacement groups,
original-ID acoustic references, omission without invented IDs, independently
bound/cache-validated evidence, stale binding rejection, absent-native-quiet
rejection, immutable input and exact scene/span recovery when scene linkage has
no compatible whole-unit boundary. Native guards, probability/crop/PCM/order
limits remain protected by existing 26 acoustic pacing, 16 provider, eight
derived caption and four reference cases. One early test incorrectly required
a distant omitted unit in the bounded near-edge crop; corrected its expectation
without widening context or changing the accepted reference.

Surfaces: shared `effective-caption-support.ts` validates the explicit handoff
against source-reader proof; semantic endpoints carry original support IDs only.
`createSpeechEdgeContexts` consumes whole effective reference groups, retains
removed recognition as acoustic context and checks complete original outer
support. `sceneSpeechEdgeReference` uses the same full reference for a support
ID, not a fabricated internally measured replacement word. Existing evidence
schema/algorithm/model, independent validation, cache binding (full timing/proof
input), worker protocol and thresholds are unchanged. Omitted words have no
original ID; they can be context but cannot become fabricated acoustic edges.

Ledger delta: ICL-2/PIL-51 stays In progress with semantic/acoustic boundary proof;
remaining owners 3.3–3.4/4.3–4.4. No new record or closure/deferral. Real-model
spoken synchronization is not established by synthetic independent fixtures.

## Task 3.3

Classification: behavior; completion level: runtime capability for paced caption
publication through existing default startup/timeline HTTP. Frozen package/render
consumption remains 3.4 and full/real-project acceptance remains 4.3–4.4.

Public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/paced-spans.test.ts --maxWorkers=2`
→ four failures: paced exports still used raw “to”, “sun light”, omitted “bright”
and extra recognition. Additional shape/removal RED: same file plus
`tests/31_reconcile-anchored-caption-spans/paced-span-runtime.test.ts` → five
failed / one passed; malformed unit timing was ignored and runtime coverage
rejected an auditable caption removal.

Implementation: `paced-effective-captions.ts` maps whole validated units, rejects
a unit crossing a source split or scene/silence interval, formats scene regions
through the shared allocator and publishes one cue clock to all three exports.
`mapEffectiveUnitTiming` is shared by production and read-time validation.
Additive `unitIds`, `replacementSpanIds`, `unitTiming` in current pacing caption
mappings retain unit kind, original source IDs/outer endpoints, verified derived
outer endpoints and production endpoints. No internal replacement-word timing
is emitted. `wordTiming` remains real individually supported measured units;
legacy paths retain their existing contract. Current source proof remains in
rich JSON; legacy envelopes and schema-1/2 pacing history are not rewritten.
Coverage validates visible effective units while removals stay in original
proof/audio; native source sample coverage still requires every sample once.

Acceptance map: four paced-spans cases cover one-to-many/many-to-one/omission/
removal, approved text, ordered unit and raw provenance, all JSON/SRT/VTT clocks,
20 CPS, exact scene clearing, no inserted-pause bridging, raw input immutability,
source sample coverage and serialization/reload determinism. Two default-runtime
cases cover HTTP source refresh → exports → paced publication → restart, matching
rich proof/unit timing, unchanged source rich/audio bytes and no new inference.
Existing acoustic/pacing/service/publication/legacy suites protect sample media,
derived endpoint/PCM safety, history/races and prior readers. A runtime fixture
initially changed raw words without updating its phrase text; strict phrase/word
consistency correctly blocked it. The fixture now supplies consistent raw text.
Initial TypeScript error for optional options fixed by merging shared defaults.

GREEN:
- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/paced-spans.test.ts tests/31_reconcile-anchored-caption-spans/paced-span-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-coverage.test.ts --maxWorkers=2`
  → exit 0, three files / 27 tests passed.
- `npm run build` → exit 0 after whole-unit publication/validation changes.
- Broader `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/29_add-natural-scene-pauses tests/30_improve-caption-boundary-reconciliation --maxWorkers=2`
  under sandbox → 46 files / 474 tests passed; five failures in three files.
  Four package cases returned empty child stdout; one acoustic transport process
  timed out before output. Logs: `/tmp/anchored-phase2-section3.log`.
- Exact affected process selections outside sandbox:
  `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/pacing-package-placement.test.ts tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts --maxWorkers=2`
  → exit 0, two files / five tests passed;
  `./node_modules/.bin/vitest run tests/29_add-natural-scene-pauses/acoustic-process.test.ts --maxWorkers=2`
  → exit 0, one file / one test passed. Combined unique selection: 49 files /
  479 cases verified, with subprocess constraints retained rather than waived.

Default registration unchanged; no new model/tool/env/config or project mutation.
All runtime fixtures use disposable roots and clean them. ICL-2/PIL-51 remains
In progress: paced/runtime portion now verified; exact remaining owners
3.4/4.3–4.4. ICL-4/PIL-53 remains In progress, ICL-3/PIL-52 Open.

## Task 3.4

Classification: verification; completion level: runtime capability for current
request → frozen package → approved production renderer. No application behavior
change or new behavior RED: existing lifecycle boundaries already implement the
required consumption. If classification is wrong, actual producer request checks,
frozen VTT/HTML comparisons, public import/approval/execution/restart and decoded
video pixels fail; newly exposed behavior would be reclassified before editing.

`span-package-fixture.ts` uses real default startup/services/HTTP, real producer/
finalizer subprocesses, frozen-member validation and explicit fixture approval.
Only speech/search/alignment are deterministic external fixtures. It first
freezes and approves a prior package, then contracts two approved words “vote
could” to measured “luminous” in a source-bound raw cache and explicitly refreshes
without script changes. After paced regeneration, prior package readiness blocks
and the original producer request rejects as stale. A new request binds current
paced inputs. A package successor uses separate member paths and retains all old
approved member bytes. Frozen captions equal canonical paced VTT; HTML uses exact
corrected cue text; current approved execution is ready across restart, original
request bytes and approved member bytes remain unchanged.

A verification assertion initially expected global packageReadiness to remain
blocked when selecting an old task after a new current package was approved.
The field intentionally describes the current package, independently of task
selection. Replaced that incorrect assertion with direct stale producer request
rejection and original request byte preservation; no product policy changed.

Executed proof:
`env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1`
outside sandbox → **exit 0, two files / two tests passed**, 74.36s.
Renderer started through default production service and succeeded on a 1280×720,
30 fps, **33,900 ms** immutable approved successor. FFmpeg decoded the frame at
2.5s; visual inspection shows “A city budget vote could change how often buses
arrive.” in the actual caption region. The test compares decoded caption pixels
with the browser snapshot at that same canonical time (mean channel difference
11.5273/255, 8,890 bright channels; threshold 12, minimum 1,000). This is real
video/render/synthetic-clock proof, not spoken-audio synchronization evidence.

Durable proof: [render summary](phase-2-render-proof.json),
[decoded caption frame](phase-2-corrected-caption.png). Summary retains exact
caption interval/span outer support, package hash, video SHA-256 and metrics.
Supplementary MP4/browser/frame/start/status/logs/manifest remain at
`/tmp/anchored-caption-render-lUAbU6`; console log `/tmp/anchored-span-render.log`.
Tests reproduce the proof without that directory or a workstation user project.
The opt-in test flag is test-only; it introduces no application configuration.
It requires existing FFmpeg/FFprobe, repository-pinned HyperFrames and its
installed browser (setup/recovery already owned by existing render runtime).
Ordinary tests skip the expensive render; final-source pipeline acceptance and
real-media/real-model limitations remain tasks 4.3–4.5. All disposable projects
and worker/browser processes are cleaned by existing renderer/fixture lifecycle;
retained /tmp evidence is intentional. No original user project was modified.

Ledger delta: ICL-2/PIL-51 retains In progress with frozen/current/runtime render
proof; tasks 4.3–4.4 still own real-project/full acceptance. ICL-4/PIL-53 retains
In progress with approved-byte/stale-request/restart proof; 4.3–4.5 own remaining
real-media/history/full audit. ICL-3/PIL-52 remains Open for operator inspection.

## Section 3 boundary

Section 3 complete: tasks 3.1–3.4 checked, overall 12/17; Phase 2 4/9.
Section 4 remains five tasks: typed operator path, both mounted Narration views,
six existing Story of Jesus WAVs, portable full workflow acceptance and docs/
whole-change gates. No Section 4 implementation/classification/tests started.

Final focused section check (outside sandbox):
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ **exit 0, 20 files / 238 tests passed**, one opt-in render skipped (already
executed successfully under task 3.4). Supplementary log:
`/tmp/anchored-phase2-section3-final.log`. `npm run build` → exit 0;
`openspec validate reconcile-anchored-caption-spans --strict` → exit 0.
This is focused section verification, not a full Phase 2/final gate.

Public-surface audit: additive validated effective units on timeline reader;
source adapter threads those separately from word-compatible segments; semantic
whole-range mapping and source-ID boundaries; shared effective support/acoustic
reference groups retain independent strict evidence; optional unit provenance
on paced cue/mapping and root-exported PacingUnitTiming. No new route, command,
startup registration, provider, model, tool, application env or credential.
Persisted caption mapping extensions are optional for legacy data and mandatory
when validating current explicit v3 mappings. Reads never migrate history.
The test-only VIDEO_CREATOR_CAPTION_RENDER_PROOF flag selects an expensive
existing production renderer check; existing render tool setup remains required.
No formal blocked-by dependency; sibling acoustic-review operations remain
PIL-45–49's existing owner. No hidden/unowned consumed capability introduced.

Project index: 42 Closed / 3 Deferred / 6 Open / 2 In progress; local:
1 Closed / 1 Open / 2 In progress. PIL-51/ICL-2 and PIL-53/ICL-4 remain In
progress with exact remaining Section 4 owners; PIL-52/ICL-3 Open. No closure or
deferral attempted. Existing source PIL-50 remains Closed under Phase 1 proof.

Continuation assessment: the session has loaded substantial source/spec/proof
and runtime evidence and introduced semantic/acoustic/pacing contracts plus
real render validation. No platform context meter was supplied. The next section
contains five substantial operator/UI/real-media/full-gate tasks across multiple
seams; context-quality risk is higher than the cost of a fresh resume. Contracts,
exact commands, source/public pointers and task evidence are durable; the next
task is exactly 4.1, so handoff loss is low. Recommend a user-selected mid-phase
handoff and a fresh session. The user subsequently chose “create the handoffs”; see the publication record below.

## Handoff publication

User chose “create the handoffs” at the required Section 3 checkpoint. The
substantial current code/spec/runtime context and the next section’s five
operator/UI/real-media/full-gate tasks favor a fresh session. Exact contracts,
public paths, approvals and proof are durable; next task 4.1 is unambiguous,
so handoff information loss is low. No platform context meter was available.

Only documentation changed since the final focused 238-test verification and
separate two-test actual-render/package verification; no additional code check
is needed for this handoff write. Build check remains `npm run build` with
its original approval provenance. Prior Phase 1 handoff preserved completely
under [Superseded handoff Phase 1 completion](phase-1.md#superseded-handoff-phase-1-completion),
with links rebased and verified before replacement. The new single active
MID-PHASE-HANDOFF:2 records 12/17 overall and 4/9 in Phase 2, next task 4.1,
carried approval, exact checks, changed public contracts and unresolved owners.
Project counts: 42 Closed / 3 Deferred / 6 Open / 2 In progress; local:
1 Closed / 1 Open / 2 In progress. No status transition or Section 4 work.

Publication validation: new/historical handoff Markdown file targets and anchors
resolve; exactly one active marker remains in handoff.md; 12 checked tasks agree.
Strict OpenSpec validation passed. Removed one trailing blank line introduced
by archiving the previous handoff; final diff whitespace check passed.

## Section 4 resume

User confirmed commit `d811c50` as the resume baseline after the handoff's
uncommitted-work note became stale. Clean worktree at entry; task and interface
claims agree with committed code. Reuse the approved Phase 2 interfaces and
`npm run build`. No formal blocked-by dependency. Project index: 42 Closed /
3 Deferred / 6 Open / 2 In progress; local: 1 Closed / 1 Open / 2 In progress.
Startup cross-check preserves PIL-50 source closure, PIL-51/53 remaining acceptance
and sibling PIL-45–49 ownership.

Focused resume command (outside sandbox):
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ exit 0, 20 files / 238 tests passed; one opt-in render skipped.
No implementation begun before verified resume/user resolution.

## Task 4.1

Classification: behavior; completion level: runtime capability through existing
default startup, timing HTTP/client/stage and injected public command. Approved
Phase 2 seams reused; additive `CaptionReplacementDetail` on existing warning
and optional `conflict`/span support on shell issue DTOs. No new route/mode,
startup registration, model, environment variable or persisted schema version.

Public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/source-runtime.test.ts --maxWorkers=2`
→ exit 1, one failed / two passed: accepted bundled replacement returned no
warning details. GREEN same test plus `tests/30_improve-caption-boundary-reconciliation/refresh-route.test.ts`,
`tests/30_improve-caption-boundary-reconciliation/refresh-command.test.ts` and
`tests/13_production-narration-timeline/narration-stage-composition.test.ts`
with `--maxWorkers=2` → exit 0, four files / 12 tests passed.
`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-command.test.ts --maxWorkers=2`
→ exit 0, one file / one test passed. `npm run build` → exit 0 after narrowing
the test's legacy-or-stage response union before accessing stage fields.

Acceptance: default source runtime covers typed client/HTTP ordinary success,
original/approved passage and original support, persisted warnings after restart,
first original protected conflict/anchors/reason after restart, blocked readiness
and review-caption-failure next action, recovery without inference, immutable
raw/history, storage failure and source invalidation. Span command covers approved
“but a” over recognized “to”, returned warning details and no TTS/alignment calls.
Existing refresh-route protects omitted generate mode, explicit reuse-current,
missing/stale cache, invalid bodies and normal invalidation; prior adapter tests
retain distinct model/runtime/confidence categories. Typed shell fields preserve
domain diagnostics already carried structurally; no invented timing is added.

ICL-3/PIL-52 → In progress; task 4.2 owns both mounted UI presentations and
obsolete-response protection, 4.5 owns documentation/final audit. Other records
unchanged. All runtime fixtures used disposable roots and cleaned them.

## Task 4.2

Classification: behavior; completion level: runtime capability, mounted App
using real default startup/HTTP persistence with external synthetic speech only.
Scenario family: both ready and blocked preview render paths show nonblocking
inspectable corrections once, preserve reload state and exact original-conflict
recovery, label prior action success, and discard obsolete mutation responses.

Public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx --maxWorkers=2`
→ exit 1, two failed: one accepted warning appeared three times in the ready
path and twice in the blocked path. Expanded replacement details were absent.
Implementation adds accessible details/summary with original/approved passage,
segment, source support and original IDs/listening guidance; original conflict
adds anchors/reason and existing retry/targeted narration recovery. Correction
warnings are omitted from workflow blocker projection and filtered from duplicate
preview/segment/action feedback. Stable warning keys retain segment identity.
Narration mutation callbacks use a sequence invalidated at unmount/project change
to prevent obsolete responses from refreshing an inspected stage.

GREEN: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx --maxWorkers=2`
→ exit 0, four files / six tests passed. `npm run build` → exit 0.
New three cases cover both preview paths, detail expansion, single warning,
cache refresh success then protected failure, earlier-success labeling, original
conflict reload and no inference, plus a pending response resolved after switching
to Script: no callback dashboard refresh, no obsolete error and Script stays
selected. Existing cases protect legacy correction history and formatting recovery.
An initially broad Approved-text query matched both historical correction and
current failure; scoped it to the original-conflict container. The pending-response
test uses the tab's actual accessible name (aria-labelledby overrides panel label).
No acceptance behavior or policy was relaxed.

Ledger delta: ICL-3/PIL-52 remains In progress; mounted details/recovery now verified,
task 4.5 owns documentation and final closure audit. No new external dependencies,
configuration, startup operations or user-project writes. Fixtures clean disposable
roots; no runtime leftovers.

## Task 4.3 issue pause

Classification: verification; intended level: runtime capability, not yet complete.
No behavior RED: runs the requested existing real-project production workflow.
If classification is wrong, source/paced/package readiness and original input
hash checks fail; any newly required behavior must begin a separate public RED
and artifact/interface decision before implementation.

Acquisition: `./node_modules/.bin/tsx scripts/verify-anchored-caption-project.ts /mnt/e/Video_Projects/story-of-jesus /tmp/anchored-caption-story-report.json`
outside sandbox. All six existing WAVs were independently recognized by the
configured real local faster-whisper runtime. Raw source-bound timing retained
for six segments; source captions blocked on `script-why-it-matters`. Source
export, pacing and package request preparation were attempted and remain blocked.
No TTS calls, approved-script edits or original-project writes. Whole original
file-tree hashes agree before/after; copied WAV/editorial hashes agree.
Disposable project retained intentionally at
`/tmp/anchored-real-project-LLHPUK/story-of-jesus` for diagnosis; original project
unchanged. Portable summary: [six-WAV acceptance](phase-2-six-wav-acceptance.json).

Per-section public resolver plus shared production formatter analysis used the
new source-bound raw document and unchanged approved section texts: five sections
resolve and format, including `script-timeline`. Its real-model replacement is
observed “to” → approved “but a”, at 78.58–78.76 seconds with unchanged original
IDs/anchors/support. This model run differs from the earlier captured timestamps;
the regression capture remains unchanged. The later “who cannot” passage is not
the failure. Exact span and original support are retained in the portable report.

The sixth section omits approved “a” between touching measured anchors at
13.98 seconds. Its available support is 13.98–13.98, so the approved finite
positive-support contract correctly rejects it. Portable original measurements,
approved section, model identity and conflict proof are retained in
`tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-zero-support.json`.
This is a separate recognition/timing-support blocker, not the original mismatch
or an acoustic-cut/model-installation failure. No timestamp was fabricated, no
source barrier cleared and no strict policy widened. Human listening/spoken
synchronization and real-project paced/package/render success remain unverified.

Corrected render-preflight probe:
`NODE_ENV=test node --import tsx --input-type=module` importing the default
dependency factory and calling `renderer.readPreflight` for the disposable
project → blocked with missing-production-timeline, missing-render-package and
missing-render-package-approval. The portable report retains those exact issues.
The first probe mistakenly called nonexistent `renderer.preflight`; this was
corrected rather than treated as product failure. Initial tsx IPC EPERM was
rerun with escalation as required. Importing startup outside NODE_ENV=test
also started an unintended listening server; identified and stopped exactly the
two probe Node processes (98034/98058). The committed probe now sets NODE_ENV=test
before dynamic startup import and uses readPreflight. Its acquisition/report
extensions have not yet been rerun end-to-end; retain that limitation.

Issue decision required before completing task 4.3 or starting 4.4:
accept strict rejection of this independently unsupported omission as a documented
real-project limitation and continue deterministic acceptance, or authorize a
separately scoped audio-based recovery investigation. Neither option permits
invented support, script edits to fit recognition or automatic TTS. A new recovery
capability requires proposal/design/spec/task ownership before implementation.

ICL-2/PIL-51 and ICL-4/PIL-53 remain In progress; task 4.3 remains unchecked.
ICL-3/PIL-52 remains In progress for documentation/final audit. No closure or
deferral, full-suite/final gate or implementation-complete claim.

## Superseded handoff Section 3

Historical Section 3 checkpoint, superseded by the task 4.3 issue pause.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 2; this is not phase completion.

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`.
**Trigger:** Section 3 completed; recommended a fresh session because of substantial
loaded contract/runtime context and five remaining cross-module tasks. User chose
“create the handoffs”. [Assessment and choice](phase-2.md#handoff-publication).
**Progress:** **12/17** overall; Phase 1 **8/8**; Phase 2 **4/9**.
**Completed section:** 3 — Pacing, acoustic consumers and frozen output.
**Next section:** 4 — Operator workflow and end-to-end acceptance.
**Last completed task:** 3.4 — Current frozen inputs/render and approved-byte preservation.
**Next task:** **4.1** — Typed service/entrypoint/default startup/HTTP/client/stage
success and durable unresolved recovery. Section 4 has not been started.
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Build check:** `npm run build`, carried from the
[Phase 1 approval](phase-1.md#approved-phase-and-interfaces) and
[Phase 2 approval](phase-2.md#approved-phase-and-interfaces).
**Worktree:** Phase 1 committed as `73a8bbb`. Phase 2 implementation/tests/evidence
are uncommitted, including untracked support modules, fixtures and render proof;
preserve all of them. No original user project/media was changed.

## Focused verification

- `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans tests/29_add-natural-scene-pauses/pacing-coverage.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
  outside sandbox → **20 files / 238 tests passed**, one opt-in render skipped.
- `env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1`
  outside sandbox → **two files / two tests passed**, including real production
  render and decoded caption pixels. Synthetic speech/PCM is not spoken-audio proof.
- `npm run build`, `openspec validate reconcile-anchored-caption-spans --strict`
  and `git diff --check` passed.

[Exact commands/results and section audit](phase-2.md#section-3-boundary).
These are focused section checks, not the full Phase 2/final gate. Existing
producer/media/worker subprocesses are sandbox-sensitive (empty stdout or timeout);
the exact affected selections passed outside sandbox. Resume checks must use the
verified execution context and current permission rules. Runtime roots are disposable.

## Changed public surfaces and carried decisions

- Raw timing stays schema 1; explicit refresh/generation produces reconciliation
  schema 2 / algorithm 3. Frozen v1/v2 reads never migrate or reinterpret history.
  Four-token/three-second bounds, original anchors and 2,000,000-cell work bound
  remain binding. No synthetic internal replacement-word timing/confidence/ID.
- Pure/envelope `effectiveSegments` is explicit units. Production service
  `effectiveCaptionSegments` is explicit units; its older `effectiveSegments`
  stays measured-word-compatible and cannot represent bundled replacement wording.
- `ProductionTimelineSpeechTimingInput.effectiveCaptionSegments` separately carries
  validated units from default source readiness. `effective-caption-support.ts`
  checks agreement with the source-reader proof. Semantic matching uses whole
  approved ranges and original support IDs; impossible internal cuts report scene/span.
- `createSpeechEdgeContexts` and `sceneSpeechEdgeReference` use whole approved
  reference groups tied to original IDs. Omitted words have no fabricated ID;
  removed recognition stays in acoustic context. Whole outer support is checked.
  Independent model/PCM evidence, guards, thresholds, native order and cache
  binding remain strict. Original IDs on a bundled reference do not confer
  independently measured internal word authority.
- `formatPacedCaptions` selects `paced-effective-captions.ts` for current v3.
  Whole units map through the canonical source ranges and shared formatter;
  no scene switch or inserted pause may cut a unit or be bridged by a cue.
- `PacingCaptionMapping` adds optional `unitIds`, `replacementSpanIds`,
  `unitTiming`; `PacedCaptionCue` also carries unit timing. Root-exported
  `PacingUnitTiming` includes kind measured-word/replacement-span, original
  source IDs, original/verified-derived outer support and production endpoints.
  `mapEffectiveUnitTiming` is shared by publication and read-time validation.
  `wordTiming` contains only real individually measured units, never span internals.
  Current v3 mapping validation requires full effective coverage/provenance;
  removals remain auditable proof while every original audio sample is preserved.
- Rich JSON/SRT/VTT share one cue stream; rich JSON retains reconciliation.
  Current package requests/frozen VTT/HTML consume paced successors. Old requests
  reject as stale; approved historical members remain byte-identical. Global
  packageReadiness describes the current package, independently of selected task.
- Source publication barriers, raw/failure/history files, binding rechecks and
  atomic `.partial` writes remain as in Phase 1. Never manually clear a barrier.
  No cached refresh invokes a model. Listening accuracy still needs explicit
  operator guidance and real-media/real-model acceptance in Section 4.
- No new application route, command, provider, model, environment setting or
  startup registration. `VIDEO_CREATOR_CAPTION_RENDER_PROOF=1` is a test-only
  expensive-render selector; existing FFmpeg/FFprobe/HyperFrames/browser setup applies.

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md).
- Complete specs: [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- [Phase 2 approved interfaces](phase-2.md#approved-phase-and-interfaces)
  and [Section 3 audit](phase-2.md#section-3-boundary). Reuse this approval
  on verified incomplete-phase resume; recheck any materially changed/uncovered seam.
- Complete [v3 wire contract](v3-contract.md) and
  [Phase 1 public sweep](phase-1-public-surfaces.md), including exact source
  storage/registration paths, discriminants, nonlexical support and recovery additions.
- [Change ledger](../integration-ledger.md), [planning audit](../planning-audit.md),
  project [index](../../../../../planning/integration-ledger.md) and
  [source PIL-50 archive](../../../../../planning/integration-ledger-closed.md#pil-50).
- Current source/consumer surfaces listed above and in the Phase 1 sweep:
  `src/narration/index.ts`, timing service/reader, reconciliation resolver,
  narration subtitle service/state, default backend storage; timeline input/runtime,
  effective support, semantic/acoustic contexts/reference, paced formatter/unit mapping,
  pacing validation and `scene-pacing-plan.ts`. Inspect existing typed stage/route/
  command/client and both Narration rendering paths for task 4.1/4.2.

## Supporting evidence

- [Phase 1 gate/source closure](phase-1.md#phase-gate) and its linked
  task proof: legacy/hash/source/cache/binding/publication/restart invariants.
- [Task 3.1](phase-2.md#task-31): semantic/public input RED–GREEN and coverage.
- [Task 3.2](phase-2.md#task-32): original support references, strict evidence,
  internal cut rejection and scene/span recovery.
- [Task 3.3](phase-2.md#task-33): whole-unit pacing/export/read/restart,
  source bytes, omission/removal and subprocess limitations.
- [Task 3.4](phase-2.md#task-34): current request/package/approval/restart/
  immutable history and actual rendered caption acceptance.
- Durable [render summary](phase-2-render-proof.json) and
  [decoded frame](phase-2-corrected-caption.png). MP4 and supplementary
  browser/log artifacts intentionally remain under `/tmp/anchored-caption-render-lUAbU6`;
  tests and durable summary/frame make the proof recoverable without that directory.

## Integration ledger state and unfinished owners

Project: **42 Closed / 3 Deferred / 6 Open / 2 In progress**.
Local: **1 Closed / 1 Open / 2 In progress**. Reciprocal PIL-50–53 links agree.

- ICL-1/PIL-50 Closed: verified source publication under Phase 1.
- ICL-2/PIL-51 In progress: semantic/acoustic/paced/frozen render checks passed;
  tasks **4.3–4.4** own remaining real-project/full workflow acceptance.
- ICL-3/PIL-52 Open: tasks **4.1–4.2/4.5** own typed automatic success, inspectable
  details/listening guidance and durable precise recovery in both Narration views.
- ICL-4/PIL-53 In progress: source and frozen history/byte/staleness/restart safety
  verified; **4.3–4.5** own remaining real-project/full acceptance and final audit.
- Sibling PIL-45–49 remain Open under `improve-acoustic-boundary-recovery`;
  PIL-49 explicitly owns its future review/package v3 compatibility.
- Unrelated Deferred PIL-6/36/37 retain their existing manual handoff,
  image-only/video-rejection and source metadata-only behavior and named triggers.
  No new closure or deferral was claimed at this section boundary.

**Unresolved:** all five Section 4 tasks; six-WAV spoken synchronization and
unrelated acoustic/runtime blockers have not been evaluated in this session.
Whole-change test/build/public/config/dependency/ledger gates remain required.

**Resume:** Clear context, then run
`$openspec-apply-change reconcile-anchored-caption-spans`.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

## Section 4 issue pause checks

`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/source-runtime.test.ts tests/31_reconcile-anchored-caption-spans/span-command.test.ts tests/31_reconcile-anchored-caption-spans/span-operator.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-route.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-command.test.ts tests/30_improve-caption-boundary-reconciliation/refresh-history.test.tsx tests/30_improve-caption-boundary-reconciliation/refresh-operator.test.tsx tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/13_production-narration-timeline/narration-stage-composition.test.ts --maxWorkers=2`
→ exit 0, nine files / 19 tests passed.
`npm run build` → exit 0.
`openspec validate reconcile-anchored-caption-spans --strict` → exit 0.
`git diff --check` → exit 0 before handoff publication; repeated after publication.

Current issue handoff replaces the historical Section 3 snapshot preserved above.
Progress 14/17, Phase 2 6/9. Project index 42 Closed / 3 Deferred / 5 Open /
3 In progress; local 1 Closed / 3 In progress. No closed/deferred transitions.
Remaining blocker decision and ownership are explicit; no full-suite, final gate,
spoken-audio acceptance or all-task-complete claim. Probe server processes stopped;
only intentional disposable diagnostic copy/report remain under /tmp.

Probe-only additional type check: `./node_modules/.bin/tsc --noEmit --strict --target ES2023 --module NodeNext --moduleResolution NodeNext --esModuleInterop --skipLibCheck scripts/verify-anchored-caption-project.ts`
→ exit 0. Initial standalone invocation omitted the repository strict setting
and produced irrelevant union-narrowing failures; matching strict mode exposed
an optional renderer method on override-capable dependencies. Added an explicit
unavailable probe result for that case and reran the strict check successfully.
Handoff/local-ledger file and anchor targets resolve; project index counts agree.

## Article-support approval and resume

User chose following-word article bundling, explicitly accepted absence of the
article in speech, then authorized “do that fix and continue with the apply
workflow.” This resolves the task 4.3 issue pause. Reuse the approved Phase 2
interfaces plus the now explicit design/spec extension. No approval for script
edits, TTS, relaxed acoustic guards or general unsupported-word omissions.
Task 4.3 repair classified behavior, runtime capability target. Public producer/
reader RED will cover the captured original zero-gap omission, synthetic a/an,
raw identity/support preservation, safe refusals and frozen-marker semantics.
Ledger delta: no new record; ICL-2/3/4 remain In progress with task 4.3 repair and
4.4–4.5 acceptance owners. Existing external dependencies/configuration unchanged.

## Task 4.3 article repair and acceptance

User-approved behavior repair followed public RED: `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/article-support.test.ts --maxWorkers=2`
→ exit 1, three failed / five passed. Captured zero-gap “a” and synthetic a/an
failed at the public producer. GREEN with effective-spans, anchored-correspondence
and versioned-contract selections → four files / 104 tests passed. Added safety
and tamper cases; final `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/article-support.test.ts tests/31_reconcile-anchored-caption-spans/effective-spans.test.ts tests/31_reconcile-anchored-caption-spans/paced-spans.test.ts tests/31_reconcile-anchored-caption-spans/semantic-spans.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts tests/31_reconcile-anchored-caption-spans/source-runtime.test.ts --maxWorkers=2`
→ exit 0, six files / 79 tests passed. `npm run build` → exit 0.

Mapping: article-support covers captured support 13.98–14.26, raw immutability,
whole coverage/no duplicate follower, synthetic a/an, unsupported other omissions,
insufficient context, protected follower, sentence crossing, zero/long support,
unknown policy/support/ID tamper, old absent-marker v3 nonmutating reads and refusal
to reinterpret a new article decision as old policy. Existing suites retain
legacy/numeric/protected/semantic/acoustic/formatting/publication safety.

Policy extension emits `missingArticleSupport: "following-measured-word-v1"`
inside schema-2/algorithm-3 policy. Resolver passes explicit false for historical
absent-marker proofs; their proof and hash remain unchanged. New correspondence
absorbs only the following original single-token nonprotected measured word before
anchor selection. Multi-token raw words may be traversed but their pieces never
count as independent anchors; all remain within the original eight-position window.
Support uses original follower endpoints, not a fabricated article timestamp.
No new unit kind, provider, environment setting, external dependency or route.

Real six-WAV cached retry command:
`node --import tsx scripts/verify-anchored-caption-project.ts /tmp/anchored-real-project-LLHPUK/story-of-jesus /tmp/anchored-article-real-report.json --reuse-current`
→ exit 0. It copied the earlier real-model diagnostic project again under
`/tmp/anchored-real-project-8fJ3Iv/story-of-jesus`; no source-project mutation or
TTS, all six original WAVs and approved editorial inputs byte-identical. All six
sections reconcile/format: cue counts 5/8/62/8/8/7 (98 total). Default HTTP source
timing and exports succeed; restart remains caption-ready. Both original “to” →
“but a” (78.58–78.76) and “neighbor,” → “a neighbor,” (13.98–14.26) are retained
as whole supported spans. [Portable current report](phase-2-article-six-wav.json)
supersedes the prior zero-support pause for current behavior; historical evidence
is retained. Raw cached recognition came from the earlier six-file real-model
run; this explicit refresh invokes no alignment. Human spoken synchronization is
not claimed or required for the approved article exception.

Downstream blocker inventory: pacing and package preparation reach the separate
existing acoustic reference rejection of measured “12” in script-timeline, scene-1.
Render preflight reports that missing valid timeline plus absent package/approval.
No acoustic boundary is weakened or source support invented. Task 4.3 explicitly
requires distinguishing unrelated acoustic/runtime blockers; reference normalization
is already owned by sibling PIL-45/49 (`improve-acoustic-boundary-recovery`), not a
new unowned capability. Portable deterministic full output remains task 4.4.

Completion level: runtime capability for six-WAV source recovery and verified
graceful downstream blockage/inventory, not a real-project successful render claim.
ICL-2/4 remain In progress for task 4.4/full audit; ICL-3 for documentation/final
audit. User-approved extension resolved the former missing-article pause. Diagnostic
copies intentionally retained; factory import is guarded and no server remains.

## Task 4.4

Classification: mechanical acceptance-fixture/instruction extension, no production
behavior change. Completion level: runtime capability through real default source,
pacing, package producer/finalizer/import/approval and actual production renderer.
No new RED: task 4.3 already proves new article behavior; this task adds the
requested reproducible public acceptance path. If classification is wrong, the
real source/paced/frozen/restart/decoded-video tests fail. Integration obligations
ICL-2/4 progress to final closure review; no new dependency or configuration.

Extended the portable package/render fixture with an initially approved script
containing interior “a neighbor,” then synthetic recognition with touching measured
support and omitted article. External speech/PCM is explicitly synthetic; all
production runtime and publication/freezing/render boundaries are real. Original
replacement case retained. Tests assert source raw/rich bytes survive pacing,
corrected paced VTT/HTML, normal staleness of prior requests/packages, immutable
approved members and restart, followed by real decoded caption pixels.

`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-package.test.ts --maxWorkers=1`
outside sandbox → exit 0, one file / two tests passed (56.82s). Sandbox attempt
hit the known empty producer-stdout limitation and was escalated. An initial
article fixture mistakenly assumed the standard script contained an interior
article; added an explicit initially approved hookText fixture option and reran
without modifying production code or acceptance constraints.

`env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1`
outside sandbox → exit 0, one file / two tests passed (92.15s). Actual 1280×720
production MP4 caption regions matched frozen browser frames with mean channel
differences 11.5273 and 11.4384/255 (threshold 12), bright channels 8,890 and
8,756 (minimum 1,000). Visually inspected both decoded frames; article case reads
“A city budget vote could change how a neighbor travels.” No original/raw word
or article-internal timestamp was manufactured.

Durable [render summaries](phase-2-full-pipeline-render.json) retain exact cues,
unit support/provenance, video hashes, package identities, times and pixel metrics.
[Decoded article frame](phase-2-article-caption.png) retained. Supplementary MP4s,
browser images, manifests and logs intentionally retained at
`/tmp/anchored-caption-render-qxwMeD` and `/tmp/anchored-caption-render-fSuqCE`.
Fixtures clean their temporary projects and renderer processes. `npm run build`
→ exit 0. Reacquisition/cached refresh and portable/render opt-in commands plus
real-model/synthetic proof limitations are documented in the fixture README.
Real six-WAV source proof remains task 4.3; its unrelated acoustic-reference “12”
blocker remains sibling-owned and does not establish real-project render success.

ICL-2/PIL-51 and ICL-4/PIL-53 remain In progress until task 4.5's whole-change
gate and closure checklist. Their deterministic full path/history/runtime
acceptance is now verified. ICL-3/PIL-52 still awaits docs/final audit.

## Task 4.5 scope correction

Classification changed from documentation/verification to behavior for a concrete
audit finding: traversal past bundled original measurements, needed to collect
valid article context, was also allowed for unrelated repairs. The user approved
only article bundling, so preserve the prior rejection outside that family.
Public RED `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/article-support.test.ts --maxWorkers=2`
→ exit 1, one failed / 14 passed: non-article “self-giving luminous” versus
“self-giving bright stars” incorrectly resolved. Restrict traversal to the actual
articleBundled branch; all other original-context rules stay unchanged.
GREEN same article suite plus effective-spans, anchored-correspondence and
versioned-contract with `--maxWorkers=2` → exit 0, four files / 111 tests passed.
No new capability or material design decision; this enforces the approved narrow
scope. The first whole-suite run had already passed 384 files / 2,026 tests
(eight opt-in skipped) before this finding; that result is historical, not the
final gate for the tightened code. Full suite rerun required and started.

Final real-media cached reprobe:
`node --import tsx scripts/verify-anchored-caption-project.ts /tmp/anchored-real-project-LLHPUK/story-of-jesus /tmp/anchored-article-real-final.json --reuse-current`
→ exit 0. All six source sections still resolve/format, source HTTP timing/exports
succeed, source WAV identities and every replacement/section-analysis decision
equal the earlier article report, and original/copy inputs remain unchanged, TTS 0.
Current portable report updated to that final reprobe. Separate acoustic “12”
rejection is unchanged. Disposable final diagnostic copy intentionally retained
at `/tmp/anchored-real-project-iuLYoT/story-of-jesus`; no listener or worker left.
Independent SHA-256 comparison also confirms all six original project WAVs still
match initial capture; these actual files total 311.978668 seconds and produce
98 source cues (the spec's 379.691-second example is a conditional coverage case,
not a hard-coded claim about these current WAVs).

## Task 4.5 defensive-reader and gate recovery

A second audit negative case deleted a reconciliation policy object entirely.
Public RED `./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/article-support.test.ts --maxWorkers=2`
→ exit 1, one failed / 14 passed, TypeError at the new policy-marker access.
Optional policy access now selects strict recomputation and returns blocked for
missing/malformed proof rather than throwing. GREEN article-support,
versioned-contract, effective-spans and source-runtime with `--maxWorkers=2`
→ exit 0, four files / 85 tests passed. No acceptance rule was widened.

The second full gate was not green: `npm test -- --maxWorkers=2` outside sandbox
→ exit 1, 382 passed / two failed / six skipped files; 2,025 passed / two failed /
eight skipped tests (373.21s). One failure was that missing-policy test (the
ongoing full run had loaded the prior reader), now corrected as above. The other
was `render-package-visual-command.test.ts` sequential graphics at its default
5,000ms timeout; no assertion failure. This case includes full production-project
setup and three real producer subprocesses. Its neighboring byte-preservation
subprocess cases already explicitly allow 20,000ms. Set the same 20,000ms budget
on this case only, retaining every assertion and real boundary.
`./node_modules/.bin/vitest run tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts -t 'fulfills sequential graphics' --maxWorkers=1`
outside sandbox → exit 0, one passed / 15 intentionally unselected; actual
execution 5,520ms confirms the default budget was insufficient. This is a
verification-timeout correction, not a claim of a product performance fix.

A final full suite was started after both corrections, with production source and
tests held fixed. Earlier full-suite results are historical only. Raw second-run
log retained at `/tmp/anchored-final-tests-second.log`; final result is recorded
under Final gate below when complete. No closure status was changed on a failed gate.

## Final gate

Change `reconcile-anchored-caption-spans`, schema `spec-driven`, branch
`reconcile-anchored-caption-spans`. Both phases and all 17 tasks verified. Task
4.5 documents versioned bounds/span timing, automatic accepted wording including
article support, explicit cached refresh, existing setup and distinct recovery;
its audit corrections and public RED/GREEN are preserved above. No failed gate
is represented as completion.

Final fixed-source command: `npm test -- --maxWorkers=2` outside sandbox
→ **exit 0**, **384 passed / six skipped files; 2,027 passed / eight skipped tests**,
363.30s. Supplementary `/tmp/anchored-final-tests.log`. Production source and
tests were held fixed during this final run. All legacy/source/tamper/formatting/
cache/race/storage/semantic/acoustic/pacing/default-route/command/mounted UI/
package/history regressions pass, including the narrow-scope and malformed-policy
repairs plus the corrected subprocess-test budget.

Post-suite `npm run build` → exit 0 (TypeScript tsc --noEmit),
`/tmp/anchored-final-build.log`. Probe additionally checked with
`./node_modules/.bin/tsc --noEmit --strict --target ES2023 --module NodeNext --moduleResolution NodeNext --esModuleInterop --skipLibCheck scripts/verify-anchored-caption-project.ts`
→ exit 0. `openspec validate reconcile-anchored-caption-spans --strict` → exit 0.
`git diff --check` → exit 0, repeated after ledger/handoff publication.

Opt-in actual-render evidence: task 4.4 ran
`env VIDEO_CREATOR_CAPTION_RENDER_PROOF=1 ./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/span-render.test.ts --maxWorkers=1`
outside sandbox → two actual production renders passed, with decoded pixels and
manual frame inspection for original and missing-article replacements. Those
fixtures' wording/support/render path are unchanged by the later scope/defensive
reader corrections; both package fixtures also passed in the final full suite.
The final suite's two skipped caption render cases therefore have separate
executed proof; six other pre-existing real-render/creative/browser/model opt-ins
remain explicitly skipped. No human spoken-synchronization proof is claimed.

Whole-change [public surface/config/dependency/closure audit](phase-2-public-surfaces.md)
was performed against default startup/DI, source/raw/failure stores, dispatch/
exports, adapter/provider/runtime configuration, route/client/command/stage/UI,
whole-unit semantic/acoustic/pacing mapping, current frozen package and renderer.
The source [Phase 1 gate](phase-1.md#phase-gate) and complete public/wire inventory
remain historical source proof; current task 4.3 extends it with explicit article
policy identity and frozen absent-marker v3 reads. No new application config,
model, provider, credential, route or hidden dependency. Existing setup/missing/
invalid/storage failures are tested and discoverable in docs/narration-runtime.md.

### Integration closure

All six closure checklist items in the whole-change audit pass for ICL-1–4 /
PIL-50–53. Source ICL-1/PIL-50 stays Closed with current article-policy/full-gate
proof. ICL-2/PIL-51 closes whole-unit semantic/acoustic/paced/export/current frozen
output and actual renderer acceptance (tasks 3.1–3.4/4.3–4.4). ICL-3/PIL-52 closes
typed/default-route/command/client/mounted automatic success, precise durable
recovery, deduplication/obsolete responses and docs (4.1–4.2/4.5). ICL-4/PIL-53
closes frozen legacy/policy reads, raw/audio preservation, source binding/races/
restart/staleness and approved history (1.3/2.5/3.4/4.3–4.5). Current subject proof
is linked in each local/project record, not replaced by a generic suite claim.
PIL-51–53 move to project archive with index/local statuses updated together.
Project final counts: **45 Closed / three Deferred / five Open**, no In progress.
Local final counts: **four Closed**, no Open/In progress/Deferred.

The five project Open records PIL-45–49 belong to sibling
`improve-acoustic-boundary-recovery`. Actual six-WAV source timing/exports and
98 cues pass on the final code; unrelated acoustic reference encoding of “12”
still blocks that real project's pacing/package preparation. Its strict graceful
block and owner are explicit in [current real report](phase-2-article-six-wav.json)
and PIL-45/49. That supported-scope limitation is not a failure of current source
caption repair or a claim of real-project render success. Task 4.3 explicitly
requires such a blocker inventory; deterministic full output is proven separately.
No sibling operation, acoustic confidence/PCM threshold or ownership was changed.
Unrelated Deferred PIL-6/36/37 retain verified manual JSON/empty handoff behavior,
image-only/video rejection and metadata-only screenshot behavior with named
existing triggers. No new deferral or ownerless capability remains in this change.

Original six WAV SHA-256s and approved project inputs remain unchanged; no TTS or
script edit. Diagnostic projects intentionally retained under the exact /tmp
paths in task 4.3/final reprobe, and renderer proof under task 4.4's /tmp paths.
Runtime fixtures/renderer processes were cleaned; the earlier unintended probe
listener was stopped and its import corrected. No generated repository smoke
projects, media edits or live servers remain from this run. All code/evidence is
uncommitted for review; no merge/archive/publication was performed.

Prior issue handoff is preserved under the Superseded handoff task 4.3 issue
heading before replacement with a compact Implementation verified notice. That
notice cannot waive a future all_done audit. Final task/ledger/index/evidence links
and counts are checked after publication below.

## Superseded handoff task 4.3 issue

Historical issue checkpoint. The user subsequently authorized article bundling;
tasks 4.3–4.5 and the final gate are now complete. Links rebased from change root.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 issue pause — INCOMPLETE

**Change/schema/branch:** `reconcile-anchored-caption-spans` / `spec-driven` / `reconcile-anchored-caption-spans`.
**Progress:** 14/17 overall; Phase 2 6/9. Tasks 4.1 and 4.2 complete; 4.3–4.5 pending.
**Next task:** 4.3, pending a real-project blocker decision. Do not infer approval
from this handoff or begin a recovery feature without the artifact/interface decision.
**Build check:** `npm run build`, carried from [Phase 2 approval](phase-2.md#approved-phase-and-interfaces).
**Test directory:** `tests/31_reconcile-anchored-caption-spans/`.
**Baseline:** user confirmed committed Section 3 `d811c50`; current Section 4 changes
are uncommitted. [Verified resume](phase-2.md#section-4-resume).

## Current issue and required decision

A disposable copy of all six Story of Jesus WAVs completed real local alignment.
Five sections independently reconcile and format. The original timeline conflict
resolves automatically: “to” → “but a” at unchanged 78.58–78.76s support. The later
“who cannot” passage is not a conflict. The separate `script-why-it-matters`
omission of “a” has touching anchors at 13.98–13.98 seconds. The positive-support
policy correctly blocks it. Source exports, pacing, package preparation and render
preflight remain blocked. No original project/media/script changes or TTS calls.

Decision pending: accept that strict rejection as a documented real-project
limitation and continue deterministic acceptance, or authorize a separately scoped
audio-based recovery investigation. No widened timing policy, fabricated support,
script edit or automatic TTS has been authorized. Task 4.3 remains unchecked.

[Issue evidence and acquisition/cleanup details](phase-2.md#task-43-issue-pause),
[portable six-WAV report](phase-2-six-wav-acceptance.json),
[portable zero-support measurement fixture](../../../../../tests/31_reconcile-anchored-caption-spans/fixtures/story-of-jesus-zero-support.json).
Disposable diagnostic copy intentionally retained:
`/tmp/anchored-real-project-LLHPUK/story-of-jesus`.
The probe's two unintended startup processes were stopped. The probe now sets
NODE_ENV=test before dynamic startup import and uses renderer.readPreflight;
its complete corrected acquisition path has not been rerun end-to-end.

## Carried contracts and completed Section 4 work

Reuse [approved Phase 2 interfaces](phase-2.md#approved-phase-and-interfaces).
All Phase 1/Section 3 contracts remain binding: immutable raw/audio/history,
frozen legacy reads, explicit whole effective units, no internal span measurement
or acoustic authority, original anchors and strict independent PCM/model checks,
atomic publication/barriers and source-bound cache/diagnostic rechecks.

- Task 4.1: additive root-exported `CaptionReplacementDetail` on existing warning
  DTOs includes approved/observed text, source endpoints, sourceWordIds and optional
  replacementSpanId. Existing shell issues explicitly carry conflict/span support.
  Service success warnings include bundled replacements and persist across restart;
  correspondence/storage failures choose review-caption-failure. Existing route,
  modes, command, client and startup registration remain unchanged.
- Task 4.2: both Narration paths show expandable correction/listening details and
  exact original-conflict recovery; avoid duplicate preview/segment/action feedback.
  Correction warnings do not become workflow blockers. Earlier corrections are
  labeled historical when current captions are blocked. Mutation sequence guards
  ignore late responses after leaving Narration/project change.
- No new application provider/model/credential/route/environment setting. The
  copy-only verification script uses existing runtime configuration; no downloads.

## Required context

- [Tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md).
- Complete change specs: [narration](../specs/narration-subtitle-pipeline/spec.md),
  [timeline](../specs/production-timeline/spec.md), [shell](../specs/local-frontend-backend-shell/spec.md).
- [v3 wire contract](v3-contract.md), [source public sweep](phase-1-public-surfaces.md).
- [Approved interfaces](phase-2.md#approved-phase-and-interfaces),
  [Section 3 boundary](phase-2.md#section-3-boundary),
  [task 4.1](phase-2.md#task-41), [task 4.2](phase-2.md#task-42),
  [task 4.3 issue](phase-2.md#task-43-issue-pause).
- [Local ledger](../integration-ledger.md), [planning audit](../planning-audit.md),
  project [index](../../../../../planning/integration-ledger.md).
- Inspect source/stage/shared DTOs, backend workflow projection and existing timing
  route/client/command; App NarrationTab/StageSummary/IssueDetails and new mounted
  tests; `scripts/verify-anchored-caption-project.ts` for copy-only acquisition.

## Focused resume verification

[Exact current focused checks](phase-2.md#section-4-issue-pause-checks)
passed 9 files / 19 tests, build and strict OpenSpec validation. Rerun that selection
before dependent implementation; this is not a full-suite/final gate.
Earlier source/consumer proof: [Phase 1 gate](phase-1.md#phase-gate),
[tasks 3.1](phase-2.md#task-31), [3.2](phase-2.md#task-32),
[3.3](phase-2.md#task-33), [3.4](phase-2.md#task-34).

## Integration closure

Project: 42 Closed / 3 Deferred / 5 Open / 3 In progress.
Local: 1 Closed / 3 In progress. Reciprocal PIL-50–53 status links agree.
PIL-50/ICL-1 source remains Closed. PIL-51/ICL-2 and PIL-53/ICL-4 retain
real-project/full acceptance owners 4.3–4.5. PIL-52/ICL-3 has typed/mounted proof
but retains documentation/final closure at 4.5. Sibling PIL-45–49 remain Open under
`improve-acoustic-boundary-recovery`; existing Deferred PIL-6/36/37 unchanged.
No closure/deferral or full-completion claim. Resume requires the blocker decision.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->

### Final publication validation

CLI `openspec instructions apply --change reconcile-anchored-caption-spans --json`
reports `all_done`, 17 total / 17 complete / zero remaining. Project index has
53 unique IDs, including PIL-50–53 Closed in archive with reciprocal change links;
counts 45 Closed / three Deferred / five sibling Open. Local has four Closed.
Current handoff/local ledger/phase evidence/public audit/wire-contract Markdown
file targets and heading/explicit anchors resolve, including the preserved prior
issue handoff. Strict OpenSpec validation and final whitespace check pass after
handoff/ledger publication. Only documentation/evidence/index writes followed the
passing final suite/build; no production or test source changed afterward.
