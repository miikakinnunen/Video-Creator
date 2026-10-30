# Phase 3 evidence

## Interface approval and scope

2026-10-30. Completed Phase 2 resume; branch
`resolve-numeric-acoustic-references`, schema `spec-driven`, 24/30 tasks complete.
The user approved the Phase 3 interface checkpoint with “it does”. Scope is
Section 5, one task at a time starting 5.1; ask and wait between tasks. Preserve
the current handoff unless explicitly asked to stop/write one.

Approved approach: reuse existing service/command/default-startup/HTTP/client,
caption, pacing, package and render-preflight contracts and current versions;
exercise them in disposable `/tmp` workspaces. External provider/alignment
boundaries may be injected for fixture acceptance, with independent real-worker,
real-provider and actual-audio/listening proof remaining in 5.2/5.3/5.5/5.6.
Preserve source/editorial/WAV/raw timing and historical package bytes. No numeric
choice grants cut authority; automatic historical candidate eligibility remains
empty. Any discovered behavior defect requires public RED before changes.

Build check: `npm run build`. Test directory:
`tests/32_resolve-numeric-acoustic-references/`.

Project index `planning/integration-ledger.md`: 2 Open / 5 In progress /
3 Deferred / 45 Closed; archive `planning/integration-ledger-closed.md`.
Change-local `integration-ledger.md`: six In progress. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`. No declared
blocked-by change. Existing numeric PIL-45/48/49/54/55 obligations are consumed
and carried to their exact Section 5 acceptance owners; sibling general cut
review/calibration remains separately owned. No status transition at approval.

## Task 5.1

Classification: verification — exercise already implemented public operations;
completion target: runtime capability. No new behavior test/RED is appropriate
for an acceptance probe. If classification is wrong, the public runtime probe
and existing numeric operation/readiness tests expose stale-authority,
publication or readiness failures; reclassify before any product fix.

Acceptance: normal startup/commands/HTTP/client, source cache refresh/export,
pacing/restart, package preparation and render preflight; unsupported/stale
decisions must block and preserved outputs must not become falsely current.
ICL-1/2/3 are consumed; their full closure and ICL-4/5/6 remain owned by later
Section 5 tasks. Execution results follow below.

### Executed checks and probe corrections

- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-operations.test.ts tests/32_resolve-numeric-acoustic-references/numeric-issue-recovery.test.ts tests/32_resolve-numeric-acoustic-references/numeric-caption-publication.test.ts tests/32_resolve-numeric-acoustic-references/numeric-readiness.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/23_repair-render-package-input-preparation/default-request-runtime.test.ts --maxWorkers=2`
  — PASS, exit 0, **6 files / 31 tests**, 29.77 s. Initial sandbox run passed
  30 tests but could not bind its loopback socket (`listen EPERM`); rerun with
  socket permission passed. Supplemental `/tmp/numeric-51-focused.log`.
- `./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2`
  — PASS, exit 0, **21 files / 910 tests**, 42.95 s. Includes overlapping checks
  from the focused selection; these are not 941 unique tests. Supplemental
  `/tmp/numeric-51-numeric.log`.
- `npm run build` — PASS, exit 0, `tsc --noEmit`.
  Supplemental `/tmp/numeric-51-build.log`.

Runtime command:
`env NODE_ENV=test ./node_modules/.bin/tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-51-runtime-probe.mts`.
Uses ephemeral loopback HTTP, real typed client/default graph, public numeric
commands, real package visual command/finalizer subprocesses, FFprobe/FFmpeg,
synthetic PCM and injected search/provider/alignment. `tsx` initially required
socket escalation for its IPC pipe; subsequent execution uses that permission.

Two probe findings were diagnosed before accepting results:

1. The existing pacing fixture defaults to `source-capture` visual requirements.
   Package preparation correctly returned `unsupported-visual-authoring` for all
   twelve scenes. The probe now imports/approves `generated-graphic` requirements
   through the public application before generating narration; no source fixture
   or product behavior was changed.
2. The first package was prepared, frozen, imported, approved and resolved ready,
   but a probe assertion incorrectly searched the entire rich-caption JSON for
   `twelve`. That JSON intentionally includes spoken-reference provenance.
   Corrected the assertion to inspect `cues[].text` for preserved numeric display;
   this agrees with the existing passing numeric-caption-publication check.

Both disposable projects were cleaned after failures. These were probe/fixture
acceptance corrections, not evidence of passing the unexecuted remaining steps.
No product source, cut threshold, policy, schema or runtime dependency changed.

The next run passed package restart/currentness, retrospective invalidation,
render blocking and zero-model cached successor preparation. Its later stale
request assertion exposed a probe transport error: spreading a command input
also sent `projectId` in the HTTP body. The route correctly returned HTTP 400 /
`invalid-request` (“project ownership comes from the route”), before the intended
revision conflict. The corrected probe separates command ownership from the HTTP
body. This is an acceptance-harness request correction against the already fixed
transport contract, not a changed application contract or a relaxed assertion.
The project was cleaned; no incomplete run is counted as final acceptance.

### Final runtime acceptance

The exact runtime command above — **PASS, exit 0**, seven recorded acceptance
checks, **41 live HTTP responses: 40 HTTP 200 and one expected HTTP 409**.
Durable [result](task-51-runtime-result.json) and runnable
[probe](task-51-runtime-probe.mts); supplemental `/tmp/numeric-51-runtime.log`.

Acceptance-to-proof map:

- **Default startup/commands/HTTP/client:** `pacingShellFixture` creates the real
  default service graph under `/tmp`; an additional owned Fastify server listens
  on an ephemeral loopback port. The real typed client uses network fetch;
  public `runNumericSpeechCommand` saves initial new-synthesis intent and reads
  it after restart. Source import/approval, narration/timing/export/timeline,
  numeric read/preview/set, workflow/package request/import/approval and both
  narration/renderer preflight routes execute through this graph. Existing
  `numeric-operations.test.ts` supplies read/set/revoke/preview and transport
  success/failure/restart coverage beyond this probe's selected command path.
- **Display/source exports/pacing:** digit-written `12` across six segments
  produces current numeric captions and schema/algorithm-3 pacing. Displayed
  paced cue text retains `12`; spoken-reference metadata legitimately retains
  `twelve`. Existing `numeric-caption-publication.test.ts` independently verifies
  source JSON/SRT/VTT, paced captions and reusable cache refresh. The final result
  records the exact numeric authority hash and unchanged pause/lead-in policy.
- **Package preparation and preserved output:** normal visual authoring CLI and
  finalizer produce a structural synthetic package, followed by normal HTTP
  import/approval. Real `resolveExecutionInput` is ready before and after restart;
  workflow package readiness is available. Snapshot checks retain every frozen
  manifest member, manifest bytes and original handoff request through all later
  operations. This is structural/package authority proof, not a creative render.
- **Changed authority cannot reuse ready outputs:** save a current retrospective
  reading with the original-support preview binding. Before refresh, workflow
  package request/readiness, explicit request creation, frozen execution and
  narration/renderer preflight all block. Cached timing refresh, source export,
  timeline generation and restart permit a distinct successor authoring request;
  the previous package still cannot execute as current. Original editorial set,
  six registered WAV files and raw alignment bytes remain identical. Provider/
  alignment counters remain **6/6** after initial fixture generation throughout
  save, refresh, restart and all rejection probes.
- **Unsupported/stale/tampered decisions:** obsolete mutation revision returns
  typed HTTP 409. Unknown document schema 999 and tampered immutable history each
  block all six production checks above after restart. Restoring the exact valid
  decision document restores successor request availability without reviving the
  old package or invoking models. Existing `numeric-choice-persistence.test.ts`,
  `numeric-issue-recovery.test.ts`, `numeric-readiness.test.ts` and
  `numeric-cache.test.ts` also pass actual source/choice staleness, semantic and
  unsupported-expression diagnostics, revoke/restart, ready-shortcut rejection,
  and compatible pause/cache reuse with changed-revision rejection. Thus a
  tampered-history case is not mislabeled as a genuine source-stale choice.
- **Cut protection:** existing passing numeric readiness/reference/policy and
  issue-recovery checks retain independent unsafe-cut rejection and no automatic
  historical family. The live probe uses ordinary quiet-gap pacing; it does not
  establish real CTC/crop/cut acceptance owned by 5.3.
- **Lifecycle/configuration:** both owned servers are closed and disposable
  workspace deletion is verified (`cleaned: true`). No repository operator
  project was used. Existing installed Node/tsx, loopback capability, FFprobe/
  FFmpeg and writable temporary storage were exercised. No new configuration,
  tool, provider, model, credential or download; documented first-use failures
  remain Phase 2 proof, with final complete resweep owned by 5.4.

### Completion and integration delta

**Task 5.1 verified — runtime capability**, 25/30 overall, Phase 3 1/6. This
task adds an inspectable runtime acceptance probe and evidence only; production
code and test suites remain unchanged. No full-change gate is claimed. The
focused/numeric suites and build above are the selected task checks; full suite,
browser and final ownership/delta audits remain 5.4.

ICL-1/PIL-45 progresses fixture reference/readiness/cache acceptance; independent
real-worker/cut proof remains 5.2–5.4 and sibling contextual calibration stays
separate. ICL-2/PIL-49 progresses source→paced export→frozen-package/restart and
invalid-authority blocking; actual-source/provider/legacy acceptance remains
5.2–5.6. ICL-3/PIL-48 progresses typed recovery through package/render preflight;
independent actual-audio/browser/listening proof remains 5.4–5.6. ICL-4/5/6 retain
their real-worker/final-audit/provider/listening owners without a closure claim.
All six local records remain In progress; project counts unchanged at 2 Open /
5 In progress / 3 Deferred / 45 Closed. No new or ownerless integration obligation,
no Closed/Deferred transition and no newly unexposed dependency operation.

Next task 5.2 requires user continuation confirmation under the recorded
task-by-task preference. The current completed-Phase-2 handoff is unchanged by
that preference; this task proof and task checkboxes are the current progress.

### Final task-state verification

- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **25 complete / 5 remaining**, 5.1 checked and 5.2–5.6 pending.
- `git diff --check` — PASS.
- Python 3 file/heading/index audit — PASS: **146 links/anchors**, 55 unique
  project rows with unchanged counts, six In progress local records and matching
  numeric project statuses, 25/30 task boxes, valid PASS JSON with seven checks /
  41 requests, deleted runtime root, no trailing whitespace, and `handoff.md`
  byte-identical to `git show HEAD:<path>`.

Only task/ledger Markdown, this phase evidence, the runtime probe and its JSON
result changed. No product/test source change followed the selected checks.

## Task 5.2

2026-10-30. User approved continuation after 5.1 with “continue”.
Classification: verification — real-project copy-only acceptance inventory;
completion target: runtime capability. No behavior change or new behavior test
is planned. If the classification is wrong, actual service results or protected
input hash assertions fail; diagnose before any product edit. ICL-1/2 are
consumed; independent cut/listening/provider and final-audit proof retains its
named later owners. No ledger status transition at task start.

### Source and raw-cache availability

Original source: `/mnt/e/Video_Projects/story-of-jesus`. All six WAV SHA-256
identities match the archived real-source capture in
`../../archive/2026-10-27-reconcile-anchored-caption-spans/evidence/phase-2-article-six-wav.json`.
The original has no `speech-alignment-raw.json`; the earlier
`/tmp/anchored-real-project-*` diagnostic roots are absent. Portable fixtures
cover only selected sections and cannot substitute for a six-section cache.

The probe therefore explicitly reacquires the missing raw alignment on a full
disposable project copy using the already installed pinned faster-whisper
adapter, then restarts with recognition forbidden and exercises `reuse-current`.
Acquisition calls are reported separately from cached acceptance; no zero-ASR
claim is made for the entire acquisition+probe run. This was announced before
execution. There is no implicit recognition fallback and TTS is forbidden for
both passes. Original source/editorial/WAV/approval inputs remain protected;
only copied diagnostic successors may change. The copy is retained for the
next real-worker investigation rather than treating `/tmp` as durable proof.

`runtime/narration/.venv/bin/python scripts/verify_narration_runtime.py --json`
— PASS, exit 0, usable/offline: CPython 3.12.13, faster-whisper 1.2.1 and pinned
tiny.en revision `0d3d19a32d3338f10357c0889762bd8d64bbdeba`, NumPy 2.2.6,
ONNX Runtime 1.27.0, existing Kokoro assets/voice and FFprobe. No package sync,
model download or new dependency/configuration.

### Runtime probe

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /mnt/e/Video_Projects/story-of-jesus /tmp/numeric-52-project-result.json`

Uses the real default service graph, normal command-backed HTTP routes and typed
client, real pinned recognition during explicit acquisition, real acoustic worker
when requested, current caption/pacing/package/preflight operations and restart.
TTS always throws/counts if requested; cached recognition throws/counts. Acoustic
inference is independently counted and records actual request contexts; it is
not recognition or automatic lexical candidate selection.

### Executed result and acceptance map

The exact runtime command above — **exit 0, PROBE_COMPLETE**. This means the
requested inventory completed, **not** that pacing/package/render succeeded.
Durable [project report](task-52-project-result.json),
[offline runtime verification](task-52-runtime-setup.json) and
[runnable probe](task-52-project-probe.mts). Supplemental log:
`/tmp/numeric-52-project.log`.

- **Source/caption acceptance:** six original registered WAVs, total measured
  311.978668 s, match all six captured hashes. Explicit missing-cache acquisition
  succeeded with **six recognition calls / zero TTS**. After restart, explicit
  `reuse-current` timing and source JSON/SRT/VTT export succeeded with **zero
  recognition / zero TTS**. Raw alignment SHA-256
  `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`
  remains byte-identical throughout the cached pass.
- **Six-section coverage:** current captions contain **99 cues**: hook 5,
  context 9, timeline 62, why-it-matters 8, competing-interpretations 8,
  grounded-conclusion 7. Reconciliation schema 3 / algorithm 4. The earlier
  98-cue report used a now-absent recognition capture; this is a new real
  recognition capture, not a reconstructed or byte-equivalent old cache.
- **Reference:** **907 groups resolve**, including measured `12` → model
  `TWELVE` from the approved `twelve` counterpart. Group
  `unit-script-timeline-85`, approved range 497–503, original word
  `word-script-timeline-13-4`, phrase `phrase-script-timeline-13`, measured
  28.10–28.36 s, confidence 0.9051521420478821. Captions retain the approved
  “Luke describes him at twelve years old,” wording. No digit stripping,
  original ID/timestamp/confidence rewrite, invented internal timing or
  fictional speech plan. Portable approved-word/recognized-digit behavior is
  separately protected by the existing regression selection below.
- **Candidate/review:** no automatic candidate selection, pronunciation save
  or listening confirmation was required to resolve this established counterpart.
  Numeric read reports ready. Automatic eligible families remain empty; this
  outcome does not qualify any historical candidate family.
- **Model/PCM:** **zero independent acoustic worker invocations**. The installed
  model files/source WAV identities passed the provider's pre-invocation checks,
  but its request-size guard rejected the complete context payload. Acoustic
  character confidence, crop agreement, refined native quiet cuts and listening
  remain **unassessed** in this run. This is a transport-size blocker, not an
  empirical unsafe-cut result or a missing-model diagnosis.
- **Pacing/package/render:** pacing and package request preparation return
  `unsafe-scene-boundary`: “Acoustic alignment contexts exceed the bounded worker
  request. Review scene/word grouping before regeneration.” Renderer preflight
  remains blocked by that upstream timeline failure plus absent package/approval.
  Restart preserves the same blocker and `review-pacing-failure` guidance;
  restarted workflow does not advertise package readiness. Reported scene-1 /
  script-hook attribution comes from the generic blocker projection and is not
  evidence that a measured cut there was evaluated unsafe.
- **Preservation/lifecycle:** complete original-project hashes before/after
  match; copied WAVs, source captures, editorial artifacts, approvals and any
  original frozen members are unchanged. Only listed copied narration diagnostic
  successors/registrations and the pacing blocker change. Original raw data did
  not exist; newly acquired raw data is unchanged in the cached pass. Owned
  servers closed. Diagnostic copy retained deliberately at
  `/tmp/numeric-52-project-Mk97JY/story-of-jesus` for the follow-up, with all six
  source-bound raw segments; the durable report remains authoritative if `/tmp`
  disappears. No original project input was changed and no package/render was
  falsely declared current.

`./node_modules/.bin/vitest run tests/31_reconcile-anchored-caption-spans/portable-regression.test.ts --maxWorkers=1`
— PASS, exit 0, **1 file / 3 tests**. No product or test code changed; the task's
real runtime probe is its primary acceptance proof, not a repeated full gate.

### Request-size diagnosis and proposed correction

Read-only diagnosis command:
`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-context-size.mts /tmp/numeric-52-project-Mk97JY/story-of-jesus`
— PASS, exit 0. Uses actual persisted timing validated through public validators/
reconciliation and the runtime source reader, then the public boundary/context
builders. Its timing-reader boundary supplies that validated snapshot; it is a
size diagnosis, not another normal-startup acceptance or worker invocation.
[Exact result](task-52-context-size.json), [diagnostic](task-52-context-size.mts).

**Confirmed new numeric transport regression:** twelve contexts repeat the same
full 907-group authority, **384,044 bytes per context**, producing **4,638,420
context bytes** before the source envelope, above the unchanged **4,194,304-byte**
guard in `src/timeline/scene-speech-edge-provider.ts`. `createSpeechEdgeContexts`
in `src/timeline/speech-edge-contexts.ts` embeds the full authority on each
context. The worker does not consume `referenceAuthority`; full authority is
required by the TypeScript context/evidence validators and must remain there.
Counterfactual serialization without repeated authority is only **29,628 bytes**;
this was measured, not sent to the worker or accepted as cut proof.

This is owned by **this numeric change**, not silently assigned to sibling
contextual cut calibration. New **ICL-7 / PIL-56 Open** blocks full runtime closure.
Its corrective behavior follow-up is proposed **before 5.3**, with final proof
required at 5.4. Existing 5.2 is a verification inventory and does not authorize
silently changing the cross-language transport.

**Proposed artifact/interface amendment — pending user approval:** separate the
bounded worker request projection from the complete durable context authority.
Keep full current policy/choice/group ownership validation and context/evidence
hash binding; omit redundant full authority snapshots from the wire projection
(or carry a single shared authority/hash if worker validation needs it). Preserve
every original crop range, group reference/ID, source identity, request bound,
model/candidate/cut/PCM threshold and persisted reader compatibility. Begin the
correction with public provider RED that exposes this request-size regression,
then prove bounded request, shared request/expected references and stale-authority
rejection before rerunning the retained-copy probe without TTS/recognition.
No transport implementation, artifact contract or task-plan amendment was made
without that decision. This is not approval to raise the limit or truncate data.

### Completion and integration delta

**Task 5.2 verification inventory complete: 26/30 overall, Phase 3 2/6.**
The requested real-source/source-cache/reference/caption/pacing/package outcomes
and preservation proof are all captured; actual acoustic inference and production
success remain blocked. No new-cut or complete-production capability is claimed.
ICL-1/2 and PIL-45/49 progress real-source counterpart and cache/export acceptance;
ICL-4 records usable offline prerequisites, without claiming real cut evidence.
New ICL-7/PIL-56 is Open for the confirmed numeric request-size regression and
proposed corrective follow-up before 5.3/final 5.4 closure. No existing record is
Closed/Deferred. Counts: project **3 Open / 5 In progress / 3 Deferred / 45 Closed**;
local **1 Open / 6 In progress**. No new external dependency, configuration or
ownerless consumed surface. Original history and current handoff remain intact.

Pause before the material corrective decision/next task under the skill and the
recorded one-task-at-a-time preference. Task 5.3 has not begun.

### Final task-state verification

- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **26 complete / 4 remaining**, 5.2 checked and 5.3–5.6 pending.
- `git diff --check` — PASS.
- Python 3 link/index/source audit — PASS: **163 links/anchors**, 56 unique
  project rows with current 3 Open / 5 In progress / 3 Deferred / 45 Closed,
  seven local records (1 Open / 6 In progress), numeric project IDs resolve,
  26/30 task boxes, valid runtime/size reports with exact counters/counts,
  all original file hashes and retained raw cache hash rechecked unchanged,
  no trailing whitespace, `handoff.md` byte-identical to HEAD.

Task 5.1 changes remain preserved. This task adds verification scripts/results,
evidence, ICL-7/PIL-56 and task state only; no product/test source or installed
runtime/model/policy/threshold was changed. No whole-change build/full gate is
claimed; 5.4 still owns the final suite/build/browser/configuration/ownership gate.

## Task 5.7

2026-10-30. User approved the proposed focused transport correction with “sure”.
Added this corrective task without changing existing IDs or phase boundaries;
execution order is **5.7 before 5.3**, one task at a time. Overall plan is now
31 tasks; Phase 3 contains seven, with 26/31 complete on entry. The historical
5.2 count/report and unmodified handoff retain their recorded boundary meaning.

Classification: **behavior**, runtime capability target. GIVEN full source-bound
numeric authority repeated across enough contexts to exceed 4 MiB, WHEN normal
provider verification makes a cold worker request, THEN complete crops/group
references/source ranges reach the worker within the existing bound, while
complete durable authority/context/evidence hashes remain validated. Changed
references/source authority must still block. No new model or cut authority.
ICL-7/PIL-56 → In progress; other obligations retain exact existing owners.

Approved contract: keep `SpeechEdgeContext.referenceAuthority` and all current
context/evidence identity computation/readers unchanged. Project contexts into
the worker payload without the duplicate `referenceAuthority` field; preserve
all remaining context/crop fields. The Python worker already consumes those
crop/group/range fields and does not read `referenceAuthority`. No exported API,
worker schema, persisted format, policy, request/output bound or cut threshold
changes. Default startup/route graph remains the caller. Verification uses
existing executor injection and owned disposable files; no new dependency seam.

### Public RED and focused correction

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --maxWorkers=1`
— RED, exit 1, three failures / zero skipped in this installed-model run.
The primary case has 1,040 original groups and twelve contexts with full context
serialization above 4 MiB. The actual public provider returns
`unsafe-scene-boundary` / “Acoustic alignment contexts exceed the bounded worker
request” instead of executing the fake worker and returning bound evidence.
Small negative cases also fail their wire-projection assertion before their
intended downstream reference/source drift validation. Supplemental original
`/tmp/numeric-57-red.log`; no correct product code was removed to manufacture RED.

An initial fixture lacked sentence punctuation, so it could not establish an
ordered complete-thought boundary; that prerequisite failure was corrected
before accepting the meaningful RED above. After the minimal provider projection,
the repetitive synthetic source made successful full evidence validation
pathologically slow through repeated whole-source reference lookup. That run
was interrupted (exit 130), its owned root removed, and the fixture switched to
distinct synthetic letter tokens, retaining 1,040 groups/twelve contexts and
every assertion. No timeout, product matching algorithm or safety limit changed.
An attempted exact-process stop found no matching process; session Ctrl-C stopped
only the owned test. No unrelated process was stopped.

Build initially caught missing union narrowing in new test assertions (legacy
evidence lacks `referenceAuthority`). Added an explicit schema-2 assertion/guard;
`npm run build` then passed. Product change remains only the worker-context
projection and its ownership comment. Passing tests/runtime results follow.

Distinct tokens alone did not make complete validation of the large synthetic
source a bounded regression check: `validateSceneSpeechEdgeEvidence` resolves
whole-source references again for each endpoint. A second long run was
interrupted (exit 130) and its owned root removed. The final public test separates
the two proof obligations: large-source transport verifies worker delivery of all
unchanged crops/hashes and rejection of deliberately incomplete worker output;
a small complete source verifies full schema-2 authority in accepted evidence.
Separate small cases reject changed reference wording and changed raw confidence/
source authority after execution. Production evidence validation is unchanged.
No interrupted test is counted as passing and no assertion was dropped from the
combined contract proof. Original large-source public RED remains the concrete
4 MiB guard rejection; final large-source acceptance expects the distinct
post-execution incomplete-evidence blocker and exactly one worker call.

### Focused GREEN and build

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --maxWorkers=1`
— PASS, exit 0, **1 file / 4 tests / zero skipped**, 27.23 s; large-source case
25.736 s, other cases 0.32–0.383 s. Supplemental `/tmp/numeric-57-green.log`.
Tests require already installed pinned model assets for actual provider identity
checks, use synthetic PCM and an injected process executor, and perform no model
inference/download. On a machine without those assets this integration file is
explicitly skipped; no skipped case establishes acceptance here. Existing tests
cover absent/altered model failures. No new application flag or configuration.

`npm run build` — PASS, exit 0, `tsc --noEmit` after all final test changes.
Supplemental `/tmp/numeric-57-build.log`.

### Affected regression and green refactor

Before the validator refactor:
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/29_add-natural-scene-pauses/acoustic-captions.test.ts tests/29_add-natural-scene-pauses/acoustic-reference.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS, exit 0, **27 files / 973 tests**, 60.75 s; loopback-capable execution,
supplemental `/tmp/numeric-57-focused.log`.

The first retained-copy rerun passed cached source timing/export and reached the
actual pinned worker after wire projection. It then spent minutes in repeated
whole-source reference resolution on the newly reachable evidence-validation
path. The run was interrupted (exit 130) rather than counted as complete;
its owned `/tmp/numeric-52-project-01EuBA` copy was removed. Original operator
project and the retained 5.2 source copy were untouched. No worker or server is
retained by that interrupted process.

While the focused suite was green, refactored only expected-reference lookup
inside `validateSceneSpeechEdgeEvidence`: it already recomputes and validates
the complete current `NumericReferenceAuthority` before checking endpoints, so
each endpoint now finds its reference in those same validated groups. Previously
each endpoint called `sceneSpeechEdgeReference`, resolving/hashing the entire
source again for each crop/side. No await occurs between the recomputation and
lookups. All validation conditions, fresh source/authority binding, full snapshot
equality, original IDs/ranges/reference comparisons, context hashes and safety
thresholds stay the same. The exported standalone reference resolver stays
unchanged. This is a green internal refactor, not a new protocol or safety policy;
it keeps runtime verification of the approved correction practical.

`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts tests/32_resolve-numeric-acoustic-references/numeric-cache.test.ts tests/29_add-natural-scene-pauses/acoustic-provider.test.ts tests/29_add-natural-scene-pauses/acoustic-pacing.test.ts tests/31_reconcile-anchored-caption-spans/acoustic-spans.test.ts --maxWorkers=2`
— PASS after refactor, exit 0, **5 files / 52 tests**, 28.98 s; supplemental
`/tmp/numeric-57-refactor.log`. The shared-validator refactor also triggers a
fresh complete suite/build, with exact results recorded below when complete.

The negative reference case was strengthened to return a shape-valid `THIRTEEN`
with eight high-support character probabilities, so rejection must protect
expected source wording rather than merely a probability-array length mismatch.
`./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references/numeric-worker-transport.test.ts --testNamePattern='rejects changed' --maxWorkers=1`
— PASS, exit 0, **two selected cases**; two other cases filtered by the selector,
not acceptance evidence from skips. Supplemental `/tmp/numeric-57-negative.log`.
The complete final suite also covers all four transport cases.

### Real default-runtime cache rerun

`env NODE_ENV=test node --import tsx openspec/changes/resolve-numeric-acoustic-references/evidence/task-52-project-probe.mts /tmp/numeric-52-project-Mk97JY/story-of-jesus /tmp/numeric-57-project-result.json`
— **exit 0 / PROBE_COMPLETE**, with the final validator refactor in place.
[Durable report](task-57-project-result.json); supplemental
`/tmp/numeric-57-project.log`. Copies the retained 5.2 diagnostic source into a
new isolated root; the original operator project and old diagnostic copy are
untouched. TTS/recognition are forbidden for this entire rerun: counters are
**TTS 0 / acquisition recognition 0 / cached recognition 0 / acoustic worker 1**.

- Source-cache refresh/export succeeds for all six unchanged source WAVs,
  preserving the exact 5.2 raw hash
  `794abd777e3231483d3c53ffbc24b06494f1f7959e44affbba70e635c059bb55`,
  all original measurements, source/editorial/approval bytes and existing copied
  narration version history. Current captions remain **99 cues** and shared
  complete references resolve **907 groups**, including `12` → `TWELVE`.
- Normal default startup → existing timeline HTTP/client → actual pinned worker
  sends **31,865 complete request bytes** with twelve contexts, below the
  unchanged **4,194,304-byte** limit. No context repeats `referenceAuthority`.
  Exact payload byte count/hash and native group references are in the report.
  The worker exits 0, response `completed`, data `verified`, **12 boundaries**;
  the provider proceeds beyond the former size rejection and validates current
  evidence instead of dropping ownership or accepting an unbound result.
  This source's `TWELVE` group is outside those cropped boundary neighborhoods
  (`numericReferences: []` in the actual request); the run does not claim acoustic
  verification of that word. The public fake-worker case protects its reference
  transport, and independent real numeric-family speech proof remains task 5.3.
- Actual production safety still blocks **scene-5 / script-timeline**:
  “No complete native quiet interval satisfies independent ownership, guards and
  displacement. Review source speech/scene alignment and regenerate verified
  acoustic evidence.” This is an independent native-PCM/cut result after model
  execution, not the former reference/request-size error. Cut thresholds are
  unchanged and no unsafe insertion was accepted.
- Package preparation, render preflight and restarted stage/workflow retain
  this actual cut blocker; old packages/exports do not become falsely current.
  No complete pacing/package/render success, human listening acceptance or
  all-family acoustic qualification is claimed by this transport task. Task 5.3
  and existing ICL-1/2/4 / PIL-45/49 retain those obligations.
- Original/copy protected-input and raw hashes pass. Owned servers/processes
  close. New diagnostic copy deliberately retained at
  `/tmp/numeric-52-project-sb3saW/story-of-jesus` for 5.3; no stale test root or
  interrupted runtime copy remains. Reports, not transient roots, are durable.

### Dependency and policy audit

[Policy audit](task-57-policy-audit.json) confirms eight context/reference/
candidate/pacing-policy/worker/runtime manifest/lock files unchanged from HEAD.
The evidence-validator file changes only expected-reference reuse; exports,
schema/model/runtime declarations and all cut/order/PCM checks outside that
function remain byte-identical. Provider request/output bounds stay 4 MiB.
No startup/route/command/UI registration, credential, environment variable,
provider/model selection, port, tool or download was introduced. Existing pinned
model identity, native audio and worker/runtime were exercised through normal
startup; selected tests retain missing/corrupt-model, cancellation, tampered
evidence, stale-choice and cache/restart failure recovery. Setup remains
`docs/narration-runtime.md`; 5.2's usable/offline setup check remains applicable.

The dependency surface remains complete: worker projection includes every
existing crop, range, group reference/ID and context hash; complete current
authority is retained in TypeScript context construction and durable evidence.
No new operation is unexposed, no deferral is introduced, and sibling cut policy
ownership is unchanged. Final whole-change dependency/overlap audit remains 5.4.

### Full regression and closure checklist

`npm test -- --maxWorkers=2` — **PASS**, exit 0, **406 files passed / six existing
opt-in files skipped; 2,941 tests passed / eight existing opt-in tests skipped**,
560.06 s. Supplemental `/tmp/numeric-57-full.log`. All four new installed-model
transport cases execute; no new eligibility skip is used for this result. The
shape-valid changed-reference negative is additionally verified by its explicit
selected run above. No product code changed after this full run started.
The whole-change final gate remains task 5.4 after the remaining acceptance work.

ICL-7/PIL-56 transport-specific closure checklist:

1. **Implemented:** provider serializes complete existing worker contexts with
   redundant authority omitted. Full authority/context/evidence validation stays
   local and durable; validator reuses its freshly validated groups for endpoint
   reference lookup with identical predicates and no asynchronous gap.
2. **Reachable:** normal default-startup timeline HTTP/client operation on the
   six-WAV copy invokes the actual pinned worker with twelve contexts / 31,865
   request bytes and receives completed/verified twelve-boundary data. No
   alternate service, protocol, model or ready shortcut was introduced.
3. **Verified:** public provider RED, four final transport/reference/source-drift
   tests, after-refactor focused 52 checks, complete 2,941-test suite/build and
   actual cache-only rerun. All six original source identities/measurements,
   history and zero TTS/recognition counters are verified. Actual cut failure
   remains blocked through package/render/restart rather than bypassed.
4. **Configuration-safe:** no new dependency/configuration; existing pinned
   model/Python/ONNX/FFmpeg/storage reachability verified and unchanged missing/
   invalid setup/cancellation/cache cases pass. Existing setup documentation and
   usable offline verification remain applicable.
5. **Dependency-complete:** every original crop/range/group/reference/hash is
   retained on wire; complete authority remains validated for evidence/readiness.
   No consumed operation is hidden or deferred. Independent scene-5 native quiet
   interval and broader family/listening/package proof remain with existing
   ICL-1/2/4 and tasks 5.3–5.6 / sibling calibration, outside this transport record.
6. **Current proof:** verification summaries link this task and the actual
   [runtime report](task-57-project-result.json), not merely historical suite
   evidence or a counterfactual size estimate.

All six items pass for this record: **ICL-7/PIL-56 → Closed**. Project index and
full record agree on archived status/location; no other record closes.
Project counts **2 Open / 5 In progress / 3 Deferred /
46 Closed**; local **six In progress / one Closed**.

**Task 5.7 complete — 27/31 overall, Phase 3 3/7.** Remaining tasks 5.3–5.6
are unchanged and pending. One focused corrective task was added under the
user's approval; no multi-task batch or task 5.3 work is claimed. Current handoff
is retained unchanged per user preference. Pause for continuation confirmation.

### Final task-state verification

- Final `npm run build` — PASS, exit 0, `tsc --noEmit`, after the strengthened
  shape-valid negative test. No product/test source changes followed.
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **31 total / 27 complete / 4 remaining**, corrective 5.7 checked and
  unchanged 5.3–5.6 pending.
- `git diff --check` — PASS.
- Python 3 file/index/source audit — PASS: **170 links/anchors**, 56 unique index
  rows, PIL-56 Closed/archive and matching current ICL-7, project counts 2 Open /
  5 In progress / 3 Deferred / 46 Closed, local six In progress / one Closed,
  every preexisting project archive byte preserved, 27/31 boxes, valid real
  request/result/counter/independent-cut data, original operator/retained-source
  and raw hashes rechecked, interrupted roots removed, no synthetic test roots,
  no trailing whitespace and `handoff.md` unchanged from HEAD.

Final product change is confined to worker serialization and reuse of already
validated expected references. Design/task/ledger/evidence and one integration
test record those contracts. No operator input or historical package was changed.

## Requested task-boundary handoff

2026-10-30. After task 5.7 was fully verified, the user explicitly requested
“create the handoff notes”. This authorizes replacing the old completed-Phase-2
resume point with an **incomplete Phase 3 task-boundary handoff** within Section
5. No section/phase completion, task 5.3 start or multi-task continuation is
claimed. Progress is 27/31 overall, 3/7 in Phase 3; remaining 5.3–5.6 are pending.

Boundary assessment: the session includes completed fixture/full-runtime loops,
actual raw reacquisition, diagnosis, public RED/GREEN, an internal green refactor,
full suite/build and a verified transport closure. No platform context percentage
is assumed. Next task 5.3 is substantial independent real-worker/family/listening/
native-sample acceptance, with a real scene-5 cut blocker to retain honestly.
Decisions/code, exact passing commands, durable results, temporary-copy identities,
closed versus unresolved records and next task are recoverable from the linked
artifacts; a fresh session reduces context load without losing proof. The user
selected handoff, so stop here rather than start that work.

Mechanical documentation task, not runtime-facing: public RED is low-signal for
notes. Wrong resume state would fail task/marker/count/link/ledger/code cross-checks.
No product/test source changed after the completed task's passing full suite/build;
only handoff/history/evidence/task-note Markdown changes, so required focused
verification is strict OpenSpec, file/anchor/state consistency and whitespace.
No redundant full or runtime rerun is needed for these documentation edits.

The complete previous handoff is preserved in Phase 2 evidence under
[Superseded completed Phase 2 handoff before task 5.3](phase-2.md#superseded-completed-phase-2-handoff-before-task-53),
with original SHA-256, historical markers and rebased relative links. The new
single active handoff is written to a temporary sibling, checked against current
tasks/contracts/ledgers/evidence, then replaces `handoff.md`. Build command remains
`npm run build`; Phase 3 interface approval and task-by-task preference carry
forward. New handoff records the verified full suite/build as existing proof and
requires the normal focused check on incomplete-phase resume before edits.

Handoff verification complete:

- Draft/history audit — PASS: complete predecessor preservation against the
  original text/hash with rebased links, **168 file/anchor references** across
  selected current/history notes, correct branch/31-task plan/ledger counts,
  valid durable result JSON, and both retained copies' exact raw cache hash.
- Published handoff audit — PASS: exactly one active `MID-PHASE-HANDOFF:3` block,
  no temporary sibling, all current handoff/task/evidence links resolve, and
  next task 5.3 remains pending. Original task IDs and every checkbox unchanged.
- `openspec validate resolve-numeric-acoustic-references --strict` — PASS.
- `openspec instructions apply --change resolve-numeric-acoustic-references --json`
  — ready, **31 total / 27 complete / 4 remaining**, 5.3–5.6 pending.
- `git diff --check` — PASS. Product/test files unchanged during this requested
  documentation operation; latest full 2,941-test/build proof remains applicable.

Current [handoff](../handoff.md) is authoritative for resume. Stop before task
5.3; clear context and invoke the same apply skill in a fresh session.
