# Canonical baseline and delta comparison

## Scope and sources

Task 1.2, 2026-11-08. This is a planning compatibility audit, not an OpenSpec
sync or a change to archived execution history. Canonical source:

- `openspec/specs/production-timeline/spec.md` (complete capability).
- `openspec/specs/local-frontend-backend-shell/spec.md` (complete capability).
- `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`:
  `tasks.md`, `evidence/phase-1.md`, `evidence/phase-2.md`,
  `evidence/phase-3.md`, `evidence/session-fixes-2026-10-25.md` retain their exact
  historical scope, including failed/limited historical gates. The canonical
  baseline already includes its shipped pacing/refinement contracts.
- `openspec/changes/archive/2026-10-26-improve-caption-boundary-reconciliation/`
  and `2026-10-27-reconcile-anchored-caption-spans/`: their source-caption and
  original-support invariants are now in canonical requirements; no reimplementation
  of their earlier algorithms is needed.
- `openspec/changes/archive/2026-11-02-resolve-numeric-acoustic-references/`
  and `2026-11-03-narration-timeline-fix-and-loading-performance/`: complete-group
  numeric authority, original evidence, exact historical reads and current
  schema-3/algorithm-4 reconciliation are the consumed implementation baseline.
- `openspec/changes/archive/2026-11-07-render-readiness-timeout/`, especially
  `evidence/policy-60s.md` and its three capability deltas. The earlier planning
  claim that this change remains active is stale: it is archived, and its current
  canonical contracts include the 60-second follow-up policy.

Paths above are repository-relative; no archive is modified by this work.

## Retention and intended semantic change

| Contract family | Retained guarantee / precise delta |
|---|---|
| Strict aligned gap | Every native channel/sample in a strict full-gap proof must satisfy existing PCM checks. No character policy relaxation changes this path. |
| Refined cut ownership | Unique guarded native quiet interval, independently corroborated words, original source/recognition immutability, endpoint displacement/order and sample coverage remain required. Silence alone is insufficient. |
| Weak characters | The canonical “Quiet phoneme or multiple candidates remain plausible” scenario currently blocks when **any** edge-word character is weak. Only this blanket interior-character rejection is replaced by evaluated endpoint/anchor/crop support. Weak actual endpoints, ambiguous candidates, detected speech and crop disagreement still block. Operator review is a separate evidence family, never invented automatic confidence. |
| Numeric authority | Both complete numeric requirements and all their scenarios remain unchanged: shared request/expected reference, original IDs/outer support, source-proved symbols, corrected presentation, actual-byte authority, pause reuse, no implicit numeric default for old audio and no pronunciation bypass of cut verification. |
| Encoding and 25 ms join | Same NFKD/combining-mark/uppercase and 25 ms + 1e-7 s intersection policy. New evidence must retain original plus adjusted support. Composed/decomposed-name equivalence is explicitly retained in the delta. |
| Pacing policy | Default total pause 1 s, visual lead-in 0.4 s, preserve natural silence, no duplicate section pause, no leading/trailing policy pause, explicit editorial intervals, single source-sample coverage and sample-frame rounding remain unchanged. |
| Publication | Audio/caption/timeline activate as one validated successor or preserve previous state. Restart/concurrency/registration failures cannot yield mixed current artifacts. Review saving alone publishes nothing. |
| Freshness/history | Source/policy/algorithm changes stale derived state, pause-only changes reuse compatible source-bound evidence, and immutable timeline/package history remains readable. New review revision/document/model/reference identities extend these checks; old evidence never becomes contextual proof by relabeling. The older version-1→2 scenario is generalized to current and retained historical versions. |
| Captions | Corrections remain non-blocking listening warnings with original support; formatting, missing alignment and script/audio staleness retain distinct existing recovery. No edits to approved spelling or measured numeric support. |
| Recovery/UI | Earlier export success is not current pacing success. New typed per-side diagnostics/review controls supplement current next actions, optional numeric controls and existing command/HTTP/client operations. |
| Read-only inspection | Preserve actual document/source/member reads, operation-local reuse, two fresh validation passes/final barriers, no completed authority cache, no inference/initialization/recovery writes, cancellation/admission through cleanup and independent enqueue/pre-command validation. |
| Inspection budget | Current 60,000 ms renderer/worker/workflow budget and ≤5,000 ms discovery/remaining budget are unchanged. Explicit inference/preview/render/output policies remain separate. Historical 15/30-second measurements remain historical. |
| Saved-action ownership | Saved review acknowledgment belongs to exact project/boundary/binding/revision independently of slow/failed refresh. Preserve existing exact package-action ownership, combined Render/Outputs single inspection and narrow package post-save refresh. |

## Structural audit

`audit-baseline.py` parses all canonical requirement blocks, projects only the
four named MODIFIED replacements in memory and verifies all existing scenario
names remain under their owning requirement. It checks explicit decomposed-name
and numeric frame tolerance preservation and current read-budget source constants.
It writes [baseline-comparison.json](baseline-comparison.json) with exact source
and delta hashes for later resweeps. No canonical file is rewritten.

Result: 54 canonical requirements; 4 modified, 50 retained byte-for-byte in the
projection. All 18 existing scenario names in modified requirements remain;
21 scenario names are added. Names/structure alone do not prove semantics: the
table above is the semantic review and later runtime tasks own executed behavior.

## Integration disposition

ICL-6 remains Open: this comparison resolves the baseline conflict for planning,
but final task 6.4 must resweep the actual implementation and eventual delta merge.
ICL-1/2/4/5 and PIL-45/46/48/49 retain their runtime owners. No Closed/Deferred
transition, new dependency or unexposed upstream operation is introduced.
