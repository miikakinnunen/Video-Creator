<!-- PHASE-HANDOFF:1 -->
# ↳ Phase 1 Handoff — Section 1 complete

| Field | Verified value |
|---|---|
| Change and branch | `import-generated-storyboard-images` |
| Schema | `spec-driven` |
| Progress | 4/12 overall and 4/4 in Phase 1 |
| Gate | 3,784 tests passed, eight opt-in tests skipped, build passed. [Commands and proof](evidence/phase-1.md#phase-gate) |
| Build check | `npm run build` |
| Test directory | `tests/36_import-generated-storyboard-images/` |

## Decisions carried forward

- The schema-3 editorial result and schema-1 image manifest stay at the fixed project-relative producer paths. The manifest is published last and binds exact SHA-256 digests. The generated-result service stages exact inspected static-image bytes and binds them to the published editorial version and active file digest. [Producer contract](../../../src/artifacts/generated-result-contract.ts)
- Identical generated imports are idempotent. A different manifest over the same editorial content can retain the current editorial version and replace the result ID. Approval confirmation must identify both current editorial authority and the explicit result and candidate selection. [Result service](../../../src/artifacts/generated-result-service.ts) · [Publication proof](evidence/phase-1.md#task-13)

## Patterns and approved contracts

- Use the typed project-scoped `generated-results` routes and returned `previewUrl` per candidate. An `empty` read means there is no generated result. A ready result can have an empty candidate array. Preview serves verified frozen bytes and carries the inspected MIME. [Shared DTOs](../../../src/shared/generated-result-contracts.ts) · [Default HTTP proof](evidence/phase-1.md#task-14)
- Keep generated attachment under current storyboard approval and the existing production scene image guards. Recheck the result and frozen bytes during attachment. The producer's source path has no authority after staging. [Approved Phase 1 interfaces](evidence/phase-1.md#interface-approval) · [Full contract and status sweep](evidence/phase-1.md#public-and-runtime-surface)

Phase 1 follows the approved design. [Design decisions](design.md)

## Next phase

Section 2 covers storyboard review and approved attachment. Task 2.1 updates the retained Open Design storyboard flow for generated import, scene previews, inclusion, approval and recovery, with critique and desktop and narrow browser evidence before React translation. [Task plan](tasks.md)

Focused check for the next phase is `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2`. It covers validation, publication, restart, and the default backend's import, state and preview routes.

## Required context

- [Proposal](proposal.md), [task plan](tasks.md) and [design decisions 2 and 3](design.md#2-accept-and-freeze-pending-candidates-before-exposing-them) describe the imported snapshot, confirmation and activation boundaries. The [producer instructions](../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) specify exact paths and recovery.
- Read the complete [generated editorial media import spec](specs/generated-editorial-media-import/spec.md) and [local frontend/backend shell spec](specs/local-frontend-backend-shell/spec.md).
- [Public and runtime surface](evidence/phase-1.md#public-and-runtime-surface) gives the full discriminants, exact fields, route names, and storage identities. The [integration audit](evidence/phase-1.md#integration-and-dependency-audit) gives remaining owners.

## Supporting evidence

- [Validation](evidence/phase-1.md#task-12), [publication](evidence/phase-1.md#task-13), and [default-startup HTTP](evidence/phase-1.md#task-14) prove the contracts Phase 2 consumes.
- [Historical test repair](evidence/phase-1.md#historical-reference-test-repair) and [passing gate](evidence/phase-1.md#phase-gate) establish the verified baseline for resumption.

## Integration closure status

Project index totals are 62 Closed, 3 Deferred, 2 Open and 1 In progress. Local totals are 1 Closed, 2 Open and 1 In progress. ICL-1 / PIL-65 is Closed for production import and guarded preview. ICL-2 / PIL-66 belongs to Phase 2. ICL-3 / PIL-67 carries the producer contract into Tasks 3.1 and 3.3. ICL-4 / PIL-68 belongs to Phase 3 package and decoded-video proof. Existing PIL-6, PIL-36 and PIL-37 retain their recorded agent handoff, video intake and source screenshot owners. [Local ledger](integration-ledger.md) · [Project index](../../../planning/integration-ledger.md) · [PIL-65 closure](../../../planning/integration-ledger-closed.md#pil-65)

Resume in a fresh context with `/opsx:apply import-generated-storyboard-images`.
<!-- END-PHASE-HANDOFF:1 -->
