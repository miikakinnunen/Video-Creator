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

Status: Closed
Project row: PIL-27
Source: Request builder/facade currently require only a registered timeline; inspected graphics-only project has neither ledger nor registry.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Connect nonmutating inspection and explicit preparation to current editorial/approval/timeline reads, registry initialization, materialization initialization, fresh complete declarations, and facade creation-time revalidation.
- Wire default startup, route/client/UI resources and preserve exact task selection, valid visual entries, prior packages, and recovery on failure.
Verification:
- Final closure (2026-10-12): corrected final focused command with `--maxWorkers=2` passed 161 files / 665 tests; full `npm test -- --maxWorkers=2` passed 268 files / 1,048 tests with four opt-in tests skipped; the new opt-in browser smoke separately passed both cases. `npm run build`, strict OpenSpec validation and diff checks passed. All six closure-checklist items passed against actual default startup/API/client/UI, provider-free CLI, persisted restart/finalizer/selected import, setup/error paths, four producer evaluations and reviewed real snapshots. Whole-change public-surface, dependency/configuration and ledger/link audits found no unfinished obligation; no design divergence or new production dependency. Complete commands, evidence, contract discriminants, limits and graceful Deferred PIL-6 ownership are in `openspec/changes/repair-render-package-input-preparation/final-verification-notes.md`.
- Task 4.2 persisted runtime closure proof (2026-10-12): outside-sandbox `npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts` passed 1 file / 2 tests; `npm run build` passed. Six actual producer processes recorded every approved graphic, each followed by actual inspection; refreshed ledger version/hash and all six identities were sealed by the real finalizer. Exact selected-task API/client import and restart yielded current ready package and ready approval metadata, with approval and render still empty. Finalizer unchanged rerun and invalid qualityReview preservation passed; stale pre-resolution snapshot and tampered entrypoint imports failed with exact diagnostics while preserving active package and previously imported task. The failing new task correctly becomes recovery-required under existing application ownership. Test-only type/issue-name assumptions were corrected; no product behavior changed. Structural SVG previews are explicitly not creative proof. PIL-27/28 stay In progress until task 4.4 whole-change audits; PIL-29 retains task 4.3 creative smoke.
- Task 4.1 persisted runtime proof (2026-10-12): `npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts` passed 1 file / 1 test; `npm run build` passed. Actual default services/Fastify/API client start with no registry or ledger, inspect without any byte changes, explicitly create exact registered unresolved coverage and an empty registry, then restart and retain all domain/workspace/task evidence byte-for-byte. All request declarations match current registered UTF-8 hashes; unresolved visuals remain blocked, exact task selection survives, approval/render stay empty. A test-only artifact-name typo was corrected to `narration-speech-timing`; no product change. PIL-27/ICL-1 stay In progress for task 4.2 selected import/readiness proof.
- User-selected Section 3 mid-phase handoff (2026-10-12): `MID-PHASE-HANDOFF:2` in the change tasks records 12/16 overall and 4/8 in Phase 2, exact next task 4.1, public surfaces/decisions, focused 65-file/293-test passing evidence, four independently reviewed producer cases and unresolved Section 4 owners. No Section 4 task began and no integration closure is claimed. Active/index/local statuses remain In progress; handoff documentation, strict OpenSpec validation and diff/ledger consistency checks pass.
- Planned proof: tasks 1.1–2.4 and 4.1–4.2; focused request-preparation/default-startup/API/client/UI tests and persisted first-run/import regression. Not executed during proposal.
- Tasks 1.1–1.2 boundary proof: public `prepareForAuthoring` and `prepare-for-authoring` command passed first-run unresolved initialization/registration, unchanged bytes/versions/registrations, fulfilled/failed/context preservation, changed storyboard/approval/coverage rejection, corrupt/tampered recovery, and missing approval. `npm test -- tests/23_repair-render-package-input-preparation/materialization-preparation.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts tests/14_structured-visual-asset-materialization/visual-materialization-service.test.ts` passed 3 files / 22 tests; `npm run build` passed. Application wiring remains tasks 2.2–2.3; persisted final closure remains tasks 4.1–4.2.
- Task 1.3 boundary proof: root-public `createProductionPackagePreparationInspector` and public `assets.inspectAssetRegistry` distinguish authorability/preparation from fulfilled visual readiness without writes; block unsupported/failed/tampered/stale evidence and missing registered records with exact recovery. `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/14_structured-visual-asset-materialization` passed 29 files / 139 tests; `npm run build` passed. Task 2.3 owns production construction from current editorial/approval services and route/client/UI reachability.
- Task 1.4 boundary proof: registry dependency/failure rollback, ledger registration failure and retry without redundant versions, prior fulfillment/output-byte preservation, mid-operation storyboard/approval/coverage changes, intervening fulfillment, input-reader failure, overlapping preparation, foreign-project ledger rejection, and frozen byte-size mismatch are verified. `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` passed 57 files / 230 tests; `npm run build` passed. After isolating the byte-size fixture's current registration, `npm test -- tests/23_repair-render-package-input-preparation/preparation-inspection.test.ts` passed 1 file / 19 tests. Per-service preparation rejects overlap and rereads upstream/ledger evidence before save/unchanged; this is not a cross-process transaction. Tasks 2.2–2.3 own facade revalidation/startup and task 3.2 owns producer process serialization. No new external/configuration dependency was introduced.

- Task 2.1 boundary proof: canonical read-only builder now derives editorial, timeline, narration, speech timing, rich captions/SRT/VTT, audio, ledger and registry declarations; verifies canonical registrations and current registered bytes; emits deterministic `render-package-visual-authorization.v1` scope and preserves compatible constraints while rejecting explicit conflicting directives. First-run inspection reports missing preparation without writes. Public RED: 16 previously timeline-only scenarios failed; GREEN plus restrictive-constraint/noncanonical-type coverage passed. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts` passed 5 files / 61 tests; `npm run build` passed. Tasks 2.2–2.3 own facade/default-runtime reachability and Phase 2 owns producer parsing/command and persisted final closure. No new configuration dependency; PIL-27 remains In progress.

- Task 2.2 boundary proof: facade creation revalidates submitted canonical declarations and versioned scope before writes, ensures registry then prepares ledger, rereads current identities twice, and allocates only the complete canonical handoff. Stale registrations/approval/constraints, missing preparation dependencies, registration/allocation failure, overlap and post-save change block without rewriting legacy history; valid partial preparation survives and refreshed retry is idempotent. Public RED: 9 missing-behavior scenarios failed (2 preservation/invalid-output scenarios already passed). `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-package-request-builder.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-backend-lifecycle.test.ts` passed 8 files / 80 tests; `npm run build` passed. Task 2.3 owns default runtime and route/client/UI reachability; Phase 2 owns cross-process producer and persisted package closure. No new external/configuration dependency; PIL-27 remains In progress.

- Task 2.3 runtime proof: default startup reuses current public editorial/approval storyboard evidence, real timeline readiness, read-only registry/ledger persistence, and contained file verification; facade receives real registry/materialization preparation. Typed route/client result and aggregate preparation summary reach the App, which distinguishes pending original graphics, preserves subject-specific recovery, and retains HTTP-success creation failures. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality/production-workflow-package.frontend.test.tsx tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/19_fix-render-package-handoff-selection` passed 18 files / 113 tests; final focused runtime/UI recheck passed 2 files / 3 tests; `npm run build` passed. Runtime smoke: default-service API client/Fastify routes return project POST 201 and subsequent 200, read-only first-run available/preparation-required, explicit created request with six unresolved graphics and registered empty registry, then preparation-not-required with package readiness blocked and approval/output empty. All smoke data is cleaned under /tmp; external speech/search/alignment alone are deterministic boundaries. Workspace registration hashing intentionally retains existing UTF-8 semantics, separate from raw frozen-media byte hashes. Phase 2 owns runnable producer/persisted final closure; PIL-27 remains In progress.

- Task 2.4 regression proof: default-service API/client coverage verifies first creation, stale browser submission after independent registry preparation, refreshed retry, exact selected legacy-task/history preservation, independent current-export blockers, restoration/retry, and actionable missing preparation dependencies without task allocation. Focused UI retains exact visual subjects and prior package preview/warnings. Domain failure/retry and existing package/selection regression suites remain included. Classification: mechanical regression-artifact extension; no intentional runtime behavior change or artificial RED. One fixture expected the wrong existing recovery literal and was corrected to `refresh-package-request`; partial startup dependency signatures required explicit non-null assertions in the default-graph fixture. `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection` passed 47 files / 240 tests, with one opt-in production smoke skipped; `npm run build` and `git diff --check` passed. This proves Phase 1 public preparation/request reachability, not producer/finalizer/import or creative closure. Tasks 4.1–4.2 retain persisted final-package closure; PIL-27 remains In progress.

- Historical Phase 1 sandbox gate failures: `npm test` and `npm test -- --maxWorkers=2` each passed 1,013 tests, failed the same three existing subprocess tests, and skipped two opt-in tests. Initial disposition was a pause, followed by the user-authorized temporary exception. Subsequent investigation identified sandbox-denied `getsockopt` causing Node to classify child stdout/stderr as `UNKNOWN` and silently discard stream writes. The identical isolated command passed outside the sandbox, and the complete outside-sandbox `npm test -- --maxWorkers=2` passed 264 files / 1,016 tests with two opt-in files/tests skipped. No application or test code was changed. See `verification-notes.md` for exact cases, controls, syscall evidence, and logs. The temporary exception is superseded by passing verification; task 4.4 retains final verification using an approved execution mode that supports child-process output. Producer/finalizer/import and creative closure remain assigned to Phase 2; PIL-27 stays In progress.

- User decisions, 2026-10-11: initially ignore and document the failures, then investigate without code changes. Investigation confirmed the sandbox cause and the full suite passed outside it. This supersedes the temporary test exception; retain the diagnosis and execution-mode guidance in `verification-notes.md`.

#### ICL-2: External producer needs a runnable authorized composition-recording boundary

Status: Closed
Project row: PIL-28
Source: Public injected visual command exists, but current startup does not provide a ready-to-run production producer bridge.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Construct narrow real production materialization/asset dependencies with an explicit project root and expose a repository CLI through public commands/exports.
- Validate request/project/approval/requirement authorization and path safety; return refreshed identities and prove idempotency/conflict handling without editing task status, importing, approving, or rendering.
Verification:
- Final closure (2026-10-12): corrected final focused command with `--maxWorkers=2` passed 161 files / 665 tests; full `npm test -- --maxWorkers=2` passed 268 files / 1,048 tests with four opt-in tests skipped; the new opt-in browser smoke separately passed both cases. `npm run build`, strict OpenSpec validation and diff checks passed. All six closure-checklist items passed against actual default startup/API/client/UI, provider-free CLI, persisted restart/finalizer/selected import, setup/error paths, four producer evaluations and reviewed real snapshots. Whole-change public-surface, dependency/configuration and ledger/link audits found no unfinished obligation; no design divergence or new production dependency. Complete commands, evidence, contract discriminants, limits and graceful Deferred PIL-6 ownership are in `openspec/changes/repair-render-package-input-preparation/final-verification-notes.md`.
- Task 4.2 persisted runtime closure proof (2026-10-12): outside-sandbox `npm test -- tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts` passed 1 file / 2 tests; `npm run build` passed. Six actual producer processes recorded every approved graphic, each followed by actual inspection; refreshed ledger version/hash and all six identities were sealed by the real finalizer. Exact selected-task API/client import and restart yielded current ready package and ready approval metadata, with approval and render still empty. Finalizer unchanged rerun and invalid qualityReview preservation passed; stale pre-resolution snapshot and tampered entrypoint imports failed with exact diagnostics while preserving active package and previously imported task. The failing new task correctly becomes recovery-required under existing application ownership. Test-only type/issue-name assumptions were corrected; no product behavior changed. Structural SVG previews are explicitly not creative proof. PIL-27/28 stay In progress until task 4.4 whole-change audits; PIL-29 retains task 4.3 creative smoke.
- User-selected Section 3 mid-phase handoff (2026-10-12): `MID-PHASE-HANDOFF:2` in the change tasks records 12/16 overall and 4/8 in Phase 2, exact next task 4.1, public surfaces/decisions, focused 65-file/293-test passing evidence, four independently reviewed producer cases and unresolved Section 4 owners. No Section 4 task began and no integration closure is claimed. Active/index/local statuses remain In progress; handoff documentation, strict OpenSpec validation and diff/ledger consistency checks pass.
- Task 3.3 runtime regression proof: expanded actual-launcher coverage passed 16 subprocess scenarios for mounted-style roots, missing command/tsx/Node-version/project setup, bounded authorization and wrong project/task/requirement rejection, stale approval, unsupported declaration, symlinked input, changed pinned registrations, sequential/idempotent/conflicting recordings, simultaneous producer processes with no lost accepted update, foreign-lock preservation, and legacy timeline-only recovery without creating preparation files or editing task history. Rejection scenarios compare all test-project bytes and paths after introducing the invalid input; sequential recording retains unrelated candidate/task/request bytes. Classification: mechanical regression-artifact extension because the runtime behavior was implemented by tasks 3.1–3.2; no artificial RED and no production behavior changes. If classification were wrong, these public subprocess assertions would fail and require behavior reclassification before a fix. One fixture snapshot followed its symlink into /tmp and failed before application execution; the target was corrected to an isolated empty directory. `npm test -- tests/23_repair-render-package-input-preparation/render-package-visual-command.test.ts` passed 1 file / 16 tests; `npm run build` and `git diff --check` passed. Completion level: runtime capability. Setup guidance remains task 3.4/PIL-29; persisted finalizer/import closure remains task 4.2; PIL-28 remains In progress.
- Task 3.2 runtime proof: repository `scripts/render-package-visuals.mjs` and `npm run render-package:visuals` invoke root-public `runRenderPackageVisualCommand` for explicit project/request/inspect or record-composition/declaration inputs. The command validates normalized containment, canonical registered task/project identity, writable root and symlink-free project paths; constructs provider-free read-only source/editorial/approval/speech-timing adapters plus the shared production timeline/visual factories; and delegates authorization and mutation to the public producer. An atomic project-local `.render-package-visuals.lock` rejects overlapping producer processes with recovery and releases only its acquired lock. No task status/result, import, approval or render operation is exposed. Four actual-launcher tests passed for mounted-style /tmp roots with no server/provider environment, current unresolved inspection without writes, saved/unchanged recordings with task preservation, unsupported operation/path rejection, and preservation of a foreign active lock. Public RED: all four scenarios failed at the missing launcher; GREEN: all passed. A dependency-construction failure exposed required source IDs; production read-only source evidence was wired rather than bypassing editorial validation. `npm test -- tests/23_repair-render-package-input-preparation tests/03_source-discovery-capture tests/06_research-script-storyboard-artifacts tests/07_approval-workflow tests/13_production-narration-timeline tests/17_complete-local-render-runtime` passed 89 files / 305 tests with one opt-in test skipped. Full outside-sandbox `npm test -- --maxWorkers=2` passed 266 files / 1,032 tests with two opt-in tests skipped; log `/tmp/repair-render-package-task32-tests-unsandboxed.log`. `npm run build` and `git diff --check` passed. Missing required npm command flags returned `visual-producer-command-invalid` with exact usage. Completion level: runtime capability for the CLI; task 3.3 retains expanded subprocess/setup/authorization/conflict proof, task 3.4 owns discoverable setup/lock/legacy guidance and task 4.2 owns persisted finalizer/import closure. Existing Node >=22, repository tsx, and writable project paths remain dependencies tracked by PIL-29; no provider, network, binary or credential was introduced. PIL-28 remains In progress.
- Task 3.1 boundary proof: root-public `createProductionVisualRuntime` shares production storyboard/approval, read-only registry and frozen-file inspection, materialization persistence/registration and service construction with default startup using an explicit locator cross-checked against workspace location. Root-public `createRenderPackageVisualProducer` verifies the stored registered task, schema-1 canonical declarations, versioned graphic scope, current approval, current registered bytes and pinned non-ledger registrations; permits validated ledger evolution; returns refreshed six-field identities and registrations; preserves task/status and unrelated visual entries. Identical composition declarations are unchanged and replacements conflict. Optional domain `expectedStoryboard`/`expectedMaterializationHash` guards reject mismatches at initial read and before save, preserving prior evidence. Public RED: nine missing-factory scenarios failed, followed by two guard scenarios that incorrectly saved. GREEN: 12 producer/domain scenarios passed, including mid-operation approval change; focused startup/asset/materialization/render checks passed 52 files / 249 tests before the final additional guard scenario. `npm test -- --maxWorkers=2`, outside the sandbox, passed 265 files / 1,028 tests with two opt-in tests skipped; `npm run build` and `git diff --check` passed. The sandbox run reproduced the same three documented empty-stdio failures (1,025 tests passed); no code was changed for that execution-mode failure. Logs: `/tmp/repair-render-package-task31-tests.log` and `/tmp/repair-render-package-task31-tests-unsandboxed.log`. Completion level: boundary implementation; tasks 3.2–3.3 own standalone CLI construction/path/runtime/serialization proof and task 4.2 owns persisted command/finalizer/import closure. No new provider, binary, credential or configuration dependency. PIL-28 remains In progress.
- Planned proof: tasks 3.1–3.3 and 4.2; subprocess CLI tests and restart integration through real persistence/finalizer/import. Not executed during proposal.

#### ICL-3: Producer guidance and local setup must match prepared graphics authoring

Status: Closed
Project row: PIL-29
Source: Skill stops on missing preparation and requires a public recording boundary; new bounded path needs exact usable instructions and recovery.
Needed by: `repair-render-package-input-preparation`
Required closure:
- Update producer skill/references/evaluation fixtures and request/rerun guidance with actual command and post-resolution identity refresh, preserving six-field/finalizer/import validation.
- Document Node/tsx invocation, writable project root, scope, missing-runtime/path diagnostics, and legacy timeline-only request recovery in README and render-package docs.
- Run universal producer cases and realistic creative smoke with existing HyperFrames tool checks; preserve missing-media blocking rather than implying new automatic media intake.
Verification:
- Final closure (2026-10-12): corrected final focused command with `--maxWorkers=2` passed 161 files / 665 tests; full `npm test -- --maxWorkers=2` passed 268 files / 1,048 tests with four opt-in tests skipped; the new opt-in browser smoke separately passed both cases. `npm run build`, strict OpenSpec validation and diff checks passed. All six closure-checklist items passed against actual default startup/API/client/UI, provider-free CLI, persisted restart/finalizer/selected import, setup/error paths, four producer evaluations and reviewed real snapshots. Whole-change public-surface, dependency/configuration and ledger/link audits found no unfinished obligation; no design divergence or new production dependency. Complete commands, evidence, contract discriminants, limits and graceful Deferred PIL-6 ownership are in `openspec/changes/repair-render-package-input-preparation/final-verification-notes.md`.
- Task 4.3 real browser/runtime proof (2026-10-12): `VIDEO_CREATOR_PACKAGE_CREATIVE_SMOKE=1 npm test -- tests/23_repair-render-package-input-preparation/real-package-creative-smoke.test.ts tests/23_repair-render-package-input-preparation/persisted-package-integration.test.ts` passed 2 files / 4 tests outside the sandbox. Both first-run and legacy-recovery six-scene/32-second projects passed existing HyperFrames/browser/FFmpeg/FFprobe/disk capability checks, actual graphic recording, HyperFrames 0.7.26 lint/validate/inspect and nine snapshots, real finalizer and selected import, without approval/render. Nine frames visually reviewed; both modes have byte-identical PNGs. Zero lint errors/runtime/contrast/layout errors; two disclosed dense-track advisories. Fixtures disclose synthetic sources/silent PCM and static graphics (no TTS or motion-quality claim). Initial lint found test composition registration/root-path defects; fixture corrected and all structural/browser checks rerun. No operator project/process changed; projects/servers cleaned; intended review evidence retained under `/tmp/video-creator-package-creative-first-run-rS2idB` and `/tmp/video-creator-package-creative-legacy-recovery-1TQ1rM`. README/render-package docs describe opt-in invocation and setup. PIL-29 remains In progress until task 4.4 final audit.
- User-selected Section 3 mid-phase handoff (2026-10-12): `MID-PHASE-HANDOFF:2` in the change tasks records 12/16 overall and 4/8 in Phase 2, exact next task 4.1, public surfaces/decisions, focused 65-file/293-test passing evidence, four independently reviewed producer cases and unresolved Section 4 owners. No Section 4 task began and no integration closure is claimed. Active/index/local statuses remain In progress; handoff documentation, strict OpenSpec validation and diff/ledger consistency checks pass.
- Task 3.4 producer/guidance proof: prepared-task instructions now name the actual npm/project/request command and refresh all six current identities; legacy timeline-only tasks explicitly require Render-tab preparation and a new request without rewriting history. Public RED: both guidance/recovery tests failed before implementation; GREEN: both passed. Updated repository skill, contract/recovery/command references, four evaluation cases, README and render-package docs describe Node >=22/tsx setup, writable contained roots, scoped graphics, pinned registrations, cooperative lock recovery and application-owned lifecycle. Four fresh agents executed typography, diagram, source-screenshot and mixed-media cases through real production CLI recording/inspection, pinned HyperFrames 0.7.26 browser checks, and finalizer lifecycle controls. Parent review independently passed public schema/hash, exhaustive inventory/member bytes, all six current identities and ready/empty-pending state for all four; real contact sheets are readable. Missing registered source PNG blocked with exact subject-specific restore guidance while preserving the manifest. Synthetic source/speech provenance and two density advisories per case are disclosed. Durable exact identities, commands, temporary artifacts, preservation and controls: `producer-evaluation-notes.md` in this change. Section focused suite passed 65 files / 293 tests with one opt-in test skipped (outside sandbox; `/tmp/repair-render-package-section3-focused.log`); build, strict OpenSpec validation and diff checks passed. Completion level: runtime capability for producer/guidance; no import, approval or final render occurred. Tasks 4.1–4.2 retain persisted restart/selected-import closure; 4.3–4.4 retain realistic opt-in smoke/final audits. PIL-29/ICL-3 remain In progress.
- Planned proof: tasks 3.4 and 4.3–4.4; producer four-case evaluation, local command setup/error tests, optional creative proof, strict spec validation/build/regression gates. Not executed during proposal.

<!-- END-INTEGRATION-CLOSURE-LEDGER -->

## 1. Domain preparation and authoring eligibility

- [x] 1.1 Add focused regression tests for an approved graphics-only project with no registry/ledger, unchanged preparation, preserved fulfilled/failed entries, and stale/corrupt input recovery.
- [x] 1.2 Implement/export the explicit idempotent materialization preparation operation through domain persistence and registration, with complete unresolved coverage and no implicit fulfillment or rebinding.
- [x] 1.3 Add nonmutating preparation inspection using public current editorial/approval/timeline/registry/ledger boundaries; distinguish supported unresolved authoring from fulfilled visual readiness and block unsupported, failed, and tampered evidence.
- [x] 1.4 Verify registry initialization, missing dependencies, persistence/registration failure, retry, and upstream-change/conflict handling with prior valid state preservation.

<!-- MID-PHASE-HANDOFF:1 -->
### ↳ Phase 1 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 1 completed · recommendation: handoff after the user reported 222K of current context · user chose: handoff (`ok create the handoff`).
**Boundary assessment:** The session loaded the complete planning artifacts, public service/persistence/inspection contracts, regression fixtures, RED/GREEN evidence, and integration records. The user reports 222K of current context; no token percentage is inferred. Section 2 contains four heavy tasks spanning canonical declarations/authorization, facade revalidation, default startup, route/client/resource types, UI presentation, and integrated verification. A fresh session reduces context-quality risk. Recoverability is good: approved interfaces and limits are recorded below, current public symbols were cross-checked, focused checks were rerun successfully, and the next task is unambiguous. Reloading this evidence costs less than carrying the accumulated session into the next section.
**Progress:** 4/16 overall · Phase 1: 4/8 · schema: `spec-driven` · branch: `repair-render-package-input-preparation`.
**Completed section:** 1. Domain preparation and authoring eligibility.
**Next section:** 2. Canonical request creation and shell wiring (still Phase 1).
**Last completed task:** 1.4 Verify registry initialization, missing dependencies, persistence/registration failure, retry, and upstream-change/conflict handling with prior valid state preservation.
**Next task:** 2.1 Extend the backend builder to derive complete registered editorial/timeline/narration/caption/export/audio/visual/registry declarations and deterministic bounded scene/requirement authorization while preserving compatible operator constraints.
**Test directory:** `tests/23_repair-render-package-input-preparation/`.

**Focused verification:**
- Handoff recheck: `npm test -- tests/23_repair-render-package-input-preparation tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts` → 4 files / 49 tests passed (40 change-local scenarios plus 9 existing command scenarios).
- Handoff recheck: `npm run build` → passed (`tsc --noEmit`).
- `git diff --check` → passed before and after writing this handoff.
- Section 1 regression evidence: `npm test -- tests/23_repair-render-package-input-preparation tests/04_asset-rights-registry tests/13_production-narration-timeline tests/14_structured-visual-asset-materialization` → 57 files / 230 tests passed. The final byte-size fixture adjustment was subsequently verified by the handoff recheck above.
- `openspec instructions apply --change repair-render-package-input-preparation --json` → `ready`, 4 complete / 12 pending. The dynamic instruction remains to read context files, work through pending tasks, mark completion, and pause for blockers/clarification.
- Project index/active blocks and change-local links were reconciled; all current `PIL-27/28/29` status links resolve. The archive exists and was not loaded wholesale.
- This is focused section-boundary evidence. No full-suite, phase-completion, final integration, or creative-proof gate is claimed.

**RED/GREEN evidence since previous handoff:**
- Approved batch 1.1–1.2: RED 9 scenarios failed because public `prepareForAuthoring` was missing; GREEN complete unresolved initialization/registration, idempotent reruns, preserved entries/context, changed bindings/coverage rejection, corrupt/tampered recovery, and missing approval passed.
- Task 1.3: RED 12 scenarios failed at the missing public inspector. Later RED caught falsely authorable changed registry bytes, disappeared registered evidence, and lost ledger registration. GREEN read-only inspection distinguishes pending graphics from visual readiness and returns exact recovery for unsupported, failed, stale, tampered, or missing registered evidence.
- Task 1.4: RED preparation incorrectly saved after upstream changes/intervening fulfillment, threw input-reader errors, accepted overlapping preparation, and accepted a foreign-project ledger. Additional RED covered inspection's foreign-project and frozen byte-size checks. GREEN all failure/retry/conflict, binding, and preservation scenarios passed through real registry/workspace/materialization persistence and real timeline validation; current editorial/current-input evidence is injected at its public reader boundary.

**Changed public surfaces and carried decisions:**
- `src/visual-materialization/visual-materialization-service.ts`: public `VisualMaterializationService.prepareForAuthoring`; domain persistence/registration owns writes and versioning. A per-service preparation guard rejects overlapping preparation, and current storyboard/approval/coverage/ledger authority is reread before returning unchanged or saving. This is not global or cross-process transaction protection.
- `src/visual-materialization/index.ts`: public issue vocabulary adds `materialization-conflict` and `preparation-input-failed`; schema version remains 1.
- `src/entrypoint/visual-materialization-command.ts`: public command union/dispatch adds `prepare-for-authoring`, returning portable success or structured failure.
- `src/assets/asset-rights-registry-service.ts`: public `inspectAssetRegistry` and `InspectAssetRegistryResult` read existing evidence and its raw content identity without ensuring files or registering artifacts. This service method is distinct from the existing pure `inspectAssetRegistry(value)` schema inspector exported from `src/assets/asset-registry.ts`.
- `src/production-workflow/production-package-preparation-inspector.ts`: public inspector/types return `authorable` current evidence, pending graphics, preparation flags, visual readiness and warnings, or subject-specific `blocked` issues. It consumes public current readers, validates registration evidence, and never calls initializing registry reads.
- `src/index.ts`: exports the inspector and its public types, plus `InspectAssetRegistryResult`; the existing service/command exports expose the new preparation operation.
- `tests/14_structured-visual-asset-materialization/visual-materialization-command.test.ts`: its typed fake service now includes the added public preparation method. Existing command behavior remains verified.

- User approved the two-phase plan, Phase 1 interface approach, and bounded behavior batch 1.1–1.2. Test directory: `tests/23_repair-render-package-input-preparation/`.
- Completion level: domain/command/inspection boundary implementation. Section 2 and Phase 2 remain incomplete; no application or producer runtime closure is claimed.
- `VisualMaterializationService.prepareForAuthoring({ projectId })` returns the existing mutation result union (`saved`, `unchanged`, `blocked`, `invalid`, `failed`, `not-found`). It initializes complete unresolved coverage through domain persistence/registration, preserves current entries/versions, rejects stale binding and foreign-project ledgers, rereads authority before publishing, and rejects overlapping preparation on the same service. New issue codes: `materialization-conflict` and `preparation-input-failed`.
- Root-public `runVisualMaterializationCommand` accepts `prepare-for-authoring`; failure remains `ok: false` with portable structured diagnostics.
- `AssetRightsRegistryService.inspectAssetRegistry` reads existing registry/manifest/raw content identity without initialization or registration. Missing files return `missing`; invalid project/schema/storage or missing dependencies remain structured failures.
- Root-public `createProductionPackagePreparationInspector` consumes workspace load, an authoritative approved-storyboard reader, public timeline readiness, read-only registry inspection, public materialization persistence read, and optional frozen-file identity inspection. It returns `authorable` with current evidence, preparation flags, pending scene/requirement/kind records, visual readiness, and warnings, or `blocked` with subject-specific issues. Its ephemeral empty registry is only a read model, never persisted. File inspection is mandatory when fulfilled registered media needs verification.
- Task 2.3 must construct the storyboard reader from real editorial metadata and current approval reads; the current domain tests inject that input boundary and exercise real timeline validation, registry, workspace, and materialization persistence.
- Section 2 must consume the inspector, keep GET inspection free of preparation, compare submitted canonical evidence/constraints before mutation, ensure registry then prepare ledger, reread complete registrations, and allocate only the resulting canonical handoff. Versioned deterministic authorization remains to be implemented in `instructions` and bound to storyboard approval plus eligible scene/requirement IDs.
- Phase 2 owns the shared production visual factory, actual runnable CLI and cross-process coordination, producer guidance, finalizer/import/restart proof, and creative validation. The prior-output sentinel test proves byte preservation only; it is not final package or creative proof.
- Existing background backend watcher appended reload messages to `.dev-server/backend.log`; no app/server was launched by this apply session. Process-owned output is left untouched.

**Required artifacts and evidence:**
- `openspec/changes/repair-render-package-input-preparation/tasks.md`: read the complete phase plan, ledger, latest handoff, and Section 2 task scope before choosing the next task. Preserve checked Section 1 tasks and the previously approved Phase 1 interfaces unless a material contract change is discovered.
- `openspec/changes/repair-render-package-input-preparation/proposal.md` and `design.md`: read complete files for explicit preparation/inspection ownership, current identity derivation, bounded authoring, stale browser payload handling, and unchanged task/package ownership.
- `openspec/changes/repair-render-package-input-preparation/specs/visual-asset-materialization/spec.md`, `specs/local-frontend-backend-shell/spec.md`, and `specs/agent-skill-handoff/spec.md`: read complete capability specs; all three constrain the next request-creation section.
- `planning/integration-ledger.md`: complete index and relevant active PIL-27/28/29 blocks; `planning/integration-ledger-closed.md`: resolve only relevant archived evidence (PIL-11/12/14/15 were previously read for existing contracts). No formal blocking change is declared.
- Read each changed public file listed above and rerun the handoff focused tests/build before implementation to cross-check resume claims.
- `tests/23_repair-render-package-input-preparation/materialization-preparation.test.ts`, `preparation-inspection.test.ts`, `preparation-failure-retry.test.ts`, `helpers/materialization-project.ts`, and `helpers/current-timeline.ts`: exact scenario and fixture evidence. Fixtures use disposable `/tmp` workspaces; the authoritative approved-storyboard/current-input boundary is supplied, while domain persistence/registration/validation is real.
- Next-task starting surfaces: `src/production-workflow/production-package-request-builder.ts`, `src/production-workflow/production-workflow-service.ts`, and `src/backend/start.ts`. These are not yet repaired: the builder still requires only a registered timeline, facade `createPackageRequest` still delegates the submitted request directly, and startup still constructs the builder with only `workspace`. Existing request/startup/selection tests in `tests/18_surface-production-workflow-and-quality/` and `tests/19_fix-render-package-handoff-selection/` describe the affected public behavior. Section 2 has not been classified, tested, or implemented in this session.

**Integration ledger state:** Project `planning/integration-ledger.md` index: 25 Closed (archive), 1 Deferred (PIL-6, active, separate named editorial-handoff owner), 1 In progress (PIL-27, active), 2 Open (PIL-28/29, active), 0 Not applicable. Change-local: ICL-1/PIL-27 In progress; ICL-2/PIL-28 Open; ICL-3/PIL-29 Open. No record was closed or deferred by this session. Every change-local link resolves and active index/block status agrees.
**Unresolved obligations:**
- PIL-27/ICL-1: tasks 2.1–2.4 own complete canonical declarations, compatible constraints, deterministic versioned scoped authorization, creation-time revalidation, sequential preparation, fresh registration reads, default construction from actual editorial/approval services, route/client/UI reachability, and focused runtime proof. Tasks 4.1–4.2 still own restart/finalizer/import closure. Domain-only Section 1 completion is not a usable application fix.
- PIL-28/ICL-2: tasks 3.1–3.3 and 4.2 own the shared production visual factory, runnable local CLI, task/project/approval/path/requirement authorization, refreshed identities, and serialized/rejected producer conflicts across processes. No runnable production producer bridge has been added yet.
- PIL-29/ICL-3: tasks 3.4 and 4.3–4.4 own exact invocation/setup docs, producer skill/references/evaluations, legacy-task recovery guidance, universal cases, and opt-in creative proof. No new external/configuration dependency has been introduced; existing command/runtime/path obligations remain Open until that proof.
- `.dev-server/backend.log` contains reload output from the already running operator watcher. Preserve the user's process and its output. Implementation changes remain uncommitted; no operator project migration or new server/browser process was performed.

**Resume:** Clear context → `$openspec-apply-change repair-render-package-input-preparation` (equivalent workflow invocation: `/opsx:apply repair-render-package-input-preparation`). Resume incomplete Phase 1 at task 2.1 after cross-checking this handoff and rerunning its focused verification. Do not ask to reapprove unchanged carried interfaces or the already approved Phase 1 plan; obtain a new checkpoint only for a material uncovered seam. Stop at the Phase 1 gate after Section 2 rather than starting Phase 2.
<!-- END-MID-PHASE-HANDOFF:1 -->

## 2. Canonical request creation and shell wiring

- [x] 2.1 Extend the backend builder to derive complete registered editorial/timeline/narration/caption/export/audio/visual/registry declarations and deterministic bounded scene/requirement authorization while preserving compatible operator constraints.
- [x] 2.2 Make explicit facade creation revalidate the submitted request against current evidence, prepare records sequentially, reread identities, and create only the resulting canonical handoff; reject stale/conflicting input and never rewrite legacy tasks.
- [x] 2.3 Wire default startup, route/client/resource types, root exports, and request action presentation; inspection must not perform preparation and UI must distinguish pending graphic authoring from render eligibility.
- [x] 2.4 Add default-service API/client and focused UI tests for first creation, independent blockers, missing dependencies, retry, stale submission, existing selected-task recovery, and preserved prior package resources; run focused suites/build/diff gate.


<!-- PHASE-VERIFICATION:1 -->
### Phase 1 verification — sandbox failures diagnosed

**Status:** All 8 Phase 1 task checks are complete (8/16 overall). The earlier three failures were reproduced and traced to sandbox restrictions on Node child-process stdout/stderr classification. The complete suite outside the sandbox passed 264 files / 1,016 tests, with two opt-in files/tests skipped. The temporary exception is superseded by this passing result. Application and test code remained unchanged throughout the investigation. See [verification-notes.md](verification-notes.md).
**Required next work:** Preserve the sandbox diagnosis and keep all tests enabled. Task 4.4 must perform final verification with approved execution outside the sandbox when captured Node subprocess output is required; if unavailable, report the known environment limitation. Earlier `MID-PHASE-HANDOFF:1` is historical; tasks 2.1–2.4 have been implemented and verified individually. Phase 2 implementation has not started.
**Passing task evidence:** `npm test -- tests/23_repair-render-package-input-preparation tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection` → 47 files / 240 tests passed, one opt-in production smoke skipped; `npm run build` and `git diff --check` passed. `openspec validate repair-render-package-input-preparation --type change --strict --no-interactive` passed.
**Historical failing gate evidence (sandbox runs):** `npm test` and `npm test -- --maxWorkers=2` each → 2 files / 3 tests failed, 262 files / 1013 tests passed, two opt-in tests skipped. `tests/16_video-render-package-skill/finalize-manifest.test.ts` cases `creates, reuses, versions, and preserves a structurally valid package` and `requires new producer drafts to declare structured quality-review evidence` receive empty child stdout/stderr. `tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts` case `captures ordered logs without a shell and enforces timeout and cancellation` receives empty stdout/stderr with exit code 0. Isolated diagnostic `npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts --maxWorkers=2` passed 8 tests. Direct Node stdout/stderr sanity check also passed. The cause was initially unknown; the subsequent diagnosis and passing verification below supersede that uncertainty. No product code was changed to accommodate the failures. Original logs: `/tmp/repair-render-package-phase1-tests.log`, `/tmp/repair-render-package-phase1-tests-limited.log`.
**Confirmed diagnosis and passing full suite:** Sandbox `getsockopt(fd, SOL_SOCKET, SO_TYPE, ...)` returns `EPERM`; Node reports child stdout/stderr handle type `UNKNOWN` and selects dummy `Writable` streams that discard buffers while reporting success. Outside the sandbox, socket inspection succeeds, handles classify as `PIPE`, and output is captured. The same isolated eight tests fail inside and pass outside the sandbox even with identical redirection. `npm test -- --maxWorkers=2`, executed outside the sandbox with unchanged code, passed 264 files / 1,016 tests with two opt-in files/tests skipped in 56.65 seconds. Log: `/tmp/render-package-diagnostic-full-unsandboxed.log`. Exact evidence and limitations: [verification-notes.md](verification-notes.md).
**Public decisions to retain:** Builder inspection uses the current public preparation inspector and verifies all canonical registrations/current registered bytes. Default facade creation revalidates submitted instructions/declarations before writes, ensures registry then prepares ledger, rereads identities twice, and allocates only a complete canonical handoff. Root-public formatter/parser/type use `render-package-visual-authorization.v1` inside `<render-package-visual-authorization>` tags; scope fixes project, approved storyboard, pending `typography-only`/`generated-graphic` scene/requirement identities, registrations and compatible operator constraints. This is bounded operator intent, not authentication. Phase 2 must revalidate current authority, support legitimate ledger/registry identity changes caused by authorized recording, and add the exact runnable command/guidance. Workspace registration identities retain existing UTF-8 text hashing, while frozen-media content identities hash raw bytes. Per-service overlap guards do not promise cross-process transactions. HTTP 200 creation outcomes require checking `status === "created"`; blocked/conflict/unavailable outcomes retain subject-specific recovery and prior resources/selection. GET inspection performs no preparation; unrelated existing read side effects are explicitly outside this guarantee.
**Audited obligations:** No formal blocking change or new runtime dependency/configuration was introduced. Current editorial/approval, timeline, registry, ledger, registration, durable handoff, package, renderer and quality public boundaries remain reachable/handled; existing generic asset editing, rights/media intake, historical package reads and publishing keep their entrypoints. Producer recording/factory/CLI ownership remains tasks 3.1–3.3; exact invocation/docs/evaluations remain task 3.4; persisted restart/finalizer/import closure remains tasks 4.1–4.2; creative/final gates remain tasks 4.3–4.4. No completed or creative closure claim is made. No material design divergence; the exact command in instructions is an explicitly unfinished Phase 2 integration obligation.
**Ledger state:** Project index: 25 Closed (archive), 1 Deferred (active PIL-6, separate named editorial-agent workflow owner), 1 In progress (active PIL-27), 2 Open (active PIL-28/29), 0 Not applicable. Local: ICL-1 In progress, ICL-2/3 Open. Links and active/index statuses reconcile; relevant archived PIL-11/12/14/15 contracts were reread, and the regression suite rechecks their structural boundaries without asserting new creative proof. No closure/defer transition was made.
**Workspace:** Phase 1 implementation was subsequently committed as `86e42aa`. Investigation and this update changed documentation only; standalone probes/logs are under `/tmp`. During the original apply run, already-running operator watchers appended `.dev-server/backend.log` and `.dev-server/frontend.log`; their process-owned output was preserved. All test-owned servers and disposable project fixtures were cleaned up. No operator project migration or rendering was performed.
**Resume:** `$openspec-apply-change repair-render-package-input-preparation` may proceed to Phase 2 preparation at task 3.1, retaining the confirmed sandbox diagnosis and passing full-suite evidence. Preserve the public decisions and unresolved integration obligations above; follow the normal next-phase interface checkpoint.
<!-- END-PHASE-VERIFICATION:1 -->

## 3. Runnable producer composition boundary

- [x] 3.1 Extract/reuse a narrow production visual dependency factory with an explicit project locator; expose authorized current identity inspection and composition recording without server, provider, or fixture-only dependencies.
- [x] 3.2 Add a repository CLI/npm invocation accepting project/request/operation/declaration input; validate containment, task/project/current approval and scoped authorization before delegating to the root-public composition boundary.
- [x] 3.3 Add subprocess tests for mounted-style project roots, missing command/runtime/path setup, unauthorized/stale/unsupported requests, sequential/idempotent/conflicting recordings, and preservation of unrelated visual/task/package state.
- [x] 3.4 Update video-render-package skill/references/evaluations, README, and docs/render-package.md with exact invocation, refreshed identity rules, supported graphics scope, legacy-task recovery, and unchanged application ownership; run the four universal producer cases.

<!-- MID-PHASE-HANDOFF:2 -->
### ↳ Phase 2 Section Handoff — INCOMPLETE
> User-selected section-boundary handoff. Resume this phase; do not treat it as phase completion.

**Trigger:** Section 3 completed · recommendation: handoff because this session
combined domain guards, shared runtime extraction, provider-free CLI wiring,
subprocess diagnostics, guidance contracts and four independent browser
evaluations · user chose: handoff ("write the handoff", 2026-10-12).
**Boundary assessment:** Current context spans production visual/timeline,
source/editorial/approval/timing readers, authorization and registration/hash
contracts, CLI containment/locking, RED/GREEN evidence, sandbox restrictions,
and three active integration obligations. No context percentage is asserted.
The next section contains four substantial persisted-integration, creative-smoke
and final-audit tasks involving API/client/default services, restart, actual
producer processes, finalizer, selected-task import and full regression gates.
A fresh session reduces verification/reasoning risk. Handoff recovery is strong:
public decisions are in code/docs, exact results and identities are recorded
below and in producer-evaluation-notes.md, ledger owners are explicit, and task
4.1 is the unambiguous next task. Temporary evaluation files may expire; their
durable summary and reusable fixture helper prevent dependence on tacit context.
**Progress:** 12/16 overall · Phase 2: 4/8
**Completed section:** 3 — Runnable producer composition boundary
**Next section:** 4 — Persisted closure and completion gate
**Last completed task:** 3.4 — Producer skill/references/evaluations, exact
invocation and identity/recovery guidance, four universal producer cases.
**Next task:** 4.1 — Add a temporary-project integration test beginning with
approved graphics, narration/captions/timeline, and no preparation files;
inspect, request through production API/client/default services, restart, and
verify registered unresolved coverage plus empty registry.
**Test directory:** `tests/23_repair-render-package-input-preparation/`

**Focused verification:**
- `npm test -- tests/23_repair-render-package-input-preparation tests/05_agent-skill-handoff tests/16_video-render-package-skill tests/18_surface-production-workflow-and-quality tests/19_fix-render-package-handoff-selection`
  → 65 files / 293 tests passed, one opt-in test skipped; approved execution
  outside the sandbox, `/tmp/repair-render-package-section3-focused.log`.
- `node --import tsx /tmp/repair-render-package-parent-review.mts`
  → all four sealed packages passed public schema/semantic hash, complete
  member inventories and byte hashes, fresh current six identities, ready
  visual status and empty pending graphics. Results:
  `/tmp/repair-render-package-parent-review.json`.
- `npm run build` → passed after final fixture/helper and guidance changes.
- `openspec validate repair-render-package-input-preparation --type change --strict --no-interactive`
  and `git diff --check` → passed. Handoff-only documentation/ledger edits are
  checked again with these commands and ledger/marker consistency checks.
- `python3 /tmp/repair-render-package-handoff-check.py` → passed: all 29
  project index records resolve to matching active/archive status, the three
  local links match, 12/16 checkboxes and exact Section 4 pending tasks match,
  the handoff is correctly placed, public files exist, and evaluation/npm JSON
  remains valid. This temporary check can be reconstructed from these assertions.
- Earlier Section 3 full checks passed outside the sandbox: task 3.1,
  `npm test -- --maxWorkers=2` → 265 files / 1,028 tests, two opt-in tests skipped;
  task 3.2, same command → 266 files / 1,032 tests, two opt-in tests skipped.
  These are historical supporting checks, not the final task 4.4 gate.

**RED/GREEN evidence since previous handoff:**
- 3.1 (behavior): nine public producer cases failed at missing factory;
  two domain guard cases initially saved conflicting evidence. Twelve final
  producer/domain cases pass, including authority change before save.
- 3.2 (behavior): four actual-launcher cases failed at the missing command;
  all passed with provider-free production construction and real locking.
- 3.3 (mechanical regression extension): no artificial RED. Sixteen actual
  subprocess cases pass for setup, authority, containment, stale inputs,
  sequential/idempotent/conflicting and simultaneous recordings, unrelated
  state preservation and legacy recovery. A test snapshot initially followed
  a symlink into `/tmp`; its isolated target was corrected before runtime proof.
- 3.4 (behavior plus contract/evaluation work): both public prepared-guidance
  and legacy-recovery tests failed before implementation and pass afterward.
  All four fresh-agent universal cases passed actual CLI/browser/finalizer
  execution and independent parent review; exact provenance, warnings and
  preservation/lifecycle controls are in `producer-evaluation-notes.md`.

**Changed public surfaces and carried decisions:**
- `src/index.ts` exports `createProductionVisualRuntime`,
  `createProductionTimelineRuntime`, `createRenderPackageVisualProducer`,
  `runRenderPackageVisualCommand`, and provider-free source/editorial/approval/
  speech-timing readers. `src/backend/start.ts` shares the real timeline/visual
  construction; its default-service return type now preserves concrete services.
- `src/production-workflow/render-package-visual-producer.ts`: `inspect` and
  `recordComposition` verify the registered stored task, canonical declarations,
  bounded versioned authorization, current approval, current bytes and pinned
  non-ledger registrations. Only authorized ledger evolution is accepted;
  recording does not change registry. Return all six refreshed identities plus
  current registrations/readiness/pending graphics. Identical declarations
  are unchanged; replacement conflicts; malformed declarations cause no writes.
- `src/visual-materialization/visual-materialization-service.ts`: optional
  `expectedStoryboard`/`expectedMaterializationHash` guard composition recording
  at initial read and before save. Existing unguarded callers retain behavior.
- `src/entrypoint/render-package-visual-command.ts` and
  `scripts/render-package-visuals.mjs`: actual `npm run render-package:visuals --
  --project <root> --request <contained-request> --operation inspect` or
  `record-composition --declaration <contained-json>`; JSON is
  `{sceneId, requirementId, declaration}`. Node >=22 and installed repository
  tsx are required. Success JSON goes to stdout/exit 0; failures to stderr/exit 1.
- Explicit existing real project root, unique workspace identity, canonical
  contained registrations/inputs and symlink-free project contents are required.
  Record uses atomic `.render-package-visuals.lock` directory creation, preserves
  foreign locks and releases only its acquired lock. This serializes cooperative
  producers; no transaction against arbitrary concurrent app/manual writers is
  claimed. Domain guards and final import freshness remain necessary.
- CLI reads construct no server/providers and do not implicitly prepare old
  tasks. Legacy timeline-only tasks require explicit preparation and a new
  request. Supported unresolved scope is typography/generated graphics; fulfilled
  media is reused and missing media remains blocked. Request/status/result,
  import, package approval and render stay application-owned.
- Workspace registration hashes retain existing UTF-8 text semantics; raw
  frozen/media/member hashes use bytes. Refresh all six current identities after
  each recording and immediately before sealing. A ledger change does not
  authorize changes to pinned registry/editorial/narration/caption/timeline inputs.
- `src/agent-handoff/agent-skill-handoff-service.ts`, authorization formatter,
  README, `docs/render-package.md`, and repository producer skill/references
  expose actual command/setup, refreshed identities, legacy and lock recovery.

**Required artifacts and evidence:**
- Read this latest block first; `MID-PHASE-HANDOFF:1` and
  `PHASE-VERIFICATION:1` are historical Phase 1 boundaries superseded for current
  progress by this block. Phase 1 remains verified; Phase 2 interfaces were
  user-approved ("it does"). Resume within Phase 2, after code/evidence cross-check.
- `proposal.md`, `design.md`, all three `specs/*/spec.md`, current tasks/ledgers
  and `producer-evaluation-notes.md`: acceptance, ownership and exact case results.
- `verification-notes.md`: known sandbox Node child stdout/stderr loss caused by
  denied socket-type inspection. Subprocess-sensitive final checks need approved
  outside-sandbox execution. Keep tests enabled and product code unchanged for
  this environment issue; IPC/local browser binding may also require escalation.
- `tests/23_repair-render-package-input-preparation/helpers/default-project.ts`:
  reusable actual default services/API/client fixture with optional visual
  requirements; no real external provider calls. Reuse for persisted integration.
- `helpers/producer-evaluation-projects.ts`: standalone synthetic evaluation
  fixture preparation, six approved 32-second scenes, real PNG browser capture,
  four profiles and actual request preparation. Test-owned servers/browser close;
  standalone runner exits after saving its summary. Media seeding uses the real
  asset API; call `ensureAssetRegistry` after `registerAsset` to publish the updated
  registry registration before canonical package request creation.
- Producer/domain, actual subprocess and guidance tests in the stable test
  directory cover Section 3 boundaries. Existing finalizer/import, production
  workflow/quality, local-render runtime and selected-task suites supply Section
  4 patterns; keep structural proof distinct from browser creative validation.
- `.codex/skills/video-render-package/SKILL.md` and references (especially
  `producer-command.md` and `evaluation.md`) describe the actual authoring
  contract. Protected `.codex` edits may need approval; do not bypass sandbox rules.

**Integration ledger state:** Project index and active/archive reconcile:
25 Closed, 1 Deferred (PIL-6, separately owned future
`wire-agent-handoff-local-shell`), 3 In progress (PIL-27/28/29), 0 Open or Not
applicable. All three local ICL-1/2/3 remain In progress, linked respectively to
PIL-27/28/29. Relevant archived PIL-11/12/14/15 stay Closed; no new closure or
deferral is asserted. Project files: `planning/integration-ledger.md` and
`planning/integration-ledger-closed.md`; local records are above.
**Unresolved obligations:**
- PIL-27/ICL-1: task 4.1 persisted first-run/preparation/restart proof; task 4.2
  current selected-task package import/readiness/approval eligibility.
- PIL-28/ICL-2: task 4.2 complete persisted actual CLI → refreshed identities →
  finalizer → selected import, with failures preserving prior valid state.
- PIL-29/ICL-3: task 4.3 opt-in realistic graphics-only first-run and legacy
  recovery creative smoke, then task 4.4 setup/surface/configuration/ledger and
  final verification audit. Universal evaluations do not replace these tasks.
- Task 4.4 must run focused regressions, full `npm test` once using an execution
  mode that preserves Node child output, build, strict validation and diff check;
  close only obligations with actual evidence. No required final gate is waived.
- No material design divergence or new external provider/configuration dependency
  was introduced. The legacy generic editorial handoff's PIL-6 remains separate.

**Workspace:** Branch `repair-render-package-input-preparation`, latest commit
`e691f28` (Phase 1 sandbox diagnosis). Section 3 implementation and this handoff
are uncommitted. Preserve existing changes. All smoke/evaluation work stayed in
isolated `/tmp` projects; four case roots are retained in evaluation notes.
Operator project/workflow processes were not changed. No import, package approval
or final render was performed. Section 4 has not been started.

**Resume:** Clear context → `$openspec-apply-change repair-render-package-input-preparation`
(equivalent workflow entry: `/opsx:apply repair-render-package-input-preparation`).
<!-- END-MID-PHASE-HANDOFF:2 -->

## 4. Persisted closure and completion gate

- [x] 4.1 Add a temporary-project integration test beginning with approved graphics, narration/captions/timeline, and no preparation files; inspect, request through production API/client/default services, restart, and verify registered unresolved coverage plus empty registry.
- [x] 4.2 Continue through the actual local command for every graphic, reread all identities, finalize a contained minimal package with qualityReview, and import through the selected task; assert current package readiness/approval eligibility and failure preservation without auto-approval/rendering.
- [x] 4.3 Verify realistic graphics-only first-run and legacy-request recovery evidence with an opt-in HyperFrames creative-proof smoke using existing tool capability checks; keep structural fixtures clearly separate from creative validation and do not mutate the operator project.
- [x] 4.4 Complete startup/route/client/UI/CLI/export, dependency-surface, configuration, and ledger audits; run focused regression suites, full npm test once, npm run build, strict OpenSpec validation, and git diff --check; record actual proof and close only verified obligations.

### Final verification — implementation complete

All 16 tasks and both phases are complete. The latest mid-phase handoff is
historical and superseded by this final gate. Full suite: 268 files / 1,048
tests passed, four opt-in tests skipped; new opt-in browser smoke separately
passed both cases. Build, strict validation, diff and whole-change integration
audits passed. Project index: 28 Closed / 1 validly Deferred (PIL-6); local
ICL-1/2/3 are Closed. Exact proof, contracts, concurrency/environment limits,
retained temporary evidence and cleanup are in
[final-verification-notes.md](final-verification-notes.md). No phase handoff,
automatic approval/render or operator-project mutation was performed.
