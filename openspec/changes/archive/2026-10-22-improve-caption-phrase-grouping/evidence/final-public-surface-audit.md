# Whole-change public surface and integration audit

## Scope and evidence map

Change `improve-caption-phrase-grouping`, schema `spec-driven`, two phases,
Sections 1–3. Reconstructed from complete proposal/design/delta and shipped
narration capability, task plan, current handoff, both phase evidence files,
current diff and existing public/startup/configuration surfaces. No declared
`blocked-by` change. Prior hard-allocation capability is the shipped baseline,
not pending work; archived correction artifacts and unrelated duration work are
untouched. No render-package authoring or full-video render is in this change.

- [Phase 1 behavior RED and scenario map](phase-1.md#batch-1-1-1-2): missing
  grouping, dwell, punctuation and preference validation observed through the
  root export; ordered IDs, natural/forced exceptions, complete suffix retained.
- [Independent oracle and complexity](phase-1.md#task-1-3): 768 exhaustive seeded
  quality schedules, separate precedence witness, prior feasibility oracle,
  5,000-word and dense continuous 512-word checks; lossless exact interval search.
- [Production defaults/provenance/audio](phase-2.md#task-2-1),
  [global-clock/routes/analyzer/timeline](phase-2.md#task-2-2),
  [successor/staleness/history/reload/recovery](phase-2.md#task-2-3) and
  [startup/operator closure](phase-2.md#section-2-integration-and-public-surface-audit).
- [Current resume](phase-2.md#section-3-resume-cross-check),
  [harness/preflight](phase-2.md#task-3-1),
  [actual offline-model/source acceptance](phase-2.md#task-3-2),
  [documentation](phase-2.md#task-3-3),
  [whole-change current suite/build gate](phase-2.md#final-gate).

## Complete changed contracts

`src/narration/caption-formatter.ts:9` and root exports in `src/index.ts:276`:
`formatCaptionCues(segments, options)` remains pure. New optional fields are
`preferredMinimumWords?: number` (default 5, positive integer) and
`preferredMinimumCueDurationSeconds?: number` (default 1, finite positive).
Preferred dwell above a custom hard maximum remains soft; undefined/omitted
fields retain defaults. No new enum, issue category, result discriminant,
persistence schema, registration, route, UI action or provider selection.

Complete formatter result values remain `formatted` with `cues`, or `failed`
with `issues`. Complete issue code values remain `missing-word-timing`,
`word-too-long`, `timing-limits-unsatisfied` (`caption-formatter.ts:35–52`).
`FormattedCaptionCue.phraseIds` is the existing readonly string array
(`src/narration/index.ts:125`); now every contributing first-occurrence phrase
ID is retained in order across artificial within-segment boundaries.

Complete schedule cost order: sentence/pause crossings; total whitespace-word
deficit; final integer-millisecond dwell deficit; cue count; negative clause
breaks; absolute display-edge displacement. Stable boundary/endpoint ties.
Sentence detection allows closing quotation/bracket characters; pause >=500 ms.
Scored witnesses are emitted directly. Earlier completion cannot discard a
better-quality prefix; earlier no-worse lexicographic prefixes dominate only
because additive costs and identical continuations preserve order. Suffix lower
bounds prune only against an actually schedulable upper bound. No beam, arbitrary
group cap, quality-skipping fallback or false-infeasibility budget. Detailed
coverage/complexity argument remains [Phase 1](phase-1.md#exactness-and-complexity-argument).
The justified lexicographic dominance refinement is documented there; no material
preference-order or artifact divergence was found.

Compiler/public tests enforce field types, complete unions, validation, grouping,
word order, hard timing, optional compatibility and provenance. Still-binding
extension conventions: preserve exact original cumulative offsets once; never
rewrite audio/alignment to fit captions; do not turn soft deficits into quality
blockers; keep explicit successor generation and immutable history. Extending a
consumer without these conventions could otherwise leave unrelated narrow tests
green. No additional hard-to-reverse contract decision was introduced.

## Runtime, consumers and literal identities

Re-read `src/backend/start.ts:128–142,279–391`: existing cache/model/Python
configuration, offline verifier, real alignment/process adapter, audio
hash/resolver/store, production timing injected into narration, then canonical
timeline. `src/narration/narration-subtitle-service.ts:603–730,1324–1333` calls the
formatter with production preferences and the shared <=20 cps contract, binds
current alignment, serializes a global cue list and preserves history. No
startup/read-time rewrite. Narration's active SubtitleCue projection retains its
established fields; rich JSON carries full phrase provenance. Complete `rg
phraseIds src` sweep finds only formatter candidate/emission and the array
contract; no consumer assumes a single ID.

Registered POST routes (`src/backend/server.ts:581–613`):
`/api/projects/:projectId/narration/timing`,
`/api/projects/:projectId/narration/export`,
`/api/projects/:projectId/narration/timeline`. Existing client methods
`generateSubtitleTiming`, `exportSubtitles`, `generateProductionTimeline`
(`src/frontend/api-client.ts:338–343`) reach those routes. Existing App handlers
and controls (`src/frontend/App.tsx:1554–1556,1578–1580,1658–1672`) remain wired.
Mounted resume/final suites click those controls; registered synthetic smokes
cover failure/restart/recovery and package successor binding. Actual source
acceptance uses default startup and ten HTTP-200 route calls, two complete
normal timing/export/timeline generations and no TTS call.

`src/narration/subtitle-export-bundle.ts` serializes one final global millisecond
clock to rich JSON/SRT/VTT; rich cue spreading preserves all IDs. Shared
`src/shared/caption-readability.ts` and `src/quality/policy.ts` remain 20 cps.
`src/timeline/production-timeline-runtime.ts`, `timeline-input-reader.ts`,
`production-timeline-service.ts` and canonical allocation/coverage bind current
caption identities and exactly one spoken segment/scene per cue. Quality's
`createProductionCaptionQualityInputReader` in
`src/quality/production-quality-runtime.ts:183–243` validates the registered global
clock/segment/midpoint links and returns timestamps unchanged. Structured analyzer
uses those same intervals. `src/render-package/production-upstream-reader.ts` /
`production-render-package-adapters.ts` consume current timeline/caption workspace
identities for staleness; existing service tests and successor smoke prove old
approved package/history/output are preserved. Actual-media diagnostic uses
synthetic nonpersisted assessment/layout only, not a fabricated package proof.

Exact artifact paths remain:
`artifacts/narration/active.json`, `artifacts/narration/speech-timing.json`,
`artifacts/narration/subtitles.json`, `artifacts/narration/subtitles.srt`,
`artifacts/narration/subtitles.vtt`, `artifacts/production-timeline/active.json`.
Current registration IDs remain `narration-speech-timing`,
`narration-subtitles-rich`, `narration-subtitles-srt`, `narration-subtitles-vtt`,
`production-timeline`. Explicit regeneration stales dependent input identities;
package author/import/approve/render/reassess is a separate documented workflow.

## Dependencies and configuration

Whole-change resweep found no new dependency, credential, env var, tool, binary,
port, feature flag, model/provider selection, database or storage service. No
package/lock/config/migration/deployment changes. Existing Node/tsx/Vitest/TypeScript
support deterministic checks. Opt-in real acceptance additionally requires an
explicit source directory/current saved timing/persisted rich baseline/WAVs,
existing pinned Python/packages/cache/alignment model and FFprobe.

Re-read existing offline provider factory, registry/configuration, startup and
`docs/narration-runtime.md` clean-machine/offline/setup sections. Existing
`NARRATION_PYTHON` and `XDG_CACHE_HOME` retain their documented meanings; no machine
paths are persisted into project artifacts. Offline verification passed usable
with no issues, Python 3.12.13 and FFprobe 4.4.2. Current command tests verify
missing source, missing Python, opt-in skip and help with actionable setup;
existing runtime verification tests cover missing packages/models/tooling and
invalid response. Actual cached model runs passed. No download/fallback.

Every relevant consumed capability is handled: current narration/alignment,
exports, canonical timeline, quality and package readiness; no hidden unexposed
part relevant to this change requires a new record. Remaining full render and
human playback are explicitly outside scope, with existing package/quality
workflow as their concrete operator path, not a promised automatic capability.

## Closure checklist and completion levels

ICL-1 (already Closed):
1. Implemented: pure optimizer, explicit defaults and intact multi-ID serialization.
2. Reachable: default startup, existing routes/client/UI, current registered smokes.
3. Verified: task-specific production/provenance/global-clock/lifecycle/recovery
   proofs above plus current full suite, not merely a link or generic test count.
4. Configuration-safe: no new requirements; existing missing-runtime setup and
   actual usable model evidence are now verified under ICL-2.
5. Dependency-complete: complete narration baseline and every relevant downstream
   consumer handled; no unowned partial exposure.
6. Current subject-specific evidence resolves and matches runtime/code.

ICL-2 / aggregate PIL-38 closure requires all of:
1. Implemented: explicit copy verifier/comparison, source/audio hashes, normal
   operations and setup/regeneration docs exist.
2. Reachable: documented exact opt-in invocation and actual default startup/typed
   route/client path executed on a disposable source copy.
3. Verified: current report 200 → 115 cues, 73 → 0 sub-one-second, 62 → 2 one/two-word,
   apparatus 4.105 s, no mergeable short pairs; hard constraints/exports/timeline/
   analyzer/history/source/audio/cleanup passed. Forced-short validity separately
   covered by public synthetic regression; no such dwell exception occurs in media.
4. Configuration-safe: actionable missing/skip checks, discoverable setup and
   actual usable offline-model/source path verified without downloads.
5. Dependency-complete: no declared blockers or ownerless consumed runtime path.
6. Current task-specific evidence/report plus final suite/build/audit must pass
   before transition. The final gate records that decision; this checklist alone
   does not predeclare its result.

Tasks 1.1–1.2 were boundary implementation, integrated by 2.1–2.4. Tasks 1.3–1.4
are verification; 2.1's boundary proof is closed by registered integration;
2.2–2.4 runtime reachability is verified, with synthetic limitations explicit.
3.1 harness boundary is closed by 3.2 actual runtime capability. 3.3 is documentation;
3.4 is verification. No incomplete runtime path remains without an exact owner.

Project index/current local records and relevant archived PIL-31 closure read;
all 38 index IDs/statuses/locations and relevant reciprocal links verified.
PIL-31 archive evidence is recovered at
`openspec/changes/archive/2026-10-21-fix-caption-display-allocation/`; prior media
proof is historical baseline only. Unrelated Deferred records retain their
verified graceful behavior and concrete owners/triggers: PIL-6 manual artifact
import/empty handoff collection until `wire-agent-handoff-local-shell`; PIL-36
image-only intake/video rejection until operator video intake; PIL-37 explicit
source screenshot metadata-only action until real screenshot byte upload. This
change consumes none of those deferred capabilities, and introduces no new deferral.
Final counts, archival transition and current full-suite/build result are recorded
once in [final gate](phase-2.md#final-gate).
