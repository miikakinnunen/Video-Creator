<!-- PHASE-PLAN sections=4 tasks=16 -->
### Phase Plan
> Generated at proposal time. Confirm before starting apply.
> Re-run propose to regenerate if tasks change significantly.

Phase 1 — Domain preparation and request creation (Sections 1–2 · heavy · 8 tasks)
  · Section 1: Domain preparation and authoring eligibility (4 tasks, medium)
  · Section 2: Canonical request creation and shell wiring (4 tasks, heavy)

Phase 2 — Producer bridge and persisted closure (Sections 3–4 · heavy · 8 tasks)
  · Section 3: Runnable producer composition boundary (4 tasks, heavy)
  · Section 4: Persisted closure and completion gate (4 tasks, heavy)

Boundary reasoning:
- Phase 1 → Phase 2: Moderate cohesion; a tested preparation/request policy becomes the stable input for the independently runnable producer command. Phase 1 must record API/authorization/identity decisions; Phase 2 owns end-to-end fulfillment/finalizer/import proof, so the whole fix is not usable or complete at the Phase 1 gate.

Why not an even split:
- Task counts happen to be equal, but grouping follows domain/request cohesion and the separate CLI plus cross-process integration burden; a single run would combine too many persistence, authorization, UI, and runtime decisions.
<!-- END-PHASE-PLAN -->

<!-- INTEGRATION-CLOSURE-LEDGER -->
### Integration Closure Ledger
> Maintained by apply runs. Project ledger: `planning/integration-ledger.md`.
> Track this change's runtime wiring, external dependencies, configuration obligations, and links to project-level PIL records.

#### ICL-1: Explicit package creation must prepare complete current authoring inputs

Status: Open
Project row: PIL-27
Source: Request builder/facade currently require only a registered timeline; inspected graphics-only project has neither ledger nor registry.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Connect nonmutating inspection and explicit preparation to current editorial/approval/timeline reads, registry initialization, materialization initialization, fresh complete declarations, and facade creation-time revalidation.
- Wire default startup, route/client/UI resources and preserve exact task selection, valid visual entries, prior packages, and recovery on failure.
Verification:
- Planned proof: tasks 1.1–2.4 and 4.1–4.2; focused request-preparation/default-startup/API/client/UI tests and persisted first-run/import regression. Not executed during proposal.

#### ICL-2: External producer needs a runnable authorized composition-recording boundary

Status: Open
Project row: PIL-28
Source: Public injected visual command exists, but current startup does not provide a ready-to-run production producer bridge.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Construct narrow real production materialization/asset dependencies with an explicit project root and expose a repository CLI through public commands/exports.
- Validate request/project/approval/requirement authorization and path safety; return refreshed identities and prove idempotency/conflict handling without editing task status, importing, approving, or rendering.
Verification:
- Planned proof: tasks 3.1–3.3 and 4.2; subprocess CLI tests and restart integration through real persistence/finalizer/import. Not executed during proposal.

#### ICL-3: Producer guidance and local setup must match prepared graphics authoring

Status: Open
Project row: PIL-29
Source: Skill stops on missing preparation and requires a public recording boundary; new bounded path needs exact usable instructions and recovery.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Update producer skill/references/evaluation fixtures and request/rerun guidance with actual command and post-resolution identity refresh, preserving six-field/finalizer/import validation.
- Document Node/tsx invocation, writable project root, scope, missing-runtime/path diagnostics, and legacy timeline-only request recovery in README and render-package docs.
- Run universal producer cases and realistic creative smoke with existing HyperFrames tool checks; preserve missing-media blocking rather than implying new automatic media intake.
Verification:
- Planned proof: tasks 3.4 and 4.3–4.4; producer four-case evaluation, local command setup/error tests, optional creative proof, strict spec validation/build/regression gates. Not executed during proposal.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Domain preparation and authoring eligibility

- [ ] 1.1 Add focused regression tests for an approved graphics-only project with no registry/ledger, unchanged preparation, preserved fulfilled/failed entries, and stale/corrupt input recovery.
- [ ] 1.2 Implement/export the explicit idempotent materialization preparation operation through domain persistence and registration, with complete unresolved coverage and no implicit fulfillment or rebinding.
- [ ] 1.3 Add nonmutating preparation inspection using public current editorial/approval/timeline/registry/ledger boundaries; distinguish supported unresolved authoring from fulfilled visual readiness and block unsupported, failed, and tampered evidence.
- [ ] 1.4 Verify registry initialization, missing dependencies, persistence/registration failure, retry, and upstream-change/conflict handling with prior valid state preservation.

## 2. Canonical request creation and shell wiring

- [ ] 2.1 Extend the backend builder to derive complete registered editorial/timeline/narration/caption/export/audio/visual/registry declarations and deterministic bounded scene/requirement authorization while preserving compatible operator constraints.
- [ ] 2.2 Make explicit facade creation revalidate the submitted request against current evidence, prepare records sequentially, reread identities, and create only the resulting canonical handoff; reject stale/conflicting input and never rewrite legacy tasks.
- [ ] 2.3 Wire default startup, route/client/resource types, root exports, and request action presentation; inspection must not perform preparation and UI must distinguish pending graphic authoring from render eligibility.
- [ ] 2.4 Add default-service API/client and focused UI tests for first creation, independent blockers, missing dependencies, retry, stale submission, existing selected-task recovery, and preserved prior package resources; run focused suites/build/diff gate.

## 3. Runnable producer composition boundary

- [ ] 3.1 Extract/reuse a narrow production visual dependency factory with an explicit project locator; expose authorized current identity inspection and composition recording without server, provider, or fixture-only dependencies.
- [ ] 3.2 Add a repository CLI/npm invocation accepting project/request/operation/declaration input; validate containment, task/project/current approval and scoped authorization before delegating to the root-public composition boundary.
- [ ] 3.3 Add subprocess tests for mounted-style project roots, missing command/runtime/path setup, unauthorized/stale/unsupported requests, sequential/idempotent/conflicting recordings, and preservation of unrelated visual/task/package state.
- [ ] 3.4 Update video-render-package skill/references/evaluations, README, and docs/render-package.md with exact invocation, refreshed identity rules, supported graphics scope, legacy-task recovery, and unchanged application ownership; run the four universal producer cases.

## 4. Persisted closure and completion gate

- [ ] 4.1 Add a temporary-project integration test beginning with approved graphics, narration/captions/timeline, and no preparation files; inspect, request through production API/client/default services, restart, and verify registered unresolved coverage plus empty registry.
- [ ] 4.2 Continue through the actual local command for every graphic, reread all identities, finalize a contained minimal package with qualityReview, and import through the selected task; assert current package readiness/approval eligibility and failure preservation without auto-approval/rendering.
- [ ] 4.3 Verify realistic graphics-only first-run and legacy-request recovery evidence with an opt-in HyperFrames creative-proof smoke using existing tool capability checks; keep structural fixtures clearly separate from creative validation and do not mutate the operator project.
- [ ] 4.4 Complete startup/route/client/UI/CLI/export, dependency-surface, configuration, and ledger audits; run focused regression suites, full npm test once, npm run build, strict OpenSpec validation, and git diff --check; record actual proof and close only verified obligations.
