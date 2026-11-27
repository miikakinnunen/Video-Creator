# Task 4.1 — Native review candidate and preview adapter

## Public boundary and ownership

`src/timeline/boundary-preview-reader.ts` exports
`createBoundaryPreviewReader`, `boundaryReviewId`, `boundaryPreviewLimits` and
its dependency/source/result interfaces. This is a direct-import **boundary
implementation**. Task 4.3 owns construction from real current production readers,
service/default-startup/command/HTTP/client wiring; it is not registered yet.
Task 4.2 owns save/revoke/revision/atomic history; 4.4–4.5 own production successors.

Injected dependencies are `readCurrent({projectId, signal})`, the existing pinned
`SceneSpeechEdgeProvider`, and an optional typed pause-policy override. The source
reader must independently read current approvals, original timing/reconciliation,
numeric/caption authority and registrations, returning `BoundaryPreviewSource`
(project ID, server project path, validated `ProductionTimelineCurrentInputs`) or
an existing typed `BoundaryReviewBlocked`. It must never accept a client-selected
file or trust a submitted binding as source proof. Runtime source construction
and independently current reader integration are still task 4.3 obligations.

The adapter exposes `readBoundaryCandidates(ReadBoundaryReviewInput)` and
`readBoundaryAudio(ReadBoundaryAudioInput)`. No raw path/range/frame/force option
is accepted. `boundaryReviewId` hashes the ordered scene-ID pair; current source,
original group and policy identity are separately bound in the V2 binding.
A current unknown transition is not-found; obsolete binding/preview/source is
conflict. Source/runtime/resource failures stay typed blockers. The adapter
never writes reviews, source media, captions or timeline, or declares render
readiness. It owns opened file handles until all close in `finally`.

`BoundaryCandidateState` is ready with V2 binding, two audited crops, explicit
human judgment, zero/one eligible candidate, zero/one original/proposed pair and
diagnostics. It has no review revision/history or claim of persisted approval.
Task 4.2 can combine this with actual current document authority. No candidate
is synthesized when guards fail; an empty candidate list is not an unsafe cut
and does not itself establish omission prerequisites. Failures are not swallowed.

## Independent guards and honest uncertainty

Current semantic matching runs before candidate construction. Original raw and
literal supported reconciliation identity are required; full numeric reference
resolution retains indivisible original groups and actual observed/effective
wording. A complete group must own the selected semantic endpoint. Both sources
must be adjacent in the original narration sequence. Native current bytes are
opened only through project containment, regular-file/NOFOLLOW checks and bounded
PCM16 parsing, with exact expected hash/rate/channels/frame-duration agreement.

The unchanged provider verifies only the selected current boundary under its
existing source/model/runtime/context binding. Schema 2/algorithm 3 measurements
are independently validated against current references/contexts. Original and
intersected supports are mandatory for this new reviewed family; historical
unaudited observations cannot be upgraded by inferring originals. The V2 decision
binding records actual reconciliation versions and current pinned limits/model/
runtime; it is distinct from the provider's measurement protocol.

The worker has no qualified independent endpoint/flanking-anchor observations.
Crops expose no fabricated endpoint fields; anchors remain an empty observation
list. Human judgment declares model-endpoints/model-anchors, plus lexical-confidence
when actually weak. Low lexical scores remain visible. None of this enables a
new automatic family or constitutes operator listening acceptance.

The native scanner retains complete all-channel <=.001 quiet runs >=40 ms;
open runs at either scan edge are truncated and ineligible. Both crop edges must
agree within 40 ms. It independently retains positive speech-conflict, 750 ms
movement, 500 ms outgoing tail, 100 ms incoming distance, 25 ms model/ownership,
40 ms quiet and adjacent original word/group-order guards. Unique eligibility
is required; multiple retained candidates are not ranked. Rejected speech-interior
quiet keeps its affected side and exact native range where single-source, distinct
from an eligible candidate elsewhere in the scan. Diagnostic IDs include that range.

Quiet can be in one file, cross a native source join, or lie wholly in one side
of a two-source transition. A point wholly in one side retains the other source's
original speech endpoint; it does not invent a negative time or file-edge speech
measurement. Original samples are never trimmed or moved during preview construction.
The scan uses sample-exact native bounds plus the existing numeric tolerance,
including floating representations of a source-end time.

## Native preview and resource policy

Both renderings cover the same server-selected one/two-source excerpt, including
complete outgoing/incoming groups and up to one second of context on either side.
A source join requires equal native rate/channels to serialize one PCM WAV;
conversion/resampling/downmixing is not performed. Mono/stereo PCM16 at 8–96 kHz
is supported. Other media/format states return actionable typed failure.

Concrete limits: **12 seconds original**, **30 seconds proposed playback**,
**4 MiB per response including WAV header**, **256 MiB per native source**,
**4,096 RIFF chunks**, **128 complete quiet runs**. Complete target speech is not
truncated to fit; excessive duration/size/chunks produce preview-unavailable.
Policy top-up is rounded up to native frames, adds only the one-second/configured
usable-silence shortfall, and preserves zero shortfall literally. Both original
and proposed WAVs preserve every excerpt PCM byte in order; only proposed silence
frames are added at the server-derived point. Target/inserted frames/ranges and
exact original/proposed IDs are recorded in the preview pair.

Candidate identity hashes actual binding, measured/crop/quiet evidence, native
ranges, endpoints and insertion. Pair and individual preview IDs also bind exact
rendering byte hashes and proposed policy/frames, so an old preview cannot silently
name a new proposed pause. Pause-only tuning leaves source binding/candidate stable;
it changes proposed preview identity. Saved-decision reuse rules remain 4.2/4.4.

Cancellation is forwarded into source reads, provider and bounded native reads/
hashing/scan. The adapter waits for its owned work/handles to settle before
returning a blocked result. It creates no child process or temporary output;
its injected existing provider retains its explicit process deadline (default
180,000 ms), cancellation and temporary-child cleanup. Actual default provider
construction and process integration remain 4.3; existing worker regressions
protect that unchanged lifecycle. No read-only 60-second inspection budget is
repurposed for explicit preview inference.

## Freshness and read-only behavior

Preparation runs inside `inspectNarrationWithoutRecovery`. Pending narration
transactions are blockers; previews cannot recover/rewrite journals or acquire
mutation leases. Current source and activation identity are read before/after
preparation. Final checks re-resolve containment and compare opened inode and
path identity, current source registration metadata and actual WAV hash. A rename
with identical bytes still invalidates the in-flight preview snapshot. Every audio
request reconstructs and revalidates its current binding/candidate/preview, without
a completed cross-request authority cache. Preview bytes grant no save or cut
permission; confirmation must independently revalidate inside its commit coordination.

## Proof scope

`boundary-preview.test.ts` uses real disposable contained PCM WAVs and production
semantic/reconciliation/reference/measurement validators. The model executor is
an injected deterministic external-boundary double with explicit synthetic marker
labels. Tests prove native/sample/security/currentness behavior, not phoneme truth,
human listening or live pinned-model difficult-case acceptance. Actual original
Schrödinger/listening acceptance remains task 6.3; the original inconclusive report
and 489 ms observation are not relabelled as accepted proof. Fresh/offline/permission
operator setup documentation remains task 6.1 and ICL-3/PIL-47 remains In progress.
