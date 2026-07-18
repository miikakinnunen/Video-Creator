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

Status: In progress
Project row: PIL-17
Source: Issue 14 confirmed ownership split and dependency-surface audit
Needed by: —
Required closure:
- Construct default-startup handoff/package workflow dependencies and route package request, external invocation guidance, result import/rerun recovery, manifest-owned preview, and exact package approval through the existing domain services.
- Preserve command-level operations, partial readable state, prior active package evidence, and the boundary that the application does not launch an AI agent.
Verification:
- Tasks 5.1–5.6, 6.1–6.2, 6.5, and 7.5 facade/startup/route/frontend/command tests plus final public-surface audit.
- Task 5.1 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality` passed twice consecutively at 22 files / 94 tests, followed by `npm run build && git diff --check`. The root-public read-only facade preserves independent handoff, package, approval, technical-render, report, frame, and review resources across available/blocked/empty/unavailable state. Complete mutation delegation remains Task 5.2 and default-startup reachability remains Task 5.3.
- Task 5.2 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 22 files / 96 tests. Exact package request/status/import/rerun, package approval, render start, quality assessment, baseline acceptance, and publish-review inputs delegate unchanged to their owning services; missing focused-shell dependencies return typed unavailability. Default-startup reachability remains Task 5.3.
- Task 5.3 runtime evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/17_complete-local-render-runtime/backend-render-runtime.test.ts && npm run build && git diff --check` passed 24 files / 99 tests. Default startup constructs package-specific handoff, render-package, renderer, durable quality repository/exact-input guard/analyzers/service, and workflow facade boundaries; a real facade request/status round trip is reachable, while `productionWorkflow: null` preserves focused-shell absence.
- Task 5.4 route evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/server.test.ts tests/13_production-narration-timeline/narration-stage-contract.test.ts && npm run build && git diff --check` passed 26 files / 115 tests. Shared DTO/client contracts and typed aggregate, request/status/import/rerun, approval, render, assessment, frame, baseline, and review routes delegate exact identities; missing workflow dependencies remain 200-level typed unavailable resources.
- Task 5.5 integration evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/server.test.ts tests/17_complete-local-render-runtime/backend-render-runtime.test.ts && npm run build && git diff --check` passed 26 files / 113 tests. Stale package approval and failed import preserve typed domain results and prior package/output/frame/review siblings; thrown private diagnostics are sanitized with accurate temporary-unavailability wording; focused-shell and default-root reachability remain verified.
- Task 5.6 lifecycle evidence: the same route/runtime gate passed 27 files / 114 tests with a clean build and diff check. A real facade and Fastify route family traverse deterministic injected package request/import/approval, technical-output discovery, assessment, representative-frame read, baseline acceptance, accepted publish promotion, rejected recovery, and ordered review history. Frontend reachability remains Section 6.
- Task 5.4 corrective contract evidence: frontend preparation exposed that the aggregate accepted complete caller-authored package requests but did not supply the canonical current-project request required by Task 6.2's backend-driven UI. Public RED failed 1 file / 3 tests. The backend now derives the exact registered production-timeline input and canonical manifest/report outputs, exposes available/blocked/unavailable `packageRequest` state independently, and injects the builder in default startup. `npm test -- tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts` passed 3 files / 10 tests and `npm run build` passed. Existing complete-request submission remains backward-compatible; frontend reachability remains Tasks 6.1–6.2.
- Task 6.1 public RED evidence: `npm test -- tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx` reaches the rendered Render tab and fails 3/3 behavior cases because backend-prepared request/external-authoring, task/import/rerun, preview/warning/attribution, exact approval, pending/conflict, and partial-state controls are absent. `npm run build` and `git diff --check` pass for the test artifact. Task 6.2 owns GREEN implementation, so ICL-1 remains In progress.
- Task 6.2 runtime evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx && npm run build && git diff --check` passed 28 files / 135 tests with a clean TypeScript build and diff check. The Render tab loads the independent production aggregate alongside existing renderer state, submits the backend-prepared request unchanged, exposes external authoring/import/rerun guidance, preserves preview/warnings/attribution across pending and conflict state, and approves only the exact current ready package identity. PIL-17/ICL-1 remains In progress for Task 6.5 smoke and the final public-surface audit.
- Task 6.5 smoke evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx tests/08_local-frontend-backend-shell/server.test.ts tests/17_complete-local-render-runtime/backend-render-runtime.test.ts` passed 32 files / 150 tests, followed by a clean TypeScript build and diff check. The normal-project UI delegates Start render to the production route when the aggregate is present, retains legacy focused-shell behavior otherwise, preserves prior output through typed quality failure, hides private transport fields, and stops polling after terminal state and unmount. The deterministic backend lifecycle supplies the same public-boundary package/approval/render/quality/review sequence reserved for the representative sample. PIL-17/ICL-1 remains In progress only for the final public-surface audit.

#### ICL-2: Quality reports and human decisions must close the honest candidate-classification gap

Status: In progress
Project row: PIL-18
Source: Issue 14 acceptance evidence and complete-local-render-runtime planned deferral
Needed by: —
Required closure:
- Implement exact-input-bound automated audiovisual/caption/traceability assessment, immutable reports and representative frames, current/stale classification, and explicit exact-hash human publish decisions.
- Keep technical outputs recoverable after quality failure and prove neither backend nor UI overstates review or publish readiness.
Verification:
- Tasks 1.1–4.5, 5.4–5.6, 6.3–6.5, and 7.3–7.5 deterministic/restart/route/UI/sample tests, documentation, and final audit.
- Tasks 2.1–2.2 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 7 files / 42 tests with durable lifecycle, immutable deterministic reports, active-pointer-last failure preservation, append-only diagnostics/review history, restart reads, and sanitized corruption recovery.
- Task 2.3 boundary evidence: the same focused gate passed 8 files / 44 tests after exact technical-output, package, upstream, policy, and attribution input revalidation was composed before assessment creation and report publication; stale/blocked inputs preserve the prior active report.
- Task 2.4 boundary evidence: the focused gate passed 9 files / 47 tests after the injected service proved prompt durable queueing, duplicate suppression, monotonic scheduled execution, successful report publication, durable analyzer failure diagnostics, and safe restart interruption/reconciliation.
- Task 2.5 boundary evidence: the focused gate passed 10 files / 52 tests after command routing and consolidated success, blocking-finding, analyzer-failure, concurrent-evidence-change, duplicate, restart, prior-report-preservation, private-layout-hiding, missing-project, and malformed-assessment coverage.
- Phase 1 gate: `npm test && npm run build && git diff --check` passed 201 test files / 665 tests with 1 opt-in real-render smoke skipped; TypeScript build and diff check were clean. The dependency audit found no declared blocker and the external-configuration audit found no new env var, credential, binary, port, provider, or feature flag.
- Task 3.3 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 13 files / 70 tests after the approved artifact update froze normalized 5% caption safe-area insets in the v1 policy. The root-public structured analyzer now measures exact cue coverage/reading speed/layout, returns cue/scene findings, and blocks missing placement as `unverifiable-caption-layout`; production package/timeline input composition remains Task 5.3.
- Task 3.4 boundary evidence: the same focused gate passed 14 files / 72 tests after adding injected package/member/materialization/registry traceability analysis, exact attribution evidence, blocking missing/hash/registry findings, and non-blocking `rights-review-required` warnings without legal conclusions; report aggregation remains Task 3.5 and production readers remain Task 5.3.
- Task 3.5 boundary evidence: the focused gate passed 15 files / 74 tests after a composed policy analyzer normalized all media/caption/traceability evidence into the 12 required v1 checks, retained effective thresholds and attribution in the report, blocked policy failures, preserved non-blocking rights warnings, and kept candidate classification at `technical-render` until representative-frame ownership in Task 4.4.
- Task 4.1 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 17 files / 83 tests after root-public deterministic review-point planning, PNG dimension/identity inspection, scene/visual linkage, typed missing/unreadable/black/wrong-size findings, and review-required hash-change classification. Production process/file extraction and report persistence remain Task 4.2; startup reachability remains Task 5.3.
- Task 4.2 boundary evidence: the focused gate passed 18 files / 84 tests after an injected production representative-frame analyzer used bounded FFmpeg extraction/black validation and owned temporary cleanup, persisted immutable PNG bytes plus layout-free metadata before active report publication, and assembled exact frame membership without mutating the technical output or render package. Default startup reachability remains Task 5.3.
- Task 4.3 boundary evidence: the focused gate passed 19 files / 85 tests after an exact-current baseline acceptance operation verified report/output/frame identities, computed deterministic immutable baseline hashes, published the active pointer last, required explicit prior-baseline linkage for successors, retained reviewer/timestamp/notes, rejected stale submissions, and restored complete lineage after restart. The Phase 2 design sweep additionally verified semantic scene/visual/role fields and public matched/added/missing/changed comparison with review-required hash drift.
- Task 4.4 boundary evidence: the focused gate passed 20 files / 90 tests after reports advanced to `review-candidate` only when all 12 v1 policy checks plus representative frames passed, and exact-current accepted/rejected/request-changes operations verified report/output/baseline/frame evidence, complete acceptance checklist, and every warning disposition. Immutable deterministic accepted decisions alone return `publish-candidate`; other decisions preserve `review-candidate` honestly.
- Task 4.5 boundary evidence: the focused gate passed 21 files / 91 tests after restart-safe strongest-current classification proved accepted decisions become `publish-candidate` only while report, output, inputs, frames, and active baseline remain exact. Baseline successors stale prior decisions, rejection preserves evidence with regeneration recovery, rights warnings require disposition, history survives restart, and concurrent evidence changes reject submissions.
- Phase 2 gate: `npm test && npm run build && git diff --check` passed 212 test files / 704 tests with 1 opt-in real-render smoke skipped; TypeScript build and diff check were clean. The dependency-surface audit found no declared blocker. The external-configuration audit confirmed bounded FFmpeg/FFprobe failures remain actionable, temporary frame workspaces are always cleaned, no new env var/credential/port/provider/feature flag was introduced, and startup/documentation remain explicitly owned by Tasks 5.3 and 7.4. PIL-18/ICL-2 remains In progress for route/UI reachability; no runtime-complete claim is made.
- Task 5.2 boundary evidence: the 22-file / 96-test focused gate and build passed with exact-output assessment, baseline, and review mutation delegation plus unchanged typed domain results. Route/UI reachability remains Tasks 5.4–6.5, so ICL-2 stays In progress.
- Task 5.3 runtime evidence: default startup now constructs durable quality persistence, current-input revalidation, FFmpeg/FFprobe media/frame analysis, caption, traceability, policy, scheduler, service, and facade injection from production package/timeline/materialization/asset/output boundaries. The 24-file / 99-test combined gate and build passed; HTTP/UI reachability remains Tasks 5.4–6.5.
- Task 5.4 route evidence: the 26-file / 115-test route/client gate and build passed with typed assessment/report/frame/baseline/review resources and exact output/report/frame/baseline identity bodies. Backend route reachability is implemented; honest frontend presentation remains Tasks 6.3–6.5.
- Task 5.5 integration evidence: the 26-file / 113-test route/runtime gate passed stale identity, failed-import preservation, partial resource, private-diagnostic sanitization, optional-dependency, and default startup cases. PIL-18/ICL-2 remains In progress for end-to-end lifecycle and frontend presentation.
- Task 5.6 lifecycle evidence: the 27-file / 114-test route/runtime gate proves the public backend advances only from technical render to review candidate after assessment/evidence, and to publish candidate only after accepted baseline-bound review; rejection returns review-candidate recovery and preserves decision history. ICL-2 remains In progress for honest frontend presentation.
- Task 6.3 public RED evidence: `npm test -- tests/18_surface-production-workflow-and-quality/production-workflow-quality.frontend.test.tsx` reaches the rendered Render tab and fails 3/3 behavior cases because strongest-current classification, assessment progress/failure, report/tool/attribution/frame evidence, stale state, baseline/review controls, warning disposition, and decision history are absent. `npm run build` passes for the test artifact. Task 6.4 owns GREEN implementation, so PIL-18/ICL-2 remains In progress.
- Task 6.4 runtime evidence: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx && npm run build && git diff --check` passed 29 files / 138 tests with a clean TypeScript build and diff check. Render and Outputs preserve technical evidence while presenting strongest-current technical/review/publish and stale labels, assessment progress/failure, measurements/findings/tool/attribution evidence, fetched representative-frame thumbnails, exact baseline identities, complete human checklist/warning disposition, exact publish decisions, and durable prior history. PIL-18/ICL-2 remains In progress for Task 6.5 smoke and phase/final audit.
- Task 6.5 smoke evidence: the 32-file / 150-test frontend/backend gate and clean build prove production render delegation, terminal polling cleanup, sanitized typed quality failure, and prior technical-output preservation on the composed operator path. Existing replacement-package conflict and complete deterministic backend lifecycle coverage remain in the same gate. PIL-18/ICL-2 remains In progress for the Phase 3 gate and Tasks 7.3–7.5 sample/final proof.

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
- Task 3.1 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 11 files / 61 tests with root-public pure parsers for supported FFprobe metadata and FFmpeg blackdetect, freezedetect, and EBU R128 variations plus typed unsupported-output results; production invocation remains Task 3.2.
- Task 3.2 boundary evidence: the same focused gate passed 12 files / 67 tests after adding a shell-free bounded Node process executor and production media analyzer with timeout/cancellation, ordered log capture, detected tool/filter metadata, sanitized missing-binary/filter/parse failures, and no output mutation; startup construction and setup documentation remain Tasks 5.3 and 7.4.
- Task 3.6 boundary evidence: the focused gate passed 16 files / 77 tests after composing media, caption, traceability, and policy analyzers behind the existing FFmpeg/FFprobe diagnostics. Clean-machine missing-tool tests return exact install/PATH guidance before reading inputs or executing analysis; no env var, credential, provider, or silent fallback was introduced. Startup reachability remains Task 5.3 and discoverable documentation remains Task 7.4.
- Task 4.2 boundary evidence: `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` passed 18 files / 84 tests with bounded deterministic frame extraction, explicit FFmpeg version/filter evidence, actionable process failures, immutable frame storage, and guaranteed temporary cleanup. No new env var, credential, provider, or hosted dependency was introduced; startup and discoverable setup remain Tasks 5.3 and 7.4.
- Phase 2 external-configuration resweep: the 212-file / 704-test full gate and build passed with actionable FFmpeg/FFprobe absence/failure behavior and owned temporary cleanup. ICL-3 remains Open because default startup registration and discoverable setup are still Tasks 5.3 and 7.4.
- Task 5.1 verification stabilization: repeated focused-suite failures exposed process results being published before captured stdout/stderr had both ended under parallel load. The public process boundary now waits for both streams after process close; the 22-file / 94-test suite passed twice consecutively with timeout/cancellation behavior retained. ICL-3 stays Open for startup registration and documentation.
- Task 5.3 runtime evidence: the production quality runtime is constructed in default startup from existing renderer FFmpeg/FFprobe capability checks, bounded process execution, exact project-local input readers, and owned representative-frame cleanup. Focused shells remain explicitly unavailable. ICL-3 stays Open solely for Task 7.4 discoverable clean-machine setup documentation and the final audit.
- Phase 3 external-configuration audit: the operator UI adds no env var, credential, provider, port, feature flag, hosted service, or new local binary. It consumes the existing typed production aggregate/client and browser-native image/data APIs; missing production workflow dependencies remain actionable typed unavailable state. Existing FFmpeg/FFprobe setup documentation is still incomplete, so ICL-3 remains Open for Tasks 7.4–7.5.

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
- Task 5.4 boundary evidence: the representative sample route is registered but returns explicit `representative-sample-unavailable` until Phase 4 supplies the production sample orchestrator. No parallel demo renderer or false success is exposed.
- Task 5.6 boundary evidence: deterministic lifecycle coverage now exercises the same public handoff/package/approval/render/quality/evidence/review facade and routes intended for the representative sample. ICL-4 remains Open because the pinned Path of Exile sample contract and real opt-in media path are owned by Section 7.
- Task 6.5 boundary evidence: the composed frontend smoke exercises ordinary-project production render and quality recovery through the same typed client boundary, while the backend lifecycle gate supplies package/import/approval/render/assessment/evidence/review sequencing. The sample endpoint remains honestly unavailable; ICL-4 stays Open for the pinned profile, root sample command, and opt-in real media proof in Section 7.
- Task 7.1 boundary evidence: the dedicated `Projects/path-of-exile-2-representative-sample/` profile preserves the full-length project's canonical timeline and pins 24.8 seconds, three required scene roles, review points, exact upstream identities, and one approved project-authored SVG with content hash and attribution. Public RED failed 1 file / 7 tests before the root contract existed; GREEN passed 1 file / 8 tests including the committed project evidence, and the focused quality/build/diff gate passed 30 files / 122 tests. The sample project remains explicitly blocked with `sample-package-inputs-pending`, so ICL-4 stays Open for Task 7.2 production orchestration and Task 7.3 real-media proof.
- Task 7.2 boundary/runtime-entry evidence: `runRepresentativeSampleCommand` sequences exact returned identities through the existing production facade and owns no domain validation or persistence. Public RED failed 1 file / 2 tests; GREEN passed both success sequencing and pre-mutation prerequisite recovery. `npm run sample:production -- --maximum-polls 1` reached real default startup and returned `production-timeline-missing` at `package-request`; the focused gate passed 31 files / 124 tests with build/diff clean. ICL-4 stays Open because Task 7.3 owns current sample inputs and opt-in real MP4/report/frame execution.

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
- Task 5.2 boundary evidence: the root-public facade exposes only the `render-package` request contract and delegates to the existing handoff service; it adds no research/script/storyboard agent-launch or editorial-handoff behavior. PIL-6 remains Deferred to `wire-agent-handoff-local-shell`.
- Task 5.4 corrective contract evidence: backend-owned request preparation is limited to the canonical `render-package` task and returns data for an external `video-render-package` invocation; it neither launches an agent nor prepares the deferred research/script/storyboard handoff. The focused 3-file / 10-test request/startup/route gate and build passed, so PIL-6 remains validly Deferred.
- Task 6.1 public RED evidence: the frontend specification requires explicit external-authoring wording and asserts that no `Codex is running` claim appears while exercising package request/import/rerun controls. GREEN remains Task 6.2; ICL-5 stays Open until the implemented UI and Task 6.5 smoke prove the boundary.
- Task 6.2 runtime evidence: the same 28-file / 135-test gate proves the package UI says authoring is external, explicitly states the application does not run Codex, and limits request construction/import/rerun controls to the `render-package` aggregate. Existing focused-shell render behavior remains readable under typed production-workflow absence. ICL-5 stays Open for Task 6.5 and final dependency/public-surface audit.
- Task 6.5 smoke evidence: the frontend explicitly states that authoring is external and the application does not run or supervise Codex, asserts no `Codex is running` claim, and delegates only production render/quality actions when the production aggregate exists. PIL-6 remains Deferred and ICL-5 stays Open solely for Task 7.5's final dependency/public-surface audit.

#### ICL-6: Producer skill and package lifecycle must expose structured quality-review declarations

Status: In progress
Project row: PIL-14
Source: Render-package dependency-surface audit after quality design
Needed by: —
Required closure:
- Extend the package validator/public read model and repo-versioned `video-render-package` producer with canonical caption regions, representative timestamps, scene/visual-requirement roles, expected evidence, and attribution identities.
- Preserve legacy package technical rendering while quality assessment blocks with exact regeneration guidance; verify deterministic finalization and unchanged package lifecycle safety.
Verification:
- Tasks 1.3–1.4, 5.2, 7.1–7.3, and 7.5 package/producer fixture tests, representative lifecycle, sample package, strict validation, and dependency/public-surface audit.
- Task 7.1 package-contract evidence: `representative-sample-profile.v1` validates exact package upstream identities, scene/visual roles, review timestamps, frozen member/registry byte identity, explicit approval, and attribution while returning typed duration/role/input/asset drift. The 30-file / 122-test focused gate and build passed. ICL-6 remains In progress for sample package authoring/import and final producer audit in Tasks 7.2–7.5.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Quality Contracts, Policy, and Fixtures

- [x] 1.1 Add deterministic fixtures for technical-output identity, current/stale package evidence, v1 policy thresholds, analyzer measurements, findings, representative frames, attribution, reports, baselines, and human decisions.
- [x] 1.2 Define and root-export layout-free quality policy, assessment lifecycle, report, evidence-member, candidate-classification, baseline, review-decision, repository, analyzer, and service contracts with schema validation.
- [x] 1.3 Extend `video-render-package.v1` validation and public reads with canonical quality-review caption regions, representative timestamps, scene/visual roles, expected evidence, attribution identities, and legacy technical-render/regeneration behavior.
- [x] 1.4 Update the repo-versioned `video-render-package` producer references/finalizer/eval fixtures to emit deterministic structured quality-review declarations without weakening member closure, idempotency, or previous-valid preservation.
- [x] 1.5 Freeze `publish-candidate-quality-policy.v1` defaults and add table-driven tests for duration, stream, resolution/FPS, black/frozen span, caption coverage/safe-area/reading-speed, loudness/peak, asset traceability, and rights-warning classification.
- [x] 1.6 Extend durable renderer output discovery contracts and fixtures with stable output byte identity, attempt/package/upstream/inspection evidence, and downstream `not-assessed`/current/stale classification; add public serialization tests proving historical outputs remain backward-compatible without private paths.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff because Section 2 contains five heavy persistence/concurrency/service tasks after six completed contract cycles in a substantially loaded session · user chose: handoff
**Boundary assessment:** No platform context meter was available; the session loaded the complete proposal/design/spec set, producer-skill contract/recovery/evaluation references, package/renderer persistence surfaces, six task cycles, and ledger protocols. Section 2 requires repository RED across atomic publication, corruption/restart recovery, exact double revalidation, scheduling, concurrency, and command/service integration. Handoff recovery is strong because the approved contracts, thresholds, public surfaces, task order, exact verification, and ledger ownership are durable in code and artifacts; reorientation cost is lower than continuing under accumulated context load.
**Progress:** 6/38 · Phase 1: 6/11
**Completed section:** Section 1 — Quality Contracts, Policy, and Fixtures
**Next section:** Section 2 — Durable Assessment and Report Lifecycle
**Last completed task:** 1.6 — Durable renderer output quality-input evidence and downstream classification
**Next task:** 2.1 — Repository RED tests for lifecycle, immutable reports, atomic publication, diagnostics, review history, corruption recovery, and restart reads
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Focused verification:**
- `npm test -- tests/15_render-package-handoff-lifecycle tests/16_video-render-package-skill tests/17_complete-local-render-runtime tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` → 45 test files / 180 tests passed; 1 opt-in real-render smoke skipped; TypeScript build and diff check clean

**RED/GREEN evidence since previous handoff:**
- 1.1: non-RED mechanical fixture task; focused fixture specification passed 1 file / 2 tests.
- 1.2: RED root quality exports were undefined and validators absent (5 failures); GREEN quality contracts/fixtures passed 2 files / 7 tests and build.
- 1.3: RED package quality declarations were ignored and public availability absent (8 failures); GREEN package validation/readiness passed 3 files / 20 tests and build.
- 1.4: RED producer finalizer accepted a draft without `qualityReview` (1 failure); GREEN finalizer, producer references, and four eval cases passed 3 files / 11 tests and build.
- 1.5: RED frozen policy/evaluator exports were absent (17 failures); GREEN policy/contracts/fixtures passed 3 files / 24 tests and build.
- 1.6: RED discovery omitted attempt/package/upstream/inspection and quality currency (3 failures); GREEN discovery/promotion/fixture coverage passed 4 files / 12 tests and build, followed by the full Section 1 focused gate above.

**Changed public surfaces and carried decisions:**
- `src/quality/index.ts`: root-public v1 policy/report/baseline/review schemas, assessment lifecycle, evidence, repository/analyzer/scheduler/service boundaries, and field-specific validators; persistence layout remains private and unimplemented.
- `src/quality/policy.ts`: immutable approved v1 defaults and pure policy evaluation; duration ±0.25s, black ≤0.25s, frozen ≤1.5s, caption coverage 1.0, reading speed ≤20 chars/s, loudness −18..−14 LUFS, peak ≤−1 dBTP, exact resolution/FPS, required streams/traceability, rights warnings non-blocking.
- `src/render-package/index.ts`, `render-package-manifest.ts`, and `render-package-readiness.ts`: optional legacy-compatible `qualityReview` contract with normalized caption regions, scene/visual roles, review points, expected member evidence, and attribution identities; production readiness derivation always returns available/unavailable quality evidence with regeneration guidance.
- `.codex/skills/video-render-package/`: new producer drafts must author `qualityReview`; finalization retains member closure, semantic idempotency/successors, and previous-valid preservation; legacy imported packages remain technically renderable.
- `src/render/index.ts`, `durable-render-output-discovery.ts`, `production-render-output-promoter.ts`, and `storyboard-renderer-service.ts`: promoted outputs carry SHA-256/byte size; discovery adds layout-free attempt/package/upstream/inspection evidence and defaults historical/current output to `technical-render` + `not-assessed`; optional quality reader owns current/stale evidence.
- `src/index.ts`: root exports the quality module and new package/render evidence types.

**Required artifacts and evidence:**
- `openspec/changes/surface-production-workflow-and-quality/{proposal.md,design.md,tasks.md}` and `specs/publish-candidate-quality/spec.md`: Section 2 lifecycle, atomicity, and preservation requirements.
- `src/quality/index.ts` and `src/quality/policy.ts`: approved public seams and persisted v1 shapes that the repository must implement without widening silently.
- `tests/18_surface-production-workflow-and-quality/fixtures/quality-fixtures.ts`: deterministic assessment/report/baseline/decision evidence for Task 2.1 RED.
- `src/render/project-local-render-attempt-repository.ts` and `src/render/render-attempt-repository.ts`: existing project-local atomic repository conventions to inspect, not copy blindly.
- `planning/integration-ledger.md` and this change-local ledger: cross-check PIL-14/PIL-18 and ICL-6/ICL-2 before implementation.

**Integration ledger state:** Project index: 14 Closed, 1 Deferred, 2 In progress, 3 Open. Change-local: 2 In progress, 4 Open. PIL-14/ICL-6 remain In progress; package/producer boundaries are implemented, but workflow/sample owners remain Tasks 5.2 and 7.1–7.5. PIL-18/ICL-2 remain In progress and are the direct Section 2 obligation. PIL-17, PIL-19, and PIL-20 remain Open for later phases. PIL-6 remains Deferred to named `wire-agent-handoff-local-shell` ownership and must not be claimed by package-specific work.
**Unresolved obligations:**
- Implement and verify the project-local quality evidence repository, immutable report versions, active-pointer-last publication, append-only diagnostics/review history, corruption recovery, and restart reads in Tasks 2.1–2.2.
- Implement exact input revalidation before analysis and publication, then service scheduling/concurrency/interruption behavior in Tasks 2.3–2.4.
- Complete service/command preservation and private-layout coverage in Task 2.5 before the Phase 1 gate.

**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-MID-PHASE-HANDOFF:1 -->

## 2. Durable Assessment and Report Lifecycle

- [x] 2.1 Add repository RED tests for queued/running/succeeded/failed/interrupted assessments, immutable report versions, atomic active publication, append-only diagnostics, review history, corruption recovery, and restart reads.
- [x] 2.2 Implement project-local quality evidence persistence with isolated assessment/report directories, atomic state/index writes, active-pointer-last publication, deterministic report hashing, and sanitized public results.
- [x] 2.3 Implement exact technical-output/package/upstream/policy/attribution input revalidation before assessment and again before report publication, preserving the previous report on mismatch or failure.
- [x] 2.4 Implement the quality service lifecycle with injected repository/scheduler/analyzers, prompt durable start, monotonic state, one active assessment per output identity, failure diagnostics, and safe interrupted-assessment reconciliation.
- [x] 2.5 Add service and command tests for successful publication, blocking findings, analyzer failure, concurrent evidence change, duplicate start, restart recovery, prior-report preservation, and private-layout hiding.

<!-- PHASE-HANDOFF:1 -->
### ↳ Phase 1 Handoff — Sections 1–2 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 665 tests passing · build clean · branch: surface-production-workflow-and-quality
**Build check:** `npm run build`
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Decisions carried forward:**
- `src/quality/index.ts`: `publish-candidate-quality-policy.v1`, `publish-candidate-quality-report.v1`, `publish-candidate-frame-baseline.v1`, and `publish-candidate-review-decision.v1` are the fixed v1 identities; assessment statuses are queued/running/succeeded/failed/interrupted and issue codes include stale-input/unavailable-input.
- `QualityPackageEvidence.attributionHash`: attribution currency is part of the exact assessment/report input identity alongside output, attempt, package, approval, and upstream hashes.
- `createProjectLocalQualityEvidenceRepository`: persistence layout, atomic replacement, immutable version storage, deterministic report hashing, append-only diagnostics, and active-pointer-last publication stay private behind `QualityEvidenceRepository`.
- `createRevalidatingQualityEvidenceRepository`: compose this decorator around the durable repository before service use so assessment creation and report publication both re-read exact current input evidence.
- `createPublishCandidateQualityService`: scheduler, analyzers, current-input reader, policy, clock, and ID creation remain injected; unowned queued/running work is reconciled as interrupted after restart.
- `src/quality/publish-candidate-quality-service.ts`: Phase 1 reports remain `technical-render`; Task 4.4 owns promotion to `review-candidate` after required automated and representative-frame evidence exists.
- `runQualityCommand`: the scriptable boundary accepts an injected quality service and exposes start/read/baseline/review operations without constructing startup dependencies or returning private paths.

**Patterns established:**
- Persist first, schedule second; mutate assessment state monotonically; preserve the prior active report on analyzer, revalidation, or publication failure; extend public reads with typed discriminants rather than raw filesystem/process errors.
- Production composition must use project-local repository → exact-input revalidation decorator → quality service; later analyzers return measurements/findings through `QualityAnalyzer` and do not own persistence or candidate publication.

**Approved contract sketches used by later phases:**
- `QualityAnalyzer.analyze({ assessment, policy })` returns completed measurements/findings or typed failed issues; production FFmpeg/FFprobe, caption, traceability, and frame adapters extend this injected seam.
- `QualityCurrentInputReader.readCurrent({ projectId, outputHash })` returns the complete current identity or typed blocked issues; later startup owns its production adapter.
- `QualityEvidenceRepository` owns durable assessment/report/baseline/decision history and sanitized recovery; `PublishCandidateQualityService` owns queue/worker orchestration; `runQualityCommand` owns scriptable delegation.

**Design divergence (if any):**
- design.md describes automated pass as producing `review-candidate`; Phase 1 deliberately persists successful reports as `technical-render` because representative-frame evidence is not implemented until Section 4. Task 4.4 must introduce the complete promotion rule rather than allowing partial analyzers to overstate candidacy.

**Next phase covers:** Sections 3–4 — Production Media Analysis Adapters; Representative Evidence and Human Decisions
**Focused checks for next phase:**
- `npm test -- tests/18_surface-production-workflow-and-quality && npm run build && git diff --check` — efficiently verifies the complete quality contract, persistence, revalidation, service, and new analyzer/decision behavior.
**Integration closure status:** Project index: 14 Closed, 1 Deferred, 2 In progress, 3 Open. Change-local: 2 In progress, 4 Open. PIL-18/ICL-2 remains In progress for measured/frame/human evidence and later route/UI/sample reachability. PIL-19/ICL-3 is Open and directly owned by Phase 2 analyzer capability work. PIL-14/ICL-6 remains In progress for later workflow/sample proof; PIL-17/ICL-1 and PIL-20/ICL-4 remain Open for Phases 3–4. PIL-6 remains Deferred to the named `wire-agent-handoff-local-shell` change and is not claimed here.
**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-PHASE-HANDOFF:1 -->

## 3. Production Media Analysis Adapters

- [x] 3.1 Add captured-output parser fixtures and RED tests for FFprobe stream/duration/resolution/FPS metadata plus FFmpeg blackdetect, freezedetect, and EBU R128 loudness/peak output across supported version variations.
- [x] 3.2 Implement production FFprobe/FFmpeg analyzer adapters using the existing safe process boundary, timeout/cancellation/log capture, detected tool metadata, and typed missing-binary/filter/parse recovery.
- [x] 3.3 Implement caption coverage, reading-speed, and structured safe-area analysis against current package/timeline cue and layout evidence, returning `unverifiable-caption-layout` rather than inferred success when placement evidence is absent.
- [x] 3.4 Implement asset/member traceability and attribution analysis from the package, materialization ledger, and asset registry while retaining rights-sensitive warnings without legal conclusions.
- [x] 3.5 Add integrated policy evaluation tests proving all required checks and effective thresholds enter the report, blocking findings prevent review candidacy, and non-blocking warnings remain visible.
- [x] 3.6 Compose the production analyzers from repository-pinned/local FFmpeg and FFprobe diagnostics and verify clean-machine failures contain actionable setup guidance without new credentials or environment configuration.

<!-- MID-PHASE-HANDOFF:2 -->
### ↳ Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 3 completed · recommendation: handoff because Section 4 contains five heavy frame-persistence, baseline-lineage, exact-hash decision, concurrency, and restart tasks after six completed analyzer cycles and one approved policy redesign · user chose: handoff
**Boundary assessment:** No platform context meter was available. The session loaded the complete proposal/design/current capability specs, apply/ledger/TDD/interface/failure/section protocols, quality/render/package/process surfaces, six RED–GREEN cycles, one material design decision, and repeated verification/ledger evidence. Section 4 requires deterministic frame timestamp selection, bounded FFmpeg/file persistence, PNG inspection/hashing, immutable report membership, versioned baseline successors, current-evidence review decisions, and restart/concurrency coverage across five tasks. Handoff recovery is strong because the approved 5% policy decision, analyzer contracts, exact test command/results, root exports, task state, and ledger ownership are durable in code and artifacts; reorientation cost is lower than continuing under accumulated context load.
**Progress:** 17/38 · Phase 2: 6/11
**Completed section:** Section 3 — Production Media Analysis Adapters
**Next section:** Section 4 — Representative Evidence and Human Decisions
**Last completed task:** 3.6 — Production analyzer composition and clean-machine diagnostics
**Next task:** 4.1 — RED tests for deterministic frame timestamps, scene/visual linkage, PNG validation/hashing, unusable-frame failures, and review-required changes
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Focused verification:**
- `npm test -- tests/18_surface-production-workflow-and-quality` → 16 files / 77 tests passed
- `npm run build` → TypeScript build clean
- `git diff --check` → clean

**RED/GREEN evidence since previous handoff:**
- 3.1: RED 9 parser cases failed because all four root-public parsers were absent; GREEN captured FFprobe/FFmpeg variation and typed unsupported-output coverage passed 9 tests, followed by the then-current 11-file / 61-test focused gate.
- 3.2: RED 6 adapter/process cases failed because production analyzer and bounded executor factories were absent; GREEN media analysis, tool/filter metadata, timeout/cancellation/log capture, sanitized recovery, and Node boundary tests passed, followed by 12 files / 67 tests and a clean corrected build.
- 3.3: RED 3 analyzer cases and the frozen-policy expectation failed because structured caption analysis and the approved safe-area field were absent; GREEN policy/schema plus coverage, reading-speed, safe-area, and `unverifiable-caption-layout` behavior passed, followed by 13 files / 70 tests.
- 3.4: RED 2 traceability cases failed because the analyzer was absent; GREEN exact member/materialization/registry attribution, blocking mismatch/missing findings, and rights-warning coverage passed, followed by 14 files / 72 tests.
- 3.5: RED 2 integrated cases failed because the policy composer was absent; GREEN all 12 v1 checks, effective thresholds, attribution report aggregation, blocking findings, and retained warnings passed, followed by 15 files / 74 tests.
- 3.6: RED 3 composition/clean-machine cases failed because the production composer was absent; GREEN existing FFmpeg/FFprobe diagnostics gate the complete analyzer graph with exact setup guidance, followed by the final 16-file / 77-test focused gate above.

**Changed public surfaces and carried decisions:**
- `openspec/changes/surface-production-workflow-and-quality/{design.md,specs/publish-candidate-quality/spec.md}` and `src/quality/{index.ts,policy.ts}`: explicit user approval froze `captionSafeAreaInsetsNormalized` at 5% on all edges for v1; a region must fit wholly inside it, reports retain the threshold, and a change requires a new policy version.
- `src/quality/media-output-parsers.ts`: root-public pure parsers normalize supported FFprobe metadata and FFmpeg blackdetect/freezedetect/EBU R128 output, returning typed unsupported output rather than partial evidence.
- `src/quality/production-media-quality-analyzer.ts`: shell-free bounded process execution owns timeout/cancellation and ordered logs; the media analyzer records detected tool/filter metadata and returns sanitized actionable failures without mutating output.
- `src/quality/structured-caption-quality-analyzer.ts`: injected exact-input caption analysis owns coverage, character-per-second speed, v1 safe-area checks, and blocking missing-layout behavior.
- `src/quality/asset-traceability-quality-analyzer.ts`: injected package/member/materialization/registry cross-checking returns exact attribution and retains rights-sensitive metadata as non-blocking review warnings without legal conclusions.
- `src/quality/policy-evaluating-quality-analyzer.ts`: composes raw evidence into the 12 required v1 policy measurements and deduplicated findings; representative frames still own final automated promotion.
- `src/quality/production-quality-analyzer.ts`: complete production analyzer composition is guarded by existing render-tool diagnostics; default startup registration remains Task 5.3 and clean-machine documentation remains Task 7.4.
- `src/quality/publish-candidate-quality-service.ts` and `QualityAnalyzerResult`: analyzer attribution now enters immutable report assembly; Phase 2 reports deliberately remain `technical-render` until Task 4.4 verifies complete representative-frame evidence.
- `src/index.ts`: all parser, process, analyzer, reader, and composer boundaries above are root-exported for later startup and route consumers.

**Required artifacts and evidence:**
- `openspec/changes/surface-production-workflow-and-quality/{proposal.md,design.md,tasks.md}` and `specs/publish-candidate-quality/spec.md`: Section 4 frame, baseline, exact-current review, and candidate-classification requirements plus the approved safe-area decision.
- `src/quality/{index.ts,publish-candidate-quality-service.ts,project-local-quality-evidence-repository.ts}`: fixed frame/baseline/decision schemas, current report assembly, and existing immutable/atomic persistence seams that Section 4 must extend without exposing private layout.
- `src/quality/{production-media-quality-analyzer.ts,policy-evaluating-quality-analyzer.ts,production-quality-analyzer.ts}`: bounded process conventions, complete policy evidence, and the boundary that representative-frame extraction must join.
- `src/render-package/index.ts`: canonical `qualityReview.reviewPoints` supply timestamp, scene, visual-requirement, role, expected-member, and attribution identities.
- `tests/18_surface-production-workflow-and-quality/fixtures/quality-fixtures.ts`: deterministic representative frame, baseline, report, and review-decision identities for Task 4.1 RED.
- `planning/integration-ledger.md` and this change-local ledger: cross-check PIL-18/ICL-2 and PIL-19/ICL-3 before frame/process work; PIL-14/ICL-6 remains carried to later sample proof.

**Integration ledger state:** Project index: 14 Closed, 1 Deferred, 2 In progress, 3 Open. Change-local: 2 In progress, 4 Open. PIL-18/ICL-2 remains In progress and directly owns Section 4 representative-frame, baseline, human-decision, and honest-candidacy work. PIL-19/ICL-3 remains Open: production analyzer boundaries and clean-machine failures are implemented, while Task 5.3 owns startup reachability and Task 7.4 owns discoverable setup documentation. PIL-14/ICL-6 remains In progress for later workflow/sample proof; PIL-17/ICL-1 and PIL-20/ICL-4 remain Open for Phases 3–4. PIL-6/ICL-5 remains Deferred to the named `wire-agent-handoff-local-shell` owner and is not claimed here.
**Unresolved obligations:**
- Add Task 4.1 public RED across deterministic frame selection/linkage, valid PNG identity, missing/black/wrong-size failures, and baseline hash change review.
- Implement Task 4.2 immutable frame byte persistence/report membership through bounded process/file boundaries without output or package mutation.
- Implement Tasks 4.3–4.5 exact-current baseline successors and accept/reject/request-changes decisions, then prove staleness, warning disposition, recovery, restart history, and that only explicit human acceptance produces `publish-candidate`.
- Keep PIL-19/ICL-3 Open until default startup and documentation owners close; no new env var, credential, provider, or silent fallback was introduced in Section 3.

**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-MID-PHASE-HANDOFF:2 -->

## 4. Representative Evidence and Human Decisions

- [x] 4.1 Add RED tests for deterministic timeline-relative frame timestamps, scene/visual-requirement linkage, PNG validation, frame identity hashing, missing/black/wrong-size failures, and review-required hash changes.
- [x] 4.2 Implement deterministic representative-frame extraction and report membership through the production process/file boundaries without mutating the technical output or render package.
- [x] 4.3 Implement versioned baseline comparison and explicit successor acceptance with prior-baseline linkage, exact frame/report identity checks, reviewer metadata, timestamp, and notes.
- [x] 4.4 Implement automated `review-candidate` classification and exact-hash-bound accept/reject/request-changes decisions requiring narration, caption, visual-intention, frame, attribution, and warning-disposition checklist entries.
- [x] 4.5 Add stale/concurrent-decision, rights-warning disposition, rejection recovery, baseline-history, and restart tests proving only a current passing report plus explicit human acceptance becomes `publish-candidate`.

<!-- PHASE-HANDOFF:2 -->
### ↳ Phase 2 Handoff — Sections 3–4 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 704 tests passing · build clean · branch: surface-production-workflow-and-quality
**Build check:** `npm run build`
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Decisions carried forward:**
- `src/quality/index.ts`: `technical-render`, `review-candidate`, and `publish-candidate` are distinct; immutable reports stop at `review-candidate`, while only a current exact accepted decision derives `publish-candidate`.
- `src/quality/production-representative-frame-analyzer.ts`: deterministic timeline-relative FFmpeg extraction and black validation use an owned temporary directory, return bytes/identities without paths, and always clean up in `finally`.
- `src/quality/project-local-quality-evidence-repository.ts`: frame bytes, reports, baselines, and decisions are immutable; mutable indexes and active pointers publish last and private project paths never escape.
- `src/quality/publish-candidate-quality-service.ts`: baseline and human-review mutations revalidate current output/package/upstream/policy/report/frame/baseline identities and reject concurrent drift rather than rewriting history.

**Patterns established:**
- Later routes/UI must submit the exact displayed output/report/baseline hashes and preserve typed `stale`/`blocked` recovery; they must not reconstruct quality rules outside the service.
- Rights-sensitive findings remain non-blocking warning evidence, require explicit human disposition, and never imply legal clearance.
- Boundary implementations remain explicitly unavailable until default startup constructs them; no fixture-only capability may be presented as operator-reachable.

**Approved contract sketches used by later phases:**
- Root exports in `src/index.ts` expose the quality repository/service, production analyzer/capture boundary, representative-frame planning/inspection, baseline comparison/acceptance, decision submission/history, and strongest-current classification interfaces.
- `publish-candidate-quality-report.v1`, `publish-candidate-frame-baseline.v1`, and `publish-candidate-review-decision.v1` are the stable persisted schemas consumed by facade, route, client, and frontend work.
- `QualityRepresentativeFrameInputReader` and `QualityRepresentativeFrameCaptureBoundary` are injected seams; Task 5.3 owns production input readers and default startup composition.

**Design divergence (if any):**
- None. The phase-gate sweep corrected baseline semantic scene/visual/role persistence and added the specified matched/added/missing/changed comparison before this handoff.

**Next phase covers:** Sections 5–6 — Production Workflow Composition and Backend Routes; Operator Render and Outputs Workflow
**Focused checks for next phase:**
- `npm test -- tests/18_surface-production-workflow-and-quality` — verifies the complete quality/package boundary efficiently before facade, startup, route, and frontend work.
**Integration closure status:** Project index: 14 Closed, 1 Deferred, 2 In progress, 3 Open. Change-local: 2 In progress, 4 Open. PIL-18/ICL-2 remains In progress for Tasks 5.4–6.5 operator reachability; PIL-19/ICL-3 remains Open for Tasks 5.3 and 7.4 startup/setup; PIL-14/ICL-6 remains In progress for workflow/sample proof; PIL-17/ICL-1 and PIL-20/ICL-4 remain Open for Phases 3–4. PIL-6/ICL-5 remains validly Deferred to `wire-agent-handoff-local-shell` and Phase 3 must preserve that boundary.
**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-PHASE-HANDOFF:2 -->

## 5. Production Workflow Composition and Backend Routes

- [x] 5.1 Add production workflow facade contract tests for independent package-handoff, package preview/readiness, package approval, technical-render, quality-report, frame, and review resources with available/blocked/empty/unavailable state.
- [x] 5.2 Implement the facade by delegating request creation/status/import/rerun to agent handoff, preview/readiness to render package, exact approval to approval workflow, execution to renderer, and assessment/review to quality services without duplicating domain validation.
- [x] 5.3 Construct and inject production agent-handoff, package-workflow, renderer, quality repository/analyzers/service, and workflow facade dependencies in default local startup while retaining explicit typed absence for focused shells.
- [x] 5.4 Extend shared shell/client DTOs with production-workflow resources—including a backend-prepared exact current-project package request—and exact-identity mutation bodies, then add typed routes for aggregate reads, request/import/rerun, package approval, assessment, frames/baselines, publish decisions, and sample execution.
- [x] 5.5 Add route integration tests for valid mutations, stale identity conflicts, failed-import prior-package preservation, partial-resource reads, safe diagnostics, missing optional dependencies, and root command/service reachability.
- [x] 5.6 Add end-to-end backend lifecycle coverage from current upstream inputs through package request/import/approval, technical render discovery, assessment, representative evidence, and accepted/rejected publish review using deterministic injected boundaries.

<!-- MID-PHASE-HANDOFF:3 -->
### ↳ Phase 3 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 5 completed · recommendation: handoff because Section 6 contains five heavy React workflow, polling, conflict/recovery, evidence-presentation, and smoke tasks after a session that loaded and changed the full facade/startup/route/client integration surface · user chose: handoff
**Boundary assessment:** No platform context meter was available. The current session accumulated the Phase 2 recovery record, complete Section 5 contract/runtime/route reasoning, four new focused suites, repeated route/runtime gates, and project/change-ledger reconciliation. Section 6 is five heavy frontend tasks split across package authoring/import/approval and quality assessment/review, with likely work in the large existing `App.tsx`, frontend fixtures, polling cleanup, exact-identity mutations, partial-state preservation, and cross-boundary smoke coverage. Handoff recoverability is high: the aggregate DTO and client methods, facade/resource semantics, typed routes, exact focused commands, task order, and active PIL/ICL obligations are durable in code and this block; Task 6.1 is unambiguous. A fresh session has lower context-quality risk than continuing, with modest reorientation cost.
**Progress:** 28/38 · Phase 3: 6/11
**Completed section:** Section 5 — Production Workflow Composition and Backend Routes
**Next section:** Section 6 — Operator Render and Outputs Workflow
**Last completed task:** 5.6 — Deterministic public backend lifecycle coverage
**Next task:** 6.1 — Frontend RED tests for package request, external invocation, task/import/rerun recovery, preview, attribution/warnings, approval, conflicts, and partial state
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Focused verification:**
- `npm test -- tests/18_surface-production-workflow-and-quality/production-workflow-backend-lifecycle.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts && npm run build && git diff --check` → 4 test files / 12 tests passed; TypeScript build and diff check clean
- Last completed-task gate: `npm test -- tests/18_surface-production-workflow-and-quality tests/08_local-frontend-backend-shell/server.test.ts tests/17_complete-local-render-runtime/backend-render-runtime.test.ts && npm run build && git diff --check` → 27 test files / 114 tests passed; TypeScript build and diff check clean
- Post-handoff Task 5.4 correction: focused request/startup/route proof passed 3 test files / 10 tests; `npm test -- tests/18_surface-production-workflow-and-quality` passed 26 files / 107 tests; `npm run build`, strict OpenSpec validation, and `git diff --check` passed

**RED/GREEN evidence since previous handoff:**
- 5.1: RED facade/resource expectations had no root-public production workflow implementation; GREEN focused quality suite passed twice at 22 files / 94 tests after independent sibling reads and sanitized partial failures were implemented. A repeated process-output race found during verification was fixed by waiting for process close and both output streams.
- 5.2: RED mutation contract coverage could not call package, approval, render, assessment, baseline, or review operations through the facade; GREEN 22 files / 96 tests plus build/diff passed after exact delegation and typed focused-shell absence.
- 5.3: RED default-startup coverage had no constructed quality runtime/facade graph; GREEN the combined quality/backend-render gate passed 24 files / 99 tests after production construction and explicit optional absence.
- 5.4: RED shared client/route coverage lacked the aggregate and mutation endpoints; GREEN the route/client gate passed 26 files / 115 tests after typed exact-identity routes, client methods, and unavailable responses were added.
- 5.4 corrective cycle: Task 6.2 preparation revealed that the aggregate did not provide the canonical current-project request it expected React to submit. Public RED failed 1 file / 3 tests; GREEN request-builder/startup/route coverage passed 3 files / 10 tests and build after additive backend-owned request preparation was exposed.
- 5.5: RED integration cases exposed unverified stale/conflict, failed-import preservation, sibling availability, and diagnostic safety behavior; GREEN the route/runtime gate passed 26 files / 113 tests with those cases covered.
- 5.6: Existing Section 5 boundaries were expected to support the lifecycle, so no behavior RED was manufactured; the new deterministic facade/Fastify lifecycle test passed, and the completed-task gate passed 27 files / 114 tests plus build/diff.

**Changed public surfaces and carried decisions:**
- `src/production-workflow/production-workflow-service.ts`: root-public aggregate resources are independently available/blocked/empty/unavailable; mutations delegate exact inputs to owning services and sanitize thrown diagnostics.
- `src/production-workflow/production-package-request-builder.ts`: backend-owned preparation maps the current registered production timeline to the canonical external `video-render-package` request; missing/noncanonical timeline state blocks without moving request rules into React.
- `src/quality/production-quality-runtime.ts`: default production construction reuses renderer FFmpeg/FFprobe checks and composes project-local persistence, exact-input revalidation, analyzers, scheduler, frame capture, and service boundaries.
- `src/backend/start.ts`: default startup returns and injects handoff, package, renderer, quality, and production-workflow capabilities; explicit `productionWorkflow: null` preserves focused-shell absence.
- `src/backend/server.ts`, `src/shared/shell-contracts.ts`, and `src/frontend/api-client.ts`: typed aggregate/package/render/assessment/frame/baseline/review routes and client methods use exact displayed identities; the sample endpoint remains honestly unavailable until Section 7.
- `src/quality/production-media-quality-analyzer.ts`: successful process capture waits for process close plus stdout/stderr completion, retaining timeout/cancellation semantics.
- `tests/18_surface-production-workflow-and-quality/production-workflow-*.test.ts`: facade, startup, route/client, failure, and complete deterministic backend lifecycle behavior are executable specifications for Section 6 consumers.

**Required artifacts and evidence:**
- `src/frontend/App.tsx` and `tests/08_local-frontend-backend-shell/app-shell.frontend.test.tsx`: existing Render/Outputs workflow and regression surface to extend without overstating candidacy or agent execution.
- `src/shared/shell-contracts.ts`, `src/frontend/api-client.ts`, and `src/production-workflow/production-workflow-service.ts`: authoritative aggregate resource and mutation contracts; React must not duplicate domain validation.
- `tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts` and `production-workflow-backend-lifecycle.test.ts`: exact route bodies, resource states, classification transitions, and recovery/history evidence for frontend fixtures and smoke coverage.
- `tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts`: exact ready/blocked/unavailable request-preparation behavior Section 6 must consume without reconstructing domain declarations.
- `openspec/changes/surface-production-workflow-and-quality/{design.md,specs,tasks.md}`: honest classification, partial-resource, polling, external-authoring, and frontend acceptance requirements.

**Integration ledger state:** Project index: 14 Closed, 1 Deferred, 3 In progress, 2 Open. Change-local: 3 In progress, 3 Open. PIL-17/ICL-1 and PIL-18/ICL-2 remain In progress for Section 6 frontend reachability and honest candidate presentation. PIL-20/ICL-4 remains Open for Task 6.5's frontend/public smoke and Section 7's pinned sample. PIL-6 remains Deferred to `wire-agent-handoff-local-shell`; ICL-5 remains Open to ensure Section 6 does not claim editorial agent execution. PIL-14/ICL-6 remains In progress for Section 7 sample/final proof, and PIL-19/ICL-3 remains Open for Task 7.4 documentation/final audit.
**Unresolved obligations:**
- Implement guided external render-package authoring/import/rerun/preview/approval without claiming that Codex runs in-app or absorbing the deferred editorial handoff workflow.
- Present strongest-current technical/review/publish classification, assessment/report/tool/attribution/frame/baseline/review evidence, stale/conflict recovery, and prior readable siblings honestly.
- Prove polling cleanup, replacement-package conflict, failed-quality recovery, prior technical-output preservation, and transport-detail hiding through frontend/backend smoke coverage.
- Leave representative sample orchestration unavailable until Section 7 supplies the production-bound pinned sample; do not add a parallel demo path.

**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-MID-PHASE-HANDOFF:3 -->

## 6. Operator Render and Outputs Workflow

- [x] 6.1 Add frontend RED tests for package request/external invocation, task status/import, exact rerun recovery, manifest preview, warnings/attribution, and current-package approval with pending, conflict, and partial-state behavior.
- [x] 6.2 Implement the Render tab package workflow as guided request → external authoring → import/recover → preview → approve controls driven only by aggregate backend state and exact displayed identities.
- [x] 6.3 Add frontend RED tests for technical/review/publish labels, assessment progress/failure, measurements/findings, representative thumbnails, baseline review, human checklist/warning disposition, stale evidence, and prior-history display.
- [x] 6.4 Implement Render/Outputs assessment and review surfaces with honest strongest-current classification, current report/tool/attribution evidence, explicit baseline and publish decisions, typed recovery, preserved readable siblings, and expandable raw diagnostics.
- [x] 6.5 Add frontend/backend smoke coverage proving the full sample and normal-project action sequence, polling cleanup, replacement-package conflicts, failed quality recovery, prior technical output preservation, no raw transport JSON, and no in-app claim that Codex is running.

<!-- PHASE-HANDOFF:3 -->
### ↳ Phase 3 Handoff — Sections 5–6 complete
> Read this block before implementing the next phase. Do not edit manually.

**Gate:** ✓ 727 tests passing · build clean · branch: surface-production-workflow-and-quality-2
**Build check:** `npm run build`
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Decisions carried forward:**
- `src/production-workflow/production-workflow-service.ts`: every aggregate sibling remains independently `available`, `blocked`, `empty`, or `unavailable`; package, render, assessment, baseline, and review mutations delegate exact caller-visible identities to owning services.
- `src/frontend/App.tsx`: Render and Outputs load the production aggregate beside legacy render discovery; production Start render uses `startProductionRender`, while focused shells without the aggregate retain `startRender` fallback.
- `src/frontend/App.tsx`: package authoring is explicitly external, task status is refreshed by exact task ID, React submits the backend-prepared request unchanged, and no UI state claims that Codex runs or is supervised in-app.
- `src/backend/server.ts`: `/api/projects/:projectId/production-workflow/sample` remains typed `representative-sample-unavailable`; Section 7 must replace this honest placeholder through production orchestration rather than adding a demo path.

**Patterns established:**
- Keep readable production resources and prior technical/report/frame/review evidence visible when any sibling read or mutation fails; render typed issue messages as primary recovery and keep diagnostics expandable without exposing transport payloads.
- Bind every package approval, assessment, frame baseline, and publish decision to exact identities already displayed by the aggregate; do not reconstruct package rules or infer candidate status in React.
- Poll the combined Render/production aggregate only while the render attempt is active, and cancel terminal or unmounted polling.

**Approved contract sketches used by later phases:**
- `ProductionWorkflowReadModel` and `ProductionWorkflowResource<T>` in `src/production-workflow/production-workflow-service.ts` fix the aggregate siblings and complete resource-state union used by the sample UI.
- `ShellProductionWorkflowDto` plus exact mutation bodies in `src/shared/shell-contracts.ts`, and the production routes/client methods in `src/backend/server.ts` and `src/frontend/api-client.ts`, are the only public request-through-review path the sample command/frontend may reuse.

**Design divergence (if any):**
- None in Phase 3. The representative sample profile, command, real-media gate, and sample-specific frontend state remain intentionally unimplemented until Section 7, matching the phase plan and typed unavailable route.

**Next phase covers:** Section 7 — Representative Sample, Documentation, and Final Gates
**Focused checks for next phase:**
- `npm test -- tests/18_surface-production-workflow-and-quality tests/16_video-render-package-skill tests/17_complete-local-render-runtime && npm run build && git diff --check` — efficiently verifies the production workflow, producer contract, renderer runtime, quality evidence, and new representative sample behavior.
**Integration closure status:** Project index: 14 Closed, 1 Deferred, 3 In progress, 2 Open. Change-local: 3 In progress, 3 Open. PIL-14/ICL-6, PIL-17/ICL-1, and PIL-18/ICL-2 remain In progress for sample/final proof; PIL-19/ICL-3 and PIL-20/ICL-4 remain Open for setup documentation and the representative sample; PIL-6 remains validly Deferred to `wire-agent-handoff-local-shell`, with ICL-5 Open for the final dependency/public-surface audit.
**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-PHASE-HANDOFF:3 -->

## 7. Representative Sample, Documentation, and Final Gates

- [x] 7.1 Define and validate the pinned 20–30 second Path of Exile sample profile/package inputs with 2–3 scenes covering kinetic typography, a generated diagram/timeline, and approved frozen media plus traceable attribution.
- [x] 7.2 Add a root scriptable sample command that uses the production request/import/approval/render/assessment boundaries, preserves generated MP4/report/frame artifacts in the project, and reports exact prerequisite or drift recovery.
- [ ] 7.3 Add mandatory deterministic sample-contract tests and an opt-in real local sample gate proving audio/video/duration integrity, machine quality checks, reviewable representative frames, readable captions, intelligible-review checklist availability, and traceable assets.

<!-- MID-PHASE-HANDOFF:4 -->
### ↳ Phase 4 Task Handoff — INCOMPLETE
> User-selected mid-task handoff. Resume Task 7.3; do not treat it or Phase 4 as complete.

**Trigger:** Task 7.3 reached a durable sealed-package checkpoint · recommendation: handoff because the session exceeded 1.1M context and the remaining opt-in render/quality lifecycle plus documentation/final audit is safer in fresh context · user chose: handoff
**Boundary assessment:** The session loaded the complete change, production workflow/runtime, HyperFrames/media/package producer contracts, local Kokoro/faster-whisper runtime diagnostics, authored composition/media, package validation, and deterministic sample inputs. Remaining work crosses a real default-startup render, durable package import/approval, FFmpeg quality analyzers, representative-frame evidence, human checklist exposure, documentation, and the final multi-suite/ledger audit. Recovery is strong: exact project inputs, local narration bytes, speech timing, composition, previews, sealed manifest, preparer, deterministic contract, commands, identities, and remaining obligations are durable in the worktree. No render or finalizer process remains active.
**Progress:** 35/38 · Phase 4: 2/5 complete; Task 7.3 in progress
**Completed section:** None — Section 7 remains active
**Current task:** 7.3 — deterministic contract complete; opt-in real local production/quality proof pending
**Last completed task:** 7.2 — root scriptable representative-sample production orchestration
**Next task:** Resume 7.3 by adding the guarded real-local test and running the exact default-startup workflow against a temporary project copy
**Test directory:** tests/18_surface-production-workflow-and-quality/

**Focused verification:**
- `uv run --project runtime/narration npx hyperframes auth status` → local voice provider `Kokoro` ready; MusicGen unavailable but outside the approved no-BGM/no-SFX sample scope
- `npm run verify:narration-runtime` → usable offline Kokoro 0.5.0/model/voice, faster-whisper, and FFprobe runtime
- `npx hyperframes lint Projects/path-of-exile-2-representative-sample/render-package` → 0 errors, 0 warnings
- `npx hyperframes validate Projects/path-of-exile-2-representative-sample/render-package` → 0 errors, 0 warnings
- `npx hyperframes inspect Projects/path-of-exile-2-representative-sample/render-package` → 0 layout issues across 9 samples
- `npx hyperframes snapshot Projects/path-of-exile-2-representative-sample/render-package --at 4,12,20` → three visually reviewed scene snapshots plus contact sheet; corrected map iris clipping before final capture
- `npx tsx scripts/prepare-representative-sample-inputs.ts` → validated and wrote exact editorial, approval, five-segment Kokoro narration, faster-whisper timing, captions, materialization, timeline, registry/profile identities, and project manifest for 24.8 seconds
- `npx tsx .codex/skills/video-render-package/scripts/finalize-manifest.ts --project Projects/path-of-exile-2-representative-sample --draft .video-render-package-draft.json --output render-package/manifest.json` → created package v1 with 17 members and `sha256:931eef406fd48007eed248e218cf6e0527d0dbe0e46b1e3ccf423276d4459ac7`; immediate repeat returned `idempotent`
- `npm test -- tests/18_surface-production-workflow-and-quality/representative-sample-contract.test.ts` → 1 file / 1 test passed
- `git diff --check` → clean

**RED/GREEN evidence since previous handoff:**
- 7.1: public RED failed before `representative-sample-profile.v1`; GREEN plus project evidence passed 1 file / 8 tests and the 30-file / 122-test focused gate with build/diff clean.
- 7.2: public RED failed before the sample command; GREEN passed 1 file / 2 tests, real default startup reached typed prerequisite recovery, and the 31-file / 124-test focused gate passed with build/diff clean.
- 7.3 partial: mandatory package-contract RED began with no manifest; producer validation then rejected empty review-point attribution identities, and the first focused GREEN attempt exposed pinned-upstream drift from a non-contract storyboard field and missing timeline duration. The preparer was corrected, the package finalizer passed and proved idempotent, and the deterministic contract now passes. The opt-in real-local test and runtime proof have not been written or run, so 7.3 remains unchecked.

**Changed public surfaces and carried decisions:**
- `Projects/path-of-exile-2-representative-sample/`: dedicated 24.8-second production proof; five exact local Kokoro segment WAVs feed canonical timeline sections while the frozen package uses one byte-exact 24.8-second narration track.
- `Projects/path-of-exile-2-representative-sample/render-package/manifest.json`: sealed `video-render-package.v1` candidate, package v1/hash above, root `render-package/index.html`, exhaustive 17-member inventory, three semantic review points, caption safe-area declaration, generated-visual identities, approved frozen map identity, and explicit attribution/rights warning.
- `scripts/prepare-representative-sample-inputs.ts`: deterministic upstream constructor and validator; canonical package upstream omits internal approval `stage` and includes production-timeline `durationMs`.
- `tests/18_surface-production-workflow-and-quality/representative-sample-contract.test.ts`: mandatory byte/hash/role/timing/caption/attribution/report contract for the committed package is GREEN.
- Local-only media decision: use project Kokoro and faster-whisper; no HeyGen/API key, paid provider, BGM, or SFX is required or authorized for this sample.

**Required artifacts and evidence:**
- `Projects/path-of-exile-2-representative-sample/{project.json,artifacts/,assets/,render-package/}`: exact committed input/package state; preserve generated WAVs, timing, preview frames, fonts/licenses, frozen SVG, draft, and sealed manifest.
- `scripts/prepare-representative-sample-inputs.ts` and `scripts/run-representative-sample.ts`: deterministic preparation and public orchestration entrypoints.
- `src/entrypoint/representative-sample-command.ts`, `src/production-workflow/representative-sample-profile.ts`, and the three `representative-sample-*.test.ts` files: current public command/profile/contract boundaries.
- `.codex/skills/video-render-package/` and the HyperFrames package report: sealing contract and already-passed creative validation evidence.
- `planning/integration-ledger.md` plus ICL-1–ICL-6 above: cross-check closure only after real runtime, docs, and final audits.

**Integration ledger state:** Project index: 14 Closed, 1 Deferred, 3 In progress, 2 Open. Change-local: 3 In progress, 3 Open. PIL-14/ICL-6, PIL-17/ICL-1, and PIL-18/ICL-2 remain In progress pending real sample/final audits; PIL-19/ICL-3 remains Open for clean-machine/setup documentation; PIL-20/ICL-4 remains Open until the sample completes real package import, approval, render, automated quality, frame evidence, and review-boundary proof. PIL-6 remains Deferred to `wire-agent-handoff-local-shell`; ICL-5 remains Open for Task 7.5's dependency/public-surface audit.
**Unresolved obligations:**
- Add an opt-in test guarded by an explicit environment variable; copy the committed sample project to a temporary workspace and exercise `runRepresentativeSampleCommand` through real default startup without mutating the committed fixture.
- Prove the preserved MP4 has video/audio streams and approximately 24.8-second duration with FFprobe; prove current automated quality/report and representative-frame evidence, readable caption contract, narration-intelligibility checklist availability, and exact asset attribution/traceability. Diagnose typed recovery rather than bypassing production services if the real run blocks.
- Only after that proof, update Task 7.3 and relevant PIL/ICL evidence; then complete 7.4 documentation and 7.5 full tests/build/lint/strict OpenSpec/public-dependency/external-config/ledger closure audit.
- Preserve unrelated user-owned `apply-suggestions.md` changes.

**Resume:** Clear context → `/opsx:apply surface-production-workflow-and-quality`
<!-- END-MID-PHASE-HANDOFF:4 -->

- [ ] 7.4 Document operator workflow, clean-machine analyzer prerequisites, v1 thresholds, candidate terminology, sample command/frontend path, report interpretation, baseline update procedure, warning/legal boundary, and rollback/history behavior; update Issue 14 status only after verified implementation.
- [ ] 7.5 Run focused quality/package/renderer/shell suites, the opt-in representative sample where tools are available, the full test/build/lint gates, strict OpenSpec validation, public/dependency-surface audit, external-config audit, and integration-ledger closure review.
