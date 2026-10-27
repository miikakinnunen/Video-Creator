# Whole-change public surface and integration audit

This audit covers both phases, including the user-approved article extension.
It supplements the complete [Phase 1 surface inventory](phase-1-public-surfaces.md)
and [wire contract](v3-contract.md); it does not replace their exact source fields
or historical evidence. Executed final-gate results live in [phase evidence](phase-2.md#final-gate).

## Complete changed discriminants and policy identity

- Raw speech timing remains schema `1`. Reconciliation is legacy schema `1` with
  algorithm `1 | 2`, or anchored schema `2` with algorithm `3`. No mixed/unknown
  combination is accepted. Legacy readers remain frozen and reads never migrate.
- Effective unit `kind`: `measured-word | replacement-span`. Measured-unit `basis`:
  `original | reviewed-equivalence | legacy-correction`. Whole replacement
  `supportBasis`: `measured-words | anchor-gap`; `position`:
  `interior | sentence-start | sentence-end`.
- The policy still fixes `maxConflictTokens: 4`, `maxSupportSeconds: 3`,
  `minimumOriginalAnchors: 4`, `anchorWindowTokens: 8`. New optional policy marker
  is exactly `missingArticleSupport: "following-measured-word-v1"`; absent means
  the historical strict algorithm-3 policy. It is proof identity, not a user
  setting or feature flag. Unknown/tampered decisions fail semantic recomputation.
- Correspondence group kind: `original | reviewed-equivalence | replacement`;
  pure result `matched | blocked`; effective resolver `resolved | blocked`.
- Timing service generation: `generated | blocked`; readiness:
  `ready | stale | blocked`; alignment mode `generate | reuse-current` (omitted
  selects generate). Alignment adapter: `aligned | failed`; recovery:
  `retry-alignment | verify-alignment-runtime | review-approved-text`.
- Complete timing issue codes: `missing-audio`, `mock-audio-not-renderable`,
  `legacy-metadata-audio`, `alignment-failed`, `missing-timing`,
  `caption-correspondence-unresolved`, `caption-storage-failed`,
  `unsupported-schema-version`, `malformed-field`, `malformed-confidence`,
  `invalid-time-range`, `stale-audio`. Alignment issue codes remain
  `alignment-subprocess-failed`, `alignment-model-failed`,
  `alignment-response-invalid`, `alignment-low-confidence`, `alignment-text-diverged`;
  the legacy last value stays typed but coarse lexical gating no longer emits it.
- Source publication barrier schema `1`, status `pending | failed | complete`.
  Source formatter result `formatted | failed`, issue codes `missing-word-timing |
  word-too-long | timing-limits-unsatisfied`. Export bundle `generated | failed`,
  issue codes `cue-outside-audio | cue-order-invalid | timing-limits-unsatisfied`.
- `PacingUnitTiming.kind` is `measured-word | replacement-span`; source and derived
  endpoints are segment-local, production endpoints canonical. Optional unit IDs,
  replacement IDs and unitTiming preserve whole-unit provenance. wordTiming never
  represents span internals. Paced formatter `formatted | blocked`.
- Shell mutation stays `succeeded | blocked`. Its existing action/next-action,
  stage/timing/pacing/artifact/status value sets are unchanged. New optional
  `CaptionReplacementDetail` contains observed/approved text, source start/end,
  original sourceWordIds and optional replacementSpanId; shell issues explicitly
  retain conflict/span support. Warnings add no new blocking discriminant:
  `script-word-reconciled` remains informational. Complete unchanged narration
  issue values are in the Phase 1 inventory and `src/narration/index.ts`.

## Runtime paths and exact source contracts

Reviewed actual startup roots and public surfaces:
`src/backend/start.ts`, timing route/result assembly in `src/backend/server.ts`,
`src/entrypoint/narration-command.ts`, `src/frontend/api-client.ts`, shell DTOs in
`src/shared/shell-contracts.ts`, `src/narration/index.ts`, root exports in
`src/index.ts`, production provider/alignment factories, production timing service,
source publication/readiness, timeline runtime/input reader and effective support,
semantic/acoustic references, paced allocation/unit mapping, scene plan validation,
current package preparation/execution and both App Narration paths.

`createLocalShellServerDependencies` constructs the default productionTiming,
raw/failure/current store and injects the same service into narration and timeline.
The existing POST `/api/projects/:projectId/narration/timing` forwards optional
`alignmentMode` to the common resolver and returns the refreshed stage. Invalid
bodies/modes are rejected. The existing typed timing command and client have the
same choice. Accepted spans return ordinary success with details. No route,
provider, registry entry or command selection was hidden or added to the app.

`effectiveSegments` on the pure result/envelope means explicit effective units;
service `effectiveCaptionSegments` carries those explicitly while service
`effectiveSegments` remains measured-word-compatible. Consumers must validate
source proof before using units and check agreement with the runtime handoff.
Semantic mapping covers approved ranges once; acoustic references use whole groups
and original IDs, never synthetic word boundaries. Mapping/JSON/SRT/VTT share
one canonical cue stream; scene switches and inserted silence cannot split units
or be bridged by a display. Source samples are preserved once and in order.
Frozen package requests bind current paced identities and prior approved bytes
remain immutable across refresh/restart.

Narration displays one inspectable correction per decision, with source interval,
original IDs and approved/observed passage. Current unresolved correspondence and
storage errors select `review-caption-failure`; original-conflict details persist
on reload. Earlier success is labeled separately, and mutation sequence guards
ignore obsolete responses after navigation/unmount/project change. Informational
caption corrections are not projected into the workflow blocker list. No article
listening-approval gate exists; intended wording supplies no acoustic authority.

Exact source files remain `artifacts/narration/speech-alignment-raw.json`,
`speech-timing.json`, `speech-caption-failure.json`, `caption-publication.json`,
`subtitles.json` (atomic `.partial` rename), and immutable `timing-history/`,
`correspondence-history/`, `versions/v<N>/` below `artifacts/narration/`.
Never manually clear pending/failed barriers to manufacture readiness. Source,
script approval, raw/audio hashes and rich proof are rechecked on publication/read.

## Design decisions and dependencies

The sole apply-time policy extension is explicitly user-approved in design/specs:
a missing single a/an with touching anchors may absorb the following exact,
individually measured nonprotected word into one span. That follower cannot also
be an outside anchor. For an article bundle only, original bundled lexical pieces may be traversed within
the existing window but never count as independent anchors. No general omission
waiver, script edit, confidence inflation, synthetic internal time or relaxed cut
check was introduced. Existing positive-gap omissions retain their original path.
Historical proofs select the old policy on read; only explicit generation/refresh
creates new-policy successors. The representation/schema/algorithm version is
unchanged; the literal policy marker versions this additional decision family.

No formal blocked-by dependency exists. Consumed shipped surfaces are approved
editorial/source identity, verified audio, timing/cache, caption allocation/exports,
semantic/acoustic/pacing publication, existing shell/commands and frozen package
lifecycle. Each relevant part is exposed or handled; no hidden new dependency
capability needs deferral. Related sibling `improve-acoustic-boundary-recovery`
retains PIL-45–49. Actual six-WAV source recovery now reaches its existing acoustic
reference rejection of recognized “12”; that is recorded under PIL-45/49 and in
current real acceptance, without claiming real-project paced/render success.
Deterministic source→paced→frozen→actual-render proof is separately complete.

## Configuration and closure checklist map

No new app environment variable, credential, provider/model, binary, port,
feature flag, database, storage bucket or download. Existing `NARRATION_PYTHON`,
`XDG_CACHE_HOME`, pinned Python/faster-whisper/Kokoro/acoustic cache,
FFprobe/FFmpeg, HyperFrames/browser and writable project storage remain the
baseline. Documentation is `docs/narration-runtime.md`; existing first-use
runtime/model/confidence/tool failures and source storage failures stay actionable.
Full-suite prerequisite/adapter cases plus default atomic-failure/restart tests
protect unavailable/malformed cases. Real recognition and the real renderer were
actually exercised; no model setup/download happened during cached refresh.
`VIDEO_CREATOR_CAPTION_RENDER_PROOF=1` is the existing opt-in test selector only.
The copy-only probe uses NODE_ENV=test before startup-factory import to prevent
an unintended listener and retains diagnostic copies/reports under /tmp.

For each ICL-1–4/PIL-50–53, the six closure questions map as follows:

1. Implemented: source/effective units, whole-unit consumer mapping, typed/mounted
   operator path, history/binding/policy dispatch and runtime documentation exist.
2. Reachable: default startup/HTTP/client/command, mounted App and actual approved
   production renderer reach them; no own-module mocks establish these claims.
3. Verified: source Phase 1 gate plus current tasks 4.1–4.4 and final suite observe
   the exact obligations. Real media has separate actual statuses/limitations.
4. Configuration-safe: documented existing setup and tested actionable unavailable,
   malformed, stale-cache and storage paths; no new external setup requirement.
5. Dependency-complete: no formal blocker or hidden consumed capability; sibling
   acoustic new operations/reference normalization have explicit existing ownership.
6. Current proof: subject-specific evidence links, full gate, decoded-frame summaries
   and portable real-media inventory remain durable in this change.

The source PIL-50 closure and archived PIL-43/44 legacy proofs were reread against
current dispatch/runtime. PIL-51–53 may close only after the current full gate
passes. Unrelated Deferred PIL-6/36/37 keep their verified manual-JSON handoff,
image-only/video rejection and metadata-only screenshot behavior, with existing
named future triggers. No deferral or sibling closure is inferred from overlap.

## Current exact extension pointers

| Literal contract or convention | Source |
|---|---|
| Optional `missingArticleSupport: "following-measured-word-v1"` | `src/narration/index.ts:217` |
| Absent/malformed policy selects strict recomputation and blocked proof recovery | `src/narration/script-word-reconciliation.ts:29` |
| Extra bundled-word context traversal is limited to an actual article bundle | `src/narration/anchored-caption-correspondence.ts:106` |
| Original/approved passage and whole source support in `CaptionReplacementDetail` | `src/narration/index.ts:392` |
| Typed shell conflict and warning replacement details | `src/shared/shell-contracts.ts:463`, `:490` |
| Persisted nonblocking correction summaries | `src/narration/narration-subtitle-service.ts:746` |
| Obsolete Narration mutation response guard | `src/frontend/App.tsx:1538` |
| Whole-unit source/derived/production clock contract | `src/timeline/scene-pacing-plan.ts:94` |

Final publication confirms all local obligations Closed and project PIL-50–53
archived/indexed Closed; counts and exact executed gate are in phase evidence.
