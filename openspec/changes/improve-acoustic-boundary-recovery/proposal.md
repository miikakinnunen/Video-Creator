## Why

Production timeline generation conflates difficult word recognition with unsafe scene cuts and offers generic recovery. The reported case exposed an accented-name encoding failure, a missing optional acoustic model, a model frame overlapping a section join and finally a low interior-character score that blocked pacing despite correctly spelled captions.

## What Changes

- Keep approved caption text separate from versioned, model-compatible acoustic references and fail precisely on genuinely unsupported input.
- Preserve strict existing PCM verification; add a calibrated contextual verification path for difficult edge words rather than lowering confidence thresholds globally.
- Provide typed, source-bound boundary diagnostics and an in-app audio-preview/review flow for unresolved candidates. Review cannot authorize cuts through detected speech or bypass media/coverage checks.
- Persist explicit operator-reviewed evidence separately from automatic evidence, invalidate it on relevant source changes, and activate paced audio/captions/timeline together.
- Distinguish missing runtime setup, unsupported references, uncertain boundary evidence and non-blocking caption warnings; display each diagnostic once in the Narration workflow.
- Incorporate and verify the session's accent-normalization and bounded frame-overlap fixes. Document reproducible optional-model setup rather than relying on one installed workstation cache.

## Capabilities

### New Capabilities

None. Recovery extends existing timeline and shell capabilities.

### Modified Capabilities

- `production-timeline`: acoustic evidence, contextual boundary verification, explicit source-bound review and freshness.
- `local-frontend-backend-shell`: reachable boundary review, safe audio preview, actionable diagnostics and warning presentation.

## Impact

Changes affect acoustic contexts/provider/worker, evidence and pacing types/validators, timeline service/runtime/storage, default backend, typed contracts/client, command/public exports, Narration UI and setup documentation. Existing pinned ONNX model, Python runtime and FFmpeg remain the dependency baseline; no new model/provider or external credentials are authorized by this proposal. Evidence/decision versions must advance where acceptance semantics change; frozen package formats remain unchanged and packages consume only validated canonical successors.

Recommended after `improve-caption-boundary-reconciliation`, but not formally blocked by it: this change consumes the existing effective-word interface and tests both current and improved reconciliation. `add-natural-scene-pauses` was synced to canonical specs and archived on 2026-10-25 at `openspec/changes/archive/2026-10-25-add-natural-scene-pauses/`. Apply must extend that synced baseline, explicitly reconciling its current blanket rejection of weak character evidence with the proposed contextual policy while preserving unaffected guarantees. No operator project edits or forced re-recording are part of implementation acceptance.

## Numeric reference prerequisite coordination

`resolve-numeric-acoustic-references` owns shared complete numeric semantics, new-synthesis spoken plans/audio provenance, existing-audio candidate resolution and pronunciation read/set/revoke/contained preview, plus current-path reference/cache/timeline authority and actual-source recovery. Implement it independently first. This proposal's tasks 2.1/3.1/5.4 consume and bind those numeric identities for contextual/operator-reviewed cut evidence rather than creating a competing encoder or pronunciation workflow. General cut candidates, cut preview/read/confirm/revoke and contextual confidence calibration remain owned here. A numeric pronunciation confirmation cannot authorize a cut. Before applying overlapping portions or archiving either change, reconcile full narration/timeline/shell deltas against the then-current canonical baseline. No task checkbox, execution evidence or status changes in this coordination note. See [numeric audit](../archive/2026-11-02-resolve-numeric-acoustic-references/planning-audit.md#ownership-and-overlap) and project PIL-45/48/49/54/55.
