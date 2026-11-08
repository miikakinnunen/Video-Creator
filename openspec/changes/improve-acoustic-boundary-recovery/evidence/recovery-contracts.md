# Acoustic recovery contracts

## Versions and compatibility

Task 2.1 selects staged acoustic schema **3 / algorithm 4**, pacing schema
**4 / algorithm 4**, review schema **1**, reference `english-acoustic-nfkd-v1`
and acceptance `contextual-boundary-v1`. Reconciliation stays schema 3 /
algorithm 4; supported historical reconciliation keeps its actual identity.
No new reconciliation algorithm, model, runtime, environment flag or threshold.

Public declarations: `src/shared/acoustic-boundary-contracts.ts` and
`src/timeline/review-aware-pacing-contract.ts`. They are additive direct-import
contracts; active writers/readers still use acoustic 2/3 and pacing 3/3. Phase 2
must deploy readers before writers and export/wire the completed operations in
task 4.3. Old readers reject new envelopes; history remains readable under its
original contracts. No automatic migration, mutation on read or relabeling of
schema-1/2 acoustic evidence as schema-3 acceptance is permitted. Current/default
readiness advances only when the new runtime is implemented, with explicit
regeneration for pacing versions 1–3. Frozen package formats/bytes are unchanged.

## Source and observation identity

`BoundarySourceBinding` hashes all fields except `bindingHash` with the existing
canonical identity / SHA-256 convention. It binds project/boundary, approved
script/storyboard, narration/timing identities, each native source's actual audio,
format/frame count, raw timing and reconciliation version/hash, complete original
group ownership, numeric reference authority and exact model/runtime/reference/
acceptance/algorithm identities and all ten concrete detector/score/movement limits. The server derives owners and IDs; no caller
may pick a different equal-text occurrence. Pause/visual tuning and derived
outputs are excluded; source/ownership/policy changes invalidate the binding.
The runtime input adapter must independently reproduce these fields from bytes
and validated original evidence. A portable shape/hash check is never that proof.

Each observation retains immutable original inferred model support and its
source-duration intersection, in segment-local seconds. Only <=25 ms + 1e-7 s
overrun is valid, original support must be finite/positive and the intersection
positive. Raw recognition is neither clamped nor replaced. Two crops retain
100/180 ms padding and context hashes. Timed onset/tail and flanking-anchor
observations are optional measurements, never synthesized from a word mean or
first/last character score. Missing endpoint/anchor proof cannot become review
eligibility. Worker emission of these fields remains tasks 3.2–3.3.

## Decisions and diagnostics

`BoundaryCutDecision` distinguishes strict `aligned-quiet`, existing strict
`ctc-refined`, `automatic-contextual` and `operator-reviewed`. All select a bound
candidate with native half-open quiet ranges and an insertion frame; only reviewed
decisions carry decision/revision/actual-document identity. Reviewed evidence
does not fake automatic scores. Schema 3 binds one boundary per envelope; the
pacing-4 plan retains all boundary envelopes and actual review-document byte
authority. Strict full-gap PCM can have no model crops. Refined/reviewed evidence
requires both independently checked crops. `automatic-contextual` remains an
explicit unsupported acceptance outcome with the current empty qualification
list; no string family can enable it under this policy.

Diagnostics distinguish runtime, reference, measurement, lexical, endpoint,
crop, speech, ambiguity, ownership, displacement, coverage, stale, storage and
preview failures. Each identifies exact affected owners (outgoing, incoming or
both), native range where applicable, message and recovery. Diagnostic identity
includes code, owners, range and source binding. Multi-source setup failures may
name both affected sides; segment/token failures name their actual source and
must never fall back to the first scene. Caption listening warnings retain their
existing separate nonblocking presentation. Runtime issue/stage mapping remains
tasks 3.3/4.4/5.2.

## Ownership

This contract changes no runtime acceptance. Tasks 3.1–3.4 own provider/encoder,
cache and original-support emission; tasks 4.1–4.4 own current source reads,
eligibility, storage, public wiring and worker-safe freshness; tasks 5–6 own UI,
real cuts/listening/setup and end-to-end proof. ICL-1/2/5 remain unresolved.

## Review operations and transport

Task 2.2 defines shared DTOs in `src/shared/boundary-review-contracts.ts`,
`ReviewAwareProductionTimelineService` / dependency/storage seams in
`src/timeline/boundary-review-service-contract.ts` and the typed command union
in `src/entrypoint/boundary-review-command-contract.ts`. These are declarations,
not dispatch or route implementations. Task 4.3 must merge them into the real
service, command, default startup, public exports, Fastify server and API client.

Service names: readBoundaryReview, confirmBoundaryReview, revokeBoundaryReview,
readBoundaryAudio. Commands: read/confirm/revoke/preview. GET/POST/DELETE use
`/api/projects/:projectId/narration/boundaries/:boundaryId/review`; audio GET uses
`/api/projects/:projectId/narration/boundaries/:boundaryId/audio`. Route parameters
own project/boundary IDs. JSON bodies and audio queries reject unknown fields,
paths, arbitrary ranges, timestamps and force flags. Confirm requires current
binding/revision, candidate and preview IDs, explicit listeningConfirmed=true,
nonblank bounded actor/note. Revoke requires exact decision, current binding and
revision, actor/reason; history is never deleted. Preview IDs bind current sources,
candidate evidence and server-selected ranges, not authority from having listened.

GET review returns current owners (observed/effective wording), eligible native
candidates, diagnostics, clip descriptor, saved/stale/revoked decisions and history.
Reads may report blocked eligibility without pretending a saved decision is
current. Explicit candidate production can invoke the injected acoustic verifier;
readiness uses only separate read-only source/document adapters. A lexical failure
must still return measured crop observations; it need not fabricate an accepted
cut to let eligibility inspection run.

HTTP: ready/saved/revoked/preview and domain-blocked use 200; invalid request 400,
unknown project/boundary 404, stale source/revision/preview 409, unavailable runtime,
storage or cancelled work 503. Every failure has typed diagnostics and remediation.
WAV success carries audio/wav, nosniff, no-store, metadata binding the exact project,
boundary, preview and ranges (same JSON descriptor serialized in a bounded
`x-boundary-preview` header). Client verifies metadata before returning bytes;
its cancellation signal reaches the adapter and child cleanup. Audio ranges are
server-selected, maximum two native sources, no raw path/header range selection.
Task 4.1 owns concrete preview resource limits and subprocess cleanup proof.

Mutation results acknowledge only exact saved project/boundary/binding/revision/
event and recommend explicit generate-timeline. They do not wait for readiness
refresh and do not claim timeline/render success. Mutations use a project-wide
revision and expected actual-document bytes; source revalidation immediately
before atomic commit is mandatory. Conflicts/interrupted writes preserve current
state and previous successful successors. Task 4.2 owns execution/restart proof.

## Eligibility and server revalidation

Task 2.3 freezes eligibility as the conjunction below, not a client flag or a
portable parser result. Runtime candidate derivation is tasks 3.3/4.1; commit
revalidation is 4.2. The current worker has no independently timed endpoint or
flanking-anchor observations. No weak-interior example is assumed eligible just
because this contract or the review UI exists. Missing hard proof stays blocked.

1. Current approved completed-thought boundary and uniquely owned complete
   original groups, with current validated reconciliation/numeric authority.
   Reference encoding must preserve every lexical unit and original occurrence.
2. Exact current source audio hashes/native formats, original raw measurements,
   model/runtime/reference/policy and context identities. Missing tools, invalid
   media/support or unsupported references are not reviewable lexical uncertainty.
3. Two independent 100/180 ms crops, agreeing edges within 40 ms, positive ordered
   intersected native support and bounded original overrun (25 ms + 1e-7 s).
   Endpoint/anchor support must be independent and reliable; first/last score or
   word mean alone is insufficient. Existing strict refinement still requires
   every character >=0.5 and word mean >=0.85. Lexical-only uncertainty may reach
   review only after every other hard guard is established independently.
4. Enumerate complete all-channel PCM quiet runs at amplitude <=0.001; eligible
   complete run duration >=40 ms, guarded from independently aligned speech by
   the existing 25 ms ownership guard, outgoing tail <=500 ms, incoming edge
   distance <=100 ms. A quiet phoneme is not eligible. Multiple remaining
   plausible owners/candidates block; do not rank by longest/nearest interval.
5. Derived endpoints move <=750 ms, remain positive/ordered against adjacent
   original indivisible groups and all other boundary decisions. Source-frame
   coverage is exact once and in order. One native range may own quiet at a
   two-source boundary; two ranges mean quiet crosses the join, retain source
   order and independently verify the touching source end/start. No zero range.
6. Server derives candidateId from binding plus exact candidate observations,
   native ranges/insertion and policy. `candidate.evidenceHash` hashes the
   observation payload (binding, two crops and measured quiet/guard evidence),
   separately from the outer decision-containing envelope hash; no circular
   hash. Preview identity binds actual source bytes/ranges and this observation
   identity. Client supplies only candidate/preview IDs, never coordinates.
7. On confirm, validate allowed request fields/types/lengths, explicit listening,
   candidate membership/uniqueness, current preview and expected project revision.
   Re-read actual source and approved ownership, rerun PCM/guard checks and check
   original observation/crop/model identities. Repeat source/document/CAS checks
   inside commit coordination. Any changed prerequisite rejects without writes.
   Operator provenance may resolve lexical uncertainty only; it cannot override
   any other item above. No contextual automatic family is qualified by v1.

## History and storage authority

`boundary-reviews.json` schema 1 is a project-wide append-only event envelope.
Revision is history length; events increment exactly once, have unique decision
IDs, actor/time, previousHash and hash. Genesis previousHash is canonical hash
of the empty array. Event hash excludes only its own hash; document hash excludes
only its own hash. Confirm stores full binding/candidate, preview identity,
listeningConfirmed=true, operator-listening provenance and note. Revoke appends
an exact target of the latest unretracted confirmation on that boundary, using
current expected source binding, actor and reason; it never deletes history.
Repeated/concurrent/stale writes conflict. New confirmation supersedes the prior
one only at that boundary. Missing document is revision zero in the storage
adapter; a malformed/unsupported file must not be initialized over or repaired
by readers. Restore valid storage explicitly; preserve corrupt evidence.

Storage uses existing contained project paths, mutation coordination and atomic
replacement. Prepare complete successor document, verify expected revision and
actual prior bytes, revalidate sources inside the write lease, then atomic
replace. Failed/cancelled writes preserve prior authoritative document; restart
sees the old or complete new event, not partial JSON. Recover only on explicit
mutation paths under existing journaling conventions. Readiness readers acquire
no recovery/write lease and perform no inference or initialization.

Current authority is the latest unrevoked confirmation whose binding/candidate
still match independently read sources and eligible observations. Changed actual
review-document bytes invalidate dependent readiness even if the embedded hash
claims otherwise. Plan reviewAuthority includes revision and actual bytes hash;
each fresh read pass, final authority barrier and independent enqueue/launch
re-reads it. An unrelated appended event conservatively changes project-wide
revision/bytes and requires regeneration of plans that consumed review authority.
Pause/lead-in tuning can reuse current bound evidence and review; any relevant
source/ownership/raw/reconciliation/reference/model/policy change invalidates it.
No history rewrite or frozen-package mutation occurs.

## Portable validation boundary

`inspectBoundaryEvidenceContract` and `inspectBoundaryReviewDocument` in
`src/timeline/boundary-contract-validation.ts` return `compatible` or
`regeneration-required`. The latter codes are `unsupported-evidence`,
`stale-binding`, `invalid-evidence`, `unqualified-contextual-family`, `stale-review`.
They validate portable version/integrity/source equality, original/intersected
support, crop/owner shapes, native candidate geometry and immutable history,
including exact live reviewed-event/revision/document identity. They are pure,
perform no I/O and do not assert PCM safety, semantic correctness, crop score
acceptance, reference-to-original correspondence, runtime availability or cut
eligibility. Their supplied current binding and actual byte hash must come from
independent current readers, not the envelope being checked. A future consumer
that treats `compatible` as cut authorization violates this contract.

Strict/model observations and review documents round trip; historical and unknown
acoustic schemas are explicitly regeneration-required through this new reader,
while existing historical readers retain their own contracts. Unsupported new
variants/policies cannot be accepted by relabeling or recomputing an outer hash.
