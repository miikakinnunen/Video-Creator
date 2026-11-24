## Why

Production timeline generation conflates difficult word recognition with unsafe scene cuts and offers generic recovery. The reported case exposed an accented-name encoding failure, a missing optional acoustic model, a model frame overlapping a section join and finally a low interior-character score that blocked pacing despite correctly spelled captions.

## Current baseline — refreshed 2026-11-07

The October 25 motivation remains relevant: the current Schrödinger project
reaches an `unsafe-scene-boundary` rejection at scene-1 → scene-2, between
“looks.” and “Schrödinger”, after current timing and subtitle export. The stored
message combines weak word evidence and crop disagreement; it does not establish
which check failed or that the source audio needs replacement. Treat this as a
new diagnostic case to reproduce on a disposable copy, not a calibrated safe cut.

Caption reconciliation, numeric pronunciation/plans, shared acoustic references,
original measured-evidence adapters and bounded read-only render inspection have
since been implemented. Current branch fixes also remove duplicate Render/Outputs
inspection requests, guide stale script narration to generation, classify older
pronunciation-bound timing as `missing-timing`, and label optional pronunciation
settings separately from actual expression blockers. These are baseline behavior
to preserve, not new work or acceptance proof for this acoustic change.

The user approved **60-second renderer/workflow readiness inspections going
forward** on 2026-11-07. Discovery stays capped at five seconds. This read budget
does not impose a new deadline on explicit acoustic generation, rendering or
output inspection. See [updated design](design.md#current-implementation-baseline)
and [dependency audit](planning-audit.md#refresh-2026-11-07).

## What Changes

- Extend and verify the existing shared model-reference encoder and source-frame overlap handling; preserve approved captions, current numeric authority and exact unsupported-input recovery.
- Preserve strict existing PCM verification; add a calibrated contextual verification path for difficult edge words rather than lowering confidence thresholds globally.
- Provide typed, source-bound boundary diagnostics and an in-app audio-preview/review flow for unresolved candidates. Review cannot authorize cuts through detected speech or bypass media/coverage checks.
- Allow explicit human listening of original/proposed audio to replace missing model endpoint/anchor proof for otherwise eligible native quiet candidates, retaining hard native/source guards.
- Preserve continuous original audio and report omitted pauses when insertion cannot be established or optional review is skipped/declined; valid omitted outcomes can reach package/render readiness. Hard prerequisite failures remain blockers.
- Persist explicit operator-reviewed evidence separately from automatic evidence, invalidate it on relevant source changes, and activate paced audio/captions/timeline together.
- Distinguish missing runtime setup, unsupported references, uncertain boundary evidence and non-blocking caption warnings; display each diagnostic once in the Narration workflow.
- Incorporate and verify the session's accent-normalization and bounded frame-overlap fixes. Document reproducible optional-model setup rather than relying on one installed workstation cache.

## Approved feasibility checkpoint — 2026-11-08

Completed tasks 3.1–3.4 verify encoding, auditable support, conservative rejection,
diagnostics and the real worker/cache path. They do not establish that the original
difficult transition can be recovered. The current evaluation qualifies zero new
automatic families, and the worker does not yet supply the independent timed
endpoint/flanking-anchor proof required for uncertain-word review eligibility.

The user approved task **3.5**, which recovered the actual original source/current
bindings and reproduced incoming lexical/endpoint rejection with agreeing crops.
The [report](evidence/feasibility-report.md) is **inconclusive** about safe insertion:
one measured 489 ms quiet run passes model-relative numeric guards, but the old
review contract's independent endpoint/anchor and listening proof is absent.

The user has now explicitly chosen to **revise the remaining sections** under the
[approved recovery policy](recovery-policy-revision.md): solve/verify automatically
first; permit explicit human judgment for eligible uncertain points; otherwise finish
with unchanged audio and an omitted-pause notice when underlying production inputs
and scene mapping remain valid. No automatic family is qualified by this decision,
no source/setup/ownership/coverage error can be swallowed, and no runtime capability
is delivered by the planning revision. All eleven completed tasks retain their proof.
Next pending task **4.0** updates staged contracts/readers, followed by revised review
runtime and new **4.5** omission support. Six sections / 25 tasks / phases 6–11–8.

## Capabilities

### New Capabilities

None. Recovery extends existing timeline and shell capabilities.

### Modified Capabilities

- `production-timeline`: acoustic evidence, contextual boundary verification, explicit source-bound review and freshness.
- `local-frontend-backend-shell`: reachable boundary review, safe audio preview, actionable diagnostics and warning presentation.
- `render-package-lifecycle`: carry the validated current pacing clock for automatic, operator-reviewed and omitted-pause outcomes through the existing manifest and frozen placements.

## Impact

Changes affect acoustic contexts/provider/worker, evidence and pacing types/validators, timeline service/runtime/storage, default backend, typed contracts/client, command/public exports, Narration UI and setup documentation. Existing pinned ONNX model, Python runtime and FFmpeg remain the dependency baseline; no new model/provider or external credentials are authorized by this proposal. Evidence/decision versions must advance where acceptance semantics change; frozen package formats remain unchanged and packages consume only validated canonical successors.

Recommended after `improve-caption-boundary-reconciliation`, but not formally blocked by it: this change consumes the existing effective-word interface and tests both current and improved reconciliation. `add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. Apply must extend that synced baseline, explicitly reconciling its current blanket rejection of weak character evidence with the proposed contextual policy while preserving unaffected guarantees. No operator project edits or forced re-recording are part of implementation acceptance.

## Numeric reference prerequisite coordination

`resolve-numeric-acoustic-references` owns shared complete numeric semantics, new-synthesis spoken plans/audio provenance, existing-audio candidate resolution and pronunciation read/set/revoke/contained preview, plus current-path reference/cache/timeline authority and actual-source recovery. Implement it independently first. This proposal's tasks 2.1/3.1/5.4 consume and bind those numeric identities for contextual/operator-reviewed cut evidence rather than creating a competing encoder or pronunciation workflow. General cut candidates, cut preview/read/confirm/revoke and contextual confidence calibration remain owned here. A numeric pronunciation confirmation cannot authorize a cut. Before applying overlapping portions or archiving either change, reconcile full narration/timeline/shell deltas against the then-current canonical baseline. No task checkbox, execution evidence or status changes in this coordination note. See [numeric audit](../archive/2026-11-02-resolve-numeric-acoustic-references/planning-audit.md#ownership-and-overlap) and project PIL-45/48/49/54/55.
