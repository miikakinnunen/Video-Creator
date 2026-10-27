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
