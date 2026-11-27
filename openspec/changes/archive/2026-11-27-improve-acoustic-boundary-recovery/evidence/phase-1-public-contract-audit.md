# Phase 1 public contract and integration audit

## Public surface set

Direct-import staged contracts (no package export/runtime registration yet):

- `src/shared/acoustic-boundary-contracts.ts:10`: acousticBoundaryVersions;
  evidence 3/4, pacing 4/4, review 1, english-acoustic-nfkd-v1,
  contextual-boundary-v1; BoundarySourceBinding, audited crops/support and decisions.
- `src/shared/boundary-review-contracts.ts:5`: boundaryReviewDocumentPath =
  artifacts/production-timeline/boundary-reviews.json; full event/document, DTO,
  service, HTTP and client contracts.
- `src/timeline/review-aware-pacing-contract.ts:6`: ReviewAwareScenePacingPlan,
  required numericAuthorityHash, boundary envelopes/decisions and actual-byte
  reviewAuthority { revision, documentBytesHash } when reviewed evidence is used.
- `src/timeline/boundary-review-service-contract.ts:8`: injected current source,
  explicit acoustic measurement, preview, storage, clock and ID dependencies;
  ReviewAwareProductionTimelineService extends existing generation/readiness.
- `src/entrypoint/boundary-review-command-contract.ts:6`: typed command protocol.
- `src/timeline/boundary-contract-validation.ts:11`: pure compatibility result;
  inspectBoundaryEvidenceContract and inspectBoundaryReviewDocument public checks.

Exact binding/hash/support/transport/eligibility/storage conventions are mandatory
[recovery contracts](recovery-contracts.md), especially source identity, raw versus
derived support, no qualified automatic family, atomic source/document CAS and
portable compatibility never being cut authorization. These rules can be violated
by a future adapter even if existing type/portable tests pass, so remain required
handoff context. Types/build self-enforce member names, not executed source/PCM
safety, cleanup or startup/registration.

## Complete discriminants and literal sets

Unconditional inventory of new unions/status/enumerations:

- BoundarySide: outgoing | incoming. ScriptSectionKind is imported unchanged
  from artifacts/index.ts (not a new section enumeration).
- Crop paddingSeconds: 0.1 | 0.18. Native support is in segment-local seconds;
  quiet ranges use integer half-open native frames including all channels.
- BoundaryCutDecision.method: aligned-quiet | ctc-refined |
  automatic-contextual | operator-reviewed. automatic-contextual is always
  unqualified under the current acceptance policy.
- BoundaryDiagnostic.code: runtime-unavailable | unsupported-reference |
  invalid-measurements | lexical-uncertainty | weak-endpoint-support |
  crop-disagreement | detected-speech | ambiguous-quiet-intervals |
  invalid-ownership | excessive-displacement | invalid-source-coverage |
  stale-review | unsupported-evidence | storage-failed | preview-unavailable.
- BoundaryReviewEvent.action: confirm | revoke. Confirmation provenance:
  operator-listening; listeningConfirmed: true.
- Decision projection state: saved | stale | revoked.
- ReadBoundaryReviewResult.status: ready | blocked.
- MutateBoundaryReviewResult.status: saved | revoked | blocked;
  nextAction: generate-timeline.
- ReadBoundaryAudioResult.status: preview | blocked; mimeType: audio/wav.
- BoundaryReviewBlocked.reason: invalid-request | not-found | conflict |
  unavailable | domain | cancelled.
- BoundaryReviewOperations: readBoundaryReview | confirmBoundaryReview |
  revokeBoundaryReview | readBoundaryAudio.
- Injected acoustic observation status: measured | blocked.
- Storage read status: read | blocked; append status: saved | blocked.
- BoundaryReviewCommandInput.command: read | confirm | revoke | preview.
- BoundaryReviewCommandResult.code: boundary-review-read |
  boundary-review-confirm | boundary-review-revoke | boundary-review-preview |
  boundary-review-invalid-command | boundary-review-unavailable; ok is boolean.
- BoundaryReviewHttpContract: GET | POST | DELETE at
  /api/projects/:projectId/narration/boundaries/:boundaryId/review;
  audioGET at /api/projects/:projectId/narration/boundaries/:boundaryId/audio.
- BoundaryContractInspection.status: compatible | regeneration-required;
  rejection code: unsupported-evidence | stale-binding | invalid-evidence |
  unqualified-contextual-family | stale-review.
- Staged schema literals: evidence schemaVersion 3 / algorithmVersion 4;
  pacing schemaVersion 4 / policy.algorithmVersion 4; event/document schemaVersion
  1; binding.evidenceAlgorithm 4. Historical reconciliation versions remain
  actual identities, never promoted; validators do not claim to revalidate the
  reconciliation producer. Reference/model/runtime types import the current
  pinned numeric/acoustic authority without defining a second grammar/provider.

## Consumed surfaces and configuration resweep

No formal blocked-by changes. Inspected current shared encoder, numeric authority
and original-group/context machinery, acoustic/provider/worker, pacing policy/plan
and timeline service; canonical numeric/caption/pacing/shell/readiness contracts
remain consumed baselines. No upstream public operation is removed or silently
considered new review authority. Full original-group/raw/reconciliation identity
is carried; real adapter consumption remains ICL-5/PIL-49 (3.1/4.4/6.2).

Rechecked existing service factory/startup/entrypoint/client/route conventions:
production-timeline-service.ts, numeric-speech-service.ts, numeric-speech-command.ts,
numeric-speech-routes.ts, numeric-speech-contracts.ts, frontend/api-client.ts and
src/index.ts. New interfaces are deliberately staged; no constructor/route/command,
client method, worker-reader or UI registration was claimed. Task 4.3 owns every
registration/default export; 4.1/4.2 own native preview/storage, 4.4 worker-safe
freshness, Section 5 mounted UI and Section 6 production proof. Existing strict
PCM/default version behavior and source/package bytes are unchanged.

External resweep: existing pinned model/four hashes, Python 3.12.13, NumPy 2.2.6,
ONNX Runtime 1.27.0, FFmpeg/FFprobe, NARRATION_PYTHON, XDG_CACHE_HOME and model /
temporary / project storage remain prerequisites. Current setup helper/provider
have explicit no-download generation and missing/invalid guidance; README and
docs/narration-runtime.md describe explicit setup. The portable suite requires
none of these model assets. Section 1 evaluation used installed assets only;
clean-machine/offline/tool/permission/cancellation proof remains ICL-3/PIL-47,
tasks 3.4/4.1/6.1. No new model/provider/credential/env/port/feature flag was added.
No unresolved configuration obligation is declared closed from workstation setup.

Canonical resweep: audit-baseline.py passes, 54 requirements / four modified,
50 retained; all 18 existing scenario names retained and 21 added. No canonical
sync/archive/operator-project edit. ICL-6 remains Open for actual implementation
and final delta merge (6.4). Structural projection is not runtime safety proof.

## Integration dispositions and completion levels

Project active/index planning/integration-ledger.md; archive
planning/integration-ledger-closed.md. Index counts: 56 Closed / 3 Deferred /
4 In progress / 1 Open (64 IDs); local 4 In progress / 2 Open. All five local
PIL links and project reverse links/statuses match. No closure/deferral/reopening
of an archived record. Unrelated Deferred PIL-6/36/37 retain existing future
handoff/video/screenshot-byte triggers; not consumed or changed this phase.

- ICL-1/PIL-45 In progress: evaluated policy, versioned contracts and portable
  compatibility verified; actual model/encoder/endpoint/cut proof 3.1–3.4/6.3.
- ICL-2/PIL-46 In progress: operation/DTO/history contracts and portable guards
  verified; all preview/storage/startup/command/HTTP/client/worker authority
  remains 4.1–4.4/6.2–6.4.
- ICL-3/PIL-47 Open: reproducible pinned setup, failures and permission/process
  cleanup proof 3.4/4.1/6.1.
- ICL-4/PIL-48 In progress: existing branch recovery is baseline only; mounted
  review/diagnostics/action ownership and browser proof Sections 5–6.
- ICL-5/PIL-49 In progress: unchanged numeric/reference authority bound into
  new types; actual corrected-caption/reference/source consumers 3.1/4.4/6.2.
- ICL-6 Open: actual implementation/canonical delta merge resweep 6.4.

Tasks 1.1–1.3 are exploratory/design, not runtime-facing. Tasks 2.1–2.3 are
boundary implementation, not delivered runtime capability. Exact later owners
above permit carrying these records; there is no ownerless cut/review path or
false closure. Verification is task-specific in phase-1.md, not inferred from
suite success. No new Closed or Deferred record.

## Design divergence

No change to the approved seams or threshold policy. Concrete staged versions
and fields were intentionally delegated to Section 2. Operational reads/writes
remain Phase 2. The empirical fallback has zero newly qualified automatic
families; the original goal remains constrained by the recorded lack of endpoint
qualification. This is the proposal's authorized fallback, not silent weakening.
Portable compatibility is intentionally weaker than runtime eligibility; the
full server proof is still mandatory before any review decision authorizes a cut.
