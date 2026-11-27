# Approved recovery policy revision — 2026-11-08

## Authorization and current state

The user approved updating the remaining sections: “we try to solve each issue or
blocker as we currently have already done”, then use the discussed listening-review
and unchanged-audio fallbacks when a safe pause cannot be established. This is the
explicit **revise** disposition following task 3.5, not new acoustic acceptance proof.
All eleven completed tasks and their evidence retain their historical contracts.
The original 489 ms quiet measurement remains inconclusive as a safe insertion.

This file and the updated capability deltas/design/tasks govern future work.
`evidence/contextual-policy.{md,json}`, `evidence/recovery-contracts.md` and Phase 1
contract audits remain original-policy evidence. Their rule requiring qualified
independent model endpoints/anchors even for human review is superseded **only for
the new operator-reviewed family** described here. Automatic thresholds and the
empty automatic-family qualification list are unchanged. No runtime/source code
is changed by this planning revision.

## Recovery sequence

1. Attempt the existing strict aligned-gap and qualified acoustic verification,
   including all current reference/source/setup repairs and diagnostics. Automatically
   verified boundaries need no user listening. Target **1.0 second total usable
   silence** by adding only the shortfall; retain longer natural silence.
2. For an eligible native quiet candidate, allow **explicit human listening** to
   supply the speech-edge judgment the uncertain model could not establish. A
   current saved confirmation of that exact source/candidate authorizes a distinct
   operator-reviewed insertion after server revalidation. Never call it automatic
   model proof or invent endpoint/anchor observations or confidence.
3. Otherwise, on explicit timeline generation, preserve original continuous audio
   and existing natural gaps, insert **zero** extra silence at that boundary, and
   record **pause omitted** with its reason. No candidate, skipped/declined review,
   or absent current confirmation must not force an endless retry/listening loop.
   Review remains available afterward to improve an eligible transition by an
   explicit regenerated successor. Safe boundaries elsewhere still receive pauses.

No caller can request an unsafe cut by lowering added duration. A measured quiet
region (489 ms in this sample) is a diagnostic until cut eligibility/confirmation
is established; omitted-pause generation does not need to pretend it is safe.

## Human review authority and retained guards

Human review may resolve low lexical scores and **missing or inconclusive qualified
model endpoint/flanking-anchor proof**. Candidate derivation must not depend on
manufacturing those missing fields. The reviewer listens to a bounded original
passage and the proposed pause at the exact marked point, then explicitly confirms
that it lies between the intended spoken passages and disrupts neither word.
Record listening confirmation, actor, note, source/binding/candidate/preview identity,
policy and revision. The proposed preview is advisory and publishes no media.

Before offering and committing a candidate, the server still independently checks:

- Current approved completed-thought ownership, complete original groups and
  current raw timing/reconciliation/numeric/reference authority.
- Contained native source bytes, exact hashes/formats/frame ranges and usable
  pinned model/runtime; two 100/180 ms crop observations, auditable source support
  and <=40 ms edge spread. Low lexical scores remain visible.
- Complete unique all-channel native quiet run >=40 ms at amplitude <=.001;
  25 ms source intersection/ownership guards, <=750 ms movement, <=500 ms outgoing
  tail and <=100 ms incoming distance, computed from actual available bound
  measurements. These numeric checks do not pretend to prove phoneme truth.
- Positive speech conflicts established by available evidence, ambiguous candidate
  ownership, crop disagreement, adjacent-group order and exact source coverage.
  Human confirmation cannot waive those checks, stale media, unsupported references,
  missing tools, invalid measurements or arbitrary coordinates/force flags.
- Actual preview/source/document freshness inside commit coordination, CAS revision,
  atomic persistence and immutable confirm/revoke history. Saved confirmation alone
  activates no timeline; normal explicit generation revalidates and publishes.

The distinction is **missing model proof versus positive contradictory evidence**.
Lack of endpoint/anchor observations is eligible for explicit human judgment when
all other guards pass. A known speech overlap or native guard failure is not.
Human judgment is fallible; original/proposed playback and adverse actual-audio
acceptance must be tested. This is a deliberate change in evidence authority, not
a claim of mathematically proven speech safety.

## Omission eligibility and hard failures

Omission is allowed only after current editorial/source/timing/caption identities,
complete-thought mapping, original word order, readable valid native media and
coverage are established. Recoverable **pause-specific** failures include lexical/
endpoint uncertainty, no eligible quiet interval, positive speech at proposed cut,
crop disagreement or multiple possible cut points. Those prevent insertion; they
need not prevent unchanged-audio playback with an otherwise unambiguous scene map.

Hard failures remain blocking: missing/stale/invalid media or source timing,
unsupported/unresolved reference/numeric authority, unknown scene/group ownership,
invalid semantic mapping or word order/coverage, absent/invalid required model/runtime,
corrupt/stale review authority needed by an existing plan, storage/activation failure,
or resource/cancellation failures. No catch-all “on error omit” implementation.
Stale/revoked reviewed plans cannot authorize rendering: readiness reports stale;
explicit generation can independently revalidate sources and produce a new omitted
outcome when omission prerequisites pass. Readers never repair or regenerate.

Skipping or declining optional review means generating without a current confirmed
cut; it is not a synthetic approval. No separate persistent decline endpoint is
required. Revocation is a real durable mutation and changes authority. Never
silently publish a reviewed result from a UI draft or failed save.

An explicit editorial pause or transition anchored to an unresolved scene
boundary still needs a verified or currently reviewed placement. If none is
available, block generation with the interval and boundary IDs and retain the
prior active timeline. The caller can remove or re-anchor the interval, or
confirm an eligible preview before regenerating. An ordinary requested policy
pause can be omitted when no explicit interval is anchored there. Explicit
trailing intervals retain their existing placement rules.

## Versioned outcomes, visual timing and production consumers

Task **4.0** must revise staged declarations/readers/tests before new writers:
use a new `boundary-recovery-v2` policy identity, staged acoustic decision envelope
**4 / algorithm 5**, pacing **5 / algorithm 5**, review document **2**. The active
worker measurement protocol and acoustic measurement **2/3** remain unchanged;
new wrappers record the revised authority. Prior staged evidence 3/4, pacing 4/4,
review 1 and evaluated v1 policy retain their actual meaning and cannot be relabeled
as permission for this review family. Current reconciliation remains 3/4. Historical
readers remain intact; current generation requires explicit new successors.

Every boundary records target, source identity, automatic/reviewed/omitted outcome
and actual inserted frames. An omitted outcome has a typed reason and original
scene/source mapping, **no cut candidate/insertion authority or fabricated derived
speech endpoints**. Keep observed quiet measurements separate from verified usable
silence. Do not report one second achieved where it was omitted. New readers must
reject a plan claiming both omission and inserted frames/review approval.

At omitted boundaries, source playback stays continuous. Visual switching uses
already validated original complete-thought source endpoints: the midpoint of the
ordered outgoing end/incoming start, or their shared point when touching, mapped
through the actual prior insertions. No assumed 0.4-second silence lead-in or moved
speech endpoint is applied. Visual intervals remain positive, ordered and cover the
video; invalid mapping still blocks. No new leading/trailing or section-only pause.
Sample coverage remains exact once/in order; captions follow the actual audio map.

Coordinated media/captions/timeline activation, actual review-document freshness,
60-second read-only inspections, five-second discovery, cancellation/cleanup,
independent launch validation and frozen package immutability remain mandatory.
Valid omitted outcomes may reach ready/package/render state with warnings; a
one-second target shortfall is not by itself a package/render blocker. Updating the
policy or a review changes freshness; render consumers must use the latest coherent
successor. No implicit TTS, Whisper, model download or external provider is added.

## Task ownership and required proof

- **4.0:** new policy/version/discriminant/reader contracts and negative legacy tests.
- **4.1–4.3:** server-derived eligible original/proposed previews, listening-authority
  storage, source/revision races and real startup/service/command/HTTP/client wiring.
- **4.4:** reviewed generation, read-only document freshness and coordinated successors.
- **4.5:** typed omission and mixed automatic/reviewed/omitted audio/visual planning,
  materialization, validation and readiness; hard failures never swallowed.
- **5.1–5.4:** optional review/skip/decline, explicit confirmation responsibility,
  exact saved state and omitted-pause notices with truthful progress guidance.
- **6.1–6.4:** documentation, actual source/hash-bound Schrödinger case when available,
  listened review proof with explicit provenance, unsafe controls, omission without
  human review, mixed-outcome actual video, restart/package/readiness/launch proof,
  full suite/build/browser and final canonical/dependency audits.

No task is completed by this revision. Current progress: **11/25**, Phase 2 **5/11**.
Next task is **4.0**; no batching or delegation is approved. Existing task-by-task
checkpoints and `npm run build` phase/final gate remain. The user has approved this
policy direction and the remaining-section update; routine implementation follows
those artifacts, while any further material contract change needs its own decision.
