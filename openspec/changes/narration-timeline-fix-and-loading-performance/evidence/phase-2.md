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
