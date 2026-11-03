# Phase 2 evidence

## Approved interfaces and session scope

User approved the Phase 2 checkpoint ("i do"), then requested continuation.
Scope: Sections 4–5, nine tasks; completed Phase 1 remains 12/21 overall.
Build check: `npm run build`. Tests: `tests/33_narration-timeline-fix-and-loading-performance/`.

Approved seams: separate `ShellProjectDiscoveryDto`, manifest metadata plus
`workflowStatus: "pending"`, existing invalid-project recovery, static
`GET /api/projects/discovery` using only injected workspace discovery; typed
`discoverProjects()` client and initial pending cards. Existing authoritative
list/dashboard/projection sequencing and startup image recovery remain intact.
Reducer owns discovery/navigation generations and per-project request state;
late creation reconciles cards without taking navigation. No full-workspace
readiness fan-out, new configuration, persisted schema or long-lived cache.

Completed-phase resume cross-check: Phase 1 helper exports, original-evidence
adapters, compact validated reads and startup/route registration match the
handoff. Linked Phase 1 task/gate/profile evidence inspected. No discrepancy.
Project index: 50 Closed, 3 Deferred, 5 In progress, 3 Open. Local:
ICL-1/2 In progress, ICL-3 Open; reciprocal PIL-57/60/61 links resolve.
No declared blocking change. Shared schema:
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.
ICL-1/2 application acceptance remains tasks 5.1–5.4; ICL-3 delivery remains
4.1–4.5 and application/final closure 5.1–5.4. Sibling PIL-45–49 unchanged.

## Task 4.1

Classification: behavior — new metadata-only HTTP behavior. Completion: runtime
capability at backend; client/UI owned by 4.2–4.5, application closure 5.1–5.4.
Public RED: project-discovery.test.ts expected 200, received 404. GREEN: static
route uses workspace discovery only and emits separate typed pending metadata.
Real workspace/default dependencies prove valid and invalid metadata, exclusion
of ordinary folders, no private paths/stage fields, no projection/load calls
after the independent startup image recovery barrier.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/project-discovery.test.ts tests/08_local-frontend-backend-shell/server.test.ts --maxWorkers=2`
passed 2 files / 11 tests. `npm run build` passed after correcting the test
spy's overloaded-method typing (runtime assertion was unaffected).
Public surfaces: ShellDiscoveredProjectDto, ShellProjectDiscoveryDto,
GET /api/projects/discovery registered in default server factory. No dependency
or configuration introduced. ICL-3/PIL-61 advanced Open → In progress;
remaining ownership unchanged. Existing authoritative routes remain intact.

## Task 4.2

Classification: behavior — typed client reaches default discovery registration.
Completion: runtime capability (backend/client); initial browser wiring 4.3–4.5.
RED: both public client scenarios failed `discoverProjects is not a function`.
GREEN: required typed client method requests /api/projects/discovery. Real
workspace/default service tests show discovery works before and during a
deferred open and with a failing source workflow boundary. Canonical
list/open/select/resume/readiness retain matching authoritative projection.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/project-discovery.test.ts --maxWorkers=2` passed 1 file / 3 tests.
Existing complete persisted progression/restart test passed in the combined run
(1 test); that run initially exposed a new test transport omitting the resume
POST body, corrected to forward JSON body/content-type. No product relaxation.
`npm run build` passed. Ledger status unchanged; ICL-3/PIL-61 progression proof,
UI and final application owners remain 4.3–4.5/5.1–5.4. No new configuration.

## Task 4.3

Classification: behavior — initial discovery/pending cards and local retry.
Completion: runtime capability in mounted App; combined default/browser proof
remains 5.1. RED: mounted tests could not find A/B cards because App called the
expensive list (which rejects). GREEN: initial client discovery, distinct pending
card component, no stage/count/progress fabrication, explicit Open project,
per-project retry and authoritative dashboard navigation.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/21_redesign-guided-frontend-workflow/project-browser.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx --maxWorkers=2`
passed 4 files / 49 tests. `npm run build` and `git diff --check` passed.
Existing UI fixture clients now supply metadata-only discovery via shared
asProjectDiscovery; existing navigation helper accepts Open or authoritative
Resume. Obsolete initial stage assertions updated to explicit pending status.
Fixture migration helper hit sandbox spawnSync EPERM; using shell rg output
removed the unnecessary child-process dependency. Test type errors corrected
without weakening production DTOs. No new runtime config. Ledger unchanged:
ICL-3/PIL-61 In progress; ownership guards 4.4, mounted regression sweep 4.5,
application/final closure 5.1–5.4.

## Task 4.4

Classification: behavior — discovery/authority reconciliation and navigation
ownership. Completion: runtime capability in App/reducer; representative
default-server/browser acceptance remains 5.1. Public RED: seven mounted
scenarios failed (late A success/failure, return during success/failure,
late creation before/after created-project open, refresh/created-open failure).
GREEN: monotonic request IDs at initiation; separate navigation/discovery/
creation/workflow ownership; project revision guards and metadata-only merge.
Returning or newer navigation invalidates old opens, including package-task
selection. Pending/error slots are released only by their owners. A committed
creation summary is retained even when its dashboard open fails; late creations
reconcile metadata without opening/navigating if ownership has moved.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx --maxWorkers=2`
passed 4 files / 63 tests, including 14 discovery/browser mounted scenarios.
`npm run build` passed. Additional scenarios pass from the same behavior cycle:
initial discovery after creation, metadata after newer dashboard versus fresh
metadata-only refresh, failures during newer B pending, same-project reopen.
Existing workflow tests retain explicit stage inspection, mutation progression
and package-task selection. No automatic project status fan-out.

Public state: ShellBrowserProjects is a discovery/authoritative union; action
requestId is optional for older synchronous reducer callers, while App always
supplies it for discovery/navigation/workflow reconciliation. New actions own
load errors, creation summary/completion/errors and workflow refresh initiation.
ProjectCard accepts pending/error presentation; DiscoveryProjectCard has no
progress contract. Refresh projects is explicit metadata refresh only. No new
persistence or external setup. Ledger unchanged: ICL-3/PIL-61 In progress;
mounted sweep 4.5 and default application/final closure 5.1–5.4 remain.

## Task 4.5

Classification: verification — mounted scenarios were added during the public
RED/GREEN behavior cycles in 4.3–4.4; this task maps and sweeps them and the
affected existing UI callers. Completion: not runtime-facing; default real
application/browser acceptance remains 5.1. Skipped RED: manufacturing another
failure for already-proven cases would not add useful coverage. If classification
is wrong, the mounted route/navigation/inspection/quality regressions below
and Section 5 application acceptance expose the regression.

Scenario map:
- discovery without workflow fan-out, explicit pending metadata/no progress,
  backend-selected Script, A error/retry with B usable: discovery-browser tests
  first and final cases; real deferred/failing default route/client in
  project-discovery.test.ts independently proves workflow bypass.
- A-open/B-open/B-success/A-success, obsolete A failure during B pending:
  two late-A cases. Existing package navigation suite protects URL/task identity.
- return-to-browser before open success/failure: two cancellation cases.
- create completes before/after created-project open while B becomes selected:
  two late-creation cases; C card retained without navigation.
- obsolete create/created-open failures during newer B pending: two failure cases.
- created-project dashboard failure: created metadata remains usable; metadata
  refresh preserves Resume Script.
- older initial discovery after creation and older metadata after newer dashboard:
  separate late-discovery cases; fresh metadata refresh renames without losing
  authoritative progress. Same-project reopen rejects the older dashboard.
- mutation/explicit inspection, import/approval advancement and changed project:
  existing workflow-reconciliation suite; full quality/assessment sweeps preserve
  stage busy ownership and partial evidence.

Mounted/affected fixture and Phase 1 compatibility command:

```bash
npm test -- tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/12_surface-artifact-review-shell/artifact-review.frontend.test.tsx tests/13_production-narration-timeline/narration-operator-workflow.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-smoke.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx tests/20_improve-render-outputs-workflow/outputs-presentation.frontend.test.tsx tests/20_improve-render-outputs-workflow/workflow-presentation.frontend.test.tsx tests/21_redesign-guided-frontend-workflow/feedback-layering.test.tsx tests/21_redesign-guided-frontend-workflow/project-browser.test.tsx tests/21_redesign-guided-frontend-workflow/workflow-navigator.test.tsx tests/22_repair-workflow-progression-and-source-curation/review-flag.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/source-curation.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/26_align-caption-quality-contracts/caption-failure-operator.test.tsx tests/32_resolve-numeric-acoustic-references/numeric-controls.test.tsx tests/33_narration-timeline-fix-and-loading-performance --maxWorkers=2
```

Passed 26 files / 155 tests. Initial sweep had three obsolete stage-specific
Resume selectors in workflow-navigator/feedback-layering tests. Updated them
to select the intended pending project/Open action; all existing authoritative
stage/control assertions retained. Repeat sweep passed.

Quality/assessment helper dependents:

```bash
npm test -- tests/24_repair-quality-assessment-tracking/assessment-tracking.frontend.test.tsx tests/24_repair-quality-assessment-tracking/decision-eligibility.frontend.test.tsx tests/25_surface-actionable-quality-review/assessment-successor.frontend.test.tsx tests/25_surface-actionable-quality-review/correction-panel.frontend.test.tsx tests/25_surface-actionable-quality-review/frame-review.frontend.test.tsx tests/25_surface-actionable-quality-review/output-quality-navigation.frontend.test.tsx tests/25_surface-actionable-quality-review/quality-health.frontend.test.tsx --maxWorkers=2
```

Passed 7 files / 41 tests. `npm run build && git diff --check` passed.
No real TTS/recognition or live project mutation; disposable test workspaces
cleaned by fixtures. Isolated runtime/browser/performance and whole-suite/final
audit remain Section 5, not claimed here. ICL-3/PIL-61 remains In progress.

## Section 4 continuation assessment

Section 4 complete: 17/21 overall, Phase 2 5/9. Remaining Section 5 has four
verification/acceptance tasks: real default backend/client/browser and controlled
timeline acceptance; comparable startup/discovery/list/open/health/journal
measurements; affected and full suite/build/accessibility checks; reciprocal
ledger/dependency/runtime closure audit. No material contract decision is open.

Session load includes startup artifacts/handoff/ledger and discovery/App/reducer
contracts plus focused evidence. No platform context meter is supplied; no
percentage is inferred. Implementation and scenario checks are stable, with no
unresolved product failure. Recommendation: continue Section 5 in this session
to preserve current runtime/measurement context; a fresh session is recoverable
from these exact contracts and proof commands but adds reorientation. Remaining
work is broad verification and runtime measurement, so a handoff remains a
reasonable alternative. User chose: write the mid-phase handoff and stop for a fresh session. No Section 5 task started.

## Section 4 handoff verification

User explicitly requested "write the handoff" after the section-continuation
checkpoint. Phase 2 remains incomplete: 17/21 overall, 5/9 in Phase 2; next task
5.1, with 5.1–5.4 unchecked. Existing Phase 2 interface approval remains valid.
Build check retained exactly: `npm run build`.

No implementation or test source changed after the passing task 4.5 checks:
26 files / 155 tests plus 7 files / 41 quality/assessment tests; exact commands
and scenario mappings are in [task 4.5](#task-45). Subsequent edits only record
state/evidence/ledger/handoff. No additional behavior rerun is needed at this
handoff; resume must rerun the recorded focused checks before Section 5 work.
`openspec validate narration-timeline-fix-and-loading-performance --strict`,
`git diff --check`, task/ledger count reconciliation and Markdown file/anchor
checks pass at handoff creation. These are section-focused checks, not a
Phase 2/full-change gate. No runtime/browser/performance or Section 5 work began.

Project index: 50 Closed, 3 Deferred, 6 In progress, 2 Open. Local: 3 In progress.
ICL-1/PIL-57 and ICL-2/PIL-60 still own application/measurement/final acceptance
5.1–5.4; ICL-3/PIL-61 now has backend/client/mounted discovery/navigation proof
and the same remaining Section 5 owners. Reciprocal links and statuses match.
Sibling PIL-45–49 unchanged; Deferred PIL-6/36/37 remain unrelated future owners.
No new archive transition or closure. No new configuration or declared blocker.

The previous completed Phase 1 handoff is preserved in
[Phase 1 historical evidence](phase-1.md#superseded-handoff--completed-phase-1-historical).
Its carried contracts remain required through the Phase 1 public-surface audit.
Current handoff has exactly one active MID-PHASE-HANDOFF:2 block. Working tree
remains uncommitted; preserve all implementation, test, artifact and ledger edits.
No repository-local smoke server/PID/browser artifacts were created in Section 4.


## Section 5 resume audit

Resumed incomplete Phase 2 on the matching branch, 17/21 tasks complete;
unchanged recorded Phase 2 interface approval and `npm run build` retained.
Handoff contracts cross-checked against committed code. Its working-tree note
is historical: startup tree is clean at `74a0899`; no implementation discrepancy.
Loaded complete proposal/design/task plan, all three delta and shipped capability
specs, Phase 1 public-surface/gate/profiling evidence and Phase 2 approval/task proof.
Shared schema is `/home/miika/project-skills/.claude/shared/ledger-schema.md`.
Project index/active/archive and local ICL-1/2/3 reciprocal status links agree:
50 Closed / 3 Deferred / 6 In progress / 2 Open; local 3 In progress.
No formal blocked-by metadata; sibling PIL-45–49 remains separately owned.

`npm test -- tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx --maxWorkers=2`
passed 4 files / 63 tests before Section 5 work.


## Task 5.1 partial acceptance — invocation pause

Classification: verification — exercise existing default startup, HTTP/client and
browser behavior; no new application behavior or test. Intended completion level:
runtime capability, **not yet established**. Skipped RED: existing behavior-cycle
proof is retained; public route/browser/generation/source-preservation assertions
would fail if wiring or behavior regressed. Consumes ICL-1/PIL-57 and
ICL-3/PIL-61; no status transition and final ownership remains 5.1–5.4.

Added repeatable `evidence/application-acceptance.mts`, which copies the real
`/mnt/e/Video_Projects/story-of-jesus` and the controlled existing-audio fixture
into a disposable `/tmp/narration-application-*` workspace. It constructs default
dependencies and real Fastify HTTP, typed client, Vite/React and Chrome. External
synthesis/alignment are synthetic only during controlled fixture preparation;
subsequent acceptance requests no TTS/recognition. It plans source/history and
whole-live-project hash comparisons. Those final comparisons **did not run**.

Exact command:
`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/application-acceptance.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles/application-acceptance.json`

Current result: exit 1; no completed JSON result artifact. Raw supplementary log:
`/tmp/narration-app-acceptance.log`. This is not passing acceptance evidence.

Observed before the failure:
- Real initial React browser rendered Story of Jesus, controlled fixture and
  Acceptance sibling cards. Initial API log was exactly GET
  `/api/projects/discovery` (200), with zero domain workflow reader calls after
  startup recovery; pending cards show explicit workflow status.
- Real copied project opened at the backend-reported Sources stage; typed
  numeric read returned `ready`. Explicit generation reached HTTP 409 with one
  `unsafe-scene-boundary`, `scene-5`, `script-timeline`, section `timeline`:
  “No complete native quiet interval satisfies independent ownership, guards and
  displacement. Review source speech/scene alignment and regenerate verified
  acoustic evidence.” No `numeric-choice-stale` occurred. This independent safety
  blocker belongs to existing sibling acoustic scope, not evidence compatibility.
  It is not a full timeline/render success claim.
- Return to browser, opening Acceptance sibling at Sources, returning, and
  opening the controlled project at Narration all passed.
- The browser selector `getByRole('button', { name: 'Generate timeline', exact:
  true })` timed out after 90 seconds. Source inspection at
  `src/frontend/App.tsx:1723` confirms ID `generate-production-timeline` and label
  `Generate production timeline` (or `Retry production timeline` for failure).
  This is a harness selector mistake, not a product generation assertion.
  No controlled browser generation was invoked by that selector.

Invocation history: initial sandbox localhost listen EPERM required escalation;
first executable browser run used an incorrect Back to projects label and the
short default assertion timeout; corrected to Projects and 90-second assertions.
Next run reached the expected independent 409 but did not catch ShellApiError;
corrected to retain only typed blocked 409 as a reported result. Final run above
failed on the generation selector. Correction limit in the invoked skill is now
exhausted; paused without another edit/rerun. No product assertion was weakened.

Next decision: authorize continuing the harness correction/rerun. Use the actual
`#generate-production-timeline` button and wait on the action response/pending
completion rather than assuming it stays enabled after success. Preserve all
assertions, finish controlled publication and source/history/live-byte checks,
then mark 5.1 only if they pass. Tasks 5.2 performance, 5.3 regressions/build/
keyboard/narrow layout and 5.4 closure remain unstarted. No final gate claimed.

Finally paths closed browser/Vite/backend and removed both disposable project
roots. No repository-local server/PID/browser artifacts were created; the Vite
dependency cache is tool-generated under ignored node_modules. Production source
and test files are unchanged in this session. All three local obligations remain
In progress, with unchanged project counts (50 Closed / 3 Deferred /
6 In progress / 2 Open).


## Task 5.1

User authorized continuation after the invocation pause. Classification remains
verification; runtime capability proven through default services, actual HTTP,
typed client, React/Vite and Chrome. No production/test source edits.
Corrected selector to `#generate-production-timeline` and awaited its POST
response (200 / succeeded); no enabled-after-success assumption.

`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/application-acceptance.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles/application-acceptance.json`
outside sandbox passed, exit 0. [Durable results](profiles/application-acceptance.json).
Initial request was exactly GET /api/projects/discovery (200), with no workflow
reads; three pending cards visible. Real Story of Jesus copy opened at authoritative
Sources, numeric read ready; generation returned independent scene-5 /
script-timeline unsafe-scene-boundary (409), with no numeric-choice-stale. This
safety blocker stays within sibling acoustic scope; no full real-project render
or cut-readiness claim. Sibling opened at Sources while preserving browser cards.
Controlled project opened at Narration and real browser action published a valid
six-segment/twelve-scene successor (200 / succeeded, timeline ready and valid).

Source WAVs, raw alignment, saved pronunciation documents and editorial bytes
match before/after in both copies. Whole live-project file hash map is unchanged;
results record the compared file count. No page errors. Temporary roots/browser/
Vite/backend cleaned in finally. Controlled fixture generation uses synthetic
external audio/alignment during preparation, not evidence of speech quality.
No acceptance operation requested TTS/recognition or live mutation.
ICL-1/PIL-57 and ICL-3/PIL-61 remain In progress for measurements/regressions/final
audit 5.2–5.4; partial invocation findings above are historical, superseded by
this passing run. No new configuration/dependency or status transition.


## Task 5.2

Classification: verification; completion not runtime-facing (measurement).
No RED: this executes comparable existing runtime paths, not new application
behavior. If misclassified, actual HTTP statuses, ready numeric/compact results,
exact browser request assertions and decision-byte preservation fail. Existing
micro same-document oracle independently guards exact identity/work compatibility.
Consumes ICL-2/PIL-60 and ICL-3/PIL-61; statuses stay In progress for 5.3–5.4.
No new runtime configuration or dependencies.

`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/application-profile.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles`
outside sandbox passed exit 0, without invocation corrections. Default services,
actual HTTP and Chrome compare pinned original source and current source over
identical captured real-project data and fixed sibling. Transparent timing preserves
startup/image recovery order; independent parent probes observe event-loop waits.
Both numeric/compact read modes remain ready and saved document bytes stay exact,
including after 100 public no-op activation commits (11 → 111 retained journals).
All child servers/browser/Vite and disposable source/data workspaces cleaned.

[Full methodology/results/limitations](profiles/README.md#representative-application-comparison-task-52),
[raw latency/probes/workload](profiles/application-latency.json),
[before CPU](profiles/before-application.cpuprofile),
[after CPU](profiles/after-application.cpuprofile). Numeric HTTP 14.817 → 2.477 s,
compact 14.648 → 2.478 s, list 133.016 → 23.452 s, open 131.869 → 23.649 s.
After discovery 1.285 ms; browser cards 132.521 → 0.966 s with exactly one initial
canonical-list versus discovery request. Process-to-ready ~470/469 ms, distinct
from sequential image recovery ~13/31 ms. Max health under list/open 6.427/12.444 s
before versus 0.474/1.087 s after. Heavy numeric 15.977 → 4.272 s, compact
16.461 → 4.496 s. Single diagnostic samples, local Linux copies and warm OS
caches, no latency SLA/machine-cold/load/acoustic-quality claim. Existing deterministic
work counts and identical-input oracle remain [Phase 1 task 3.5](phase-1.md#task-35).
Conservative metadata-induced downstream cache invalidation remains intentional,
separate from performance-only identity proof. Full hashing, activation journals,
independent reconciliation, source I/O and overlapping caller cost remain; explicit
open/list is still expensive. No cache/coalescing/compaction/startup relocation.


## Task 5.3

Classification: verification; completion not runtime-facing. No RED: executes
required regression/build/browser/source inspection, no new application behavior.
If misclassified, public route/mounted/client/persistence/package suites and real
keyboard/browser assertions fail. No new integration obligation; current three
records remain In progress pending the exact 5.4 closure audit.

`npm test -- --maxWorkers=2` outside sandbox passed exit 0: **416 files / 3,014
tests**, six files/eight opt-in render cases skipped, 384.16 seconds. This is the
entire suite, including affected shell/workflow/numeric/timeline/caption/package
regressions; skips do not establish real rendering. `npm run build` passed exit 0
(exact retained command, TypeScript noEmit). `git diff --check` passed. Supplementary
logs: `/tmp/narration-section5-full-suite.log`, `/tmp/narration-section5-build.log`.

`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/browser-layout.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles/browser-layout.json`
outside sandbox passed exit 0. [Results](profiles/browser-layout.json) retain
1440/390px widths, completed-read dimensions, API requests and zero page errors.
Keyboard Enter opens pending card at authoritative Narration and selects tabs;
ArrowDown moves Script → Storyboard focus. Script/Storyboard/Review & Publish
remain explicitly inspectable. Both widths have scrollWidth === clientWidth
for pending browser and loaded Narration/Script/Storyboard/Review & Publish.
All navigation requests are GET; no mutations. Final narrow screenshot inspected
visually: visible focus indicator, contained controls and content, no loading
placeholder or clipped page action. Screenshots are supplementary
`/tmp/narration-layout-{1440,390}.png`. First smoke passed but screenshot still
showed a loading placeholder; strengthened waits for real stage HTTP completion
and loading dismissal, then reran successfully. No product change/failing product
assertion or relaxed layout constraint. All disposable roots/servers cleaned.

`NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/cache-compatibility-smoke.mts`
passed exit 0: current compatible reuse, original-metadata stale/setup recovery,
unchanged historical cache bytes, explicit replacement and restarted matching
reuse with zero workers. Missing model yields actionable existing setup guidance.

Whole-change diff against `6a46a266add943fce2716224d4580010cad35938` has no changes
to package/lock dependencies, backend/start.ts, providers, runtime, scripts or docs.
Reviewed read/discovery paths and current default routes: no generation or model
call added to initial discovery/read, no new environment/credential/port/flag/
provider/model/tool/storage prerequisite. Existing startup sequential image recovery
and authoritative projection ordering stay intact. Task 5.1 proves live source tree
byte preservation; 5.2 exclusively writes copied data and its evidence. Controlled
fixture preparation uses synthetic external adapters, not real TTS/recognition.
No live-project mutation or actual full render claim.


## Task 5.4

Classification: verification — current runtime/configuration/dependency and
reciprocal ledger closure audit; completion not runtime-facing (audit). No RED:
changes only verified ledger state, not behavior. If misclassified, the executed
application/identity/race/cache/publication suites, source-surface inspection and
link/status audit expose missing wiring or unsupported closure. Ledger delta:
ICL-1/2/3 and PIL-57/60/61 In progress → Closed, with full project records moved
to archive and index locations updated together. No deferral/new obligation.
All required implementation/application/measurement/regression proof exists;
whole-change final gate follows and is not waived by these task checkboxes.

### Whole-change runtime and public-surface audit

Built the surface set from proposal/design/delta specs, shipped capabilities,
Phase 1 public audit and current change history against pinned pre-change
`6a46a266add943fce2716224d4580010cad35938` (not this session's empty source diff).
Re-read changed public contracts and relevant surrounding factories/registries:

| Surface | Current runtime contract and reachability |
|---|---|
| `src/backend/start.ts` | Default numeric runtime injected into narration/timing/timeline and server; real HTTP/browser acceptance uses this graph. No startup/config change. |
| `src/backend/server.ts`, `numeric-speech-routes.ts` | Static GET `/api/projects/discovery` uses only workspace discovery. Canonical list/open/select/resume/readiness still project domain authority; source-before-consumer, sequential first-use approvals and post-domain manifest reload retained. Existing numeric GET/POST/DELETE plus bounded GET preview remain registered. Sequential onReady image recovery precedes route service. |
| `src/shared/shell-contracts.ts`, `src/shared/index.ts` | Additive ShellDiscoveredProjectDto has projectId/folderName/title/source/updatedAt and workflowStatus **only `pending`**; ShellProjectDiscoveryDto has projects and existing invalidProjects. No summary-stage fabrication, host path or persisted schema addition. Existing authoritative summary stays distinct; exports resolve. |
| `src/frontend/api-client.ts`, `App.tsx`, `app-state.ts`, `presentation-components.tsx` | Required discoverProjects() reaches typed route. Initial/explicit metadata refresh only; no automatic status fan-out. ShellBrowserProjects is discovery-or-authoritative project union. Request ownership covers discovery/navigation/creation/workflow. Late creation updates cards without reclaiming navigation; dashboard/mutation enrichment stays project/revision guarded. Card errors/retry and selected-stage inspection preserved. |
| `src/timeline/original-speech-evidence.ts`, `timeline-input-reader.ts` | Pure validated original measured phrases, exact binding duration, rawTimingHash and approvedTextHash; status alternatives are exactly ready/evidence and blocked/message. speechTiming.originalEvidence optional for legacy adapters; source adapters own validation/current reads. Effective captions/native playback remain distinct. |
| `src/narration/numeric-speech-runtime.ts`, `production-timeline-runtime.ts`, `timeline-acoustic-reference-groups.ts` | Independent numeric reconstruction and timing adapter validate current raw/audio/script/group ownership; no production-readiness recursion. Binding duration separate from native playback and scene tolerance 1e-7. Ambiguous corrected-only proof fails closed; no arbitrary raw fallback or copied saved hash. |
| `src/narration/numeric-speech-service.ts`, `src/timeline/numeric-acoustic-references.ts` | Operation-only canonical/index/history preparation, per-selected-expression authority checks, exact saved bytes. Both source/document rereads, actual-byte equality, activation/absence barriers, fresh mutation rechecks and distinct PCM/registration hashes remain. Prepared inputs are immutable for their operation and must not be retained across requests. |
| `src/entrypoint/numeric-speech-command.ts`, `timeline-command.ts`; provider registry/configuration and existing runtime docs | Numeric read/set/revoke/preview and timeline generate/read/validate/readiness remain exposed. Provider selection and settings unchanged. Existing missing acoustic model/tool/storage recovery remains actionable with docs/narration-runtime.md setup. No new binary/credential/env/port/flag/storage/provider/deployment/migration requirement. |

Complete unchanged acoustic result alternatives: resolved(policy/groups/authorityHash)
or blocked(policy/issues); issue values numeric-pronunciation-required,
numeric-expression-unsupported, numeric-semantic-conflict, numeric-choice-stale.
Authority kinds remain speech-plan and existing-audio-choice. No new member in
these existing unions. Complete new discriminant above is workflowStatus pending.
Original-evidence contract exact fields/result sets and immutable operation-local
preparation convention remain [Phase 1 audit](phase-1.md#phase-1-public-surface-and-integration-audit).
Conservative full-input production/acoustic hashing intentionally makes older
representations stale; saved pronunciation hashes stay compatible. Explicit
regeneration and matching-cache reuse remain separate from numeric resolution.

Design Decisions 1–4 and risks were rechecked against current implementation and
measurement: no design divergence. No global serialization change, cross-request
cache/coalescing, startup relocation, journal compaction or weaker safety threshold.
Discovery startup gain does not claim cheap explicit open, machine cold start or
full rendering. New source conventions future callers could violate despite a
build pass: keep prepared input immutable within an operation, never reuse it over
fresh source/mutation boundaries, do not treat pending metadata as authority, and
keep original binding evidence separate from caption/playback representations.
Self-enforcing type/signature/route details are covered by build/public tests.

### Dependency and configuration resweep

No declared blocked-by change; sibling acoustic work is related, not prerequisite.
Consumed relevant shipped capability surface is complete: workspace discover/load,
canonical list/open/select/resume/readiness, numeric read/set/revoke/preview,
plans/current authority/complete group resolution, cached captions/exports,
timeline generate/read/validate/readiness, caption/pacing/cache/package freshness.
No relevant capability is newly unexposed, ownerless or deferred. Regression suite
covers these boundaries; explicit independent acoustic failure is still blocking.

No package/lock/provider/runtime/startup/config/schema/migration/deployment dependency
change. Existing Node/tsx/Vite/Chrome test tools and pinned Git oracle are documented
in profiling methodology and package scripts. Default runtime's existing Python,
FFmpeg/FFprobe, pinned acoustic assets, storage and optional source credentials keep
their setup/recovery. Read docs/narration-runtime.md independent edges/setup and
numeric recovery tables; current cache smoke verifies actionable missing-model
setup without download/worker, full suite verifies missing runtime/setup and typed
unavailable routes. Real copied-project acoustic execution reaches conservative
scene-5 failure, not an implicit model/provider download or pronunciation override.
No new unowned setup requirement or deferred capability.

### Closure checklist and evidence map

All six closure items answered per relevant record:

| Record | Implemented / reachable / verified | Configuration-safe / dependency-complete / current verification |
|---|---|---|
| ICL-1 ↔ PIL-57 | Original proof contract and default adapters independently reproduce saved authority. Public runtime negatives/cache/currentness and coordinated sample/caption publication are proven in Phase 1 tasks 2.1–2.4, retained by current full suite; real HTTP/client/Chrome action publishes valid controlled successor and preserves source/history/live bytes (5.1). Real copy passes numeric rejection and retains independent scene-5 guard. | No new configuration; current missing-model cache smoke gives existing setup guidance. All timing/numeric/caption/native/package consumers remain handled. Current proofs: [5.1](#task-51), [5.3](#task-53), [prior mapped boundary proof](phase-1.md#task-24), [cache identity contract](phase-1.md#task-23). |
| ICL-2 ↔ PIL-60 | Prepared canonical/history/index/compact path is consumed through default runtime. Same-document oracle and deterministic reductions, historical/tamper and both read-barrier race semantics remain verified in Phase 1 tasks 3.1–3.5 and current full regressions. Real six-segment/553-word, 2.72MB/11-event snapshot, startup/health/browser and 11→111 journal measurements pass (5.2). | No persistent cache or new setup. Both raw reconciliation and persisted-envelope validation and all activation/media identities remain required; journal cost measured without compaction. Exact proof: [5.2](#task-52), [5.3](#task-53), [same-input oracle](phase-1.md#task-35), [race matrix](phase-1.md#task-34). |
| ICL-3 ↔ PIL-61 | Typed route/client/default App pending cards, local retry, owned open/create success/failure and no automatic fan-out proven by tasks 4.1–4.5 and current full suite. Actual Chrome/default HTTP verifies discovery-only cards, authoritative real/sibling open; profile verifies initial browser network/list versus discovery and separate startup; loaded desktop/narrow keyboard checks pass. | Existing startup recovery/projection barriers retained. No new runtime environment/tool/provider setting; optional missing dependencies keep typed recovery. Current proofs: [5.1](#task-51), [5.2](#task-52), [5.3](#task-53), [mounted scenario map](#task-45). |

Relevant historical PIL-24/55/58/59 remain Closed/indexed in archive with their
boundaries maintained by current whole-suite tests. Historical predecessor proof
is not treated as new acceptance of this repair. Reciprocal project/local/evidence
links resolve after moving PIL-57/60/61, including replacing the prior reopened
PIL-57 archive stub instead of creating duplicate anchors. All unrelated index rows
and sibling PIL-45–49 records are unchanged. Scoped result: local 3 Closed; project
53 Closed / 3 Deferred / 3 In progress / 2 Open. Remaining active acoustic records
belong to improve-acoustic-boundary-recovery, not this change; unrelated Deferred
PIL-6/36/37 retain named future owners/triggers and are not consumed here.
No substantive Open/In progress obligation remains for this change. No unsupported
whole-project closure or full-render claim. Final suite/build/audit gate follows.


Task 5.4 verification commands: `python3 openspec/changes/narration-timeline-fix-and-loading-performance/evidence/audit-ledgers.py` passed: all 61 index IDs/titles/statuses/locations, 3 reciprocal Closed links, current local evidence file/anchor links and 21/21 checkboxes. `openspec validate narration-timeline-fix-and-loading-performance --strict` passed. Ledger move produced trailing blank lines; trimmed only those EOF blanks before the final diff check. No application behavior changed.


### Final public-union supplement

Complete ShellAppAction discriminant set (the public union was extended):
`load-projects-start`, `load-projects-success`, `route-error`, `load-projects-error`,
`create-project-error`, `create-project-complete`, `project-create-summary`,
`workflow-refresh-start`, `create-project-start`, `open-project-start`,
`open-project-error`, `open-project-success`, `project-created`, `return-to-browser`,
`select-package-task`, `set-package-mutation-feedback`, `select-stage`,
`set-recovery`, `stage-action-start`, `workflow-refresh-success`,
`stage-load-success`, `stage-action-complete`.
The six newly added values are load-projects-error, create-project-error,
create-project-complete, project-create-summary, workflow-refresh-start and
open-project-error. Every action may carry optional numeric requestId for backward
compatibility; App supplies generations for asynchronous ownership. Existing
ShellActionKey remains project-list/project-create/project-open/stage-action.
ShellBrowserProjects.projects contains either the complete pending discovery DTO
or the unchanged authoritative summary DTO; it does not fabricate a third status.
No other enum/status was introduced. OriginalSpeechEvidence helper ready/blocked
and existing acoustic resolved/blocked alternatives are complete above.


### Evidence wording correction

Final JSON/code cross-check confirms the real copied project's canonical
`selectedStage` was **sources**, not Narration. The controlled fixture was
Narration. Task 5.1's assertions followed the actual backend-selected stage and
passed; earlier prose incorrectly named Narration for the real copy and has been
corrected above. No readiness stage was fabricated or forced, and the HTTP
numeric/timeline checks remain separate from browser resume. Source-stage
completion for the real project is not certified; normal source recovery remains
visible through authoritative projection. Real-copy timeline execution still
reaches independent scene-5 acoustic blocking; controlled browser publication is
ready/valid. The preserved live project has 70 compared files. No product change
or scenario-proof relaxation is needed.


## Whole-change final gate

Implementation verified for `narration-timeline-fix-and-loading-performance`,
schema `spec-driven`, matching branch; 2/2 phases and 21/21 tasks complete.
Fresh final gate after task/ledger closure:

- `npm test -- --maxWorkers=2` outside sandbox passed exit 0: **416 files /
  3,014 tests**, six files/eight opt-in cases skipped, 383.35 seconds. Supplementary
  log `/tmp/narration-final-full-suite.log`. Skipped real-render gates are not
  render acceptance. Task 5.3's separate full run also passed the same counts.
- Subsequent exact retained build `npm run build` passed exit 0 (TypeScript noEmit;
  `/tmp/narration-final-build.log`). No application/test code changed after either
  suite. Current session changes are acceptance/profiling evidence and ledgers.
- `python3 openspec/changes/narration-timeline-fix-and-loading-performance/evidence/audit-ledgers.py`
  passed all 61 unique index/title/status/location checks, 3 scoped reciprocal
  Closed records, local evidence targets/anchors and 21/21 checkboxes.
- `openspec validate narration-timeline-fix-and-loading-performance --strict`
  and `git diff --check` passed. Final handoff/link audit is rerun after retirement.

Final mandatory whole-change sweep uses the complete public surface set assembled
from planning/specs/history, not this session's source diff. Default DI/startup,
static discovery and canonical/numeric routes, API client, App/reducer/cards,
shared exports/unions, original evidence/adapters/prepared service factories,
commands/provider registry/configuration and setup docs were re-read. Findings,
complete introduced value sets, caller conventions, unchanged design decisions,
dependency/configuration audit, current status dispositions and all-six closure
map are [task 5.4](#task-54) and [union supplement](#final-public-union-supplement).
No new dependency surface gap, runtime path, setup ownership gap or design
divergence. Git/tar/Chrome profiling-host prerequisites and actionable setup are
in the [reproduction guide](profiles/README.md#representative-application-comparison-task-52);
GNU tar 1.34 and availability of the pinned Git object were checked. They are not
new application dependencies. Current missing acoustic-model/setup behavior is
verified by task 5.3 cache smoke and the full suite; no model download occurs.

Current proof map:
- Exact original binding/native playback/corrected caption and conservative
  downstream identity contracts: [Phase 1 contract/runtime/cache/publication](phase-1.md#task-23),
  [publication/safety](phase-1.md#task-24), retained by current full suite and
  [real default HTTP/client/Chrome controlled publication](#task-51).
- Exact same-document identities, historical semantics, source/media/document/
  activation/absence races and deterministic work reductions: [Phase 1 oracle](phase-1.md#task-35),
  [race proof](phase-1.md#task-34), current full suite and
  [representative application/journal/health profiles](#task-52).
- Manifest-only initial route/client/browser, local retry/late navigation/creation
  ownership, authoritative resume and loaded keyboard/narrow layout:
  [scenario map](#task-45), [actual application](#task-51),
  [startup/cards/health comparison](#task-52), [regression/layout/cache](#task-53).

Final integration state: ICL-1/2/3 ↔ PIL-57/60/61 **Closed**, current project records
archived and reciprocal links/index locations verified. Project index: 53 Closed /
3 Deferred / 3 In progress / 2 Open. All remaining active acoustic records belong
to sibling `improve-acoustic-boundary-recovery`; PIL-45–49 and unrelated Deferred
PIL-6/36/37 are unchanged. This change consumes none of the three unrelated
Deferred capabilities; their existing named owners/triggers remain. No substantive
Open/In progress or unowned deferral remains for this change. Historical
PIL-24/55/58/59 remain Closed/indexed and their consumed boundaries are covered by
current regressions; historical proof alone did not authorize these closures.

Limitations remain explicit: sampled real-copy numeric 14.817→2.477 s, canonical
list/open ~133/132→23.5/23.6 s, cards 132.521→0.966 s, ready-server discovery
1.285 ms. These are single local-copy/warm-OS diagnostic samples, not an SLA or
machine-cold/load guarantee. Startup still awaits image recovery. Retained journals,
full hashing, source I/O, independent reconciliation and overlapping callers cost
time; no cache/coalescing/compaction was added. The real copy resumes at canonical
Sources and timeline execution retains independent scene-5 / script-timeline
unsafe-scene-boundary; source completion, safe real cuts and full rendering are not
certified. Controlled browser publication is current/valid for six segments and
twelve scenes, with corrected/sample-exact coverage. Saved source/history bytes
in both copies and all 70 live-project file hashes are preserved; no live mutation
or read-side TTS/recognition introduced. No cleanup leftovers in disposable
application/profile/fixture roots; supplementary screenshots/logs remain under /tmp.

Post-retirement link/index/task audit, strict OpenSpec validation and diff check passed; CLI apply state is all_done (21 complete, 0 remaining). The audit import generated one Python bytecode cache; it was removed, leaving no repository-local smoke/cache artifact outside the intended evidence.

Previous section-boundary resume instructions are retired below as historical;
`handoff.md` now contains only a compact Implementation verified notice. This final
gate does not waive a later all_done audit. Suggested next operations are
`/opsx:verify` followed by `/opsx:archive` when satisfied.


## Superseded handoff — Phase 2 Section 4 (historical)

Historical complete section-boundary handoff, including the interim task-5.1 pause note; superseded by tasks 5.1–5.4 and the final gate above. Relative links are rebased from the original change-root base.

<!-- HISTORICAL-MID-PHASE-HANDOFF:2 -->
# Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume Phase 2; this is not phase completion.

**Change/schema/branch:** `narration-timeline-fix-and-loading-performance` / `spec-driven` / `narration-timeline-fix-and-loading-performance`.
**Trigger:** Section 4 completed; recommendation was continue with stable contracts; user chose: write handoff and stop for a fresh session.
**Boundary assessment:** Session loaded startup artifacts, Phase 1 evidence and discovery/App/reducer contracts; no context meter was supplied. Section 5 has four broad application/measurement/regression/closure tasks, with no unresolved contract decision. Recovery is explicit from code, exact proof commands and ownership below. [Assessment and user choice](phase-2.md#section-4-continuation-assessment).
**Progress:** 17/21 overall · Phase 2: 5/9 complete. Phase 1 complete; Phase 2 incomplete.
**Completed section:** 4 — Expose lightweight manifest discovery (4.1–4.5).
**Next section:** 5 — Verify application behavior and close integration obligations.
**Last completed task:** 4.5 — mounted frontend scenarios and affected regression sweep.
**Current session pause:** Task 5.1 was attempted but remains incomplete after the harness invocation-correction limit; [partial proof and exact next correction](phase-2.md#task-51-partial-acceptance--invocation-pause). No Section 5 task is checked. This section-boundary handoff remains the resume contract.

**Next task:** 5.1 — isolated default backend/client/browser acceptance: initial cards without full readiness work; another project accessible; authoritative open; confirmed choices reach timeline generation without source/history rewrites. Report independent blockers separately.
**Test directory:** `tests/33_narration-timeline-fix-and-loading-performance/`.
**Build check:** `npm run build` (retained exactly; [approval and proof](phase-2.md#approved-interfaces-and-session-scope), [latest build](phase-2.md#task-45)).
**Interface approval:** User approved Phase 2 with "i do"; unchanged. Reuse this approval on verified incomplete-phase resume; no new phase approval is needed.

**Focused verification:**
- `npm test -- tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/22_repair-workflow-progression-and-source-curation/workflow-reconciliation.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-selection-navigation.test.tsx --maxWorkers=2` — passed 4 files / 63 tests ([task 4.4](phase-2.md#task-44)), retained in the subsequent broader sweep; rerun this focused command on resume.
- The exact broader executed commands passed 26 files / 155 tests and 7 files / 41 quality/assessment tests; [commands/results/scenario map](phase-2.md#task-45). `npm run build` and `git diff --check` passed. These are focused Section 4 checks, not the final gate.
- Prior socket/producer smokes can require execution outside the restricted sandbox; preserve assertions and use current escalation policy for infrastructure denials.

**RED/GREEN evidence since previous handoff:**
- 4.1 route RED 404 → typed manifest-only discovery, valid/invalid recovery and zero workflow reads; [proof](phase-2.md#task-41).
- 4.2 client RED missing method → default typed route/client; deferred/failing workflow bypass and unchanged canonical projections; [proof](phase-2.md#task-42).
- 4.3 initial App still invoked expensive list → discovery/pending cards, local retry and authoritative stage; [proof](phase-2.md#task-43).
- 4.4 seven failing mounted ownership cases → guarded navigation, metadata/authority merge and creation reconciliation; all 14 mounted scenarios plus inspection/package regressions pass; [proof](phase-2.md#task-44).
- 4.5 verification reuses these behavior-cycle tests; affected UI fixtures now return real discovery metadata and obsolete initial Resume selectors are updated; [scenario map/sweep](phase-2.md#task-45).

**Changed public surfaces and carried decisions:**
- [Shell contracts](../../../../src/shared/shell-contracts.ts): additive `ShellDiscoveredProjectDto` (`projectId`, `folderName`, `title`, `source`, `updatedAt`, `workflowStatus: "pending"`) and `ShellProjectDiscoveryDto` (`projects`, existing `invalidProjects`). No stage/progress or host paths in discovery. `ShellProjectSummaryDto` remains authoritative.
- [Backend server](../../../../src/backend/server.ts): static `GET /api/projects/discovery` calls only injected workspace discovery. Existing list/open/select/resume/readiness still use canonical projection. Preserve sources-before-consumers, sequential first-use approval reads, post-domain manifest reload, and onReady sequential image recovery. Discovery does not bypass cold startup.
- [API client](../../../../src/frontend/api-client.ts): required `discoverProjects()` calls the additive route; `listProjects()` retains its authoritative contract.
- [App](../../../../src/frontend/App.tsx), [state](../../../../src/frontend/app-state.ts): initial discovery and explicit Refresh projects only; no automatic workspace readiness fan-out. `ShellBrowserProjects` unions pending metadata and authoritative summaries. App supplies monotonic request IDs; reducer guards discovery/navigation/creation/workflow ownership and project revision. Optional action `requestId` retains older synchronous reducer callers. Metadata refresh preserves newer progress; stale opens cannot restore dashboard/task selection or release newer pending/error slots. Return to browser cancels navigation; creation summary survives failed open, and late creation reconciles cards without navigation takeover. Keep explicit stage inspection and package-task state guards.
- [Cards](../../../../src/frontend/presentation-components.tsx): `DiscoveryProjectCard` shows pending/title/update/Open with local error/retry, no stage/count; authoritative `ProjectCard` retains progress and now supports owned pending/error UI.
- Phase 1 remains binding: exact saved original-evidence bindings/documents; original binding duration separate from corrected captions/native playback and `1e-7` scene tolerance; independent numeric source reconstruction (never production readiness recursion); operation-local pure preparation only; per-selected-expression history checks; actual-content equality before validation reuse; both source/document rereads, activation/absence barriers, mutation rechecks; distinct PCM/registration identities. Full-input metadata can intentionally stale downstream plans/caches and requires explicit regeneration, never source/history rewrites. Complete result alternatives/routes/conventions: [Phase 1 public-surface audit](phase-1.md#phase-1-public-surface-and-integration-audit).
- No cross-request cache/coalescing, journal compaction, startup relocation, new configuration or live-project mutation. Both raw reconciliation and persisted-envelope replay remain independent. Numeric resolution is not acoustic/native safety or full render readiness.

**Required context:**
- Complete [tasks/phase plan](../tasks.md), [proposal](../proposal.md), [design](../design.md); complete [shell delta](../specs/local-frontend-backend-shell/spec.md) and [shipped shell](../../../specs/local-frontend-backend-shell/spec.md). Section 5 must verify the real path and preserve the stated startup/navigation boundaries.
- Complete [numeric delta](../specs/numeric-speech-normalization/spec.md), [timeline delta](../specs/production-timeline/spec.md), [shipped numeric](../../../specs/numeric-speech-normalization/spec.md) and [shipped timeline](../../../specs/production-timeline/spec.md) before their acceptance/final audits. Read [Phase 1 public-surface audit](phase-1.md#phase-1-public-surface-and-integration-audit) and linked source contracts before consuming them.
- [Backend startup](../../../../src/backend/start.ts), server/client/state/card surfaces above; [route tests](../../../../tests/33_narration-timeline-fix-and-loading-performance/project-discovery.test.ts), [mounted tests](../../../../tests/33_narration-timeline-fix-and-loading-performance/discovery-browser.frontend.test.tsx), [shared UI fixture converter](../../../../tests/33_narration-timeline-fix-and-loading-performance/discovery-fixture.ts).
- [Profiling methodology/results](profiles/README.md), [after summary](profiles/after-summary.json), baseline/CPU profiles, and `tests/33_narration-timeline-fix-and-loading-performance/{run-profile.mjs,profile-numeric-reads.ts,large-history-fixture.ts}`. Use comparable workloads; separately measure cold process/image recovery, ready-server discovery/cards/open, journal-heavy reads and health responsiveness. Current profiles are diagnostic and instrumented, not an SLA or production-scale acceptance.
- [Local ledger](../integration-ledger.md), [project index](../../../../planning/integration-ledger.md), [project archive](../../../../planning/integration-ledger-closed.md) (relevant blocks only); shared schema `/home/miika/project-skills/.claude/shared/ledger-schema.md`.

**Supporting evidence:**
- [Phase 2 approval/resume audit](phase-2.md#approved-interfaces-and-session-scope), [tasks 4.1–4.5](phase-2.md#task-41), [scenario map/current regressions](phase-2.md#task-45), [handoff verification](phase-2.md#section-4-handoff-verification).
- Phase 1 [binding](phase-1.md#task-31), [history/index](phase-1.md#task-32), [compact](phase-1.md#task-33), [race](phase-1.md#task-34), [profiles/identity](phase-1.md#task-35), [runtime successor/cache/safety](phase-1.md#task-36), [full Phase 1 gate](phase-1.md#phase-gate). Historical completed-phase handoff retained [here](phase-1.md#superseded-handoff--completed-phase-1-historical).

**Integration ledger state:** Project: 50 Closed / 3 Deferred / 6 In progress / 2 Open. Local: 3 In progress. ICL-1 ↔ PIL-57 repair, ICL-2 ↔ PIL-60 optimization and ICL-3 ↔ PIL-61 discovery all remain In progress; reciprocal links/statuses verified. No closure transition. Sibling PIL-45–49 unchanged; Deferred PIL-6/36/37 remain unrelated named future owners.
**Unresolved obligations:**
- 5.1: representative isolated default backend/client/browser/timeline acceptance, source/decision byte preservation and independent blocker reporting.
- 5.2: comparable startup/discovery/list/open/health/journal-heavy measurements. Existing micro reduction (~6.7s → ~250ms) and small app samples do not prove these results.
- 5.3: affected and full suite, exact build, keyboard/narrow layout, no new configuration/TTS/recognition/live-data mutation audit.
- 5.4: current runtime/config/dependency and reciprocal ledger closure audit; close PIL-57/60/61 only with concrete final proof. No Phase 2/full-change gate or render-readiness claim yet.

**Working tree:** Uncommitted Section 4 implementation/tests/artifacts/ledgers; preserve all edits. No repository-local smoke server/PID/browser artifacts were created. Temporary test workspaces were cleaned by fixtures.
**Resume:** Clear context → `$openspec-apply-change narration-timeline-fix-and-loading-performance` (or `/opsx:apply narration-timeline-fix-and-loading-performance`). Cross-check this incomplete-phase handoff and rerun its focused checks; continue at 5.1 using the unchanged Phase 2 interface approval.
<!-- END-HISTORICAL-MID-PHASE-HANDOFF:2 -->
