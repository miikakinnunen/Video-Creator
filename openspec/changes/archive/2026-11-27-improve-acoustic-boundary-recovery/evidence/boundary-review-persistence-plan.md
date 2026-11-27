# Task 4.2 persistence checkpoint — approved 2026-11-09

After the plain-language explanation of the interruption/recovery dependency,
the user replied **“ok i approve”**. This approves the mutation callback, shared
narration transaction and exact review-path allowlist addition described below.
Implementation and executed proof are recorded separately in
[Phase 2 evidence](phase-2.md#task-42-completion).

## Finding

The current `BoundaryReviewStorage` declares read/append with commit revalidation.
It has no scope around source/preview preparation. `createBoundaryPreviewReader`
runs under `inspectNarrationWithoutRecovery` and correctly blocks pending journals.
`activateNarration` acquires the existing project narration lease and recovers
pending journals before invoking its operation. Its observer revalidates before
each write and final commit, but its allowlist does not include the review path.

Acquiring a transaction only in append is too late to recover a pending review
transaction before obtaining a current candidate. Nesting `activateNarration`
is unsuitable: its inner recovery could roll back the outer pending journal.
Read/preview operations must not become implicit recovery operations.

## Approved interface and ownership

Retain the staged review DTOs, document schema 2, request guards and existing
storage read/append contract. Extend storage with one explicit mutation scope:

```ts
withMutation(
  projectId: string,
  operation: () => Promise<MutateBoundaryReviewResult>,
): Promise<MutateBoundaryReviewResult>;
```

The production storage adapter owns exactly one `activateNarration` transaction
for the scope. It returns the mutation acknowledgment only after commit succeeds.
Inside that scope, the service reads the actual document, independently rebuilds
current candidates/preview pairs, checks expected source/revision and appends one
sealed event. Append participates in the same transaction, installs source and
actual-byte rechecks before publication/final commit and never nests activation.
The adapter must reject append outside a matching scope, cross-project scope or
multiple appends in one scope. All owned work settles before lease release.

Only `artifacts/production-timeline/boundary-reviews.json` is added to the existing
narration journal's exact document allowlist. Existing backup/hash/rollback and
divergent-newer-document safeguards remain. No source/media/caption/timeline or
package publication is performed by review operations. Restart recovery is owned
by explicit mutation; read/preview/inspection remain read-only and block pending
transactions or live owners with actionable guidance.

Inject the existing native `BoundaryPreviewReader`, storage, clock and ID generator
into the service. Storage injects a server project resolver; no request supplies
a path. Candidate validation remains in the real preview adapter. Confirm compares
the complete current binding/candidate/original-proposed pair/judgment again under
commit checks. Revoke checks current source binding and exact latest unretracted
target, even when the saved confirmation's source is stale.

Absent authority is revision zero, without initialization on read. Malformed or
unsupported documents block writes. Literal V1 history remains readable and
unchanged; current appends require V2, with no migration or history relabeling.
History/byte-size/containment/storage errors remain hard failures. Actor, note or
reason and explicit listening are required; unknown request fields are rejected.

## Verification plan

Public service/storage tests use disposable native one/two-source fixtures and
the actual preview/semantic/PCM validators, with only the external model executor
injected. Cover exact confirmation/reload/revoke history, source/preview/revision
conflicts, concurrent writers, actual-byte CAS, unsafe candidates, cancellation,
failed writes/rollback, interrupted journal recovery, read-only pending behavior,
legacy/corrupt authority preservation and unchanged production inputs.

Task 4.3 still owns default construction, exports, commands/HTTP/client and worker
registration. Tasks 4.4–4.5 own reviewed/omitted successors and readiness. Actual
human listening/render acceptance remains 6.3. ICL-2/PIL-46 and ICL-3/PIL-47 remain
In progress; no closure or setup completion follows from this plan.

## Initial session verification and historical pause

2026-11-09, matching branch, schema spec-driven, incomplete Phase 2, next 4.2.
Reused the approved Phase 2 scope/interfaces and recovery revision. Build gate
remains `npm run build`. Project index: 64 IDs / 56 Closed / 3 Deferred /
5 In progress / 0 Open; local: 5 In progress / 1 Open. No declared blocked-by
change or new external dependency. Shared schema read from
`/home/miika/project-skills/.claude/shared/ledger-schema.md`.

Before task edits:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery --maxWorkers=2`
passed, exit 0, 8 files / 217 tests, 4.96 seconds.

New public test scenarios were drafted in `boundary-review.test.ts`, with a
disposable native fixture. The initial command
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/boundary-review.test.ts --maxWorkers=2`
exits 1 during collection because `boundary-review-service.js` does not exist.
This establishes the missing public surface, **not an executed behavioral RED**;
after approval, obtain a meaningful failing assertion before implementing the
behavior family. No production implementation or staged interface changed in
this checkpoint. Task 4.2 remains unchecked, 13/25 overall / Phase 2 7/11.

The apply skill's interface-readiness rule requires a user decision before a new
material coordination contract is implemented. Approval was pending at this
initial checkpoint for the callback/allowlist/recovery approach above. The
then-current handoff described the verified 4.1 boundary; this proposal supplemented it and did not
claim a completed task, section, phase or runtime path.
