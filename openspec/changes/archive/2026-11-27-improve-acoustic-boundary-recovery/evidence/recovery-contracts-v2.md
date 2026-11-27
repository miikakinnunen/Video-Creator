# Recovery-v2 reader and contract boundary

## Authority and versions

Approved 2026-11-10: new production generation requires current supported
reconciliation/original timing provenance. Absence is actionable explicit cached
caption refresh, export and timeline regeneration, not another binding variant.
Historical input/read formats stay literal; reads never upgrade them. See the
[decision](task-44-strict-compatibility-plan.md#approved-decision--2026-11-10).

Task 4.0 implements the [approved revision](../recovery-policy-revision.md),
not a new automatic qualification or delivered review runtime. Decision evidence
is **4/5**, pacing **5/5**, review history **2**, acceptance policy
`boundary-recovery-v2`. Reference policy remains `english-acoustic-nfkd-v1`.
Model/runtime, numeric/reconciliation authority and all concrete limits remain
bound literally. Active worker measurements stay **2/3**, active pacing writers
stay **3/3**, current reconciliation stays **3/4**. No defaults or source bytes
are rewritten. Current runtime consumption/publication remains tasks 4.3–4.5.

Historical declarations remain `legacyAcousticBoundaryVersions`,
`BoundarySourceBinding`, `AcousticBoundaryEvidenceV3`, `BoundaryCutDecision`,
`BoundaryReviewDocumentV1`, `BoundaryReviewEventV1`,
`ConfirmBoundaryReviewInputV1`, and `ReviewAwareScenePacingPlanV4`.
Their old policy/version literals and measurement meanings are unchanged.
[Original contracts](recovery-contracts.md) and v1 evaluation files are unchanged.
The pure evidence/history readers dispatch by exact supported schema/algorithm;
V1 confirmations cannot authorize V4 evidence. New generation needs new explicitly
validated source-bound successors, not a relabelled old envelope. No automatic
history migration or write on read is implemented. Task 4.2 owns storage handling
of old/read-only authority without corrupting or relabelling its history.

## New public shapes

`BoundarySourceBindingV2` changes only acceptancePolicy/evidenceAlgorithm from
its historical base. `SupportedBoundarySourceBinding` is the reader union.
The binding hash covers all source/editorial/raw/reconciliation/numeric/reference/
model/runtime/limit/policy identities, excluding pause settings and derived outputs.
A supplied current binding must come from independent current-source readers;
the portable inspector cannot establish its truth by reusing the saved envelope.

`AcousticBoundaryEvidenceV4` retains audited original/intersected supports and
both crop observations. Its `BoundaryCutDecisionV2` retains aligned-quiet,
ctc-refined, automatic-contextual and operator-reviewed discriminants. Strict
full-gap evidence can have no model crops. No automatic-contextual family is
qualified under either policy. Human decisions additionally bind `previewPairId`
and `judgment` (`speechEdgeAuthority: operator-listening`, `modelUncertainty` with
unique lexical-confidence/model-endpoints/model-anchors entries). Missing model
endpoints/anchors and actual low lexical scores stay recorded; no score or model
observation is invented. Native eligibility remains independent of compatibility.

Review-2 confirms retain listeningConfirmed=true, provenance=operator-listening,
actor/note/time, full binding/candidate, immutable revision/hash-chain identities,
plus `previews` and `judgment`. Revokes retain the exact latest unretracted target,
actor/reason and project revision. Document revision equals history length; actual
read bytes are a separate authority from the document's self-reported hash.
New-version events and decisions reject undeclared authority fields. Existing V1
portable validation and historical behavior remain supported under their old versions.

A `BoundaryPreviewPair` binds bindingHash, candidateId and opaque previewPairId.
Both original/proposed descriptors bind their distinct previewId, kind, source
ranges and duration. Proposed playback also binds exact native insertion,
insertedFrames and targetSilenceSeconds. Both descriptors cover the same contained,
ordered one/two-source excerpt; durations follow native frames, with proposed
added frames measured at the insertion source rate. Zero shortfall is represented
honestly. Server range/resource/PCM/containment proof is task 4.1, not this parser.
`BoundaryPlaybackDescriptor` is the discriminated original/proposed audio response.

Confirm now supplies **previewPairId** (not arbitrary preview coordinates), current
binding/revision, candidateId, listeningConfirmed, actor/note. The audio query still
supplies one **previewId** plus expectedBindingHash to fetch the selected rendering.
Read state returns V2 binding, candidates, diagnostics, preview pairs and historical
decision projections. Save/revoke acknowledges a V2 event and generate-timeline as
next action; it does not wait for or imply readiness. Route family, typed command
names, statuses/error codes, storage path and no-path/no-force request rule remain
those in the original contracts. Task 4.3 owns real public registration/client use.
Storage reads may return supported historical documents; new appends require V2.

## Omission and pacing discriminants

`BoundaryRecoveryOutcome` binds boundaryId/current V2 binding,
targetSilenceSeconds and actual insertedFrames:

- automatic/operator-reviewed: V4 evidence and verified existingSilenceSeconds;
  method/label must agree, review must be current when consumed, and actual total
  silence must reach the target within the retained numeric tolerance.
- Explicit editorial intervals continue to count toward the target. The outcome
  reader accepts finite nonnegative editorial accounting context, default zero;
  the plan reader derives it from preserved, identified intervals for that
  boundary. Natural silence and policy frames retain their original meanings.
  Full runtime validation independently verifies interval placement at the
  evidenced split, duration, unique coverage and no double counting. This is the
  [approved task-4.4 clarification](task-44-editorial-accounting-plan.md), without
  a persisted field or version change.
- pause-omitted: insertedFrames=0, typed reason, and `original` outgoingEndSeconds /
  incomingStartSeconds. No candidate, insertion, evidence, quiet/verified-silence,
  invented derived speech edge, target-achieved assertion or review authority.
  Original endpoints must be finite, contained and ordered (touching is permitted).

`boundaryFailureDisposition` explicitly allows only lexical-uncertainty,
weak-endpoint-support, crop-disagreement, detected-speech,
ambiguous-quiet-intervals, excessive-displacement, no-quiet-interval,
review-unconfirmed and review-declined as pause-recoverable. Everything else,
including unknown errors, invalid measurements/ownership/coverage, runtime,
reference, stale review, storage, preview availability and cancellation stays a
hard prerequisite. This classification never supplies original-source/semantic
validity, review eligibility, cut authorization or permission to catch arbitrary
errors and continue. Task 4.5 must independently prove omission prerequisites.

`ReviewAwareScenePacingPlan` is staged schema/algorithm 5 and acceptancePolicy V2.
Each boundary retains source/production clocks with nested `recovery` outcome;
there is no separate root legacy acousticEvidence array. A cut may reference its
insertedSilenceId; omission cannot. Actual reviewAuthority appears only when
current operator-reviewed evidence is consumed. The pure
`inspectRecoveryPacingExtension` checks versions/policy hash, target, ordered
current bindings, boundary identities, omission's original endpoints and midpoint
visual switch, exact boundary/silence-ID/frame-count correspondence and consumed
review byte/revision authority. It is deliberately an **extension** reader:
full native/source-range/media/caption/visual coverage, semantic matching and
current production validation remain tasks 4.4–4.5. It must not replace them or
make a plan/render current from portable compatibility alone.

## Retained runtime obligations

All hard/native/source/ownership guards, strict full-gap PCM, 100/180 ms crops,
all-channel .001 amplitude, 40 ms quiet/crop limits, .5/.85 automatic confidence,
750 ms movement, 500 ms tail, 100 ms incoming distance, 25 ms model/ownership
and 1e-7 tolerance remain mandatory. Human judgment replaces only the declared
missing model speech-edge proof; positive speech conflict, crop disagreement,
ambiguous ownership and source/coverage failure cannot be confirmed. Original
sample coverage/order and coordinated publication are not proved by type checks.

4.1 owns actual-source eligibility/previews/resources; 4.2 CAS/atomic history and
commit revalidation; 4.3 startup/service/command/HTTP/client/worker wiring; 4.4
current reviewed successors/read-only byte freshness; 4.5 per-boundary fallback,
actual source clocks/sample preservation and production validation. Sections 5–6
own mounted UI and actual listening/render/end-to-end proof. No human listening,
new automatic acceptance, successful difficult-case insertion or delivered runtime
is claimed by task 4.0. Inspection remains read-only, 60 seconds with <=5 second
discovery and full cleanup/admission, independent fresh passes and launch barriers.

Public surfaces: four changed contract files plus
`src/timeline/boundary-contract-validation.ts`; existing command/route/client
contracts consume the revised shared DTOs without enabling registration.
