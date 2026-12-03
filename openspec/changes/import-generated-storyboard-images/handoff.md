<!-- PHASE-HANDOFF:2 -->
# Phase 2 handoff

| Field | Verified value |
|---|---|
| Change and branch | `import-generated-storyboard-images` |
| Schema | `spec-driven` |
| Progress | 9/12 overall and 5/5 in Phase 2 |
| Gate | 3,792 tests passed, eight opt-in tests skipped, and build passed. [Commands and proof](evidence/phase-2.md#phase-gate) |
| Build check | `npm run build` |
| Test directory | `tests/36_import-generated-storyboard-images/` |

## Decisions carried forward

- The producer publishes the fixed schema-3 editorial set and schema-1 image manifest, with the manifest committed last and bound to exact bytes. The app seals inspected bytes, reuses identical imports, and can accept a new result on the current editorial version. [Producer contract](../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) · [Publication contract](evidence/phase-1.md#public-and-runtime-surface)
- Storyboard review authorizes an exact result, candidate selection, editorial bundle identity and approval identity. An already-approved storyboard requires explicit confirmation of a new result. The app attaches eligible candidates automatically after approval or explicit visual reconciliation. Skip and retry preserve current allocations and manual framing. [Review and attachment contract](evidence/phase-2.md#public-and-runtime-surface)
- Attached candidates produce ordinary registered scene image assignments with inspected byte identity, Fit/Fill and independent asset rights review. Phase 3 should consume those assignments through current package preparation and authoring. [Production attachment proof](evidence/phase-2.md#task-23) · [Browser proof](evidence/phase-2.md#task-25)

## Next phase

Section 3 covers companion output, package/render proof and documentation. Task 3.1 runs `video-script-with-images` against the handoff contract, verifies opt-in scene proposal and imports actual output through the normal app. It also checks empty output and generation-unavailable recovery.

Run `npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2` for focused verification of the guarded import, current confirmation, partial attachment, reconciliation, restart and typed browser review boundaries.

## Required context

- [Proposal](proposal.md), [task plan](tasks.md) and [design decisions 4 and 5](design.md#4-use-the-existing-render-handoff) define package consumption and the external producer workflow. The [producer instructions](../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1) define exact paths, publication order and recovery.
- Read the complete [generated editorial media import spec](specs/generated-editorial-media-import/spec.md) and [local frontend/backend shell spec](specs/local-frontend-backend-shell/spec.md).
- [Phase 1 public contract](evidence/phase-1.md#public-and-runtime-surface) and [Phase 2 public contract](evidence/phase-2.md#public-and-runtime-surface) give exact producer, approval, activation and route identities and response discriminants. The [Phase 2 audit](evidence/phase-2.md#integration-and-dependency-audit) gives the remaining integration owners.

## Supporting evidence

- [Task 1.1 fixture and companion contract](evidence/phase-1.md#task-11) and [default HTTP import proof](evidence/phase-1.md#task-14) support the real-output integration.
- [Desktop and narrow browser proof](evidence/phase-2.md#task-25) verifies actual app approval, automatic attachment, skip, recovery and preserved authority. The [phase gate](evidence/phase-2.md#phase-gate) records the current baseline.

## Integration closure

The project index has 63 Closed, 3 Deferred, 1 Open and 1 In progress. The change has 2 Closed, 1 Open and 1 In progress. ICL-1 / PIL-65 and ICL-2 / PIL-66 are closed for generated import, guarded previews, current approval and production attachment. ICL-3 / PIL-67 belongs to Tasks 3.1 and 3.3 for actual companion skill output and fallback. ICL-4 / PIL-68 belongs to Tasks 3.2 and 3.3 for package, render and rollout proof. PIL-6, PIL-36 and PIL-37 retain their recorded owners. [Local ledger](integration-ledger.md) · [Project index](../../../planning/integration-ledger.md) · [PIL-66 closure](../../../planning/integration-ledger-closed.md#pil-66)

Resume in a fresh context with `/opsx:apply import-generated-storyboard-images`.
<!-- END-PHASE-HANDOFF:2 -->
