# Phase 2 evidence

## Approved scope and interfaces

User approved Phase 2 interfaces and authorized Section 3 tasks 3.1–3.3 in
sequence. The user explicitly replaced the previous per-task stop requirement:
“you do not need to stop between every task … Ask me between sections.”
Stop at Section 3 completion before Section 4.

Approved contracts: add `review-caption-failure` to the recommended-action union,
not mutation kinds; verified audio plus durable caption issues recommends review
before missing-cue guidance, with explicit secondary timing retry. Preserve
missing/stale-alignment guidance without a formatting blocker. Keep existing
issue fields and optional numeric evidence, current blocked state versus earlier
named success, unchanged-retry wording, existing routes and persisted schema.
Section 4's approved verifier takes an explicit source directory, uses a temporary
copy and existing offline runtime, normal operations, hash checks and cleanup.
No implicit model downloads or forced approvals/active registrations.

Test directory: `tests/26_align-caption-quality-contracts/`.
Build check: `npm run build` (carried from Phase 1).

## Resume audit

Branch `fix-caption-display-allocation`, schema `spec-driven`, completed-phase
resume: Phase 1 7/7, overall 7/13; Phase 2 Sections 3–4, six tasks. Loaded complete
proposal/design/tasks/two delta specs/local ledger and handoff required audit,
contracts and supporting task 1.3/2.1/2.2/2.3/phase-gate evidence. Carried code
contracts and runtime wiring match. The handoff's uncommitted-work note is
historical; startup has only unrelated untracked `ledger-validator-idea.md`.

Shared schema: `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project active/index `planning/integration-ledger.md`: 33 Closed / 3 Deferred /
1 In progress; archive `planning/integration-ledger-closed.md` exists, no archived
closure reused. Local ICL-1 Closed, ICL-2/3 Open, all link to active PIL-31;
reciprocal ICL-1 link resolves. PIL-31 remains owned by this change. No declared
blocked-by change. ICL-2 progresses through 3.1–3.3, ICL-3 remains for 4.1–4.3.
No new dependency/configuration at startup.

Current resume checks:
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline/narration-stage-contract.test.ts tests/13_production-narration-timeline/narration-operator-workflow.test.tsx`
  → exit 0, 12 files / 74 passed.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`
  → exit 0, 27 routes / 12 cues, analyzer zero findings, timeline ready after
  restart/recovery, byte-identical history, unchanged WAV SHA-256 and TTS count.
  Temporary `/tmp/caption-service-chain-iW8BgO` removed in finally. Synthetic
  PCM/alignment/package context; no real model/render proof.

<a id="task-3-1"></a>
## Task 3.1

Classification: behavior — changes caller-visible caption-failure guidance and
reachable action gates. Completion level: boundary implementation; task 3.3
owns complete normal-startup/typed-route/mounted workflow closure for ICL-2.
Scenario: verified production audio plus durable caption blocker recommends
review before generic missing-cue guidance; missing/stale timing without that
blocker retains generation guidance. Audio remains prerequisite for retry.

Public RED:
- `npm test -- tests/26_align-caption-quality-contracts/caption-failure-stage.test.ts tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/13_production-narration-timeline/narration-stage-contract.test.ts`
  → exit 1, 3 failed / 6 passed: generic action, missing union member, missing
  mounted review guidance. Added public projection assertion then ran
  `npm test -- tests/26_align-caption-quality-contracts/caption-failure-stage.test.ts`
  → exit 1, 2 failed / 3 passed: generic stage and raw backend guidance.

Implementation: recommended actions gain `review-caption-failure`; mutation
kinds remain unchanged. Composer detects persisted caption issue code before
missing cues and refuses ready status despite historical timeline evidence.
Projection describes review. Guided primary anchor resolves to
`#caption-failure-review`; explicit secondary `Retry subtitle timing` remains
enabled for verified production audio. Export/timeline gates remain blocked.

Scenario mapping: five stage/projection tests cover blocker precedence,
historical timeline/earlier named success, missing/stale timing, absent audio
and backend summary. Mounted test covers primary review anchor, reachable retry
and disabled export. Existing persisted recovery expectation changed from generic
timing to approved review; broader run initially failed only that outdated
expectation (183 passed / 1 failed), corrected without relaxing preservation.

GREEN:
- Targeted three-file command above → exit 0, 3 files / 10 passed.
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts`
  → exit 0, 40 files / 184 passed after formatting refactor/expectation correction.
- `npm run build` → exit 0; `git diff --check` → exit 0.

Public surfaces: shared recommended-action union, `composeNarrationStage`,
backend workflow projection, App primary navigation/action gates and review
anchor. No new route, persisted schema, provider or external configuration.
All known action label mappings inspected; union enumeration regression updated.
Ledger delta: ICL-2 Open → In progress at task start; 3.2 owns full diagnostics,
3.3 owns typed route/client/mounted reload/retry/recovery reachability proof.
PIL-31 remains In progress; ICL-1 Closed, ICL-3 Open. Progress 8/13, Phase 2 1/6.

<a id="task-3-2"></a>
## Task 3.2

Classification: behavior — changes visible diagnostics and current failure versus
historical action wording. Completion level: boundary implementation; normal
startup/route/client/reload runtime closure remains task 3.3.
Scenarios: shell delta “Subtitle failure remains distinct from earlier audio
success”, “Retry is explicit and honest”, “Reload retains actionable blocked
state”; narration “Failure measurements describe the constrained content”.

Public RED:
`npm test -- tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx`
→ exit 1, 3 failed / 1 passed. Mounted App could not show current blocked status,
segment/cue/remediation or earlier named-success wording. The thrown API fixture
constructor was corrected before the recorded meaningful RED; same three
assertions still failed with a valid typed HTTP 409 payload.

Implementation: existing issue fields render as segment(s), cue, available
candidate display time (at most), required display time and remediation. Optional
seconds are independently guarded; none are invented or derived from unrelated
source audio. Summary labels the current subtitle block and explains unchanged
retry. A prior outcome/lastSuccess is labeled Earlier successful action, with
segment when supplied. Blocked typed payload updates local stage immediately,
then normal refresh retains persisted evidence. No success is assigned to the
blocked operation. No persisted schema or runtime configuration change.

Mapping: mounted parameter cases exercise both numeric evidence (.2/.4 seconds)
and absence; both show IDs/remediation and earlier named segment success. A
separate audio regeneration → thrown typed timing 409 workflow checks current
block, earlier operation/segment/time and absence of timing-success text. Existing
happy-path success wording is preserved and verified.

GREEN:
- `npm test -- tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx`
  → exit 0, 2 files / 6 passed.
- `npm test -- tests/26_align-caption-quality-contracts tests/13_production-narration-timeline tests/22_repair-workflow-progression-and-source-curation/workflow-projection.test.ts`
  → exit 0, 40 files / 187 passed.
- `npm run build` → exit 0; `git diff --check` → exit 0.
Public surface: App narration summary and blocked mutation handling; issue DTO
unchanged. Ledger delta: ICL-2 stays In progress with this diagnostic boundary
proof; task 3.3 owns normal route/client/mounted reload/retry/recovery closure.
No new obligation/dependency; ICL-3 remains task 4.1–4.3. Progress 9/13, Phase 2 2/6.

<a id="task-3-3"></a>
## Task 3.3

Classification: verification — adds independent public-boundary acceptance for
the implemented Section 3 behavior, without changing production behavior.
Completion level: runtime capability for operator presentation/recovery through
normal startup, actual services/persistence, registered routes and typed client.
No fabricated RED: this task verifies existing behavior; if classification is
wrong, real route HTTP discriminants, mounted guidance, restart/retry/recovery
and incomplete/completed dashboard assertions fail. No internal module is mocked.
ICL-2 closure obligation is consumed and verified here; ICL-3 remains Open.

New test `caption-failure-shell-integration.test.tsx` mounts the real App with the
real typed client and Fastify injection transport. `fixtures/caption-shell-fixture.ts`
constructs `createLocalShellServerDependencies` on a disposable `/tmp` workspace.
Only external search, PCM generation and alignment are injected. Current source
and editorial documents are imported/approved through public operations, not
forced in persisted state. Vitest's existing NODE_ENV=test startup guard avoids
opening a listener. Fixture cleans server/workspace in finally, including setup
failure. Existing standalone analyzer/history smoke is additionally rerun.

Acceptance map:
- Missing alignment: after production audio generation, preview returns missing
timing and generate-timing; mounted primary guidance says Generate speech timing.
- Audio success then failure: mounted segment regeneration succeeds; normal timing
receives dense aligned evidence, persists a caption blocker and returns HTTP 409
with status blocked, blocked stage readiness and review-caption-failure.
- UI: current block, constrained script-hook segment/cue identity, absent optional
seconds, remediation and review primary anchor survive refresh. Previous audio
outcome is labeled Earlier successful action; no Generate timing succeeded label.
- Reload: dispose the mounted App and reconstruct the entire dependency graph;
fresh mount reads the same durable blocked guidance, with no invented success.
- Explicit retry: enabled secondary button sends normal timing request, receives
a second HTTP 409 and remains blocked. Export/timeline calls also reject through
ShellApiError. Backend dashboard narration card remains blocked with review text.
- Recovery: valid alignment through the same normal timing operation clears the
failure and review anchor; mounted guidance advances to Export subtitles, then
Generate production timeline, then Ready for render. Dashboard becomes completed
only after timeline generation; no extra audio generation occurs during recovery.
- Stage regression matrix additionally covers hash-stale/missing alignment without
a formatting blocker, absent audio and historical ready artifact precedence.
- Existing formatter/service/export/timeline/readability/history suites protect
exact exported clock, optional measurements, WAVs and preserved history.

Harness findings/corrections: initial navigation assertion ran before async stage
loading. Corrected to wait for the accessible stage region. A normal refresh can
observe a persisted failure before timing's HTTP response completes; assertions
now wait separately for route completion and current UI. Similarly recovery's
local summary can precede outer guided-link refresh; wait for that link to clear.
An async act wrapper around direct client reads removed the test-only React
warning. No product assertion or acceptance was relaxed and no runtime correction
was needed for this task. Final standalone and broader runs have no act warning.

Exact passing verification:
- `npm test -- tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx`
  → exit 0, 1 file / 1 end-to-end mounted workflow (2.58 s).
- `npm test -- tests/09_narration-subtitle-pipeline tests/13_production-narration-timeline tests/26_align-caption-quality-contracts tests/22_repair-workflow-progression-and-source-curation`
  → exit 0, 58 files / 250 passed, no skipped tests (10.73 s), no act warnings.
- After fixture indentation/unused-variable cleanup:
  `npm test -- tests/26_align-caption-quality-contracts/caption-failure-shell-integration.test.tsx tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/26_align-caption-quality-contracts/caption-failure-stage.test.ts`
  → exit 0, 3 files / 10 passed (3.80 s), no act warnings.
- `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-service-chain.ts`
  → exit 0, 27 routes / 12 cues, analyzer completed with zero findings, ready
  timeline after restart/recovery, byte-identical history, unchanged WAV SHA-256,
  no additional TTS. `/tmp/caption-service-chain-nX6vo4` removed in finally.
- Final `npm run build` → exit 0 (`tsc --noEmit`). `git diff --check` → exit 0.

Limitations: synthetic external audio/alignment; no real model/render or saved
media acceptance. Mounted reload does not invent/persist lastSuccess when backend
omits it; earlier named success is displayed when the existing optional field or
current-session outcome is available. No persisted schema change was introduced.
All runtime DI/routes/provider/client registries remain their existing owners.
Progress after task completion: 10/13 overall; Phase 2 3/6; Section 3 complete.

## Section 3 audit and closure

Re-read startup DI (production timing injected into narration and canonical
timeline), narration preview/mutation/readiness routes, blocked HTTP 409 mapping,
typed client operations, shared complete action sets and App maps/gates/summary.
The only new recommended action is review-caption-failure; mutation kinds,
issue codes and optional fields, service exports, persisted schema, route literals
and manifest registrations are unchanged. All action consumers in src inspected;
no missing exhaustive map. The composer blocks readiness even if historical
production-timeline evidence appears current alongside a caption issue.

Dependency/configuration audit: no blocked-by metadata, new unexposed capability,
package, env var, credential, provider/model, binary, port, feature flag, database
or storage dependency. Existing optional local alignment/media runtime setup and
source preflight remain ICL-3/tasks 4.1–4.3; synthetic UI verification does not
claim them closed. No original project/media changed. No owned listeners or
repository PID/log artifacts were created; temporary mounted fixtures clean up.
The unrelated untracked `ledger-validator-idea.md` is preserved.

ICL-2 closure checklist:
1. Implemented: shared action, stage/projection review, primary anchor/secondary
retry, optional diagnostic details and historical-success wording exist.
2. Reachable: real startup graph, routes, typed client and mounted App exercise
failure, retry, reload and recovery using normal persisted project operations.
3. Verified: exact task 3.1–3.3 scenario/command mapping above plus 250-test
focused selection, standalone service chain and final TypeScript build pass.
4. Configuration-safe: no new requirement; external synthetic boundaries are
explicit. Existing actual runtime/media acceptance remains separately Open.
5. Dependency-complete: all consumed shell/narration/timeline capabilities exposed;
no undeclared blocker or ownerless deferral. ICL-3 has exact Section 4 owners.
6. Verification current: linked task evidence names actual executed public proof
and limitations; no generic suite substituted for scenario coverage.

ICL-2 → Closed. PIL-31 stays In progress, owned by this change, for ICL-3's
saved-media/offline-source acceptance and final whole-change gate. ICL-1 remains
Closed. Project active/index `planning/integration-ledger.md`: 33 Closed /
3 Deferred / 1 In progress; archive `planning/integration-ledger-closed.md`
unchanged. Local: 2 Closed / 1 Open. Reciprocal PIL-31/ICL-1 link and all local
PIL links resolve. No project archive transition. No full suite/final audit is
claimed here; task 4.3 remains pending.

## Section 3 continuation checkpoint

Section 3 complete, tasks 3.1–3.3; next task 4.1. User requested section-level
checkpoints and has not yet chosen whether to continue Section 4 or hand off.
Current session load: required artifacts/contracts, three scoped tasks and
focused/runtime proof are in context; no platform context meter is available.
No unresolved product investigation or contract decision remains.
Next section: three tasks spanning documentation, explicit opt-in disposable
media verification and final full-suite/build/OpenSpec/dependency closure. It is
heavier and environment-dependent; unavailable source/runtime or editorial
linkage must remain an honest open blocker. No Section 4 work has begun.
Recoverability: exact approved interfaces, build/test paths, scenario proof,
public contracts and current ledger owners are durable in this evidence and
code. Reload cost is moderate; no tacit unresolved design knowledge.
Recommendation: continue in this session; Section 3 context is coherent and the
remaining risk is primarily media/runtime availability. A fresh-session handoff
is available if preferred. Stop and ask before starting Section 4.

## Section 4 continuation approval

User answered “continue” at Section 3 checkpoint, authorizing Section 4 tasks
4.1–4.3 in order. The prior per-task stops remain superseded. Approved verifier
interfaces from the phase checkpoint apply: explicit source argument, temporary
copy, offline existing runtime, normal operations and honest unavailable/blocker
reporting. No additional phase/interface approval is required.

<a id="task-4-1"></a>
## Task 4.1

Classification: mechanical — documents implemented bounded synchronization and
recovery, plus the approved opt-in acceptance invocation. Completion level: not
runtime-facing; task 4.2 owns executable verifier reachability and missing-runtime
behavior. No RED: prose checks would duplicate implementation rather than observe
new behavior. If classification is wrong, task 4.2's command/preflight and normal
service smoke fail against this documented contract.

Changed `docs/narration-runtime.md`: default 300 ms synchronization, actual-silence
borrowing, own-speech/segment/phrase/source invariants, unchanged production
limits/final global clock; distinct review/retry and optional duration semantics;
current failure versus earlier audio success; history and successor recovery.
Documented explicit `node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory …`, JSON/exit statuses,
disposable copy/cleanup/hash/history/analyzer/linkage checks, saved versus
regenerated alignment, editorial blockers and playback-evidence limits.

Verification: manually cross-checked limits/options against formatter/service,
review/retry against stage/App, existing setup/offline command and runtime cache
requirements against runtime verifier/manifest. `git diff --check` passes. The new
command is intentionally not claimed executed until task 4.2 implements it.
No implicit setup/model download or new application configuration. Dependency
obligation ICL-3 remains Open with actionable setup and source invocation now
documented; task 4.2 owns runtime proof, 4.3 final closure. Progress 11/13,
Phase 2 4/6. No public production schema/route changes.

<a id="task-4-2"></a>
## Task 4.2

Classification: behavior for the explicit opt-in CLI/preflight boundary, then
verification through normal actual-model timing/export/timeline operations.
Completion level: runtime capability for disposable media acceptance; ICL-3
remains In progress until task 4.3's whole-change gate/audits.
Scenario: explicit source-directory + opt-in uses a separate temporary copy,
existing offline runtime and normal service boundaries; missing input/runtime is
unexecuted actionable evidence, never a passing real-media check.

Public RED before command implementation:
`npm test -- tests/26_align-caption-quality-contracts/caption-media-copy-command.test.ts`
→ exit 1, 4 failed: the CLI could not supply skipped/unavailable/help contracts
(expected exit 2/0, got missing-command exit 1). Implemented the command only
after this public executable-boundary failure.

CLI GREEN outside sandbox:
`npm test -- tests/26_align-caption-quality-contracts/caption-media-copy-command.test.ts`
→ exit 0, 1 file / 4 passed (1.80 s). Tests prove no-opt-in skipped, missing source,
missing NARRATION_PYTHON with setup/no copy, and help without media operations.
The sandbox run returned correct exit codes but lost child stdout (empty JSON),
while direct CLI output was correct; reran with escalation as the known
subprocess-capture environment correction. No application fallback was added.
Initial TypeScript check found a missing diagnostic regionId; fixed the harness
metadata and final `npm run build` passed before actual media execution.

`runtime/narration/.venv/bin/python scripts/verify_narration_runtime.py --json`
→ exit 0, usable/offline, Python 3.12.13, all pinned packages/models/voice and
FFprobe present; no download/sync. Command independently reuses the actual
`createOfflineNarrationRuntimeVerifier`/process executor and existing cache paths.

Exact final real-media command (outside sandbox for subprocess stdout):
`node --import tsx tests/26_align-caption-quality-contracts/verify-caption-media-copy.ts --run --source-directory /mnt/e/Video_Projects/double-slit-experiment-explained > /tmp/caption-real-media-report-final.json`
→ exit 0, status verified. Durable complete report, including every original hash,
all exact exported intervals, boundary samples, route statuses and text comparison:
[caption-media-copy-report.json](caption-media-copy-report.json).

Proof map:
- Inventory/copy: all 56 original regular files SHA-256 identical after execution;
six original and copied WAVs byte-identical. Source links/nonregular files are
rejected; source directory remains read-only to the verifier. Initial copy equals
source. No WAV generation operation is called.
- Saved evidence: validate complete saved timing against current audio hashes and
ordered narration segments, then format on the global clock → 200 cues across all
six segments. This is separate from normal regeneration, not substituted for it.
- Actual runtime: real default startup graph, real local process alignment/model,
normal typed timing → export → timeline routes, ten HTTP 200 calls across initial
and successor cycles. No injected audio/alignment or hand-edited active state,
approvals, editorial text or registrations.
- Regeneration: normal timing regenerates rather than accepting alignment by age
or hash alone. All six regenerated phrase texts equal saved phrase texts but
differ from stored approved narration text. Normal lexical similarity and current
timeline linkage accept them. Exact transcript equality is explicitly false,
reported per segment; no text rewrite or editorial/linkage blocker was concealed.
- Exports: 200 cues, rich/SRT/VTT interval equality for every exported timestamp,
maximum reading speed exactly 20 cps. Independent word-order/phrase/source-bound/
positive-intersection/window/layout/duration/global-gap audit passes. Representative
tight boundaries include early ends near 300 ms and additional actual preceding
silence borrowing; larger raw displacement into silence is permitted, not a
larger across-speech tolerance. No human audiovisual playback review is claimed.
- Analyzer: actual structured analyzer passes on exported cues and real canonical
scene links. Its assessment/layout context is synthetic and nonpersisted, clearly
reported. This proves caption reading/coverage limits, not authored package layout,
technical rendering or a quality publication gate.
- Timeline: ready, 15 scenes / six sections / six audio artifacts / 200 cue links,
379.691 s measured duration, zero non-speech duration. Every cue links to exactly
one same-segment spoken span with valid canonical midpoint. Normal readiness and
all five timing/caption/timeline manifest identities are current.
- History: source had no prior caption history (zero files), explicitly reported.
Establish successful exports normally, then run a second complete timing/export/
timeline successor. Archived v5 state plus rich/SRT/VTT remain byte-identical;
successor exports equal their successful predecessors and successor timeline is
ready. This is concrete history preservation, not an empty-count assertion.
- Cleanup: copy root removed in finally. First diagnostic run revealed six
worker-owned `/tmp/narration-worker-*` directories retained by the existing adapter;
matched all six alignment outputs uniquely to saved segment text and removed only
those owned outputs. Final command temporarily scopes existing OS TMPDIR to its
disposable root before default startup, restores it in finally, and removes all
worker outputs together with the copy. No listener/PID/repo runtime artifact left.
The first otherwise successful run is historical; final report above includes
successor/history and worker cleanup improvements.

Public new command statuses: `verified` exit 0, `blocked` exit 1, `unavailable`
or `skipped` exit 2; help exit 0. `executed: false` for preflight failures and no
opt-in; `executed: true` only after copying. Setup document and concrete remediation
are included. The command is outside the automatic Vitest real-media path.
No new application env/model/provider/package/dependency; existing runtime and
source preflight ownership are satisfied. Build and diff check pass. Ledger delta:
ICL-3 Open → In progress, media path verified; final suite/audit remains task 4.3.
Progress 12/13 overall, Phase 2 5/6. No design divergence.

<a id="task-4-3"></a>
## Task 4.3

Classification: verification — final whole-change scenario, runtime, dependency,
configuration and public-surface closure. Completion level: not runtime-facing;
this audits all prior boundary/runtime levels rather than adding a new service.
No RED: verification does not invent missing behavior. If classification is
wrong, the full suite/build, actual media/typed-route/mounted workflows, exact
contract/registration sweep or ledger/link checks expose it. All integration
obligations are consumed in the final closure audit below.

<a id="final-gate"></a>
## Final gate

Both phases complete, Sections 1–4, 13/13 tasks. Schema `spec-driven`, branch
`fix-caption-display-allocation`. This is the whole-change final gate and retires
the Phase 1 resume instructions; it is not a new phase handoff or an exemption
from a future all_done audit.

Exact current verification:
- `npm test -- --maxWorkers=2 > /tmp/caption-final-full-suite.log 2>&1` outside
sandbox → exit 0, **328 files passed / 1,502 tests passed**, five files / six
opt-in tests skipped (157.37 s). Captures subprocess stdout/stderr correctly;
no failure, retry suppression or act warning. Includes all formatter/oracle/
long-input/rounding/joins/export/history/restart/quality/global-clock tests,
stage/typed-route/client/mounted failure/reload/retry/recovery, CLI preflight,
package/input-preparation/staleness and renderer/readiness regressions.
- Post-suite `npm run build > /tmp/caption-final-build.log 2>&1` → exit 0,
`tsc --noEmit` passed. Exact build decision retained throughout both phases.
- `openspec validate fix-caption-display-allocation --strict` → exit 0, valid.
- `git diff --check` → exit 0. Final ledger/index/link/task checks below pass.
Focused/mounted proof is recorded once in [task 3.3](#task-3-3): 58 files / 250
passed, plus final three-file/10-test mounted/stage selection. Current command
preflight selection [task 4.2](#task-4-2): four passed outside sandbox. All are
also included in the final full-suite result above.

Separate opt-in actual-model acceptance: [task 4.2](#task-4-2) and complete
[report](caption-media-copy-report.json), exit 0. Both saved and normally
regenerated alignment produce 200 cues; exact rich/SRT/VTT intervals and 20 cps,
15-scene current timeline/registration/coverage, unchanged six WAVs and all 56
original files, immutable successful export successor history and complete
copy/worker cleanup. Transcript differences from stored narration are explicit;
normal lexical/linkage checks accept them. No forced editorial change.
Synthetic analyzer assessment/layout context and no human playback/render review
remain explicit limits, not concealed passing quality gates.

Skipped and unexecuted in the automatic suite: representative-sample-real-local
(one), real-local-render-smoke (one), real-package-creative-smoke (two),
image-real-render (one), render-package-execution-browser (one). Their existing
opt-in guards are unchanged. None substitutes for the separately passed saved
media check, and none is labeled passed or required for this correction's scope.

Whole-change [public-surface/dependency/configuration/completion audit](final-public-surface-audit.md)
reconstructs both phases and original PIL-31 obligation from artifacts/evidence/
code/history, rereads all relevant roots/routes/clients/exports/provider/config
surfaces and complete affected contracts, records all complete discriminants,
exact identities, behavioral conventions, no design divergence and all six
closure checklist items. No declared blocker or unexposed/ownerless consumed
capability. No new application dependency/configuration. Existing local runtime
has documented actionable unavailable proof and actual-model usable proof.

Current proof mapping:
- Phase 1 [allocation and integration gate](phase-1.md#phase-gate) and linked
1.1–2.3 proofs: public RED, bounded global constructive witness, independent tiny
oracle/long input, rounded speed/gaps, truthful constrained diagnostics and normal
export/analyzer/timeline/history/restart/recovery. Current full suite revalidates
these against final code, including the original archived clock/publication paths.
- Phase 2 [3.1](#task-3-1), [3.2](#task-3-2), [3.3](#task-3-3): distinct typed
review, diagnostic evidence, historical-success labeling, mounted normal route/
client failure/reload/retry and successful export/timeline guidance.
- [4.1](#task-4-1), [4.2](#task-4-2): documentation, explicit opt-in preflight,
actual existing model on disposable source copy and successor preservation.
- Task 4.3: this current whole-change gate and complete final surface/closure audit.

Closure: ICL-1 and ICL-2 retain verified Closed status. ICL-3 → Closed after
source/runtime/media and final suite/build/audit requirements pass. PIL-31 →
Closed and its full record moves to `planning/integration-ledger-closed.md`,
retaining original and correction evidence. Active index row updates to archive;
a compact old-anchor forwarding link keeps historical inbound references valid.
No original unresolved global-clock/readability/history/final-audit obligation is
left outstanding. Current local/project reciprocal links resolve through the index.

Final counts: local **3 Closed**; project index **34 Closed / 3 Deferred**,
37 unique IDs, no Open or In progress. PIL-6/36/37 remain active with current
verified graceful boundaries and existing named owners/triggers, as enumerated
in the final audit. No unrelated record or source/project/media is modified.
The unrelated untracked `ledger-validator-idea.md` is preserved. No owned runtime
listener, copy, worker output, PID or repository log artifact remains.

Previous Phase 1 handoff is preserved under its own phase evidence with adjusted
relative links, then replaced by a compact Implementation verified notice.
Task checkboxes, all affected evidence file/anchor targets, project index/status/
archive location agreement and reciprocal links are verified before publication.
No commit, OpenSpec archive or project regeneration is performed as part of apply.
