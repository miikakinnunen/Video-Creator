# Architecture: Natural Scene Pauses

## What This Slice Built

Scene changes now wait for a completed thought and receive at least one second of verified silence, counting silence already in the recording. Timeline generation preserves every source audio sample, adds only the missing silence, and produces audio chunks, captions and scene timings on one production clock. The existing narration workflow exposes generation, stale inputs and recovery; package authoring and import check that the resulting video uses those exact timings.

## Module Map

Paths below are relative to the repository root. The map covers the shipped code, configuration and authoring guidance; test and acceptance evidence locations appear under How to Verify.

| File | Responsibility |
|------|----------------|
| `src/timeline/scene-pacing-policy.ts` | Owns the shared defaults, override validation and policy hash; does not inspect audio. |
| `src/timeline/scene-pacing-plan.ts` | Defines source ranges, added silence, boundary evidence, caption mappings and independent scene visibility. |
| `src/timeline/index.ts` | Defines timeline records, issue codes and readiness results; the root schema remains version 1. |
| `src/timeline/timeline-input-reader.ts` | Combines approved editorial inputs, measured audio, full alignment and source caption identities. |
| `src/timeline/scene-speech-boundaries.ts` | Matches approved scene narration to ordered complete thoughts; ambiguous assignments block generation. |
| `src/shared/speech-lexical-equivalence.ts` | Owns bounded number and reviewed compound-spelling equivalence without inventing measured words or timestamps. |
| `src/timeline/pacing-lexical-equivalence.ts` | Re-exports the shared lexical matcher for timeline callers. |
| `src/timeline/scene-silence-planner.ts` | Verifies native PCM silence, protects speech and chooses insertion points; does not publish files. |
| `src/timeline/scene-acoustic-boundaries.ts` | Defines and validates independent acoustic evidence and guarded boundary refinement; does not run the model. |
| `src/timeline/speech-edge-contexts.ts` | Builds source-frame and approved-word contexts for independent speech-edge checks. |
| `src/timeline/scene-speech-edge-provider.ts` | Reuses valid evidence or invokes the pinned local worker; does not activate successors or download models. |
| `src/timeline/scene-pacing-planner.ts` | Builds the source-to-production map, silence schedule and scene visibility; exposes `mapPacingSourceTime`. |
| `src/timeline/pacing-media-adapter.ts` | Reads verified PCM and materializes/probes immutable native WAV chunks; preserves original recordings. |
| `src/timeline/pacing-derived-timing.ts` | Resolves separately validated derived word endpoints while retaining the original measurements. |
| `src/timeline/pacing-captions.ts` | Formats production captions through the map with scene and silence constraints; retains source word identities. |
| `src/timeline/pacing-artifacts.ts` | Describes deterministic workspace registrations for derived audio chunks. |
| `src/timeline/pacing-successor-publication.ts` | Coordinates timeline, caption and media activation using a journal and shared project lease; owns rollback and recovery. |
| `src/timeline/pacing-blockers.ts` | Persists actionable failures tied to source inputs and policy; obsolete blockers do not govern new inputs. |
| `src/timeline/paced-timeline-generation.ts` | Runs source inspection, planning, materialization, caption formatting, validation and coordinated publication. |
| `src/timeline/production-timeline-runtime.ts` | Wires real adapters, default policy and cached evidence into normal production services. |
| `src/timeline/production-timeline-service.ts` | Exposes generate/read/validate/readiness and delegates paced generation; retains legacy injected-service behavior. |
| `src/timeline/timeline-state.ts` | Serializes, hashes and validates persisted timeline shape, including the pacing extension. |
| `src/timeline/timeline-coverage.ts` | Checks current input bindings and complete audio, scene and caption coverage. |
| `src/timeline/pacing-validation.ts` | Checks pacing shape, sample coverage, evidence, mapped clocks and policy freshness. |
| `src/narration/index.ts` | Defines reconciliation records and warnings alongside unchanged raw speech-timing records. |
| `src/narration/script-word-reconciliation.ts` | Builds and validates the narrow approved script-word correction view; does not rewrite raw recognition or repair audio. |
| `src/narration/production-speech-timing-service.ts` | Supports explicit `reuse-current` timing refresh without invoking alignment. |
| `src/narration/caption-policy.ts` | Supplies the shared caption limits used by source and paced formatting. |
| `src/narration/narration-subtitle-service.ts` | Separates source exports from ready production captions and exposes pacing status and correction warnings. |
| `src/narration/narration-stage.ts` | Composes narration readiness, pacing recovery and the prepare-package next action. |
| `src/narration/narration-process.ts` | Carries `verify-scene-edges` through the bounded worker protocol with cancellation and typed transport failures. |
| `scripts/acoustic_boundary_worker.py` | Runs independent CPU ONNX speech-edge inference over supplied contexts; does not edit source audio. |
| `scripts/setup_acoustic_alignment.py` | Explicitly installs or reuses hash-verified acoustic model files; runtime generation does not install them. |
| `runtime/narration/runtime-manifest.json` | Records the pinned acoustic model, file hashes, runtime identity and cache layout. |
| `runtime/narration/pyproject.toml` | Declares the Python runtime dependencies. |
| `runtime/narration/uv.lock` | Locks the Python dependency versions used by the worker. |
| `src/backend/start.ts` | Injects the same policy and acoustic process options into normal backend startup. |
| `src/entrypoint/timeline-command.ts` | Exposes existing timeline operations and an explicit typed pacing override for generation. |
| `src/entrypoint/narration-command.ts` | Passes the explicit cached timing-refresh option to narration services. |
| `src/shared/shell-contracts.ts` | Defines pacing state, effective policy and recovery actions exchanged with the frontend. |
| `src/backend/workflow-projection.ts` | Reflects pacing readiness and package preparation in the existing workflow view. |
| `src/frontend/App.tsx` | Displays pacing status, failures, retry and package navigation in the existing narration stage. |
| `src/production-workflow/production-package-request-builder.ts` | Prepares authoring requests containing canonical paced inputs and their identities. |
| `src/production-workflow/render-package-visual-producer.ts` | Exposes the current pacing snapshot through producer inspection. |
| `src/render-package/index.ts` | Defines package pacing inputs, the placement inspector and placement-mismatch recovery. |
| `src/render-package/pacing-package-inputs.ts` | Loads mapped captions and verifies their bytes against the timeline before package checks. |
| `src/render-package/production-upstream-reader.ts` | Supplies current timeline, chunk and caption inputs to package readiness. |
| `src/render-package/render-package-input-reader.ts` | Runs pacing placement checks alongside ordinary package input validation. |
| `src/render-package/production-render-package-adapters.ts` | Wires the placement inspector into production package services. |
| `src/render-package/pacing-package-placement.ts` | Independently reads reachable HTML and nested clocks to verify actual audio, scene and caption placement. |
| `src/quality/production-quality-runtime.ts` | Reads mapped caption support and canonical scene visibility for caption quality checks. |
| `src/render/storyboard-renderer-service.ts` | Uses canonical visual intervals and mapped cues for scene-image timing and render consumers. |
| `src/index.ts` | Exports the public pacing, evidence, runtime and reconciliation contracts. |
| `.codex/skills/video-render-package/SKILL.md` | Directs package authors to freeze derived chunks and use canonical visual/caption timings. |
| `.codex/skills/video-render-package/references/contract-map.md` | Documents the package fields and declarative placement requirements. |
| `.codex/skills/video-render-package/references/producer-command.md` | Documents producer inspection and paced package authoring commands. |
| `.codex/skills/video-render-package/scripts/finalize-manifest.ts` | Checks frozen chunk/caption identities and actual composition placement before finalization. |
| `docs/narration-runtime.md` | Documents policy tuning, source prerequisites, model setup, clock ownership and recovery. |
| `docs/render-package.md` | Documents paced package authoring, successor approval and immutable execution. |
| `README.md` | Points operators to the pacing workflow and setup documentation. |

## How It Fits Together

The existing Generate timeline operation enters the production runtime with current approvals, source WAVs, alignment and source exports. The matcher finds complete-thought scene boundaries. Native PCM checks establish safe silence; conflicting or touching alignment can use independently corroborated speech edges. Planning preserves all source frames, adds missing silence and records separate visual intervals. Media materialization and caption formatting use that same map. After rechecking inputs, publication activates the timeline, chunks, mapped exports and evidence together. Package preparation passes these outputs to the author; finalization and import independently verify actual HTML placements before ordinary approval and rendering.

Invalid policy, missing/stale source prerequisites, ambiguous boundaries or unverifiable speech edges return `status: "blocked"` with scoped issues and recovery guidance. Missing tools/models, unreadable media/storage, impossible caption allocation and publication conflicts also return typed blocked results; incomplete activation cannot establish ready output. Readiness distinguishes `ready`, `stale` and `blocked`; package placement failures report `pacing-placement-mismatch` with `regenerate-render-package` recovery.

## Entry Points

- `src/timeline/production-timeline-runtime.ts :: createProductionTimelineRuntime` — start here for default policy, real adapters and cached acoustic evidence.
- `src/timeline/paced-timeline-generation.ts :: createPacedTimelineGeneration` — follow the complete generation and publication path.
- `src/render-package/pacing-package-placement.ts :: createPacingPackagePlacementInspector` — follow independent validation of the authored composition.

## Key Decisions in Plain Language

- **What:** One typed default sets total silence to 1.0 seconds and requested visual lead-in to 0.4 seconds. **Why:** Existing silence counts toward the target, and capping lead-in at half the actual gap keeps short-pause switches inside silence.
- **What:** Preserve every source sample once, with separate source ranges, added silence and visual intervals. **Why:** Playback, captions and scene changes need a shared production clock without modifying recordings or double-counting natural silence.
- **What:** Use strict measured-gap checks first, then independently corroborated acoustic refinement when needed. **Why:** The approved acoustic amendment replaced the original no-new-model assumption after real inputs exposed conflicting/touching timestamps; current pacing schema and algorithm are version 2, while older records remain readable.
- **What:** Keep raw recognition, derived endpoints and caption display slack separate, allowing only bounded approved lexical reconciliation. **Why:** Corrected wording and acoustic evidence must remain inspectable without hiding timing displacement or relaxing caption publication limits.
- **What:** Activate one recoverable successor and freeze it into a separately approved package. **Why:** Failures and concurrent requests must not expose mixed outputs, while pause-only retuning can reuse current alignment and cached acoustic evidence without changing approved package bytes.

## What This Slice Does NOT Own

- Changing speech delivery, resynthesizing per scene, trimming source recordings or automatically rewriting approved scripts/storyboards.
- General transcription correction or proof that a reconciled script word was actually spoken; corrections retain warnings and raw measurements.
- Automatic pauses inside scenes, at internal section joins, or before/after the video. Explicit editorial intervals retain their full durations and count toward boundary silence.
- A pause settings screen or a new HTTP operation. Tuning uses the shared policy plus backend restart, or an explicit typed generation override.
- Animation within scenes, video-clip intake or automatic repair of existing projects. Package approval and rendering continue through their existing services; historical approved bytes remain frozen.

## How to Verify

From the repository root, run the focused suite, including production runtime, publication, package placement and mounted UI coverage:

```sh
npm test -- tests/29_add-natural-scene-pauses --maxWorkers=1
```

The retained [final gate](evidence/phase-3.md#final-gate) records 1,794 passing tests, six existing opt-in skips, a passing `npm run build` and strict OpenSpec validation. Real acoustic inference, frozen package execution and decoded audio/frame checks are recorded in [runtime acceptance](evidence/phase-3.md#task-6-0d-resumed-fault-and-consumer-verification), [render acceptance](evidence/phase-3.md#task-5-3) and [pause comparison](evidence/phase-3.md#task-6-1-actual-double-slit-pause-comparison), including the [1.0-second preview](evidence/double-slit/pause-previews/1/preview.mp4). Setup and rerun prerequisites are in [the narration runtime guide](../../../docs/narration-runtime.md#natural-scene-pauses-and-pause-only-tuning).
