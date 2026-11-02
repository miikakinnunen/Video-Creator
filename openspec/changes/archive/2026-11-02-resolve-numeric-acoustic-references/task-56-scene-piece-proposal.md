# Task 5.6: validate complete numeric pieces in scene matching

Status: approved by the user (“Approve this approach”, 2026-10-31).
Implemented and verified in task 5.6; [runtime and final-gate proof](evidence/phase-3.md#whole-change-final-gate).

## Observed behavior

After actual listening acceptance and 18 mounted existing-audio saves, the
retained real-speech legacy-format fixture refreshes captions/exports without
TTS or recognition. The display remains `In 1989, the rate was 12.5% for 12
people.` All original WAV/raw/script inputs are unchanged. Current normalization,
effective caption support and acoustic reference resolution accept the exact
original `12` / `.5` / `%` measurements as one complete group.

Normal timeline generation nevertheless returns `unsafe-scene-boundary` /
`Ambiguous or missing word timing.` In
`src/timeline/scene-speech-boundaries.ts`, the unconditional raw-word validation
rejects `%` for having no lexical tokens before consuming validated current
effective groups. This is a numeric representation integration gap, not failed
PCM evidence or a reason to regenerate source recognition.

An additional public negative exposes the risk of a blanket exemption: removing
the original `%` while retaining copied effective claims currently returns
`matched`. `effectiveCaptionSupport` checks explicit/recorded group agreement;
that equality alone is not independent original phrase-to-piece proof.

## Proposed contract

Extend the existing `matchSceneSpeechBoundaries(ProductionTimelineCurrentInputs)`
implementation. Keep its public signature and `matched | blocked` result,
all persisted versions/policies and model/cut/PCM limits unchanged.

1. Keep unconditional original phrase/word identity, provenance, finite positive
   timing, source duration and ordering checks. No symbol skips these checks.
2. For current numeric reconciliation (schema 3 / algorithm 4), use the existing
   shared original phrase/piece projection and complete semantic grammar. Prove
   that each otherwise nonlexical numeric piece belongs to one complete numeric
   expression in the original phrase, and that its effective group retains all
   original IDs and full outer support. Revalidate missing/disagreeing original
   symbols and stale/tampered group membership; copied effective claims alone
   are insufficient. No second grammar or punctuation-stripping fallback.
3. Match scenes using the same validated effective numeric units already used
   for caption/reference consumers. Numeric groups stay indivisible. No scene
   endpoint, internal measurement, pronunciation inference or quiet interval
   is created from this projection.
4. Legacy reconciliation and nonnumeric validation retain their current
   behavior. Current inputs without complete numeric source proof remain
   blocked. No existing successful nonsplit binding changes; previously blocked
   split inputs acquire no fictional historical authority.
5. After semantic matching, all existing complete-thought, section linkage,
   acoustic and PCM checks still run. A semantic `matched` result is not cut
   authorization. Return the actual independent blocker when those checks fail.

No new adapter, persisted schema, environment setting or dependency is required.
This extends task 5.5's approved measured-piece contract to the uncovered scene
consumer. It is owned by numeric task 5.6 and ICL-1/2/6 (PIL-45/49/55), not the
sibling's contextual confidence calibration. Shared project records remain
In progress; no task, ledger or final gate is complete.

## Concrete public RED and required closure

`tests/32_resolve-numeric-acoustic-references/numeric-scene-boundaries.test.ts`
uses the durable real capture through current public reconciliation and scene
matching. Current result: **two failed / five passed**. The complete capture
incorrectly blocks, while missing-symbol/copied-group evidence incorrectly
matches. Phrase disagreement, overlapping/nonfinite support, missing current
proof and nonnumeric symbol cases already block.

Before implementation, add any further scope-required positives/negatives for
sign/currency/date/ordinal/repeated groups and cuts inside a bundle. Reach GREEN
for this named source-piece family; preserve all original inputs and versions.
Then resume real legacy cached captions → timeline/package readiness, verify
actual independent unsafe-cut rejection and mounted revoke/restart, run affected
and full suite/build, and close only scoped obligations supported by proof.

If approved, record this contract in the inventory/design/spec scenarios before
the product change. If not approved, preserve the real source, the public RED
and current diagnostics; do not weaken lexical validation or claim package
success. The independent startup ID collision was already corrected through
public RED→GREEN and is not the cause of this remaining blocker.
