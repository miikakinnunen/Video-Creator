<!-- PHASE-PLAN sections=7 tasks=38 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Quality domain foundation (Sections 1–2 · heavy · 11 tasks)
  · Section 1: Quality Contracts, Policy, and Fixtures (6 tasks, heavy)
  · Section 2: Durable Assessment and Report Lifecycle (5 tasks, heavy)

Phase 2 — Measured and human review evidence (Sections 3–4 · heavy · 11 tasks)
  · Section 3: Production Media Analysis Adapters (6 tasks, heavy)
  · Section 4: Representative Evidence and Human Decisions (5 tasks, heavy)

Phase 3 — Reachable operator workflow (Sections 5–6 · heavy · 11 tasks)
  · Section 5: Production Workflow Composition and Backend Routes (6 tasks, heavy)
  · Section 6: Operator Render and Outputs Workflow (5 tasks, heavy)

Phase 4 — Representative production proof (Section 7 · medium · 5 tasks)
  · Section 7: Representative Sample, Documentation, and Final Gates (5 tasks, medium)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; durable contracts and persistence form a stable seam before production analyzers and review decisions exercise them.
- Phase 2 → Phase 3: Weak cohesion; domain quality evidence can be verified through scriptable boundaries before startup, routes, and React consume it.
- Phase 3 → Phase 4: Weak cohesion; the integrated operator workflow is the prerequisite for a meaningful sample acceptance run and final audit.

Why not an even split:
- Contracts belong with their persistence lifecycle, analyzers belong with the evidence/decision model they produce, and backend composition belongs with its frontend consumer; splitting those pairs would create handoffs inside unstable interfaces while the final sample is a clean integration gate.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration
> obligations, and links to project-level PIL records.

#### ICL-1: Operator render-package lifecycle must be reachable through the local shell

Status: Open
Project row: PIL-17
Source: Issue 14 confirmed ownership split and dependency-surface audit
Needed by: —
Required closure:
- Construct default-startup handoff/package workflow dependencies and route package request, external invocation guidance, result import/rerun recovery, manifest-owned preview, and exact package approval through the existing domain services.
- Preserve command-level operations, partial readable state, prior active package evidence, and the boundary that the application does not launch an AI agent.
Verification:
- Tasks 5.1–5.6, 6.1–6.2, 6.5, and 7.5 facade/startup/route/frontend/command tests plus final public-surface audit.

#### ICL-2: Quality reports and human decisions must close the honest candidate-classification gap

Status: Open
Project row: PIL-18
Source: Issue 14 acceptance evidence and complete-local-render-runtime planned deferral
Needed by: —
Required closure:
- Implement exact-input-bound automated audiovisual/caption/traceability assessment, immutable reports and representative frames, current/stale classification, and explicit exact-hash human publish decisions.
- Keep technical outputs recoverable after quality failure and prove neither backend nor UI overstates review or publish readiness.
Verification:
- Tasks 1.1–4.5, 5.4–5.6, 6.3–6.5, and 7.3–7.5 deterministic/restart/route/UI/sample tests, documentation, and final audit.

#### ICL-3: Local quality analyzer capabilities must be production-constructed and actionable

Status: Open
Project row: PIL-19
Source: External dependency and configuration audit
Needed by: —
Required closure:
- Implement and inject production FFmpeg/FFprobe capability checks and analyzers for probe, black/frozen spans, loudness/peak, and deterministic frames with safe typed failure behavior.
- Document fresh-machine prerequisites and sample use in a README-linked guide; introduce no undocumented env var, credential, provider, binary, or silent fallback.
Verification:
- Tasks 3.1–3.6, 5.3–5.5, and 7.3–7.5 adapter/startup/error-path tests, setup documentation inspection, sample gate, and external-config audit.

#### ICL-4: Representative sample must prove the public production workflow

Status: Open
Project row: PIL-20
Source: Issue 14 sample acceptance evidence and dependency-surface audit
Needed by: —
Required closure:
- Pin current Path of Exile sample inputs and scene roles, then expose one scriptable and frontend workflow through production handoff, package, approval, renderer, quality, evidence, and review boundaries.
- Prove deterministic contract coverage on every run and an opt-in real 20–30 second MP4/report/frame path with explicit prerequisite and drift recovery.
Verification:
- Tasks 5.6, 6.5, and 7.1–7.5 backend/frontend lifecycle, deterministic sample, opt-in real render/assessment, documentation, and final public-boundary audit.

#### ICL-5: Package-specific handoff UI must not silently claim the deferred editorial handoff workflow

Status: Open
Project row: PIL-6
Source: Agent-skill-handoff dependency-surface audit and existing named deferral
Needed by: —
Required closure:
- Scope new default-startup and shell operations to the canonical `render-package` request/import/rerun contract while preserving manual editorial artifact import and the explicitly deferred research/script/storyboard agent-handoff UI.
- Keep PIL-6 Deferred to its named `wire-agent-handoff-local-shell` owner unless that full editorial workflow is separately implemented and verified.
Verification:
- Tasks 5.2–5.5, 6.1–6.2, 6.5, and 7.5 task-kind routing, existing editorial-shell regression, honest UI boundary, and dependency/public-surface audit.

#### ICL-6: Producer skill and package lifecycle must expose structured quality-review declarations

Status: Open
Project row: PIL-14
Source: Render-package dependency-surface audit after quality design
Needed by: —
Required closure:
- Extend the package validator/public read model and repo-versioned `video-render-package` producer with canonical caption regions, representative timestamps, scene/visual-requirement roles, expected evidence, and attribution identities.
- Preserve legacy package technical rendering while quality assessment blocks with exact regeneration guidance; verify deterministic finalization and unchanged package lifecycle safety.
Verification:
- Tasks 1.3–1.4, 5.2, 7.1–7.3, and 7.5 package/producer fixture tests, representative lifecycle, sample package, strict validation, and dependency/public-surface audit.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Quality Contracts, Policy, and Fixtures

- [ ] 1.1 Add deterministic fixtures for technical-output identity, current/stale package evidence, v1 policy thresholds, analyzer measurements, findings, representative frames, attribution, reports, baselines, and human decisions.
- [ ] 1.2 Define and root-export layout-free quality policy, assessment lifecycle, report, evidence-member, candidate-classification, baseline, review-decision, repository, analyzer, and service contracts with schema validation.
- [ ] 1.3 Extend `video-render-package.v1` validation and public reads with canonical quality-review caption regions, representative timestamps, scene/visual roles, expected evidence, attribution identities, and legacy technical-render/regeneration behavior.
- [ ] 1.4 Update the repo-versioned `video-render-package` producer references/finalizer/eval fixtures to emit deterministic structured quality-review declarations without weakening member closure, idempotency, or previous-valid preservation.
- [ ] 1.5 Freeze `publish-candidate-quality-policy.v1` defaults and add table-driven tests for duration, stream, resolution/FPS, black/frozen span, caption coverage/safe-area/reading-speed, loudness/peak, asset traceability, and rights-warning classification.
- [ ] 1.6 Extend durable renderer output discovery contracts and fixtures with stable output byte identity, attempt/package/upstream/inspection evidence, and downstream `not-assessed`/current/stale classification; add public serialization tests proving historical outputs remain backward-compatible without private paths.

## 2. Durable Assessment and Report Lifecycle

- [ ] 2.1 Add repository RED tests for queued/running/succeeded/failed/interrupted assessments, immutable report versions, atomic active publication, append-only diagnostics, review history, corruption recovery, and restart reads.
- [ ] 2.2 Implement project-local quality evidence persistence with isolated assessment/report directories, atomic state/index writes, active-pointer-last publication, deterministic report hashing, and sanitized public results.
- [ ] 2.3 Implement exact technical-output/package/upstream/policy/attribution input revalidation before assessment and again before report publication, preserving the previous report on mismatch or failure.
- [ ] 2.4 Implement the quality service lifecycle with injected repository/scheduler/analyzers, prompt durable start, monotonic state, one active assessment per output identity, failure diagnostics, and safe interrupted-assessment reconciliation.
- [ ] 2.5 Add service and command tests for successful publication, blocking findings, analyzer failure, concurrent evidence change, duplicate start, restart recovery, prior-report preservation, and private-layout hiding.

## 3. Production Media Analysis Adapters

- [ ] 3.1 Add captured-output parser fixtures and RED tests for FFprobe stream/duration/resolution/FPS metadata plus FFmpeg blackdetect, freezedetect, and EBU R128 loudness/peak output across supported version variations.
- [ ] 3.2 Implement production FFprobe/FFmpeg analyzer adapters using the existing safe process boundary, timeout/cancellation/log capture, detected tool metadata, and typed missing-binary/filter/parse recovery.
- [ ] 3.3 Implement caption coverage, reading-speed, and structured safe-area analysis against current package/timeline cue and layout evidence, returning `unverifiable-caption-layout` rather than inferred success when placement evidence is absent.
- [ ] 3.4 Implement asset/member traceability and attribution analysis from the package, materialization ledger, and asset registry while retaining rights-sensitive warnings without legal conclusions.
- [ ] 3.5 Add integrated policy evaluation tests proving all required checks and effective thresholds enter the report, blocking findings prevent review candidacy, and non-blocking warnings remain visible.
- [ ] 3.6 Compose the production analyzers from repository-pinned/local FFmpeg and FFprobe diagnostics and verify clean-machine failures contain actionable setup guidance without new credentials or environment configuration.

## 4. Representative Evidence and Human Decisions

- [ ] 4.1 Add RED tests for deterministic timeline-relative frame timestamps, scene/visual-requirement linkage, PNG validation, frame identity hashing, missing/black/wrong-size failures, and review-required hash changes.
- [ ] 4.2 Implement deterministic representative-frame extraction and report membership through the production process/file boundaries without mutating the technical output or render package.
- [ ] 4.3 Implement versioned baseline comparison and explicit successor acceptance with prior-baseline linkage, exact frame/report identity checks, reviewer metadata, timestamp, and notes.
- [ ] 4.4 Implement automated `review-candidate` classification and exact-hash-bound accept/reject/request-changes decisions requiring narration, caption, visual-intention, frame, attribution, and warning-disposition checklist entries.
- [ ] 4.5 Add stale/concurrent-decision, rights-warning disposition, rejection recovery, baseline-history, and restart tests proving only a current passing report plus explicit human acceptance becomes `publish-candidate`.

## 5. Production Workflow Composition and Backend Routes

- [ ] 5.1 Add production workflow facade contract tests for independent package-handoff, package preview/readiness, package approval, technical-render, quality-report, frame, and review resources with available/blocked/empty/unavailable state.
- [ ] 5.2 Implement the facade by delegating request creation/status/import/rerun to agent handoff, preview/readiness to render package, exact approval to approval workflow, execution to renderer, and assessment/review to quality services without duplicating domain validation.
- [ ] 5.3 Construct and inject production agent-handoff, package-workflow, renderer, quality repository/analyzers/service, and workflow facade dependencies in default local startup while retaining explicit typed absence for focused shells.
- [ ] 5.4 Extend shared shell/client DTOs with production-workflow resources and exact-identity mutation bodies, then add typed routes for aggregate reads, request/import/rerun, package approval, assessment, frames/baselines, publish decisions, and sample execution.
- [ ] 5.5 Add route integration tests for valid mutations, stale identity conflicts, failed-import prior-package preservation, partial-resource reads, safe diagnostics, missing optional dependencies, and root command/service reachability.
- [ ] 5.6 Add end-to-end backend lifecycle coverage from current upstream inputs through package request/import/approval, technical render discovery, assessment, representative evidence, and accepted/rejected publish review using deterministic injected boundaries.

## 6. Operator Render and Outputs Workflow

- [ ] 6.1 Add frontend RED tests for package request/external invocation, task status/import, exact rerun recovery, manifest preview, warnings/attribution, and current-package approval with pending, conflict, and partial-state behavior.
- [ ] 6.2 Implement the Render tab package workflow as guided request → external authoring → import/recover → preview → approve controls driven only by aggregate backend state and exact displayed identities.
- [ ] 6.3 Add frontend RED tests for technical/review/publish labels, assessment progress/failure, measurements/findings, representative thumbnails, baseline review, human checklist/warning disposition, stale evidence, and prior-history display.
- [ ] 6.4 Implement Render/Outputs assessment and review surfaces with honest strongest-current classification, current report/tool/attribution evidence, explicit baseline and publish decisions, typed recovery, preserved readable siblings, and expandable raw diagnostics.
- [ ] 6.5 Add frontend/backend smoke coverage proving the full sample and normal-project action sequence, polling cleanup, replacement-package conflicts, failed quality recovery, prior technical output preservation, no raw transport JSON, and no in-app claim that Codex is running.

## 7. Representative Sample, Documentation, and Final Gates

- [ ] 7.1 Define and validate the pinned 20–30 second Path of Exile sample profile/package inputs with 2–3 scenes covering kinetic typography, a generated diagram/timeline, and approved frozen media plus traceable attribution.
- [ ] 7.2 Add a root scriptable sample command that uses the production request/import/approval/render/assessment boundaries, preserves generated MP4/report/frame artifacts in the project, and reports exact prerequisite or drift recovery.
- [ ] 7.3 Add mandatory deterministic sample-contract tests and an opt-in real local sample gate proving audio/video/duration integrity, machine quality checks, reviewable representative frames, readable captions, intelligible-review checklist availability, and traceable assets.
- [ ] 7.4 Document operator workflow, clean-machine analyzer prerequisites, v1 thresholds, candidate terminology, sample command/frontend path, report interpretation, baseline update procedure, warning/legal boundary, and rollback/history behavior; update Issue 14 status only after verified implementation.
- [ ] 7.5 Run focused quality/package/renderer/shell suites, the opt-in representative sample where tools are available, the full test/build/lint gates, strict OpenSpec validation, public/dependency-surface audit, external-config audit, and integration-ledger closure review.
