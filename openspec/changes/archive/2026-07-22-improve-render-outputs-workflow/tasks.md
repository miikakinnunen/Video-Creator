<!-- PHASE-PLAN sections=6 tasks=23 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Review decision contract (Section 1 · medium · 3 tasks)
  · Section 1: Decision Eligibility Contract (3 tasks, medium)

Phase 2 — Secure output delivery (Section 2 · heavy · 4 tasks)
  · Section 2: Output Delivery Boundary (4 tasks, heavy)

Phase 3 — Identity and lifecycle correctness (Sections 3–4 · heavy · 9 tasks)
  · Section 3: Identity-Scoped Workflow State (5 tasks, heavy)
  · Section 4: Lifecycle Presentation and Gating (4 tasks, medium)

Phase 4 — Outputs experience and proof (Sections 5–6 · heavy · 7 tasks)
  · Section 5: Deliverable-Oriented Outputs (4 tasks, heavy)
  · Section 6: Integrated Verification (3 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Weak cohesion; review-decision semantics can be verified independently of filesystem/media delivery.
- Phase 2 → Phase 3: Moderate cohesion; delivery establishes client-facing identities, while the next phase owns broader React identity and refresh correctness.
- Phase 3 → Phase 4: Moderate cohesion; stable state and lifecycle helpers are the prerequisite presentation model consumed by the final Outputs surface and browser proof.

Why not an even split:
- The output adapter has concentrated security/range risk, while identity scoping and lifecycle presentation share state-model decisions and Outputs verification is strongest when kept with its consuming UI.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Wire safe discovered-output delivery end to end

Status: Closed
Project row: PIL-21
Source: Proposal/design output-delivery boundary and dependency-surface audit
Needed by: —
Required closure:
- Connect renderer-owned discovery to the contained output-delivery adapter, default startup, Fastify routes, frontend client, and Outputs media/download controls.
- Prove range delivery and rejection of unsafe, stale, unsupported, and cross-project identities without absolute-path disclosure.
Verification:
- Output-delivery service/route integration tests and Playwright MP4 metadata, caption, and download scenarios.
- Tasks 2.1–2.2 boundary evidence: public RED failed 1 file / 9 tests before the delivery factory existed; GREEN plus renderer discovery passed 4 files / 25 tests, `npm run build`, and `git diff --check`. The root-public service resolves exact discovered MP4/VTT/SRT identities, validates canonical project-contained regular files, exposes no absolute path, and rejects missing, unsupported, traversal, symlink-escape, stale, and cross-project access. Task 2.3 owns Fastify/runtime wiring, Task 2.4 owns client URLs, and Task 5.3 owns Outputs controls, so ICL-1 remains In progress.
- Task 2.3 runtime evidence: public RED failed 1 file / 14 tests before route/startup registration; GREEN passed 7 files / 44 tests, `npm run build`, and `git diff --check`. Default local startup constructs delivery and reaches the registered Fastify route; MP4 full/range/HEAD/download, VTT media/download, safe typed failures, and malformed/unsatisfiable range behavior are verified. Task 2.4 still owns typed client URLs and Tasks 5.3/6.2 own UI/browser reachability, so ICL-1 remains In progress.
- Task 2.4 boundary evidence: the client/Fastify contract smoke passed 1 file / 3 tests, and the Phase 2 focused gate passed 8 files / 47 tests with `npm run build` and `git diff --check`. Typed media, caption, and download URL builders accept only exact identities/selectors and reach the registered route with the exact decoded identity. Tasks 5.3/6.2 still own Outputs/browser consumption, so ICL-1 remains In progress.
- Phase 2 gate: `npm test` passed 235 files / 805 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. Public/startup/route/client, dependency-surface, and external-configuration audits were clean. No env var, credential, binary, port, provider, feature flag, hosted service, declared blocker, or design divergence was introduced. ICL-1 remains In progress only for Tasks 5.3/6.2 Outputs UI/browser consumption.
- Task 5.1 runtime evidence: public RED failed because Outputs exposed only raw path/time/version values. GREEN passed 1 file / 1 component test with `npm run build` and `git diff --check`. Outputs now labels technical, review, publish, and stale-assessment history plus attempt, storyboard, render time, duration, size, path, captions, report, decision, and stale-reason metadata. Tasks 5.3/6.2 still own media-control and browser reachability, so ICL-1 remains In progress.
- Task 5.2 runtime evidence: public RED showed Outputs still mounted the Render quality mutation workflow and had no selected-deliverable view. GREEN passed 1 file / 2 component tests with `npm run build` and `git diff --check`. Outputs now keeps read-only history, selects the current-first output by default, and lets operators choose a historical deliverable for retrieval; assessment and review mutations remain on Render. ICL-1 remains In progress for Tasks 5.3/6.2.
- Task 5.3 runtime evidence: public RED found no selected video, caption track, download, or copy-path feedback. GREEN passed the 3-file / 21-test Outputs/client/route gate with `npm run build` and `git diff --check`. The selected exact project/attempt/output identity now feeds the typed MP4, VTT, and download builders; incomplete historical identities degrade visibly, and clipboard success/failure is scoped to the selected artifact. Task 6.2 still owns real-browser metadata/caption/download proof, so ICL-1 remains In progress.
- Task 6.2 closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios. The browser loaded MP4 metadata, fetched VTT captions, and received a non-empty `video/mp4` attachment response through the selected identity URLs. Combined with the default-startup, Fastify containment/range, typed-client, and mounted-component gates, ICL-1 is implemented, reachable, verified, configuration-safe, dependency-complete, and Closed; PIL-21 is archived Closed.

#### ICL-2: Align decision eligibility across quality and shell boundaries

Status: Closed
Project row: PIL-22
Source: Modified `publish-candidate-quality` and `local-frontend-backend-shell` requirements
Needed by: —
Required closure:
- Implement one decision matrix across quality validation, production facade, routes, DTO/client, and Render controls, including reasons for negative decisions and exact-identity rejection.
- Preserve immutable evidence and candidate classification for every outcome.
Verification:
- Table-driven quality service, route/client, frontend prerequisite, and browser review-outcome tests.
- Phase 1 boundary evidence: the 5-file / 26-test focused decision/service/contract/route gate passed; the full gate passed 232 files / 777 tests with 2 opt-in environment smokes skipped; `npm run build` and `git diff --check` passed. Render prerequisite controls and browser review-outcome proof remain owned by Tasks 4.4 and 6.2.
- Task 4.4 runtime evidence: public RED showed all review outcomes shared acceptance-only gating and exposed no decision-specific reason/prerequisite controls. GREEN passed the 10-file / 63-test service/contract/route/package/quality/identity frontend gate with `npm run build` and `git diff --check`. Render now requires current exact report/output evidence for every decision, lists acceptance-only baseline/checklist/warning requirements only for acceptance, requires a non-blank outcome-specific reason for rejection or request-changes, and submits the existing discriminated typed payload. Task 6.2 still owns browser proof for all outcomes, so ICL-2 remains In progress.
- Phase 3 gate: `npm test` passed 237 files / 833 tests with 2 opt-in real-environment smokes skipped; `npm run build` and `git diff --check` passed. Public-surface, runtime-reachability, dependency, and external-configuration audits found no divergence or newly unowned obligation. Task 6.2 still owns browser proof, so ICL-2 remains In progress.
- Task 6.2 closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios and submitted rejected, request-changes, and accepted outcomes through the mounted typed client after exact current evidence appeared. Combined with the service/route/frontend decision-matrix gates, ICL-2 is implemented, reachable, verified, configuration-safe, dependency-complete, and Closed; PIL-22 is archived Closed.

#### ICL-3: Reconcile assessment mutations with authoritative workflow state

Status: Closed
Project row: PIL-22
Source: Issue 2 and design decision 2
Needed by: —
Required closure:
- Await shared refresh, reconcile the exact assessment/report across immediate and delayed publication, and surface bounded recovery while preserving partial readable state.
Verification:
- Immediate/delayed assessment frontend integration tests and Playwright no-manual-refresh scenario.
- Tasks 3.3–3.4 runtime evidence: public RED proved the shell performed no exact assessment reads, cleared pending before authoritative refresh, and exposed no bounded recovery. GREEN passed 8 files / 54 tests with `npm run build` and `git diff --check`. Shared completion is awaitable; assessment actions poll the exact assessment identity, apply immediate or delayed authoritative reports before clearing pending, preserve prior readable evidence, and end exhausted polling with typed `assessment-publication-delayed` recovery. Task 6.2 still owns browser no-manual-refresh proof, so ICL-3 remains In progress.
- Phase 3 gate: the full 237-file / 833-test gate, build, and diff check passed with 2 opt-in real-environment smokes skipped. The mounted reconciliation path remains runtime-reachable and no new configuration or dependency capability was introduced. Task 6.2 still owns browser no-manual-refresh proof, so ICL-3 remains In progress.
- Task 6.2 closure evidence: `npm run test:e2e` passed 2 Google Chrome scenarios; the browser observed the exact assessment, required two authoritative workflow reads to expose delayed publication, displayed the new Review candidate without manual refresh, and cleared pending only afterward. Combined with immediate/delayed component coverage, ICL-3 is implemented, reachable, verified, configuration-safe, dependency-complete, and Closed; PIL-22 is archived Closed.

#### ICL-4: Preserve selected-task and report identity across React state

Status: Closed
Project row: none
Source: Issues 1 and 6 plus design decision 1
Needed by: —
Required closure:
- Scope package feedback and frame caches to durable project/task/assessment identities, ignore or abort obsolete completions, batch frame commits, and clean up object URLs.
Verification:
- Handoff A/B late-response tests and staggered frame loading/replacement/cleanup component tests.
- Tasks 3.1–3.2 runtime evidence: public RED exposed late A issues and retained A operation state under B; GREEN passed 3 files / 14 tests with `npm run build` and `git diff --check`. Package instruction, status override, operation, local issues, and mutation feedback now reset by exact project/task identity, and obsolete async completions are ignored.
- Task 3.5 closure evidence: public RED proved representative frames were refetched after an unrelated rerender and exposed no failed-frame retry. GREEN passed the 3-file / 18-test package-and-quality component gate with `npm run build` and `git diff --check`. The runtime-reachable Render surface now owns one assessment-scoped frame session, deduplicates in-flight reads, batches staggered results, aborts and ignores replaced reports, retries only failed current frames, and revokes created object URLs on replacement and unmount. No external configuration or newly exposed dependency capability was introduced; the browser-native `AbortController`, `Blob`, and object-URL capabilities have a data-URL fallback where object URLs are unavailable. The required package and frame identity closure is fully observed, so ICL-4 is Closed.

External dependency and configuration audit: no new environment variable, credential, local binary, port, provider, feature flag, storage service, or webhook is introduced. Media playback/range delivery uses browser and Node capabilities already required by the local shell; existing FFmpeg/FFprobe documentation and checks remain unchanged.

Final integration audit: `npm test` passed 238 files / 837 tests with 2 opt-in real-environment files / 2 tests skipped; `npm run test:e2e` passed 2 Google Chrome scenarios; `npm run build:shell` completed TypeScript and the production Vite build; and `git diff --check` passed. The documented Playwright dependency uses installed Chrome, port 4173, `/tmp` results, and committed media fixtures; it introduces no runtime credential, provider, hosted service, or FFmpeg requirement. The whole-change blocker, dependency, configuration, startup, route/client, UI, exact-identity, and public-surface sweeps found no unowned obligation or design divergence. All four ICL records are Closed.

Dependency-surface audit: this corrective issue file declares no formal `blocked-by` changes. Relevant archived PIL-17 through PIL-20 closures remain valid; this change consumes their existing handoff selection, render discovery, quality evidence, and representative workflow surfaces rather than leaving a newly exposed dependency capability unowned.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Decision Eligibility Contract

- [x] 1.1 Add table-driven quality-service tests for accepted, rejected, and request-changes decisions, covering each decision's required evidence, non-blank negative-decision reasons, and stale exact identities.
- [x] 1.2 Refactor publish-review validation into decision-specific prerequisite helpers while preserving immutable decision persistence and accepted publish-candidate classification.
- [x] 1.3 Extend typed quality and shell DTOs with structured decision prerequisites/reasons and update route tests for typed validation outcomes.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–1 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 777 tests passing · build clean · branch: improve-render-outputs-workflow
**Build check:** `npm run build`
**Test directory:** tests/20_improve-render-outputs-workflow/

**Decisions carried forward:**
- `src/quality/index.ts:231`: `SubmitQualityReviewDecisionInput` is discriminated by `accepted`, `rejected`, and `request-changes`; acceptance carries baseline/checklist/warning evidence, while either negative decision carries `reason`.
- `src/quality/index.ts:256`: `QualityReviewPrerequisite` exhaustively contains `current-report`, `passing-report`, `baseline`, `checklist`, `warning-dispositions`, and `reason`.
- `src/backend/server.ts:153`: review submissions remain registered at `/api/projects/:projectId/production-workflow/quality/reviews` and delegate the typed body with the route-owned project identity.

**Patterns established:**
- Later Render controls must branch on the decision discriminant and render structured `missing-prerequisite` issues; they must not apply acceptance-only baseline, checklist, or warning requirements to negative decisions.
- Exact report/output identity validation remains common to every outcome, and immutable `publish-candidate-review-decision.v1` persistence stores negative reasons in the existing `notes` field.

**Approved contract sketches used by later phases:**
- `PublishCandidateQualityService.submitReviewDecision` and `SubmitProductionReviewRequestBody` use the decision-discriminated input and return `QualityReviewIssue` for stale or blocked outcomes.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 2–2 — Output Delivery Boundary
**Focused checks for next phase:**
- `npm test -- tests/20_improve-render-outputs-workflow tests/17_complete-local-render-runtime/durable-render-output-discovery.test.ts tests/10_storyboard-renderer-output/renderer-output-discovery.test.ts` — verifies the new delivery boundary against renderer-owned output discovery while retaining Phase 1 contracts.
**Integration closure status:** Project index: 1 Open, 1 In progress, 1 Deferred, 19 Closed; change ledger: 3 Open, 1 In progress. High risk: PIL-21/ICL-1 remain Open for Phase 2 delivery and later Outputs wiring; PIL-22/ICL-2 remain In progress for Tasks 4.4 and 6.2; ICL-3 and ICL-4 remain Open for Phase 3. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated to this phase.
**Resume:** Clear context → `/opsx:apply improve-render-outputs-workflow`
<!-- END-PHASE-HANDOFF:1 -->

## 2. Output Delivery Boundary

- [x] 2.1 Add failing service tests for resolving only renderer-discovered MP4 and associated caption identities, including missing files, unsupported kinds, traversal, symlink escape, stale identity, and project isolation.
- [x] 2.2 Implement the project-contained output-delivery service using renderer-owned discovery and canonical regular-file validation without exposing absolute paths.
- [x] 2.3 Add Fastify `GET`/`HEAD` media and download routes with typed metadata, MIME/disposition headers, MP4 byte ranges, and malformed/unsatisfiable-range handling.
- [x] 2.4 Extend the frontend API client with identity-based media, caption, and download URL builders and cover route contracts with integration tests.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 2–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 805 tests passing · build clean · branch: improve-render-outputs-workflow
**Build check:** `npm run build`
**Test directory:** tests/20_improve-render-outputs-workflow/

**Decisions carried forward:**
- `src/backend/output-delivery-service.ts:14`: `OutputArtifactKind` exhaustively contains `video`, `captions-vtt`, and `captions-srt`; callers select a server-discovered artifact by project, attempt, output hash, and this fixed kind rather than by path.
- `src/backend/output-delivery-service.ts:43`: delivery results are discriminated as `resolved`, `not-found`, `stale`, `unsafe`, or `unsupported`; resolved results expose caller-safe metadata and an `openStream` closure without an absolute path.
- `src/backend/server.ts:683`: the registered `GET`/automatic `HEAD` route literal is `/api/projects/:projectId/outputs/:attemptId/:outputHash/:artifactKind/:deliveryMode`, where delivery mode is `media` or `download`.
- `src/frontend/api-client.ts:176`: `buildOutputMediaUrl`, `buildOutputCaptionUrl`, and `buildOutputDownloadUrl` encode exact identities into that route contract and never accept an artifact reference.

**Patterns established:**
- Later Outputs code must construct media, caption, and download sources through `ShellApiClient` builders; it must not concatenate filesystem paths or route strings in React.
- Each HTTP request re-runs discovery and canonical regular-file containment. Stale identities return `409`; unknown, unsafe, or unsupported identities return typed `404` responses without bytes or absolute paths.
- MP4 advertises and serves one closed, open-ended, or suffix byte range; caption delivery uses its supported text MIME without MP4 range advertising.

**Approved contract sketches used by later phases:**
- `createOutputDeliveryService` is the injected deep boundary: renderer discovery + workspace lookup + filesystem canonicalization in, typed metadata + path-hiding stream closure out.
- `ShellOutputIdentity` is `{ projectId, attemptId, outputHash }`; client builders add only the fixed artifact selector and `media`/`download` mode.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 3–4 — Identity-Scoped Workflow State and Lifecycle Presentation and Gating
**Focused checks for next phase:**
- `npm test -- tests/20_improve-render-outputs-workflow tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` — verifies the new identity/lifecycle work against delivery contracts and the existing selected-handoff and quality UI boundaries.
**Integration closure status:** Project index: 0 Open, 2 In progress, 1 Deferred, 19 Closed; change ledger: 2 Open, 2 In progress. PIL-21/ICL-1 remain In progress for Tasks 5.3 and 6.2 Outputs UI/browser consumption. PIL-22/ICL-2 remain In progress for Phase 3 reconciliation and Phase 4 controls/proof; ICL-3 and ICL-4 remain Open for Phase 3. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated to this change.
**Resume:** Clear context → `/opsx:apply improve-render-outputs-workflow`
<!-- END-PHASE-HANDOFF:2 -->

## 3. Identity-Scoped Workflow State

- [x] 3.1 Add frontend regressions that load handoff A feedback, select handoff B, resolve A late, and assert that no A instruction, status override, issue, or operation feedback appears under B.
- [x] 3.2 Key or reset package transient state by project/task identity, capture the initiating identity for async operations, and ignore obsolete completions.
- [x] 3.3 Make shared stage action completion awaitable and add immediate/delayed assessment-publication tests proving the new authoritative report appears before pending state clears.
- [x] 3.4 Implement exact-assessment reconciliation with bounded polling and typed delayed-publication recovery, removing duplicate pending-state transitions.
- [x] 3.5 Add frame-loader tests for staggered resolution, rerenders, report replacement, failures, and cleanup; implement assessment-scoped in-flight deduplication, cancellation, batched commits, and object-URL revocation.

<!-- MID-PHASE-HANDOFF:3 -->
### ↳ Phase 3 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 3 completed · recommendation: handoff because the session had already compacted after loading substantial React, contract, test, and ledger context, while Section 4 is a separable four-task presentation/gating unit · user chose: handoff
**Boundary assessment:** No platform context meter was available, so no percentage is claimed; the session has loaded the full apply protocol, change artifacts, App/API state seams, component regressions, and project/change ledgers and has already crossed one context compaction. Section 4 contains four medium tasks covering pure lifecycle tables, package action gating, duplicate-log view identity, and the decision-specific review form across the large `App.tsx` surface and related component/contract tests. Handoff recoverability is high because all identity/reconciliation decisions are encoded in code and tests, exact verification is recorded below, ledger ownership is explicit, and Task 4.1 is an unambiguous table-driven starting point; reorientation cost is lower than the current context-quality risk.
**Progress:** 12/23 overall · Phase 3: 5/9
**Completed section:** Section 3 — Identity-Scoped Workflow State
**Next section:** Section 4 — Lifecycle Presentation and Gating
**Last completed task:** 3.5 — Assessment-scoped frame loading, cancellation, batching, retry, and object-URL cleanup
**Next task:** 4.1 — Pure/table-driven presentation tests for package lifecycle next actions and render-attempt states
**Test directory:** `tests/20_improve-render-outputs-workflow/` with frontend regressions in `tests/18_surface-production-workflow-and-quality/` and `tests/19_fix-render-package-handoff-selection/`

**Focused verification:**
- `npm test -- --run tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-mutation-recovery.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` → 3 files / 18 tests passed
- `npm run build` → TypeScript build passed
- `git diff --check` → passed with no whitespace errors

**RED/GREEN evidence since previous handoff:**
- Tasks 3.1–3.2: RED late handoff A issues and operation state appeared under selected handoff B; GREEN package identity regressions contributed to the passing 3-file / 18-test handoff gate above.
- Tasks 3.3–3.4: RED the shell made no exact-assessment reads, cleared pending before authoritative refresh, and had no bounded delayed-publication recovery; GREEN previously passed 8 files / 54 tests plus build/diff checks, and the assessment regressions remain green in the handoff gate.
- Task 3.5: RED representative frames refetched after an unrelated rerender and failed frames had no explicit retry; GREEN proves per-assessment in-flight deduplication, batched staggered resolution, report-replacement abort/stale suppression, failed-current-frame retry, and object-URL revocation in the handoff gate.

**Changed public surfaces and carried decisions:**
- `src/frontend/App.tsx`: shared stage action completion is awaitable; package transient state is scoped to exact project/task identity; assessment reconciliation polls the exact assessment with injected bounds; frame sessions are scoped to project/assessment identity and clean up obsolete resources.
- `src/frontend/api-client.ts`: `readProductionFrame` accepts an optional `AbortSignal` and forwards it to the request boundary.
- Section 4 must preserve the identity-scoped state and authoritative-refresh behavior while extracting pure lifecycle presentation/action eligibility; it must not reintroduce fire-and-forget completion or duplicate quality mutation state.

**Required artifacts and evidence:**
- `openspec/changes/improve-render-outputs-workflow/design.md` and `specs/local-frontend-backend-shell/spec.md`: lifecycle labels, one-primary-action rules, terminal-attempt semantics, duplicate-log identity, and decision-control requirements.
- `src/frontend/App.tsx`: current package, render-attempt, diagnostic-log, and quality-review presentation seams consumed by Tasks 4.1–4.4.
- `tests/20_improve-render-outputs-workflow/quality-review-decision-matrix.test.ts` and existing frontend quality/package suites: service contract and regression fixtures that the Section 4 UI must match.

**Integration ledger state:** Project index: 0 Open, 2 In progress, 1 Deferred, 19 Closed; change ledger: 0 Open, 3 In progress, 1 Closed. PIL-22/ICL-2 remain In progress for Task 4.4 and Task 6.2 decision-control/browser proof; PIL-22/ICL-3 remain In progress for Task 6.2 no-manual-refresh browser proof; PIL-21/ICL-1 remain In progress for Tasks 5.3 and 6.2 Outputs consumption. ICL-4 is Closed by Section 3 component/runtime evidence. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated to this change.
**Unresolved obligations:**
- Task 4.4 must render and submit the accepted/rejected/request-changes prerequisite matrix without applying acceptance-only evidence to negative decisions.
- Task 6.2 must supply browser proof for authoritative assessment refresh and each review outcome before ICL-2, ICL-3, and PIL-22 can close.
- Tasks 5.3 and 6.2 must consume output identity URLs in the Outputs player/captions/download flow before ICL-1 and PIL-21 can close.

**Resume:** Clear context → `/opsx:apply improve-render-outputs-workflow`
<!-- END-MID-PHASE-HANDOFF:3 -->

## 4. Lifecycle Presentation and Gating

- [x] 4.1 Add pure/table-driven presentation tests for package lifecycle next actions and queued, rendering, promoting, succeeded, failed, interrupted, and recovered render attempts.
- [x] 4.2 Implement labeled render status and package-step presentation helpers, show one primary next action, rename/remove duplicate external-authoring controls, and display unmet prerequisites for secondary actions.
- [x] 4.3 Give append-ordered render log rows unique view identities and add a component test proving identical log entries both render without React key errors.
- [x] 4.4 Render decision-specific acceptance, rejection, and request-changes prerequisites and reason inputs, then submit exact identities and structured reasons through the updated client contract.

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 833 tests passing · build clean · branch: improve-render-outputs-workflow
**Build check:** `npm run build`
**Test directory:** tests/20_improve-render-outputs-workflow/

**Decisions carried forward:**
- `src/frontend/production-workflow-presentation.ts`: package lifecycle presentation exposes one primary enabled action plus explicit unmet prerequisites; render attempts distinguish active current stage from terminal status, completion metadata, output, recovery, and diagnostic last stage.
- `src/frontend/App.tsx`: the Render quality form uses current exact report/output evidence for every decision, acceptance-only baseline/checklist/warning evidence for acceptance, and decision-specific non-blank reasons for rejection or request-changes.
- Append-ordered render diagnostics use attempt-and-index view identities so identical log entries remain distinct without changing their domain payload.

**Patterns established:**
- Later Outputs presentation should consume honest render/classification metadata without recreating the Render quality mutation workflow; terminal stages are diagnostics, not active progress.
- Project/task/assessment-scoped state, obsolete-completion rejection, assessment reconciliation, frame-session cleanup, and typed delayed-publication recovery remain the required identity model.
- External-authoring workflow exposes one context-sensitive instructions control rather than competing normal/rerun controls.

**Approved contract sketches used by later phases:**
- `presentPackageLifecycle` returns the current step and fixed action IDs `request`, `status`, `instructions`, `import`, and `approve`, with exactly one primary action for an actionable lifecycle state.
- `presentRenderAttempt` accepts aggregate attempt metadata and returns labeled active/terminal presentation fields without changing backend DTOs or routes.
- `SubmitProductionReviewRequestBody` remains the existing decision-discriminated client contract with exact identities and structured negative-decision reasons.

**Design divergence (if any):**
- None.

**Next phase covers:** Sections 5–6 — Deliverable-Oriented Outputs and Integrated Verification
**Focused checks for next phase:**
- `npm test -- --run tests/20_improve-render-outputs-workflow tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx tests/19_fix-render-package-handoff-selection/frontend-package-handoff-selector.test.tsx` — preserves lifecycle, review, identity, and delivery contracts while the Outputs surface begins consuming them.
**Integration closure status:** Project index: 0 Open, 2 In progress, 1 Deferred, 19 Closed; change ledger: 0 Open, 3 In progress, 1 Closed. PIL-21/ICL-1 remain In progress for Tasks 5.3/6.2 Outputs UI and browser consumption. PIL-22/ICL-2/ICL-3 remain In progress only for Task 6.2 browser proof. ICL-4 is Closed. PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell` and is unrelated.
**Resume:** Clear context → `/opsx:apply improve-render-outputs-workflow`
<!-- END-PHASE-HANDOFF:3 -->

## 5. Deliverable-Oriented Outputs

- [x] 5.1 Add Outputs component tests for honest classification/history and labeled attempt, storyboard version, render time, duration, size, path, caption, and quality/publish metadata.
- [x] 5.2 Remove the duplicate quality mutation workflow from Outputs and add selected-output history/retrieval presentation while retaining assessment and review actions on Render.
- [x] 5.3 Add the HTML video player and VTT tracks using identity routes, plus Download and Copy path controls with accessible labels and visible action feedback.
- [x] 5.4 Update frontend styles and responsive/accessibility behavior for workflow steps, prerequisite summaries, metadata, player, and diagnostic disclosure.

## 6. Integrated Verification

- [x] 6.1 Run focused quality, backend route, renderer-output, production-workflow, and frontend test suites and fix regressions without weakening exact-identity or partial-availability behavior.
- [x] 6.2 Add Playwright coverage that switches handoffs, completes an assessment without manual refresh, verifies terminal render status, exercises each review outcome, loads MP4 metadata/captions, and validates a download response.
- [x] 6.3 Run the full automated test/typecheck/build gates and document any local-browser or media-tool prerequisites needed to repeat the browser verification.
