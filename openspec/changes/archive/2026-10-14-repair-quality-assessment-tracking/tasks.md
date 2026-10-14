<!-- PHASE-PLAN sections=3 tasks=9 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Assessment execution and ownership (Sections 1–1 · heavy · 4 tasks)
  · Section 1: Assessment state and action ownership (4 tasks, heavy)

Phase 2 — Decision eligibility and operator proof (Sections 2–3 · medium · 5 tasks)
  · Section 2: Decision-specific review eligibility (2 tasks, medium)
  · Section 3: Runtime proof and closure (3 tasks, medium)

Boundary reasoning:
- Moderate: decision eligibility uses the same exact evidence but can be implemented after the tracker and busy-state contract are stable.

Why not an even split:
- The four tracking tasks carry asynchronous ownership complexity; a task-count split would interrupt that contract.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Phase 1 interface and bounded batch 1.1–1.4 approved in the apply session. Runtime verification remains owned by task 3.2.

#### ICL-1: Decision-specific quality review and authoritative assessment refresh must align across service and shell

Status: Closed
Project row: PIL-22
Source: Issue handoff plus proposal/design/specs dependency-surface and external-configuration audits
Needed by: `repair-quality-assessment-tracking`
Required closure:
- Implement exact-assessment execution/publication tracking and resume, cancellation and token-owned parent loading completion through the real Render action.
- Keep frontend negative-review prerequisites aligned with exact-current failed-report service behavior, without weakening acceptance or stale guards.
Verification:
- Phase 1 boundary proof: `npm test -- tests/24_repair-quality-assessment-tracking tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts` passed 5 files / 37 tests; `npm run build` passed.
- Task 1.1: 17 mounted fake-timer cases cover queued/running 30-second execution, terminal-success-only publication, independent budget exhaustion, failed/interrupted/read-error states, stalled reads, exact evidence and expandable read diagnostics.
- Task 1.2: mounted execution/publication/resume/cancellation cases plus the actual typed HTTP client's abort-signal forwarding test verify the tracker boundary.
- Task 1.3: token reducer cases and mounted timeout, unmount, navigation, project/output replacement and late-response cases verify owned release and obsolete-result suppression.
- Task 1.4: prior-report headings, duplicate-start suppression, Refresh revalidation and navigation-return read-only resume cases pass without another POST.
- Phase 1 final gate: `npm test -- --maxWorkers=2` passed 271 files / 1,068 tests with 3 opt-in files / 4 tests skipped; `npm run build` and `git diff --check` passed.
- Task 2.1 boundary implementation: mounted failed-report rejection/request-changes tests first failed because valid reasons left both controls disabled; eligibility split now passes `npm test -- tests/24_repair-quality-assessment-tracking/decision-eligibility.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` (2 files / 13 tests). Exact reason-only submissions are trimmed; acceptance remains blocked. Runtime owner remains task 3.2.
- Task 2.2 boundary implementation: user approved the public response/design/spec amendment. Failed-report negative decisions retain technical-render; accepted responses remain publish-candidate. Frontend exact report/output/classification matching was RED for mismatched evidence and now passes, with blank reasons and missing/stale evidence blocking both negative controls. The service matrix now covers failed-report negative decisions, acceptance passing-report guards even with all other acceptance evidence, missing reports, blank reasons and stale identities on passing/failed evidence. `npm test -- tests/24_repair-quality-assessment-tracking tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts` passed 7 files / 63 tests; `npm run build` passed. Public response surface: `src/quality/index.ts` SubmitQualityReviewDecisionResult now admits technical-render. Runtime/browser closure remains task 3.2 and final ledger closure task 3.3. No new external configuration or dependency. Section 2 complete; user approved continuation to Section 3 in this session.

- Task 3.1 verification: requested focused tracker/ownership/client/frontend/route/decision command passed 7 files / 63 tests; `npm run build` passed. No new integration delta; ICL-1/PIL-22 remain In progress for tasks 3.2–3.3.
- Task 3.2 runtime capability: `NODE_ENV=test ./node_modules/.bin/tsx /tmp/video-creator-quality-server.mts` constructed the default production dependencies and Fastify routes on 127.0.0.1:5174 with unique IDs and a disposable copied 209-second real video project. `node /tmp/video-creator-quality-browser.mjs` passed in installed Chrome against Vite 127.0.0.1:4173: assessment POST 200, seven running reads then succeeded, automatically applied report `quality-report-1d50bf98-8695-4567-98fb-ec43e1b253b1` for exact assessment `quality-assessment-c36c3096-4477-4bee-b9b1-762643af2f8c` in 13,989 ms, no manual refresh, Loading Render gone and Refresh Render enabled. Rejection POST 200 recorded the trimmed explanation with that exact report/hash and technical-render classification; acceptance remained disabled. A second genuine job with one browser GET deliberately aborted showed enabled Resume, prior report and released loading, then resumed the same assessment `quality-assessment-0fdca6ac-3873-474f-88a7-7e6b8ff63b53` to report `quality-report-f74e4c93-296e-46ba-8eee-2a9e6b72c145` with exactly two total assessment POSTs (none added by Resume). Analyzer duration on this machine was ~14 seconds; 30-second queued/running and budget boundaries are separately proven by the mounted fake-time suite. `npm run test:e2e` passed 4 Chrome scenarios; corrected the historical browser report fixture to include its required exact inputs.output.outputHash. Updated `docs/production-workflow-quality.md` with tracking budgets, recovery/navigation and decision-specific prerequisites. PIL-22 closure remains task 3.3.
- Completion level for tasks 1.1–1.4: boundary implementation. Task 3.2 owns real-browser/runtime assessment replacement, recovery and loading proof; tasks 2.1–2.2 own failed-report decision parity; task 3.3 owns final PIL-22 closure.

- Task 3.3 integration closure audit: all six closure checks pass for PIL-22/ICL-1. Inspected frontend main/App/tracker/reducer/HTTP client, shared review DTOs, production facade, default backend DI, Fastify quality registrations, quality service/public exports/runtime and scriptable quality boundary. Full assessment/read/report/frame/baseline/review surfaces remain exposed; no declared blocking change or new intentionally unexposed capability. Existing FFmpeg/FFprobe unavailable guidance and missing-workflow recovery pass `npm test -- tests/18_surface-production-workflow-and-quality/production-quality-analyzer-composition.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/12_surface-artifact-review-shell/active-artifact-route.test.ts` (3 files / 16 tests); README-linked operator prerequisites document Node/tools/browser. No new env var, credential, binary, port, provider, database, feature flag, migration or persisted schema. PIL-18/PIL-19 remain verified dependencies; PIL-6's manual/empty handoff graceful boundary is current and deferred to wire-agent-handoff-local-shell. PIL-30/PIL-31 remain unrelated Open records under their named changes.
- Public sweep: AssessmentStatus = queued | running | succeeded | failed | interrupted; observation phase = execution | publication | applied | terminal | suspended | read-error. SubmitQualityReviewDecisionResult recorded candidateClassification = technical-render | review-candidate | publish-candidate. No design divergence beyond the explicitly approved and recorded response-contract amendment. Parent observer identity/token/cancellation guards, historical-evidence exclusion and exact report/output/classification checks remain intact; no startup or registration was removed.
- Cleanup: temporary copied runtime workspace removed after backend shutdown; frontend and backend processes stopped. Playwright outputs and smoke scripts/logs are under /tmp. Pre-existing ignored .playwright-mcp and .dev-server directories were not used or modified by the smoke.
- Final whole-change gate after all task checkboxes: `npm test -- --maxWorkers=2` passed 272 files / 1,085 tests, 3 opt-in files / 4 tests skipped (60.44 seconds); `npm run build` and `git diff --check` passed. `npm run test:e2e` passed 4 Chrome scenarios. OpenSpec apply reports all_done (9/9). Project index: 28 Closed, 2 unrelated Open, 1 Deferred, 0 In progress; change-local: 1 Closed. PIL-22 is indexed in planning/integration-ledger-closed.md; ID/status/location/link audit passed across all 31 records. Final gate writes no phase handoff.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Assessment state and action ownership

- [x] 1.1 Add fake-timer mounted frontend regressions for a 30-second queued/running job, delayed publication only after terminal success, failed/interrupted/read-error states, and truthful execution/publication budget exhaustion.
- [x] 1.2 Implement an exact-identity tracker with separate 120-second execution and 30-second publication budgets, 500 ms initial capped backoff, cancellation, late-response suppression and read-only resume.
- [x] 1.3 Add token-owned parent action completion in app-state and cover timeout, unmount, navigation, project/output replacement and overlapping generations without clearing newer loading.
- [x] 1.4 Keep previous evidence explicitly historical while tracking; enable Resume/Refresh after suspension and revalidate active work before allowing another start, preserving backend duplicate suppression.


<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–1 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 1,068 tests passing / 4 opt-in tests skipped (271 files passing / 3 skipped) · build clean · branch: repair-quality-assessment-tracking
**Build check:** `npm run build`
**Test directory:** tests/24_repair-quality-assessment-tracking/

**Decisions carried forward:**
- `src/frontend/assessment-tracker.ts:2`: `AssessmentStatus` is the full union `queued | running | succeeded | failed | interrupted`; `AssessmentObservation.phase` is the full union `execution | publication | applied | terminal | suspended | read-error`. `issues` are primary recovery; optional `diagnostic` is exclusively expandable transport detail.
- `src/frontend/assessment-tracker.ts:17`: default execution budget is 120,000 ms, publication budget 30,000 ms, initial polling 500 ms with exponential backoff capped at 2,000 ms. Budgets include in-flight reads/refreshes. Publication starts only on genuine success, including an already-succeeded start response. Read-only resume receives a fresh bounded observation budget and revalidates the same assessment.
- `src/frontend/App.tsx:89`: the App-owned assessment history map retains exact project/output observation identity across Render unmount/navigation. Active observer sessions are generation-scoped objects with cancellation controllers and idempotent release. Navigation detaches observation; it never cancels a backend job. Output/project replacement and old responses cannot overwrite newer state.
- `src/frontend/app-state.ts:41`: optional `stageActionToken` owns assessment loading. `stage-action-start` and `stage-action-complete` accept optional `token`; mismatched completion is ignored. Unowned evidence/error transitions preserve owned loading; normal legacy actions can supersede the token. Assessment observation releases its token in `finally` and effect cleanup, independently of report refresh.
- `src/frontend/api-client.ts:194`: `readProductionAssessment(projectId, assessmentId, options?: { signal?: AbortSignal })` forwards cancellation to the existing GET route. Assessment submission and backend duplicate suppression are unchanged.
- `src/frontend/App.tsx:2832`: authoritative publication requires an available report matching the exact assessment ID, selected technical output hash and report `inputs.output.outputHash`; stale/blocked or mismatched reports never finish publication.
- `src/frontend/App.tsx:2396`: readable previous evidence stays explicitly historical while observation is active, suspended, errored or terminal without a newly applied report. Preserve the `!historicalEvidence` review guard when splitting passing acceptance from exact-current negative-review eligibility in Phase 2. Resume and Refresh Render re-observe the existing job and do not POST again; start stays disabled while its status is unresolved.

**Patterns established:**
- Assessment refresh uses the scoped `onAssessmentRefresh(token, signal)` path and does not use the generic refresh/completion path to release loading. The parent verifies token/project/stage/cancellation before applying any late refresh.
- Keep one observer per exact identity; release only its owner. Keep readable evidence and typed recovery visible while raw assessment transport detail is behind `Assessment read diagnostics`.
- Tests 1.1–1.4 have boundary implementation completion levels. Real runtime reachability/recovery/loading proof is explicitly owned by task 3.2; decision-specific parity by tasks 2.1–2.2; ledger closure by task 3.3.

**Approved contract sketches used by later phases:**
- `trackAssessment` injects exact identity, initial observation, controller, timing options, assessment read, authoritative refresh, report matcher and observation sink; it never submits or cancels backend work (`src/frontend/assessment-tracker.ts:22`).
- `AppProps.assessmentExecutionBudgetMs` and `AppProps.assessmentPublicationBudgetMs` replace count-based `assessmentPollAttempts`; `assessmentPollIntervalMs` remains injectable. Existing immediate/delayed publication tests now use elapsed budgets and truthful publication-pending wording (`src/frontend/App.tsx:60`).
- Assessment action callbacks own start/release/refresh separately; generic quality decision/baseline callbacks remain in place for Phase 2 (`src/frontend/App.tsx:2316`).

**Design divergence (if any):**
- None. A zero-interval test override is clamped to a 1 ms delay to prevent a tight loop; production defaults match the design.

**Next phase covers:** Sections 2–3 — Decision-specific review eligibility; Runtime proof and closure. Next task is 2.1.
**Focused checks for next phase:**
- `npm test -- tests/24_repair-quality-assessment-tracking tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts` — tracker/ownership/client and exact decision parity.
- `npm run build` — public TypeScript contracts.
- Phase 1 focused command without the decision matrix passed 5 files / 37 tests, including 17 mounted tracking cases, two reducer ownership cases and actual typed-client cancellation forwarding. The final full gate was `npm test -- --maxWorkers=2`, run outside the sandbox. Sandboxed subprocess stdout/stderr was empty; default-concurrency unsandboxed producer tests hit five-second timeouts. The reduced-concurrency full suite passed all non-opt-in tests without changing or skipping those tests.

**Integration closure status:** Project index: 2 Open, 1 In progress, 1 Deferred, 27 Closed, 0 Not applicable. Change-local: 1 In progress (ICL-1 → PIL-22), 0 other statuses. PIL-22/ICL-1 remain In progress for the exact Phase 2 owners above. PIL-30 and PIL-31 remain Open under their own changes; PIL-6 remains Deferred to `wire-agent-handoff-local-shell`. No record was newly Closed or Deferred.
- Phase-gate dependency-surface audit: no declared blocking change. Existing assessment start/read, workflow/report read, cancellation-aware HTTP client, baseline/review and frame surfaces remain covered; no intentionally unexposed new capability or ownerless obligation was found.
- External configuration audit: no new environment variable, credential, binary, port, feature flag, provider, database or hosted service. Existing backend optional-quality behavior, FFmpeg/FFprobe setup and docs remain under the verified PIL-18/PIL-19 boundaries; real new tracking/browser proof remains task 3.2.
- Public/startup sweep: inspected `src/frontend/main.tsx`, App props/callbacks/identity guards, `src/frontend/app-state.ts`, `src/frontend/api-client.ts`, tracker exports, `src/backend/start.ts` quality DI, `src/backend/server.ts` quality routes and production facade operations; startup and registrations remain intact. Project/local links resolve and no unrelated presentation obligation is closed.
**Resume:** Clear context → `/opsx:apply repair-quality-assessment-tracking`
<!-- END-PHASE-HANDOFF:1 -->

## 2. Decision-specific review eligibility

- [x] 2.1 Split current exact evidence from passing acceptance eligibility in ProductionQualityWorkflow; permit rejected/request-changes with current failed reports and trimmed reasons.
- [x] 2.2 Extend frontend and tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts for current failed, stale/missing report, blank/valid reason and acceptance-only prerequisites; preserve server-side stale conflicts.

## 3. Runtime proof and closure

- [x] 3.1 Run the focused production-quality frontend/reducer/client/decision suites and npm run build; fix resulting contract failures.
- [x] 3.2 Verify a production-duration assessment in the browser automatically replaces the report, releases Loading Render, supports resume/recovery and records a negative decision on exact failed evidence; document the new tracking behavior.
- [x] 3.3 Run the integration audit for PIL-22, record concrete verification evidence and reconcile project/local ledgers without closing unrelated presentation obligations.

