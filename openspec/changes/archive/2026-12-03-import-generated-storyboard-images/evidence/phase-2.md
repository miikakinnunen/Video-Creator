# Phase 2 evidence

## Interface approval

The operator approved proceeding with Section 2 and its proposed interfaces. The retained scene-image prototype comes first, with critique and desktop/narrow browser proof before React translation. Generated-result import and previews use Phase 1's typed routes. Storyboard approval carries the reviewed result ID and included candidate IDs. Explicit confirmation on an already-approved version reuses the current authority. The versioned confirmation binds the exact result, editorial version and hash, approval ID, and selection. Recovery can save confirmation against the current approval after an earlier save failure.

Automatic application and retry use the existing production scene-image intake, current authorization and verified frozen bytes. Explicit visual reconciliation precedes activation when required. Retry preserves completed or manually assigned images and their presentation. The shell reports editorial approval and scene outcomes independently and refreshes authoritative workflow state while discarding stale responses. Task 2.5 owns default-startup desktop and narrow proof. The carried build check is `npm run build`.

The carried baseline command `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2` passed (31 tests across 3 files). All 68 project index IDs are unique, and the four local links agree with the indexed project records and reciprocal anchors.

## Task 2.1

Exploratory/design, development artifact. Browser interactions in the retained prototype exercise the workflow affordances. Production behavior is owned by Tasks 2.2–2.5. A production behavior RED would test an interface outside this task. If the classification is wrong, the eventual default-startup HTTP and browser checks will detect incomplete real wiring. The prototype verification checks the design affordances and interaction states directly.

The local design daemon was initially unreachable at port 7456. Starting it using the documented checkout restored access. Retrieval of `scene-image-intake.html` in `video-creator-guided-frontend` returned a complete artifact bundle. The local authoring runtime reported Codex CLI 0.173.0. No application runtime dependency was introduced.

Authoring and critique run `88bd02ed-3af4-48e3-902b-569323fc66c5` started in the existing design project. The run is scoped to a new storyboard prototype and retained browser evidence.

The initial authoring pass completed through continuation `6117e564-aab7-4ff3-bda7-98dd7db563c0`. Its 53 passing browser checks covered the prototype's initial interactions. Review of the interaction script and desktop/narrow screens found two deviations from design decision 3: separate confirmation after fresh approval and a separate attachment action after reconciliation. The follow-up run `1edcb9f9-1644-493c-8b20-bbb1c4fe0b76` corrects both and makes scene-specific recovery visible by the retry action at narrow widths. Initial browser proof is historical for the affected interactions.

The follow-up run completed successfully. Explicit artifact retrieval returned the complete entry and referenced CSS/JS bundle without truncation. The [retained entry](../design-evidence/generated-storyboard-images.html) and its companion source, critique, browser runner, results and captures match the design project byte for byte. `node --check` passed for both generated JavaScript files.

With Node 24, `node generated-storyboard-images-checks.ts` passed all 65 recorded Chromium checks at 1440×900 and 390×844, including browser error inspection. The [retained browser proof](../design-evidence/generated-storyboard-images-browser-evidence.md) maps import and pasted JSON, previews and framing, inclusion and skip, fresh approval, existing-approval confirmation, explicit reconciliation, partial failure and retry, stale and invalid handoff recovery, and manual framing. The [critique](../design-evidence/generated-storyboard-images-review.md) records the hierarchy, interaction and accessibility corrections. Desktop approval and narrow recovery screenshots were also independently inspected against the task. This closes the design artifact task and carries the accepted interaction contract into Tasks 2.2–2.5. ICL-2 / PIL-66 remains In progress for runtime closure.

## Task 2.2

Behavior, runtime capability for durable explicit confirmation. Task 2.3 owns attachment. The default `POST /api/projects/:projectId/approvals` accepts storyboard-only `generatedSelection` with `resultId`, `candidateIds`, and an `approvalId` when reusing current approval. Successful editorial approval reports `status: "approved"` with independent `generatedConfirmation` evidence. `GET .../generated-results/:resultId/confirmation` returns confirmed, unconfirmed, or typed invalid/conflict/unavailable recovery. [Shared contracts](../../../../../src/shared/generated-result-contracts.ts) and [approval flow](../../../../../src/artifacts/generated-image-confirmation-service.ts) cover the default production paths.

- Public RED with `npm test -- tests/36_import-generated-storyboard-images/default-generated-http.test.ts --maxWorkers=2` returned three expected failures. Confirmation GET was absent and approval ignored the explicit selection and storage failure. Existing four tests passed.
- `npm test -- tests/36_import-generated-storyboard-images tests/08_local-frontend-backend-shell/server.test.ts tests/27_scene-image-intake/image-reapproval-history.test.ts --maxWorkers=2` passed (45 tests in 5 files). Default startup on an ephemeral loopback port returned 200 for fresh storyboard approval with selection and for reading back its exact project/result/version/approval/candidate binding. Duplicate and foreign candidate IDs return 400 before editorial approval. A successor result over the same editorial version stays unconfirmed. Superseded results, missing explicit reuse authority, and superseded approvals receive 409. An explicit empty selection can reuse current approval. A forced receipt rename failure returns the saved approval and actionable confirmation failure separately. Restoring storage, restarting, and explicitly confirming against the saved approval keeps its original identity, and confirmation survives a second restart.
- `npm run build` passed. The v1 app-owned `confirmation.json` is published atomically under the existing visual mutation lease. Both the artifact-set hash and stage-specific approval hash are retained. The app uses existing contained writable receipt storage with tested actionable recovery. No new runtime configuration is needed.
- ICL-2 / PIL-66 remains In progress. Task 2.3 consumes confirmation under the existing image activation guards, Task 2.4 exposes it to the shell, and Task 2.5 verifies the complete browser path.

## Task 2.3

Behavior, runtime capability through the default backend, with Tasks 2.4–2.5 owning the shell. The [attachment service](../../../../../src/visual-materialization/generated-image-attachment-service.ts) applies the exact bound selection through production image intake under the existing visual mutation lease. Current authority and the previous fulfillment are checked for each scene. The app supplies verified sealed bytes to the existing static decoder and activation transaction. Generated assets retain the exact result and candidate IDs in review notes and preserve normal rights warnings.

- Public RED with `npm test -- tests/36_import-generated-storyboard-images/default-generated-http.test.ts --maxWorkers=2` returned two expected failures for missing automatic outcomes and reconciliation waiting/resume.
- `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2` passed (36 tests in 3 files). Default HTTP approval attaches the first candidate with exact media identity, generated registry type, unknown rights, review warning semantics, and requested framing, while a changed second candidate fails with scene-specific recovery. Retry after process restart uses the sealed bytes despite producer-file changes and preserves the first assignment. Superseded approval, superseded result, and unconfirmed successor retry return 409 with unchanged ledger. A stale ledger waits during approval and retry. Explicit carry-forward preserves the manual asset and Fit choice and automatically resumes the unresolved generated image after reconciliation.
- `npm run build` passed. Approval and successful visual reconciliation may include independent `generatedAttachment` outcomes. `POST .../generated-results/:resultId/retry` uses current saved authorization and accepts project/result identities only. The existing decoder, journal, storage and lease recovery paths remain in use.
- ICL-2 / PIL-66 remains In progress for shell wiring and default-startup desktop/narrow browser verification in Tasks 2.4–2.5.

The broader `npm test -- tests/36_import-generated-storyboard-images tests/27_scene-image-intake --maxWorkers=2` regression passed (290 passed, two opt-in skips), including process-interruption recovery and concurrent/manual image intake.

## Task 2.4

Behavior, boundary implementation. Task 2.5 owns complete default-startup browser reachability. [The typed client](../../../../../src/frontend/api-client.ts) validates project and result identity and the exact guarded candidate preview URLs. [Storyboard resource loading](../../../../../src/frontend/scene-image-state.ts) keeps generated, editorial and manual image reads independently inspectable. [Generated review](../../../../../src/frontend/generated-storyboard-review.tsx) validates the loaded result against the editorial bundle and confirmation against current approval, then associates feedback with the current project, workflow stage and result. The shell's existing mutation refresh supplies authoritative scene and workflow state.

- Public React RED with `npm test -- tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx --maxWorkers=2` failed two cases because the import action was absent.
- `npm test -- tests/36_import-generated-storyboard-images tests/08_local-frontend-backend-shell tests/27_scene-image-intake/image-workflow-refresh.test.tsx tests/27_scene-image-intake/image-reconciliation-ui.test.tsx --maxWorkers=2` passed (83 tests in 9 files). The new UI cases cover fixed-location import, generated previews, default inclusion and opt-out, exact approval selection, separately displayed saved approval and scene failure, retry with refreshed assignments, preservation of manual controls, project-foreign preview rejection, and discarding an old retry response after a successor result is displayed.
- `npm run build` passed. The import controls remain mounted while editorial data first loads so a click can reach the same control across the initial read. Reconciliation reuses the established refresh and forwards independently typed generated outcomes. The storyboard approval summary carries its current approval ID so explicit reuse never relies on an earlier review.
- ICL-2 / PIL-66 remains In progress pending Task 2.5 default-startup desktop/narrow proof.

## Task 2.5

Verification, runtime capability. Browser checks observe the complete real app route, where a new behavior RED would repeat already verified implementation tasks. If implementation is incomplete, the default-startup browser interactions, network assertions, refreshed UI assertions or exact media-byte comparison fail. No new runtime dependency was introduced.

`env NODE_ENV=test ./node_modules/.bin/tsx /tmp/generated-storyboard-browser-proof.mts` passed two scenarios at 1440×900 and 390×844. The disposable probe used Chromium, Vite, the default backend factory on loopback, and isolated project workspaces. It supplied deterministic external source results and three synthetic generated PNG/JPEG candidates via the documented fixed files. The frontend used real HTTP routes through the test browser's loopback forwarding. The initial invocation needed approved loopback and browser process access. The expanded run corrected a teardown race and later waited for the repaired scene itself before capturing results. Servers, browser sessions, and disposable workspaces were closed and cleaned up.

At both widths the browser sent a bodyless import (200) and decoded three guarded previews with the declared Fit/Fill. No image was assigned before approval. The operator skipped scene-3 and approved the storyboard once (200). Scene-2 automatically attached, while tampered sealed bytes for scene-1 produced `preview-unavailable`. The workspace displayed saved approval and the named scene recovery separately. Reimport of the same handoff (200) restored the sealed file under the same result ID. Explicit retry (200) attached scene-1, preserved scene-2, and left scene-3 skipped. The browser displayed current assignments from refreshed state, the registered preview equaled the original bytes, and the storyboard approval ID was unchanged. No horizontal overflow and no browser page errors were observed.

[Machine-readable browser results](../design-evidence/production/browser-results.json) and inspected screenshots at [desktop recovery](../design-evidence/production/1440-failure.png), [desktop ready](../design-evidence/production/1440-attached.png), [narrow recovery](../design-evidence/production/390-failure.png), and [narrow ready](../design-evidence/production/390-attached.png) retain the proof. ICL-2 / PIL-66 is eligible for the Phase 2 closure audit. Real companion generation and rendered-video verification remain Phase 3.

## Public and runtime surface

- [Default startup](../../../../../src/backend/start.ts) injects generated results, confirmation and attachment into the [HTTP shell](../../../../../src/backend/server.ts) using the existing project locator, approval service, scene image intake and visual mutation coordinator. `POST /api/projects/:projectId/approvals` accepts optional storyboard-only `generatedSelection` with `resultId`, `candidateIds`, and `approvalId` when explicitly reusing saved approval. The normal approval route still accepts its existing payload.
- [Confirmation contract](../../../../../src/shared/generated-result-contracts.ts) retains `projectId`, `resultId`, `candidateIds`, `artifactVersion` (`version`, `hash`) and `approval` (`approvalId`, `artifactVersion`, `artifactHash`). The [confirmation service](../../../../../src/artifacts/generated-image-confirmation-service.ts) publishes `schemaVersion: 1` in `artifacts/research-script-storyboard/imported-generated-results/confirmation.json`. Selection never authorizes a path. Existing approval reuse requires the exact approval ID. The editorial version digest and stage-specific approval digest refer to distinct authorities.
- `GET /api/projects/:projectId/artifacts/generated-results/:resultId/confirmation` returns `confirmed`, `unconfirmed`, `invalid`, `conflict`, or `unavailable`. Confirmation issue codes are `invalid-generated-selection`, `generated-review-changed`, `confirmation-storage-unavailable`, and `generated-confirmation-unavailable`. Normal status mappings are 200, 400, 409 and 503, with 501 for a focused shell without the capability. Approval can return `status: "approved"` with independent `generatedConfirmation` of `confirmed`, `invalid`, `conflict` or `unavailable`. Existing approval errors retain the approval service statuses `invalid`, `not-found`, `dependency-missing`, and `dependency-failed` and their issue families.
- `POST /api/projects/:projectId/artifacts/generated-results/:resultId/retry` takes no path, selection or file bytes. Attachment results carry `projectId`, `resultId`, `outcomes`, and status `complete`, `partial`, `pending-reconciliation`, `conflict`, or `unavailable`. Outcome statuses are `attached`, `preserved`, and `failed`. Each outcome identifies the candidate, scene and requirement. Failure paths return actionable issue text and forward relevant existing image-intake recovery. The operation adds generated issue codes `generated-review-changed`, `generated-image-attachment-unavailable`, and `generated-image-attachment-failed`, and reuses `stale-storyboard` and generated preview issues.
- Approval and successful `POST /api/projects/:projectId/visuals/reconciliation` can carry `generatedAttachment` separately from their primary result. Retry and reads cannot initiate reconciliation. [Attachment](../../../../../src/visual-materialization/generated-image-attachment-service.ts) uses `staged-image-bytes` internally with the [existing static intake store](../../../../../src/visual-materialization/media-candidate-store.ts). Asset activation yields `generated-visual`, `unknown` rights, `needs-review` status and existing rights warnings. Exact result and candidate IDs link registry review notes to the source receipt. Scene assignments and framing use the same registered-asset and presentation contracts consumed by package preparation.
- [Client](../../../../../src/frontend/api-client.ts) adds `importGeneratedResult`, `readGeneratedResult`, `readGeneratedConfirmation`, `approveGeneratedStoryboard` and `retryGeneratedImages`. [The shell](../../../../../src/frontend/App.tsx) keeps import alongside pasted JSON, attaches generated review to the existing Scene images region and sends current approved reuse through the same approvals route. [Generated review](../../../../../src/frontend/generated-storyboard-review.tsx) reports actual readiness from refreshed scene assignments. Detailed attempt feedback belongs to the current view and result. Reload derives pending retry eligibility from durable confirmation and current assignments.
- Design decision 3 is implemented by the audited paths. Prototype simulation used synthetic images and was corrected to combine fresh approval and selection, apply immediately, and resume after explicit reconciliation. Runtime browser proof likewise uses synthetic inputs and reaches the application's real authority and storage. The next phase owns real companion generation and video proof.

## Integration and dependency audit

The change declares no blocking OpenSpec change. Current editorial artifact, approval, workspace, registry and scene-image operations remain reachable. Existing pasted JSON, manual upload, replacement, Fit/Fill, visual reconciliation and ordinary approval are exercised by the focused and full regressions. Confirmed activation consumes the same local registry and visual-materialization contracts, with isolated browser proof and continuation into Phase 3 package work.

The operator path uses the existing local Node, Sharp, browser and writable project workspace. The retained prototype used a development-only local design daemon and available authoring/browser tools. Restoring the documented daemon recovered its unavailable endpoint. The app adds no provider, credential, port, environment variable or executable. Existing [decoder setup](../../../../../docs/render-package.md#setup-and-limits), [lock recovery](../../../../../docs/render-package.md#storage-recovery-and-retention) and [producer setup](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) remain discoverable. Phase 1 HTTP exercised missing decoder and unsafe storage. Phase 2 default HTTP exercised failed confirmation persistence and stale/altered output. The browser exercised actionable sealed-byte recovery and retry. The separately maintained real producer and render stack remain ICL-3 and ICL-4, owned by Tasks 3.1–3.3.

Closure for ICL-2 / PIL-66 is supported by the retained design and actual app reachability, exact approval binding, production image activation, explicit reconciliation, manual Fit preservation, partial failure, and retry after restart or reimport. The browser reaches these operations from the default app. Relevant existing deferred records PIL-6, PIL-36 and PIL-37 retain their recorded generic agent handoff, video intake and source screenshot owners. No Phase 2 capability requires a new deferral.

## Phase gate

Phase 2 passed all five Section 2 tasks, with 9 of 12 tasks complete on `import-generated-storyboard-images`.

- `npm test -- --maxWorkers=2` passed with approved loopback and subprocess access. 454 test files passed and six were skipped. 3,792 tests passed with eight opt-in skips.
- Post-suite `npm run build`, `openspec validate import-generated-storyboard-images --strict`, and `git diff --check` passed.
- The [surface sweep](#public-and-runtime-surface) and [integration audit](#integration-and-dependency-audit) passed. ICL-2 / PIL-66 closes on reachable confirmation, production activation and default-startup desktop/narrow browser recovery. ICL-3 / PIL-67 and ICL-4 / PIL-68 carry to Phase 3.

## Superseded handoff after Phase 2

Historical Phase 2 handoff at the completed section boundary.

<!-- HISTORICAL-PHASE-HANDOFF:2 -->
# Phase 2 handoff

| Field | Verified value |
|---|---|
| Change and branch | `import-generated-storyboard-images` |
| Schema | `spec-driven` |
| Progress | 9/12 overall and 5/5 in Phase 2 |
| Gate | 3,792 tests passed, eight opt-in tests skipped, and build passed. [Commands and proof](phase-2.md#phase-gate) |
| Build check | `npm run build` |
| Test directory | `tests/36_import-generated-storyboard-images/` |

## Decisions carried forward

- The producer publishes the fixed schema-3 editorial set and schema-1 image manifest, with the manifest committed last and bound to exact bytes. The app seals inspected bytes, reuses identical imports, and can accept a new result on the current editorial version. [Producer contract](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) · [Publication contract](phase-1.md#public-and-runtime-surface)
- Storyboard review authorizes an exact result, candidate selection, editorial bundle identity and approval identity. An already-approved storyboard requires explicit confirmation of a new result. The app attaches eligible candidates automatically after approval or explicit visual reconciliation. Skip and retry preserve current allocations and manual framing. [Review and attachment contract](phase-2.md#public-and-runtime-surface)
- Attached candidates produce ordinary registered scene image assignments with inspected byte identity, Fit/Fill and independent asset rights review. Phase 3 should consume those assignments through current package preparation and authoring. [Production attachment proof](phase-2.md#task-23) · [Browser proof](phase-2.md#task-25)

## Next phase

Section 3 covers companion output, package/render proof and documentation. Task 3.1 runs `video-script-with-images` against the handoff contract, verifies opt-in scene proposal and imports actual output through the normal app. It also checks empty output and generation-unavailable recovery.

Run `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2` for focused verification of the guarded import, current confirmation, partial attachment, reconciliation, restart and typed browser review boundaries.

## Required context

- [Proposal](../proposal.md), [task plan](../tasks.md) and [design decisions 4 and 5](../design.md#4-use-the-existing-render-handoff) define package consumption and the external producer workflow. The [producer instructions](../../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) define exact paths, publication order and recovery.
- Read the complete [generated editorial media import spec](../specs/generated-editorial-media-import/spec.md) and [local frontend/backend shell spec](../specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contract](phase-1.md#public-and-runtime-surface) and [Phase 2 public contract](phase-2.md#public-and-runtime-surface) give exact producer, approval, activation and route identities and response discriminants. The [Phase 2 audit](phase-2.md#integration-and-dependency-audit) gives the remaining integration owners.

## Supporting evidence

- [Task 1.1 fixture and companion contract](phase-1.md#task-11) and [default HTTP import proof](phase-1.md#task-14) support the real-output integration.
- [Desktop and narrow browser proof](phase-2.md#task-25) verifies actual app approval, automatic attachment, skip, recovery and preserved authority. The [phase gate](phase-2.md#phase-gate) records the current baseline.

## Integration closure

The project index has 63 Closed, 3 Deferred, 1 Open and 1 In progress. The change has 2 Closed, 1 Open and 1 In progress. ICL-1 / PIL-65 and ICL-2 / PIL-66 are closed for generated import, guarded previews, current approval and production attachment. ICL-3 / PIL-67 belongs to Tasks 3.1 and 3.3 for actual companion skill output and fallback. ICL-4 / PIL-68 belongs to Tasks 3.2 and 3.3 for package, render and rollout proof. PIL-6, PIL-36 and PIL-37 retain their recorded owners. [Local ledger](../integration-ledger.md) · [Project index](../../../../../planning/integration-ledger.md) · [PIL-66 closure](../../../../../planning/integration-ledger-closed.md#pil-66)

Resume in a fresh context with `/opsx:apply import-generated-storyboard-images`.
<!-- END-HISTORICAL-PHASE-HANDOFF:2 -->
