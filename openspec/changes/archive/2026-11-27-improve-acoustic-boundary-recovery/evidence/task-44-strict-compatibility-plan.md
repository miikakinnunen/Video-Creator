# Task 4.4 strict-path compatibility — current-timing route approved

## Approved decision — 2026-11-10

After discussing new-project behavior and the additional compatibility work, the
user prioritized future projects and approved **requiring current timing**, with
“yes lets go with that”. The absent-reconciliation proposal below is rejected,
historical discussion only. Do not add another binding variant or fabricate
provenance. The new production writer requires validated supported reconciliation
and original timing authority; older inputs receive explicit cached-caption-refresh,
subtitle-export and timeline-generation guidance. History remains readable; no
implicit migration, model invocation or narration regeneration on read.

Continue task 4.4 with this prerequisite, the approved editorial fix and the
existing generation/readiness/launch safety contracts. Existing test fixtures
exercising current generation must use genuinely generated reconciliation;
dedicated missing-provenance tests retain legacy recovery coverage. Normal current
timing generation already creates reconciliation even without word corrections.

## Finding and executed proof

The approved editorial-accounting fix is implemented separately and passes its
focused checks. Continuing 4.4 exposed another contract gap while integrating
schema-5 generation and read-only consumers.

The current strict full-gap PCM path can generate safe automatic successors from
supported timing without a reconciliation envelope. The existing runtime tests
exercise that path against real workspace/media/publication/persistence with
injected editorial readers. They do not fabricate a reviewed decision. The staged
V2 source binding, inherited from the preview/review contract, requires positive
reconciliation schema/algorithm/hash fields for every source. Wrapping all strict
cuts in that shape imposes an additional prerequisite absent from the existing
strict path. Filling those fields with guessed versions would fabricate provenance.

An experimental implementation established public RED for one/two-source reviewed
pacing (2 failures expecting planned, receiving blocked), then passed those 2 tests
with real saved history, native materialization and caption formatting; together
with the existing preview cases, 38 tests passed. This is controlled external-model
proof, not human listening, default startup, readiness or completed task evidence.

Compatibility command during that experiment:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts tests/29_add-natural-scene-pauses/pacing-shell.test.ts --maxWorkers=2`
→ exit 1, **16 failed / 301 passed**, 2 files failed / 15 passed, 27.20 seconds.
Vitest also matched `pacing-shell.test.tsx` from the `.ts` filter. Existing runtime
cases failed with `Current original raw timing and reconciliation are required`;
the mounted shell also failed to regain package guidance after the draft version
switch. The latter remains an integration regression, not a proven second design
cause; all current policy consumers still need coordinated version wiring.

The experimental type check additionally reported one remaining legacy-test
union-narrowing error. No build-clean or runtime-closure claim is made for the
experiment. Its source, tests and type changes were removed from active code,
preserving the accounting fix. The replayable
[experimental patch](task-44-reviewed-integration-experiment.patch) has SHA-256
`21bfaf2d0caa0564edd0af00bfa584f6719c59d5137209052c4042c74d4726e2`;
`git apply --check` passes after restoration. Treat it as an **incomplete design
experiment**, never as approved or ready-to-apply implementation.

## Superseded compatibility proposal — not approved

Preserve the strict automatic full-gap PCM path for all previously supported
source/timing inputs. Extend only the V2 binding's source provenance shape to
represent **reconciliation absent** explicitly, alongside the existing literal
schema/algorithm/hash variant. Keep the historical V1 shape and all existing
recorded V2 source fields literal. Use an explicit tagged absence, never zero or
invented positive versions. Actual original raw timing/audio/editorial/reference
identities and complete ownership remain bound and independently validated.

Allow this absence only in an `automatic` outcome with `aligned-quiet` proof.
Reviewed and model-refined outcomes continue to require their full current
original/reconciliation/model/crop authority. Preview/confirmation keeps its
current prerequisites; absence cannot weaken review eligibility, authorize
refinement or permit omission of hard failures. No source/timing is rewritten or
silently upgraded on read. Unsupported or corrupt authority remains a blocker.

Before implementation, revise the V2 contracts, binding types and version-aware
readers/tests. Preserve the existing 17 strict-runtime cases as regression
controls, add a current strict binding without reconciliation plus negative
review/refined uses, then complete generation/native/caption/currentness wiring.
Align selected schema-5 policy across default startup, stage/readiness and
inspection consumers together; prove legacy history remains readable and current
regeneration is explicit. Complete actual-document two-pass/final-barrier and
enqueue/launch checks before claiming 4.4 done. No inference or writes in inspection.

## Decision

**Resolved:** follow the approved current-timing route above; the proposed
absent-reconciliation binding change was not approved. ICL-1/2/5 retain
4.4–4.5 ownership; ICL-6 retains the final canonical compatibility audit at 6.4.
Progress remains 15/25 overall / Phase 2 9/11. No delegation or batching.
