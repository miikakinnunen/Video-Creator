# Phase 1 evidence

## Interface approval

The operator approved the proposed three-phase plan and Phase 1 interface in the apply conversation. Section 1 targets bounded producer input, validation without mutation, coordinated editorial publication with immutable staged bytes, and generated import/result/preview via default startup. The generated-result service uses the project locator, editorial service and production decoder. See Tasks 1.1–1.4 for exact contracts.

## Task 1.1

Contract, boundary implementation. Task 1.2 owns enforcement and Task 1.4 owns runtime wiring. A behavior RED would test an importer outside this task. The type check catches inconsistent fixture/manifest field declarations. The direct cross-check catches file-name, manifest example and publication-order drift.

- `npm run build` passed. The typed [producer contract](../../../../../src/artifacts/generated-result-contract.ts) defines fixed paths and limits. [Fixtures](../../../../../tests/36_import-generated-storyboard-images/fixtures/generated-handoff.ts) represent mixed visual intent, intentional empty results, stale exact-byte identity, and unsupported manifest version.
- A Python comparison of the JSON code blocks in the [repo handoff reference](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) and the companion skill's `references/scene-image-handoff.md` passed byte-for-byte, including both illustrative digests. The same check matched all three path names and the atomic manifest rename. The fixture writes editorial and images before its manifest rename. These are contract checks. Real producer output remains with Task 3.1.
- ICL-3 / PIL-67 moves to In progress. Tasks 3.1 and 3.3 own real producer output and first-use guidance.

## Task 1.2

Behavior, boundary implementation. `inspectGeneratedResult` validates producer inputs without mutating editorial or visual state. Runtime wiring is Task 1.4.

- Public RED using `npm test -- tests/36_import-generated-storyboard-images/validation.test.ts --maxWorkers=2` returned 21 assertion failures against the inactive boundary. During implementation the valid fixture exposed invalid storyboard script coverage, corrected by splitting scenes at script section boundaries.
- `npm test -- tests/36_import-generated-storyboard-images/validation.test.ts tests/27_scene-image-intake/static-image-decoder.test.ts tests/06_research-script-storyboard-artifacts/artifact-set-validation.test.ts --maxWorkers=2` passed (57 tests, 3 files). Mixed and empty manifests preserve declared byte identity and framing. Missing, stale, malformed, foreign, unmapped, unsafe, altered, oversized and undecodable inputs preserve active file bytes. A native decoder failure reports the existing installation recovery. Independent checks cover manifest, editorial, image, batch and count limits.
- `npm run build` passed after wiring the validation boundary and its source fixture.
- ICL-1 / PIL-65 moves to In progress. Task 1.3 owns immutable staging and recoverable publication. Task 1.4 owns real startup, source/decoder setup behavior and HTTP access.

## Task 1.3

Behavior, boundary implementation. `createGeneratedResultService` exposes import, state and exact-byte preview. Task 1.4 owns default-startup wiring.

- Public RED using `npm test -- tests/36_import-generated-storyboard-images/publication.test.ts --maxWorkers=2` returned 4 failures against an inactive public service. The initial fixture invocation had incorrectly treated the workspace create result as discriminated. The corrected run reached the public service.
- `npm test -- tests/36_import-generated-storyboard-images tests/06_research-script-storyboard-artifacts --maxWorkers=2` passed (55 tests, 12 files). A generated result binds the exact active version. A repeat keeps a single version. A new manifest for the same editorial content preserves the existing editorial version and revokes older preview IDs. Producer-file rewrites do not alter frozen preview bytes across a service restart. Injected filesystem registration interruption leaves the receipt unavailable and retry repairs registration without creating a second version. A manual editorial mutation that wins during inspection rejects the stale import.
- `npm run build` passed. The normal editorial publication queue and existing project mutation lease cover the receipt checkpoint, atomic active/version files, registration and receipt publication. Lease recovery after a stopped process follows the existing lock instructions.
- ICL-1 / PIL-65 remains In progress for HTTP reachability in Task 1.4.

## Task 1.4

Behavior, runtime capability. The default `createLocalShellServerDependencies` graph registers the generated result routes in `createLocalShellServer`, using its real workspace, source collection, editorial service and native static decoder.

- Public RED using `npm test -- tests/36_import-generated-storyboard-images/default-generated-http.test.ts --maxWorkers=2` returned four failures because the production routes returned 404.
- `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2` passed (31 tests across 3 files). The HTTP smoke opened the default factory on loopback with an ephemeral port and isolated temporary workspace. Source discovery used deterministic external responses. POST import, GET state and GET PNG all returned 200, with exact original bytes, inspected MIME, `nosniff` and no caching. Foreign, path-shaped, and byte-tampered preview identities returned typed 404. A supplied path query or POST field returned typed 400; valid reimport repaired tampered storage.
- The same runtime suite confirmed missing/stale handoff recovery (400), intentional empty results (200), manual editorial import and stale result state (409), unavailable decoder and storage (503), and the existing stopped-owner lock recovery (409 then successful retry). Sibling project and health reads remained available. Test-owned workspaces and the listener are cleaned up.
- `npm test -- tests/36_import-generated-storyboard-images tests/06_research-script-storyboard-artifacts tests/27_scene-image-intake --maxWorkers=2` passed during integration (309 tests, 2 opt-in skips) before the HTTP file was added, covering existing scene-image and editorial behavior including approval history, reconciliation and concurrent upload.
- ICL-1 / PIL-65 closes after reachable HTTP proof, actionable decoder and storage recovery, the setup links in [Generated storyboard image handoff v1](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1), and the existing decoder/lease setup and failure behavior. Phase 2 owns storyboard controls and confirmed attachment. Phase 3 owns producer and render proof.

## Public and runtime surface

- [Producer contract](../../../../../src/artifacts/generated-result-contract.ts) defines manifest `schemaVersion: 1`, `projectId`, exact lowercase-hex `artifactSetSha256`, and `images`. Entries use `sceneId`, `requirementId`, `path`, `sha256`, `fit` (`contain` or `cover`), and `provenance` with `kind: "ai-generated"`, required prompt, optional tool and model. The only mapped visual kind is `supplied-image`. Producer input files are `artifacts/research-script-storyboard/generated-artifact-set.json`, `artifacts/research-script-storyboard/generated-scene-images.json`, and regular image files inside `artifacts/research-script-storyboard/generated-scene-images/`.
- [Validation boundary](../../../../../src/artifacts/generated-result-validation.ts) returns `validated`, `invalid`, or `unavailable`. Issue codes are `missing-handoff`, `invalid-manifest`, `invalid-editorial`, `identity-mismatch`, `invalid-mapping`, `invalid-file`, `size-limit`, `invalid-image`, `decoder-unavailable`, and `storage-unavailable`. Actionable issues include optional `sceneId` and `path`. Validation passes the inspected bytes, image metadata and exact input digests to publication.
- [Generated result service](../../../../../src/artifacts/generated-result-service.ts) exposes `importResult` (`imported`), `readResult` (`ready`, `empty`), and `readPreview` (`ready` with inspected MIME and verified bytes). Shared failures are `invalid`, `unavailable`, `conflict`, and `not-found`. Additional codes are `publication-pending`, `editorial-changed`, `preview-unavailable`, and `project-not-found`. Preview MIME is `image/png`, `image/jpeg`, or `image/webp`. The current snapshot carries `projectId`, `resultId`, `artifactVersion` (`version` and `hash`), and `candidates`. Candidate fields are `candidateId`, `sceneId`, `requirementId`, `contentSha256`, `fit`, `provenance`, `mediaType`, `byteSize`, `width`, and `height`. Result and candidate identities are opaque lowercase-hex strings scoped to the project and receipt.
- [Editorial publication](../../../../../src/artifacts/research-script-storyboard-artifact-service.ts) runs under the publication queue and existing shared project lease. The optional internal `publication` contract takes the expected version (null means no active version) and project path. It prepares against the selected canonical `ArtifactSetVersion` and exact serialized active file. `commit` is called only after active, historical and workspace registrations are complete. Equivalent generated editorial content reuses the saved version, including when a new image selection is supplied. The normal manual import still creates its own editorial version.
- App-owned storage uses `artifacts/research-script-storyboard/imported-generated-results/`, with `pending.json`, `current.json`, and `<resultId>/<candidateId>.image`. A v1 receipt stores the exact active file digest and canonical version identity. A receipt becomes visible by atomic promotion after editorial registration. Current result and preview reads do not attach images. Later activation must use the current authorized result ID, verify the frozen bytes again, and pass the existing production scene image guards. The producer's source path conveys no publication authority after staging.
- [HTTP adapter](../../../../../src/backend/generated-result-routes.ts) registers POST and GET `/api/projects/:projectId/artifacts/generated-results` and GET `/api/projects/:projectId/artifacts/generated-results/:resultId/images/:candidateId`. Requests accept project and opaque preview identities, with an absent or empty POST body. [Shared DTOs](../../../../../src/shared/generated-result-contracts.ts) add `previewUrl` per candidate and export route builders. HTTP adds `invalid-request` and `generated-results-unavailable` issues. Successful operations return 200. Failure mapping is 400 invalid, 413 invalid `size-limit`, 404 not-found, 409 conflict, 503 unavailable, and 501 for a focused server without the capability. Preview responses use inspected MIME, `nosniff`, and `private, no-store`.
- [Default startup](../../../../../src/backend/start.ts) injects the production editorial and source service, verified project locator and static decoder with existing `sceneImageOptions`. [Server registration](../../../../../src/backend/server.ts) attaches the adapter. The browser client and review/confirmation routes remain Phase 2 work. Design divergence for Phase 1 scope is none.

## Integration and dependency audit

The change declares no blocking OpenSpec dependency. The existing editable editorial service, source collection and artifact validation, native decoder, workspace registration and shared lease are consumed through their shipped interfaces. Pasted editorial import, manual upload, scene presentation and reconciliation remain available through their existing routes. The real default HTTP proof and prior regression selection exercise the affected routes. [Shipped scene image sweep](../../2026-10-20-add-scene-image-intake/final-verification-notes.md#public-and-runtime-surface-sweep)

The runtime uses the existing Node/locked Sharp dependency, contained writable workspace and shared stopped-owner lock recovery, with no added configuration key, credential, port, model, provider or binary. Tests exercise unavailable Sharp, invalid and missing files, unwritable staging shape, lock conflict and retry, and HTTP isolation. Setup and recovery are discoverable in the [editorial handoff](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) and [existing decoder setup](../../../../../docs/render-package.md#setup-and-limits). The external producer and any generation capability remain Phase 3 and are tracked by ICL-3 / PIL-67. The app does not load or invoke the skill.

Project index totals are 62 Closed, 3 Deferred, 2 Open and 1 In progress. Local totals are 1 Closed, 2 Open and 1 In progress. ICL-1 / PIL-65 is Closed on default-runtime and recovery evidence. ICL-2 / PIL-66 stays Open for Phase 2 review and attachment. ICL-3 / PIL-67 stays In progress after contract proof, with real producer and unavailable-generation proof owned by Tasks 3.1 and 3.3. ICL-4 / PIL-68 stays Open for Phase 3 package and decoded-video proof. Existing PIL-6, PIL-36 and PIL-37 remain governed by their recorded agent handoff, video intake and source screenshot owners. No new deferral.

## Gate diagnostics

The initial sandboxed `npm test -- --maxWorkers=2` logged loopback `listen EPERM` and empty output from package-producer subprocess calls before it was stopped. The same sandboxed focused command, `npm test -- tests/31_reconcile-anchored-caption-spans/span-package.test.ts tests/29_add-natural-scene-pauses/pacing-package-inputs.test.ts --maxWorkers=2`, reproduced the same five subprocess failures on both the working tree and an isolated copy of unchanged HEAD. The full command was rerun with loopback and subprocess access. The earlier caption/package failures passed on that run. No product edits were required to correct the invocation.

## Phase gate blocked

- The authorized `npm test -- --maxWorkers=2` run finished with 3,781 passed, 3 failed and 8 skipped across 459 files. Its only failing file was [reference-encoding.test.ts](../../../../../tests/35_improve-acoustic-boundary-recovery/reference-encoding.test.ts), where the historical schema 2 / algorithm 3 digest checks fail for q́ara and both Unicode spellings of Schrödinger. All generated-result tests passed.
- `npm test -- tests/35_improve-acoustic-boundary-recovery/reference-encoding.test.ts --maxWorkers=2` reproduced the same three hashes in an isolated copy of unchanged HEAD `f231c35`. The same command in an isolated copy of `9a27b91` passed 17/17. Commit `5333a5d` between those revisions enabled the newer nearby-conflict policy in the generation entry point used by the historical fixture. The proposal commit changed only OpenSpec and ledger files. The historical test is therefore exercising a newer generation policy than the captured historical digest.
- `npm run build` passed on the completed Section 1 code. `openspec validate import-generated-storyboard-images --strict` and `git diff --check` passed. The focused feature suite passed 31/31.
- All four Phase 1 tasks have their focused proof and remain checked. The phase gate and handoff await resolution of the pre-existing hash regression. The proposed repair is to have the historical assertions use the historical reconciliation policy while retaining their captured digests, then rerun the full gate. No narration code or test was changed in this apply run.

## Historical reference test repair

The operator authorized the baseline repair and gate rerun in the apply conversation. The three historical digest cases now explicitly select the schema 2 / algorithm 3 policy with whole measured substitutions. They keep the original expected hashes and verify that the normal persisted-record reader reconstructs the same result. The repair only changes the test.

`npm test -- tests/35_improve-acoustic-boundary-recovery/reference-encoding.test.ts --maxWorkers=2` passed all 17 tests.

## Phase gate

Phase 1 passed with four of four Section 1 tasks and four of twelve tasks overall on branch `import-generated-storyboard-images`.

- `npm test -- --maxWorkers=2` passed with approved loopback and subprocess access. 453 files passed and six were skipped. 3,784 tests passed and eight opt-in tests were skipped. The suite included all 31 generated-result tests and all 17 historical reference tests. This run supersedes the [failed gate](#phase-gate-blocked).
- Post-suite `npm run build` passed. `openspec validate import-generated-storyboard-images --strict` and `git diff --check` passed.
- [Public contract sweep](#public-and-runtime-surface) and [integration audit](#integration-and-dependency-audit) passed against current startup, routes, exports, documented setup, and the project and local ledgers. All 68 project index IDs are unique. Each local record's status, title and reciprocal link match its project record. No declared blocking change or new external runtime configuration was found.

## Superseded handoff after Phase 1

Historical Phase 1 checkpoint retained when Phase 2 completed.

<!-- HISTORICAL-PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Section 1 complete

| Field | Verified value |
|---|---|
| Change and branch | `import-generated-storyboard-images` |
| Schema | `spec-driven` |
| Progress | 4/12 overall and 4/4 in Phase 1 |
| Gate | 3,784 tests passed, eight opt-in tests skipped, build passed. [Commands and proof](phase-1.md#phase-gate) |
| Build check | `npm run build` |
| Test directory | `tests/36_import-generated-storyboard-images/` |

## Decisions carried forward

- The schema-3 editorial result and schema-1 image manifest stay at the fixed project-relative producer paths. The manifest is published last and binds exact SHA-256 digests. The generated-result service stages exact inspected static-image bytes and binds them to the published editorial version and active file digest. [Producer contract](../../../../../src/artifacts/generated-result-contract.ts)
- Identical generated imports are idempotent. A different manifest over the same editorial content can retain the current editorial version and replace the result ID. Approval confirmation must identify both current editorial authority and the explicit result and candidate selection. [Result service](../../../../../src/artifacts/generated-result-service.ts) · [Publication proof](phase-1.md#task-13)

## Patterns and approved contracts

- Use the typed project-scoped `generated-results` routes and returned `previewUrl` per candidate. An `empty` read means there is no generated result. A ready result can have an empty candidate array. Preview serves verified frozen bytes and carries the inspected MIME. [Shared DTOs](../../../../../src/shared/generated-result-contracts.ts) · [Default HTTP proof](phase-1.md#task-14)
- Keep generated attachment under current storyboard approval and the existing production scene image guards. Recheck the result and frozen bytes during attachment. The producer's source path has no authority after staging. [Approved Phase 1 interfaces](phase-1.md#interface-approval) · [Full contract and status sweep](phase-1.md#public-and-runtime-surface)

Phase 1 follows the approved design. [Design decisions](../design.md)

## Next phase

Section 2 covers storyboard review and approved attachment. Task 2.1 updates the retained Open Design storyboard flow for generated import, scene previews, inclusion, approval and recovery, with critique and desktop and narrow browser evidence before React translation. [Task plan](../tasks.md)

Focused check for the next phase is `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2`. It covers validation, publication, restart, and the default backend's import, state and preview routes.

## Required context

- [Proposal](../proposal.md), [task plan](../tasks.md) and [design decisions 2 and 3](../design.md#2-accept-and-freeze-pending-candidates-before-exposing-them) describe the imported snapshot, confirmation and activation boundaries. The [producer instructions](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) specify exact paths and recovery.
- Read the complete [generated editorial media import spec](../specs/generated-editorial-media-import/spec.md) and [local frontend/backend shell spec](../specs/local-frontend-backend-shell/spec.md).
- [Public and runtime surface](phase-1.md#public-and-runtime-surface) gives the full discriminants, exact fields, route names, and storage identities. The [integration audit](phase-1.md#integration-and-dependency-audit) gives remaining owners.

## Supporting evidence

- [Validation](phase-1.md#task-12), [publication](phase-1.md#task-13), and [default-startup HTTP](phase-1.md#task-14) prove the contracts Phase 2 consumes.
- [Historical test repair](phase-1.md#historical-reference-test-repair) and [passing gate](phase-1.md#phase-gate) establish the verified baseline for resumption.

## Integration closure status

Project index totals are 62 Closed, 3 Deferred, 2 Open and 1 In progress. Local totals are 1 Closed, 2 Open and 1 In progress. ICL-1 / PIL-65 is Closed for production import and guarded preview. ICL-2 / PIL-66 belongs to Phase 2. ICL-3 / PIL-67 carries the producer contract into Tasks 3.1 and 3.3. ICL-4 / PIL-68 belongs to Phase 3 package and decoded-video proof. Existing PIL-6, PIL-36 and PIL-37 retain their recorded agent handoff, video intake and source screenshot owners. [Local ledger](../integration-ledger.md) · [Project index](../../../../../planning/integration-ledger.md) · [PIL-65 closure](../../../../../planning/integration-ledger-closed.md#pil-65)

Resume in a fresh context with `/opsx:apply import-generated-storyboard-images`.
<!-- HISTORICAL-END-PHASE-HANDOFF:1 -->
