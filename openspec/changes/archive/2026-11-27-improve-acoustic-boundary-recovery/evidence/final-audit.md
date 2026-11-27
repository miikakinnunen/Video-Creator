# Task 6.4 integration and specification audit

2026-11-24, `improve-acoustic-boundary-recovery-2`. Verification of the shipped runtime,
with a specification reconciliation against the approved behavior. The audit adds no
runtime behavior or configuration. The runtime proof comes from the actual registered
paths and focused regressions below. [Phase 3 verification](phase-3.md#task-63)

## Canonical merge

The canonical shell's existing timeline action still blocked when a safe pause was
unavailable. Its replacement requirement preserves the generate route/command,
coordinated activation and reload recovery, and explicitly allows package preparation
from a source-valid omitted pause. The canonical package requirement still named
schema 2. Its replacement follows the current validated audio/caption/visual clock
for all three outcomes while preserving the `video-render-package.v1` manifest.
The timeline delta explicitly retains unique native quiet, independent word support,
ownership/movement bounds and original-versus-derived timing for automatic refinement.
These reconcile the canonical wording with approved behavior. The merged requirement
for unambiguous semantic scene mapping continues to hard-block invalid linkage.
[Shell delta](../specs/local-frontend-backend-shell/spec.md)
[Package delta](../specs/render-package-lifecycle/spec.md)
[Timeline delta](../specs/production-timeline/spec.md)

`openspec validate improve-acoustic-boundary-recovery --strict` passed. Copied
`openspec/config.yaml`, `openspec/specs/` and the change into an empty disposable
workspace under `/tmp`. Executed `openspec archive improve-acoustic-boundary-recovery --yes`
and then `openspec validate --specs --strict` there. Repeated the trial after all 25 tasks were checked. The CLI reported complete, applied the same replacements, and all 15 resulting specs passed. The merge modified nine requirements across three
specs, kept all 36 existing scenario titles in those requirements and added 38.
The comparison indexed requirements by title and checked order, header content,
scenario uniqueness and retained titles, replacement text against the delta, and
all unaffected requirement text after ignoring blank-line normalization. Twelve
unaffected specs remained byte-identical. The repository's canonical specs still
match `71b3e32`. Git byte comparisons verified the Phase 1 policy, contracts and
public audit against `784d8da` and the Phase 2 feasibility report, original
measurements and WAV against `5db5ca6`. The canonical changes remain in the
active delta for the archive workflow.

## Runtime and consumer reachability

| Surface | Current authority and executed evidence |
|---|---|
| Default startup, command, client and routes | `createLocalShellServerDependencies` exposes its `timeline` as `boundaryReviews`. `createLocalShellServer` calls `registerBoundaryReviewRoutes`. The root exports the operation types, services and `runBoundaryReviewCommand`. Real startup, socket cancellation, bound native WAV, matching typed replies, malformed payload rejection, save/reload/revoke and child cleanup were executed. [Startup](../../../../../src/backend/start.ts) · [Server](../../../../../src/backend/server.ts) · [Exports](../../../../../src/index.ts) · [Runtime proof](phase-2.md#task-43-completion) |
| Native preview, mutation and generation | `createBoundaryPreviewReader` derives contained native ranges and rechecks source identity. Review history uses a guarded actual-byte append through the narration transaction. Generation attempts automatic verification, then recognizes a current confirmed candidate, then permits only allowlisted omission with current original coverage and semantic order. Explicit editorial placement without cut authority is `invalid-span-order` with the affected interval ID. Corrupt authority, stale media, runtime failure and invalid order/coverage stay blocking. The actual case verified an eligible candidate, a rejected speech-interior range, a no-candidate omission, changed PCM blocking and an authorized reviewed successor across restart. [Preview reader](../../../../../src/timeline/boundary-preview-reader.ts) · [Review storage](../../../../../src/timeline/boundary-review-storage.ts) · [Generation](../../../../../src/timeline/paced-timeline-generation.ts) · [Native replay](../../../../../src/timeline/recovery-pacing-reader.ts) · [Actual-audio proof](phase-3.md#task-63) |
| Narration and package progression | `ShellNarrationStageDto.pacing.reviewTransitions` supplies source-bound controls, and `boundaryOutcomes` reports current canonical measurements. Omitted rows carry zero added seconds and a reason. The optional `alignmentRecovery: "reuse-current"` applies only to the verified old-timing case. `lastExportedAt` is source-export history. Mounted and browser tests cover keyboard and narrow playback, skip, saved revisions, stale responses, explicit regeneration, diagnostic deduplication, hard prerequisites and the single combined Render/Outputs read. [Stage contract](../../../../../src/shared/shell-contracts.ts) · [Projection](../../../../../src/narration/narration-subtitle-service.ts) · [Review UI](../../../../../src/frontend/boundary-review-panel.tsx) · [App](../../../../../src/frontend/App.tsx) · [Presentation](phase-3.md#task-52) · [Save and races](phase-3.md#task-53) · [Progression](phase-3.md#task-54) |
| Package request and standalone authoring | `createProductionPackagePreparationInspector` requires current timeline readiness. The request builder enumerates registered sources, derived audio and mapped captions. The standalone visual producer constructs the same production runtime and exposes its current pacing snapshot. The finalizer verifies canonical structure, package timeline identity and exact frozen placements. App import independently checks current upstream authority and actual package members. Audio uses `sourceRanges`, visuals use `sceneVisibility`, and captions use `captionMappings` across all three outcomes. No consumer assumes one audio file per scene or reconstructs quiet time from raw offsets. [Request builder](../../../../../src/production-workflow/production-package-request-builder.ts) · [Producer command](../../../../../src/entrypoint/render-package-visual-command.ts) · [Finalizer](../../../../../.codex/skills/video-render-package/scripts/finalize-manifest.ts) · [Upstream reader](../../../../../src/render-package/production-upstream-reader.ts) · [Placement inspector](../../../../../src/render-package/pacing-package-placement.ts) · [Mixed import and render](phase-3.md#task-62) |
| Inspection, approval and launch | `createProductionInspectionReaders` builds a read-only authority graph. Both fresh passes and final barriers reread actual review bytes and registered-source evidence. Reuse is scoped to an operation and exact detached inputs. Direct, combined and narrow paths enforce the same authority. Enqueue and pre-command checks remain independent of preflight. Source/review changes block new work and immutable frozen packages survive rejection or regeneration. The executed mixed package reached all three readiness entry points and real render. The launch-race probe blocked changed actual review bytes at enqueue and pre-command. Independent source and review changes also rolled back publication. [Worker readers](../../../../../src/render/production-inspection-readers.ts) · [Inspection scope](../../../../../src/diagnostics/read-inspection-operation.ts) · [Renderer](../../../../../src/render/storyboard-renderer-service.ts) · [Freshness proof](phase-2.md#task-44-completion) · [Mixed render proof](phase-3.md#task-62) |

Task 6.2's mixed MP4 used controlled observations and simulated listening.
Task 6.3 separately verified actual speech with the pinned worker and the
operator's authorized listening decision. The produced reviewed passage matched
the listened preview byte for byte. The omission independently kept all native
samples and a visual-only switch. Historical review history and automatic
contextual qualification retain their literal policies. No additional automatic
contextual family qualified.

## Contract and configuration resweep

- Current production pacing is schema/algorithm **5/5**, cut evidence **4/5**,
  worker measurements **2/3**, review history **2**, reconciliation **3/4**,
  reference encoder `english-acoustic-nfkd-v1`, acceptance policy
  `boundary-recovery-v2`. `productionScenePacingPolicy` selects 5 for production.
  `defaultScenePacingPolicy` retains the pure planner default 3 with
  `scenePauseSeconds: 1` and `sceneVisualLeadInSeconds: 0.4`. History keeps its
  original formats. The [Phase 2 sweep](phase-2.md#phase-2-public-surface-and-integration-audit)
  enumerates outcome, decision, omission, diagnostic, inspection and transport
  discriminants. Checked those values against the [current shared contracts](../../../../../src/shared/acoustic-boundary-contracts.ts)
  and [portable validators](../../../../../src/timeline/boundary-contract-validation.ts).
- The public command accepts `read`, `confirm`, `revoke`, `preview` and returns
  `boundary-review-read`, `boundary-review-confirm`, `boundary-review-revoke`,
  `boundary-review-preview`, `boundary-review-invalid-command`,
  `boundary-review-unavailable`. GET/POST/DELETE
  `/api/projects/:projectId/narration/boundaries/:boundaryId/review` owns the
  review, and GET `/api/projects/:projectId/narration/boundaries/:boundaryId/audio`
  returns bounded PCM16 WAV with `x-boundary-preview` metadata. Confirm binds
  `previewPairId` to both renderings. Playback names an individual `previewId`.
  Saved authority uses `artifacts/production-timeline/boundary-reviews.json`
  with a 4 MiB document ceiling. Preview bounds include 12 seconds original,
  30 seconds proposed, 4 MiB response, and 256 MiB source. The only Phase 3
  alignment recovery literal is `reuse-current`. Shell boundary outcomes are
  `automatic`, `operator-reviewed`, `pause-omitted`. The omission variant
  carries its allowlisted reason and `addedSilenceSeconds: 0`. Only verified
  outcomes carry `naturalSilenceSeconds`. [Review contract](../../../../../src/shared/boundary-review-contracts.ts)
  · [Command](../../../../../src/entrypoint/boundary-review-command-contract.ts)
  · [HTTP](../../../../../src/backend/boundary-review-routes.ts)
  · [Stage contract](../../../../../src/shared/shell-contracts.ts)
- Retained the existing pinned CPU ONNX model, four manifest hashes,
  Python 3.12.13 / NumPy 2.2.6 / ONNX Runtime 1.27.0, FFmpeg/FFprobe
  on `PATH`, `NARRATION_PYTHON`, `XDG_CACHE_HOME`, workspace registrations
  and writable project/temp storage. Strict verification works without the
  acoustic model where measured PCM permits it. When measurement is required,
  absent/invalid assets, interpreter/runtime or FFmpeg produce actionable
  blockers, and there is no implicit download or new synthesis/alignment.
  Fresh isolated offline setup, pinned real execution, missing/invalid tools,
  FFprobe recovery, permissions and storage preservation were executed.
  Existing renderer toolchain and package dependency policy are unchanged.
  [Setup and recovery](../../../../../docs/narration-runtime.md)
  · [Installed runtime and failure proof](phase-3.md#task-61)
  · [Package toolchain](../../../../../docs/render-package.md)
- `renderInspectionBudgetMs = 60_000` and `toolDiscoveryBudgetMs = 5_000`
  retain cancellation/admission through actual cleanup. Explicit acoustic
  worker execution retains its own default 180,000 ms budget, while preview
  uses separate bounded native reads and resources. Existing renderer launch
  and output-inspection policies retain their own budgets. A timed-out or
  stale inspection cannot supply cut or launch authority. [Inspection policy](../../../../../src/render/render-inspection.ts)
  · [Discovery](../../../../../src/render/node-tool-discovery.ts)
  · [Acoustic provider](../../../../../src/timeline/scene-speech-edge-provider.ts)
  · [Readiness prerequisite proof](../../2026-11-07-render-readiness-timeout/evidence/policy-60s.md)
- No declared `blocked-by` change. Consumed caption, anchored-span, numeric,
  lifecycle and readiness capabilities are exposed through the shared
  source-bound/current readers, UI, package and launch paths above. The audit
  found no newly required setting, credential, provider, model, executable,
  port, migration, feature flag or unowned partial exposure. The approved
  timing, editorial accounting, explicit placement and review-vs-omission
  decisions explain the implemented differences from the historical baseline.
  The audit found no additional runtime divergence. [Scope and predecessor audit](../planning-audit.md)

## Ledger dispositions

Each local obligation has implemented behavior or documentation, executed
verification of its required surface, a reachable runtime path where applicable,
and covered setup/dependency ownership. These are the subject-specific proofs.

| Record | Closure basis |
|---|---|
| ICL-1 / PIL-45 | Shared encoder and original/intersected ownership checks, pinned execution and same-source reviewed/omitted outcomes, including rejection of a speech-interior range. Automatic contextual qualification remains empty. [Task 3.4](phase-2.md#task-34-completion) · [Task 6.3](phase-3.md#task-63) |
| ICL-2 / PIL-46 | Default service/command/HTTP/client, bounded PCM, durable confirmation/revocation and cancellation, restart, actual-byte barriers, publication rollback and independently blocked enqueue/launch with immutable packages. [Task 4.3](phase-2.md#task-43-completion) · [Task 4.4](phase-2.md#task-44-completion) · [Task 6.2](phase-3.md#task-62) · [Task 6.3](phase-3.md#task-63) |
| ICL-3 / PIL-47 | Existing closure rechecked against documentation, default routing, offline setup and missing/invalid model/runtime/tool or permission cases. [Task 6.1](phase-3.md#task-61) |
| ICL-4 / PIL-48 | Mounted optional review, diagnostics and history, exact saved revision, keyboard/narrow flow, task-specific stale guards, correctly scoped numeric/setup recovery, and package progression after verified omissions. [Tasks 5.1–5.4](phase-3.md#task-51) · [Browser and actual audio](phase-3.md#task-63) |
| ICL-5 / PIL-49 | Existing closure rechecked against literal legacy replay, current corrected/numeric original authority, byte-identical mapped captions and actual frozen mixed render. [Task 6.2](phase-3.md#task-62) |
| ICL-6 | The trial merge reconciles existing shell, timeline and package requirements. All three outcome branches and untouched canonical capabilities were cross-checked as described above. |

The unrelated project deferrals remain backed by graceful behavior. PIL-6
has manual artifact import and a readable empty research handoff collection
until `wire-agent-handoff-local-shell`. PIL-36 rejects video through the
image-only flow until operator video intake. PIL-37 labels screenshot capture
as metadata-only until real source screenshot byte upload. Their named triggers
and executed proof remain in the [project index and active records](../../../../../planning/integration-ledger.md).
