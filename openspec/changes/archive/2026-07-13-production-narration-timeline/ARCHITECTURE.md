# Architecture: Production Narration Timeline

## What This Slice Built

The application can now turn an approved script into verified local WAV narration, derive speech timing and readable subtitle files from that audio, and combine those results with approved storyboard links in one versioned production timeline. The shell shows operators the current state and next required action, while renderer preflight uses the timeline as its only timing authority and refuses stale or incomplete inputs.

## Module Map

| File | Responsibility |
|------|----------------|
| `package.json` | Adds the offline narration-runtime verification command alongside the existing build and test commands. |
| `runtime/narration/pyproject.toml` | Declares the supported local Python narration environment; it does not select project-level providers. |
| `runtime/narration/uv.lock` | Locks the Python dependency graph used by Kokoro and alignment. |
| `runtime/narration/runtime-manifest.json` | Records the portable Python, model, voice, speed, and alignment pins checked at runtime. |
| `runtime/narration/spike-result.json` | Preserves the bounded Linux CPU spike evidence; it is not used as narration state. |
| `scripts/kokoro_worker.py` | Runs Kokoro synthesis for one versioned JSON request and writes a temporary WAV. |
| `scripts/alignment_worker.py` | Runs the pinned alignment/transcription model and returns phrase and word timing. |
| `scripts/verify_narration_runtime.py` | Checks local executables, packages, models, voice, cache, and FFprobe prerequisites without generating project artifacts. |
| `scripts/narration_runtime_spike.py` | Reproduces the opt-in real-model smoke test outside the normal test suite. |
| `src/providers/provider-registry.ts` | Registers production `kokoro-local`, development `mock-tts`, and the read-only legacy `local-tts` alias with explicit renderability. |
| `src/providers/provider-configuration-service.ts` | Validates provider selection and reports machine-local setup problems without persisting machine paths. |
| `src/narration/production-provider-factory.ts` | Verifies the offline runtime before returning the production provider; it never silently falls back to mock audio. |
| `src/narration/narration-process.ts` | Owns the schema-1 JSON process protocol, request matching, timeout/cancellation, safe errors, and disposable-directory containment. |
| `src/narration/kokoro-tts-provider.ts` | Adapts a synthesis worker result into the narration provider contract and delegates media inspection and promotion. |
| `src/narration/media-inspector.ts` | Uses FFprobe to verify contained, readable, non-empty audio and atomically promotes accepted WAV files. |
| `src/narration/mock-tts-provider.ts` | Provides deterministic metadata for development only; its output cannot satisfy production readiness. |
| `src/narration/index.ts` | Defines the public narration, verified-media, speech-timing, cue, and recovery contracts. |
| `src/narration/narration-state.ts` | Loads and validates narration state, including guided migration of schema-1 metadata-only projects. |
| `src/narration/speech-alignment-adapter.ts` | Maps approved text and verified audio through the alignment worker into typed timing results or safe recovery issues. |
| `src/narration/speech-timing.ts` | Serializes, hashes, and validates source timing against current segment audio hashes. |
| `src/narration/production-speech-timing-service.ts` | Generates and checks current production timing; it accepts only verified audio and does not format captions. |
| `src/narration/caption-formatter.ts` | Turns word timing into deterministic, readable, non-overlapping caption cues under configured layout and speed limits. |
| `src/narration/subtitle-export-bundle.ts` | Serializes one cue list as rich JSON, SRT, and VTT while enforcing measured audio bounds. |
| `src/narration/narration-subtitle-service.ts` | Coordinates narration generation, timing, exports, invalidation, manifest updates, and stage reads for a project. |
| `src/narration/narration-stage.ts` | Purely derives readiness, invalidations, measured duration, and the next operator action from current snapshots. |
| `src/artifacts/index.ts` | Adds schema-2 storyboard `scriptSectionIds` to the public editorial artifact contract. |
| `src/artifacts/artifact-set.ts` | Validates ordered script coverage and normalized storyboard narration agreement. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Preserves structured section links through normal artifact import and edit operations. |
| `src/timeline/index.ts` | Defines timeline schema 1, paths, identities, span types, coverage, readiness states, and issue codes. |
| `src/timeline/timeline-input-reader.ts` | Combines current approved editorial, narration, timing, and caption values without exposing their storage layouts. |
| `src/timeline/timeline-allocation.ts` | Allocates measured spoken duration across linked scenes using storyboard durations only as relative weights. |
| `src/timeline/timeline-coverage.ts` | Checks ordering, gaps, overlaps, links, cue coverage, input identities, and final duration tolerance. |
| `src/timeline/timeline-state.ts` | Provides deterministic timeline serialization, meaningful hashing, and schema validation. |
| `src/timeline/timeline-persistence.ts` | Atomically stores active and versioned timelines, preserves failed attempts, and records/unregisters stale state. |
| `src/timeline/production-timeline-service.ts` | Runs input read, allocation, coverage validation, persistence, and freshness checks as one typed service. |
| `src/entrypoint/timeline-command.ts` | Exposes scriptable `generate`, `read`, `validate`, and `readiness` operations over injected dependencies. |
| `src/workspace/workspace-service.ts` | Can unregister superseded active artifacts without deleting their historical files. |
| `src/render/index.ts` | Publishes renderer timeline summaries, canonical duration/coverage data, cue links, and stale diagnostics. |
| `src/render/storyboard-renderer-service.ts` | Blocks missing or stale timelines and builds render plans from canonical scene and cue spans. |
| `src/shared/shell-contracts.ts` | Defines the shared narration-stage, mutation outcome, invalidation, last-success, and next-action DTOs. |
| `src/backend/start.ts` | Constructs the real local provider, FFprobe, timing, timeline, persistence, and workspace adapters. |
| `src/backend/server.ts` | Exposes narration audio, timing, export, timeline, preview, and readiness routes with refreshed stage responses. |
| `src/frontend/api-client.ts` | Provides typed client calls for the narration-stage mutations, including timeline generation. |
| `src/frontend/App.tsx` | Renders the operator workflow, prerequisite-aware controls, outcomes, timestamps, invalidations, and recovery guidance. |
| `src/index.ts` | Re-exports the new narration, timeline, renderer, and stage contracts for package consumers. |
| `docs/narration-runtime.md` | Documents setup, verification, recovery, artifact locations, and supported runtime assumptions. |
| `REAMDE.md` | Documents the operator action sequence and the boundary to later render-package work. |

## How It Fits Together

    approved script + storyboard
                ↓
    Kokoro worker → FFprobe verification → registered WAV narration
                ↓
    alignment worker → source speech timing → formatted rich/SRT/VTT captions
                ↓
    current-input reader → measured-time allocation → coverage validation
                ↓
    versioned production timeline → narration stage + renderer preflight/plan

Each successful mutation refreshes the shell stage and invalidates any dependent artifacts that are no longer current. Missing prerequisites, unsafe media, alignment failure, editorial mismatch, incomplete coverage, or stale hashes return typed blocked/stale results; mutation routes preserve these results as HTTP 409 responses with the refreshed stage when available. Renderer preflight likewise refuses a missing, malformed, or stale timeline instead of falling back to storyboard seconds.

## Entry Points

- `src/backend/start.ts :: createLocalShellServerDependencies` — start here to see how the production runtime and all project-backed adapters are wired together.
- `src/narration/narration-subtitle-service.ts :: createNarrationSubtitleService` — start here for the audio → timing → caption workflow and its invalidation rules.
- `src/timeline/production-timeline-service.ts :: createProductionTimelineService` — start here for canonical timeline generation, validation, persistence, and readiness.

## Key Decisions in Plain Language

- **What:** Kokoro and alignment run in repository-owned Python workers behind a versioned JSON protocol. **Why:** The TypeScript application gets a stable, testable boundary without depending on agent skills or a long-running local service.
- **What:** Audio is renderable only after independent FFprobe inspection and atomic promotion. **Why:** A provider result alone cannot prove that a safe, playable file was produced.
- **What:** Source speech timing stays separate from formatted caption cues. **Why:** Timing provenance and word detail remain reusable while caption layout can change independently.
- **What:** Measured narration is the production clock; storyboard seconds are only relative scene weights. **Why:** This prevents approved editorial estimates from disagreeing with the audio used for rendering.
- **What:** Invalidated files and prior timeline versions remain inspectable, but their active manifest registrations are removed. **Why:** Operators keep useful history without stale artifacts appearing ready. No approved design divergence was needed.

## What This Slice Does NOT Own

- Does not create or import the agent-authored HyperFrames render package — that belongs to the later `agent-render-package-handoff` change.
- Does not materialize visual assets, perform production rendering, review final output, or publish it.
- Does not provide a waveform/timeline editor, manual timing overrides, word-by-word caption animation UI, multilingual voice catalog, distributed TTS service, or network TTS provider.
- Does not automatically approve editorial changes or silently rewrite approved script or storyboard text.
- Does not run Kokoro or alignment through an agent skill at application runtime.

## How to Verify

    npm test -- tests/13_production-narration-timeline/sample-project-migration.test.ts tests/13_production-narration-timeline/sample-narration-runtime.test.ts tests/13_production-narration-timeline/sample-production-timeline.test.ts
    npm run build
