# Implementation verified

Change `reconcile-extra-words-at-caption-sentence-boundaries` uses the `spec-driven` schema. All six tasks are complete.

The operator reported that `npm test -- --maxWorkers=2` and `npm run build` passed. [Final gate evidence](evidence/phase-1.md#final-gate)

[ICL-1](integration-ledger.md#icl-1) and [PIL-88](../../../planning/integration-ledger-closed.md#pil-88) are Closed. The Book of Enoch refresh clears the extra “As” and reports the separate numeric wording conflict. [Project refresh evidence](evidence/phase-1.md#task-23)

## Follow-up to the Book of Enoch refresh

The numeric conflict at 481.58–483.16 seconds came from recognition splitting `seven-day` into `seven` and `-day` in `script-timeline`. The original recognition phrase spelled the compound intact. Caption matching and acoustic reference validation now use that phrase evidence for an audio-bound grouped review, keeping the original word IDs and timing. New reconciliation proofs record `groupedHyphenSupport: "original-phrase-v1"` when the support is enabled for the saved alignment. The fix is specified in the [narration subtitle pipeline](../../specs/narration-subtitle-pipeline/spec.md#scenario-recover-a-reviewed-hyphenated-compound-from-measured-pieces) and [production timeline](../../specs/production-timeline/spec.md#scenario-revalidate-a-hyphen-join-in-a-reviewed-numeric-grouping).

On Dec 18, a cached refresh on a disposable copy passed the numeric blocker with zero synthesis or recognition calls. The operation then stopped at “Yereel” in recognition versus “Uriel” in the approved script at 47.34–47.64 seconds in `script-why-it-matters`. The original project was untouched. The build and 49 focused tests passed, including both split positions, original support and proof replay, and rejection of changed counts, changed units and a split the original phrase did not support.
