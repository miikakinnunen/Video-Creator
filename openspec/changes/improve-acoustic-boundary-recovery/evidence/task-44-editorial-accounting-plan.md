# Task 4.4 editorial silence accounting — approved

## Reproduced conflict

The canonical `production-timeline` scenario **Explicit editorial intervals count
toward total silence** and the existing runtime preserve an explicit editorial
interval, then add only the remaining policy shortfall. A 0.62-second natural gap
plus a 0.5-second editorial pause needs zero policy frames and yields 1.12 seconds.
With a 0.1-second editorial pause it needs 0.28 seconds of policy frames.

The staged schema-5 `inspectRecoveryPacingExtension` delegates to
`inspectBoundaryOutcomeContract`, whose final check counts only
`existingSilenceSeconds + insertedFrames / sampleRate`. The preserved editorial
interval is excluded. Both valid examples are rejected as `invalid-evidence`.
The no-editorial control passes. This is a new reader-contract issue, not a
failure in the existing active schema-3 writer or evidence of an unsafe audio cut.

Public RED and current runtime controls:
`./node_modules/.bin/vitest run tests/35_improve-acoustic-boundary-recovery/recovery-editorial-accounting.test.ts tests/29_add-natural-scene-pauses/pacing-service-runtime.test.ts --maxWorkers=2`
→ exit 1, **2 failed / 18 passed**, 9.15 seconds. Both failures are the new
schema-5 editorial cases; all 17 existing runtime cases and the new zero-editorial
control pass. Raw supplementary log: `/tmp/acoustic-44-editorial-red.log`.

## Proposed correction

Keep the persisted schema-5 outcome fields and their meanings unchanged:
`existingSilenceSeconds` is natural usable silence and `insertedFrames` is policy
top-up only. Preserve full explicit intervals in `editorialIntervals`; do not
inflate natural silence, duplicate policy padding or invent reviewed authority.

Make the outcome compatibility reader accept explicit editorial accounting context
(default zero for existing standalone callers). The whole-plan reader derives that
context from the boundary's explicit intervals rather than any outcome assertion.
Both paths validate finite nonnegative accounting. Full native/source/clock
validation must independently prove interval identities, duration, placement at
the verified split, exact coverage and absence of double counting before accepting
a materialized successor. Portable compatibility remains weaker than runtime safety.

For automatic/reviewed boundaries, target accounting becomes natural silence plus
preserved explicit intervals plus policy top-up. Add only the remaining shortfall,
rounded up to native frames. Preserve existing no-editorial behavior and all hard
source/quiet/review guards. Pause-only retuning may reuse a source-bound decision
while recomputing this accounting. No omission behavior is enabled in this fix;
task 4.5 retains that ownership.

Update `evidence/recovery-contracts-v2.md` and the design with this interpretation
before changing the reader, add negatives for invalid/unrelated/duplicate/misplaced
intervals at the appropriate portable versus full-runtime boundaries, then continue
task 4.4's reviewed generation, currentness and independent launch proof. No new
persisted field/version, provider, configuration, approval bypass or automatic
acceptance family is proposed.

## Decision and ownership

**Approved 2026-11-10:** after the simple explanation and confirmation that the
conflict is in the new staged reader, the user replied “ok, go with the proposed
fix”. Continue with this correction and task 4.4 under the existing approvals.
Task 4.4 remains unchecked; 15/25 overall, Phase 2 9/11.
ICL-2/PIL-46 consumes this reader/publication obligation; ICL-6 owns the final
canonical compatibility audit. Their statuses remain In progress/Open respectively.
No delegation or bounded batch is proposed.
