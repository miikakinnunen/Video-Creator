# Remaining Phase 1 production interfaces — approved 2026-10-17

This checkpoint records the approach accepted before tasks 2.2–2.4.
Those boundaries are now implemented; current verification and remaining runtime
owners are recorded in `tasks.md`. Product behavior follows design decisions 3–5.

## Caller authority and repository boundary (task 2.2)

Require `expected` on the operator `ResolveSceneImageCandidateInput`. Keep the
existing generic `ResolveVisualMediaCandidateInput` compatible. The server's
scene state supplies these values; callers echo them rather than manufacture
file evidence:

```ts
interface SceneImageExpected {
  storyboard: VisualMaterializationStoryboardIdentity;
  registryHash: string | "absent";
  materializationHash: string | "absent";
  previousFulfillmentHash: string | "absent";
}
```

Hashes are the existing meaningful registry/materialization identities; the
previous-fulfillment hash covers the target's complete fulfillment, including
presentation. `absent` explicitly distinguishes initial state from a missing
guard. Missing/mismatched guards return typed `materialization-conflict` with
refresh guidance, before unchanged/idempotent success as well as before writes.
Existing image boundary tests/callers will be updated to echo expected state.

Create a production repository with injected workspace, project locator,
artifact/approval readers, registry/materialization services, clock and commit
adapter. Reads are nonmutating. A missing registry is represented as an empty
candidate in memory, never initialized by reads; invalid existing state blocks.
Populate full requirement definitions. Resolve historical storyboards only from
the exact recorded artifact/version/hash, validating project and stage identity.

Repository reads also supply an internal activation snapshot covering workspace
registration identity and actual observed document identities, including absent
files. The commit adapter must re-read current authority under the shared lock;
caller guards cannot replace that check. Activation returns the actual persisted
versioned ledger. Task 2.2 verifies reads/guard rejection with real persisted
services; task 2.3 supplies the coordinated commit adapter.

## Shared mutation and recovery boundary (task 2.3)

Extract the existing `.render-package-visuals.lock` into one project-scoped
coordinator shared by producer, registry and visual mutations, including nested
workspace registrations. Retain the path so an existing producer process or
leftover lock continues to exclude new image mutations. Nested calls in the
same owned operation reuse its lease; unrelated async operations cannot reuse
it. Busy and interrupted locks return actionable recovery, never auto-steal.

Use a version-1 project-contained activation journal under
`artifacts/visual-materialization/intake-transactions/`. It records transaction
identity, phase, a fixed allowlist of affected documents, original-byte backups
or explicit absence, proposed hashes, owned partial/new media and whether media
already existed. Validate journal paths/shape before recovery. Do not accept
caller-controlled backup or destination paths.

Hold the lease across current-authority rereads, journal/staging, promotion,
registry/versioned-ledger writes and workspace registration. On failure or
restart restore the last consistent state under the same lease. Only remove
transaction-owned new bytes; preserve shared/historical media and prior packages.
If current documents diverge from both journaled original and owned writes,
block with explicit recovery instead of overwriting newer/unrecognized state.
Do not admit new visual mutations while recovery is unresolved. Sibling reads
remain usable; visual reads must not claim a partially committed state is ready.

## Proof and ownership

- Task 2.2: public RED for first-image reads without a package request, exact
  current/historical authority, missing/changed expected identities and rejected
  activation preserving real persisted state. Boundary implementation, with
  concrete transaction ownership in 2.3 and startup ownership in 3.1.
- Task 2.3: public RED for interrupted promotion/document/registration commits,
  recovery after restart, cleanup ownership and actual cross-process conflicts.
- Task 2.4: persisted restart/idempotency/shared-image/framing/replacement and
  containment/reconciliation verification.
- PIL-32/ICL-1 and PIL-33/ICL-2 remain In progress. PIL-35/ICL-4 remains In
  progress for startup/configuration/documentation. No runtime closure is claimed.
- Reuse `tests/27_scene-image-intake/` and the recorded `npm run build` gate.

User approved the recommendation on 2026-10-17: reject stale attachment with explicit refresh/review/retry guidance and proceed. The caller guards and shared mutation/journal approach below are the implementation plan; routine field/layout choices remain implementation-owned.
