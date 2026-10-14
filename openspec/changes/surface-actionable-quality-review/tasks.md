<!-- PHASE-PLAN sections=3 tasks=11 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Report and recovery contracts (Sections 1–1 · heavy · 4 tasks)
  · Section 1: Report presentation and recovery contracts (4 tasks, heavy)

Phase 2 — Guidance, frames and operator proof (Sections 2–3 · heavy · 7 tasks)
  · Section 2: Guidance and frame review reachability (4 tasks, heavy)
  · Section 3: Operator proof and closure (3 tasks, medium)

Boundary reasoning:
- Moderate: the UI/projection consumes the typed report and recovery boundary, providing a real interface handoff.

Why not an even split:
- Keep facade/client identity validation together before broad projection and operator presentation.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Phase 1 verifies presentation/facade/route/client boundaries. Phase 2 owns UI/projection/runtime closure.

#### ICL-1: Quality findings must reach scoped recovery and quality-aware operator guidance

Status: In progress
Project row: PIL-30
Source: Issue handoff plus proposal/design/specs dependency-surface and external-configuration audits
Needed by: `surface-actionable-quality-review`
Required closure:
- Wire exact-evidence correction-guidance reads through production facade, backend route, DTO/client validation and Render controls with stale and mismatched-task guards.
- Use current quality/report/review evidence in canonical projection, next action and project health; retain Review & Publish navigation to Render and exact-output frame seeking.
- Preserve individual grouped finding evidence, frame context/baseline comparisons and actionable partial/unavailable recovery.
Verification:
- Phase 1 gate (2026-10-14): outside-sandbox `npm test -- --maxWorkers=2` passed 276 files / 1,137 tests, 3 opt-in files / 4 skipped tests; `npm run build` and diff check passed. Public/startup/dependency/configuration and ledger ID/status/location/link audits passed. All tasks 1.2–1.4 are verified boundary implementation; tasks 2.1–3.3 retain exact operator UI/projection/runtime closure. No new dependency/configuration or design divergence. Detailed scenario and execution-mode evidence: `phase-1-verification.md`.
- Task 1.4: route/client public RED (19 missing-route/client failures) → GREEN; focused `npm test -- tests/25_surface-actionable-quality-review tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/24_repair-quality-assessment-tracking` passed 11 files / 94 tests; `npm run build` passed. Real persisted facade → registered Fastify routes → validated HTTP client proves exact/read-only guidance, stale/report/task/upstream rejection, partial readability, missing/unreadable dependencies, mixed/manual recovery, malformed request/response rejection and frozen selection/cancellation forwarding. `readCurrentReport` alone is not freshness authority: guidance also requires `readCandidateClassification` and rereads both before returning. Default startup injects the existing full services, including handoffs.readTaskResult. Phase 2 tasks 2.1–3.3 retain mounted UI/runtime/browser closure; no runtime-completion claim yet.
- Task 1.3: persisted facade RED (13 missing-boundary failures) → GREEN; `npm test -- tests/25_surface-actionable-quality-review` passed 3 files / 31 tests and `npm run build` passed. Exact scope checks and task-result binding preserve every project byte. DTO includes ready/blocked/unavailable plus package/captions/rerender/warning/mastering/manual action kinds. Task 1.4 owns route/client validation; tasks 2.2–3.3 own UI/runtime closure.
- Tasks 1.1–1.2: `npm test -- tests/25_surface-actionable-quality-review` passed 2 files / 18 tests; `npm run build` passed. Fixtures preserve four canonical failed checks plus raw caption findings, 47 fast cues, 121 placement findings, and aggregate evidence. The public pure presenter retains exact finding rows, recorded policy, tools and diagnostics. Task 1.4 owns route/client wiring; Phase 2 tasks 2.1–3.3 own UI/projection/runtime closure. This is boundary implementation only.
- Planned proof, not yet run: production workflow route/client/frontend fixtures for repeated failures, stale guidance and decision/navigation state; projection/presentation tests and desktop/narrow browser smoke.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Report presentation and recovery contracts

- [x] 1.1 Add fixtures/presentation tests for four failed checks, 47 fast cues, 121 placement findings, all-pass/warning/unavailable checks and aggregate versus individual findings.
- [x] 1.2 Implement report outcome, identity/time, check-specific measurement/threshold formatting, compound grouping and expandable exact evidence with preserved diagnostics.
- [x] 1.3 Define a typed read-only correction-guidance DTO and production-facade operation bound to task/package/output/attempt/report/policy; reuse current report and existing rerun input preparation.
- [x] 1.4 Wire guidance through backend routes and api-client validation, with stale/report/task mismatch, missing dependency and mixed caption/package recovery tests; preserve partial readability and unknown-code manual guidance.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–1 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 1,137 tests passing (276 files; 3 opt-in files / 4 tests skipped) · build clean · branch: surface-actionable-quality-review
**Build check:** `npm run build`
**Test directory:** tests/25_surface-actionable-quality-review/

**Decisions carried forward:**
- `src/frontend/production-workflow-presentation.ts:6` reexports `presentQualityReport` from `src/production-workflow/quality-report-presentation.ts:43`. Use this pure typed model for the UI; `diagnostics` retains the original report, `checks[].measurements` retains all measurement/tool evidence and `groups[].findings` retains every individual finding. Expand these exact rows instead of flattening messages. Canonical failed checks are unique measured checks; raw per-cue findings use `caption-quality` and must not inflate that count.
- `src/production-workflow/production-workflow-service.ts:138` exposes read-only `readCorrectionGuidance(CorrectionGuidanceScope)`. It validates the selected imported task result against the assessed package, current package/output and exact report/classification twice. Durable report readability alone does not prove currency. Unavailable/stale recovery must preserve the readable report/output and never silently switch handoffs.
- `src/backend/start.ts:456` already injects full handoffs/packages/renderer/quality services. `handoffs.readTaskResult` is now a required guidance dependency, alongside rerun instructions, package state, output discovery and report/classification reads. No new production configuration, migration or external tool.
- All Section 1 runtime-facing tasks are boundary implementation; task 2.2 owns mounted presentation/guidance, tasks 2.1/2.3/2.4 own projection/navigation/frame work, and tasks 3.1–3.3 own combined operator/runtime/browser proof and closure. Assessment/baseline/review mutations remain in Render. Review & Publish consumes output and navigates back to Render.

**Patterns established:**
- `QualityReportOutcome` / check `status`: `failed | unavailable | warning | passed`. Original measurement `status`: `passed | failed | unverifiable`; finding `severity`: `blocking | warning`; group `scope`: `aggregate | identified`. Compound group keys include check/code/severity/recovery/scope. Aggregate rows must remain distinct from identified evidence.
- `CorrectionGuidanceResult.status`: `ready | blocked | unavailable`. The shell may additionally return `unavailable` with `production-workflow-unavailable` when the operation is absent; this outer result has no guidance schema ID.
- `CorrectionRecoveryKind`: `package | captions | rerender | warning | mastering | manual`. Action `stageId`: `render | narration_subtitles`; request `targetSkill`: `codex | claude`. Caption timing uses upstream regeneration and a newly prepared request; audio/mastering and unknown codes must not promise package edits or automatic operations that do not exist.
- Issue `code`: `correction-guidance-stale | correction-guidance-task-mismatch | correction-guidance-evidence-unavailable | correction-guidance-invalid-request`. Issue `recovery`: `refresh-quality-evidence | select-assessed-package-task`. Dependency absence uses `correction-guidance-dependency-unavailable`. Every outcome needs explicit readable UI handling.
- The client freezes request selection and validates the returned identity tuple but cannot know a later App selection. Phase 2 must discard asynchronous guidance after project/task/output/report navigation or replacement, use AbortSignal/selection generations, and clear stale copyable briefs. Generation is a read, not an approval/authoring/import mutation.

**Approved contract sketches used by later phases:**
- `src/production-workflow/correction-guidance.ts:8`: additive, nonpersisted schema `production-correction-guidance.v1`. Scope fields: `projectId, taskId, packageId, packageVersion, packageHash, artifactId, attemptId, outputHash, reportId, reportHash, assessmentId, policyId`. Report hash binds the full recorded policy. Ready fields: `schemaId, status, scope, reportCreatedAt, policy, request, checks, actions, sequence, brief`; actions include exact `findings`, affected cue/scene counts, group identity and typed recovery.
- `src/shared/correction-guidance-contracts.ts:8`: `ReadCorrectionGuidanceRequestBody` omits `projectId`; `ShellCorrectionGuidanceResponseDto` admits guidance and outer workflow unavailability. Request and response runtime validators are exported through `src/shared/index.ts:7`.
- `src/backend/server.ts:156`: `POST /api/projects/:projectId/production-workflow/quality/correction-guidance` carries the expected identity tuple and performs reads only. Invalid request → HTTP 400 typed blocked; ready/blocked/unavailable reads → HTTP 200. The route project ID overrides body fields.
- `src/frontend/api-client.ts:188`: `readProductionCorrectionGuidance(projectId, body, {signal}?)` returns the validated DTO. Malformed requests/responses reject with actionable errors. `src/index.ts:430` root-exports schema and guidance contract types.

**Design divergence (if any):**
- None. Task 1.1 built/validated evidence fixtures; task 1.2 added behavior assertions and the pure expansion model. Mounted expansion and correction controls remain explicitly assigned to task 2.2.

**Next phase covers:** Sections 2–3 — Guidance and frame review reachability; Operator proof and closure. First task: 2.1.
**Focused checks for next phase:**
- `npm test -- tests/25_surface-actionable-quality-review tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/24_repair-quality-assessment-tracking` — 11 files / 94 tests protect presentation, exact guidance, route/client validation and existing tracking/review behavior.
- `npm run build` — public contract/type checking. Full suite command is `npm test -- --maxWorkers=2`; use approved outside-sandbox execution when subprocess output is lost. See `phase-1-verification.md` for current evidence and limits.
**Integration closure status:** Project active `planning/integration-ledger.md`, archive `planning/integration-ledger-closed.md`: 28 Closed, 1 In progress (PIL-30), 1 Open (PIL-31, separate caption-contract owner), 1 Deferred (PIL-6, named wire-agent-handoff-local-shell owner and verified manual/empty editorial behavior). Change-local ICL-1: In progress. PIL-30/ICL-1 remain carried to exact Phase 2 tasks 2.1–3.3; no new external requirement or ownerless staging obligation. All index IDs/statuses/locations/local links validated. Public/startup/dependency/configuration sweeps passed; this is not full-change runtime closure.
**Resume:** Clear context → `/opsx:apply surface-actionable-quality-review`
<!-- END-PHASE-HANDOFF:1 -->

## 2. Guidance and frame review reachability

- [ ] 2.1 Extend canonical production projection, presentation helpers and ProjectHealth for unassessed, active, failed, stale, passing-unaccepted and accepted output states, preserving technical success and actionable attention counts.
- [ ] 2.2 Render typed finding recovery actions and copyable scoped correction brief; show upstream caption navigation and explicit import → approval → render → reassess sequencing.
- [ ] 2.3 Keep assessment/review controls in Render and add a precise Review & Publish navigation action back to the owning Render section.
- [ ] 2.4 Add frame scene/role/timestamp labels, exact-output seek/open, baseline explanation and available changed/missing/added comparisons; preserve existing exact-hash submissions.

## 3. Operator proof and closure

- [ ] 3.1 Exercise projection/presentation/frontend/route tests for the live failed-report shape and baseline successor context, including stale selection and report replacement.
- [ ] 3.2 Run npm run build and desktop/narrow browser smoke covering concise outcome, expandable evidence, actionable handoff, quality health and output-to-Render navigation.
- [ ] 3.3 Update docs/production-workflow-quality.md and close PIL-30 only after facade/client/UI reachability and configuration audits have concrete proof.

