## Context

The narration module currently persists one active state bundle whose segment records can point to JSON pseudo-audio produced by `local-tts`. Duration is estimated from text length, subtitle generation emits one cue per script section, and the shell reads preview, timing, export, and readiness through separate action responses. The approved storyboard owns an unrelated scene clock, so its 372-second sample timeline can coexist with roughly 78 seconds of narration metadata and still pass the contracts that do not compare them.

This change crosses provider configuration, narration persistence and media validation, artifact schema validation, workspace registration/staleness, backend/frontend read models, and renderer preflight. It also introduces local Python/model dependencies. The runtime must remain deterministic and testable without requiring an agent skill, network service, or real model execution in the normal test suite.

## Goals / Non-Goals

**Goals:**

- Produce project-local playable WAV narration through a stable production provider boundary and verify it before reporting a segment as renderable.
- Preserve the current deterministic provider as an explicitly non-renderable mock and guide legacy projects to regenerate.
- Derive speech timing from real audio, separate alignment data from caption layout, and generate readable SRT/VTT/rich JSON from one versioned timing source.
- Give the shell one narration-stage read model with visible outcomes, invalidation, readiness, and recommended next actions.
- Make real narration audio the canonical clock and persist a versioned production timeline linking script sections, segments, cues, and storyboard scenes.
- Make stale or inconsistent timeline inputs block later render preparation through public service contracts.

**Non-Goals:**

- Implement issues 6 onward: visual asset materialization, agent-authored HyperFrames packages, production renderer wiring, output review gates, or publishing.
- Run Kokoro or transcription through an agent skill at application runtime.
- Build a waveform/timeline editor, word-by-word caption animation UI, multilingual voice catalog, distributed TTS service, or network TTS provider.
- Automatically approve editorial changes or silently rewrite approved script/storyboard text.

## Decisions

### 1. Use a project-owned Python worker behind a typed TypeScript process boundary

`KokoroTtsProviderAdapter` will invoke a repository-owned Python worker using a versioned JSON request/response protocol. The worker owns `kokoro-onnx`/model interaction and writes a temporary PCM WAV; TypeScript owns provider selection, cancellation/timeout, stderr capture, path containment, FFprobe inspection, and atomic promotion into `artifacts/narration/audio/`. A bounded spike is the first implementation gate and must record pinned package/model versions, cache location, supported platform assumptions, cold-start/memory observations, and one verified English fixture before the adapter is accepted.

This boundary is preferred over invoking HyperFrames media scripts because the application needs a stable runtime contract independent of installed agent skills. It is preferred over an always-running local service because the current local-first application does not need service lifecycle, ports, or concurrency management. A direct TypeScript ONNX integration was rejected because the documented Kokoro path and voice tooling are Python-based and would create a second, less-proven integration.

Provider-machine settings—Python executable/venv, model/cache path, default voice, speed, and optional language support—remain outside portable project artifacts. Reproducibility metadata written into narration state includes provider ID/version, model identity, voice, speed, generation timestamp, measured media properties, and timing provenance, but never secrets or machine-absolute paths.

### 2. Separate mock generation from renderable generation

The existing deterministic adapter becomes `mock-tts`. The legacy `local-tts` ID is accepted only as a compatibility alias that loads existing state and returns a `legacy-metadata-audio` recovery issue; it is not selectable as a production provider and never satisfies readiness. New default selection is `kokoro-local`; missing Python packages, model files, voice configuration, unsupported language support, FFprobe, or an invalid output produces a typed provider issue with the exact setup command/documentation pointer.

The provider result contract requires a project-relative temporary audio reference plus container, codec, sample rate, channel count, byte size, measured nonzero duration, provider metadata, and provenance. The service verifies containment, readability, and FFprobe audio-stream metadata before atomic promotion. A provider cannot self-assert renderability.

Silently retaining `local-tts` as if it were real was rejected because it preserves the current false-positive readiness. Deleting legacy state was rejected because projects need inspectable migration and targeted regeneration.

### 3. Persist source speech timing separately from formatted caption cues

After all current narration segments have verified audio, a `SpeechTimingAdapter` processes each segment and returns phrase records with optional word children, confidence, and provenance (`provider-native`, `transcribed`, `forced-aligned`, or `estimated`). The production Kokoro path uses a project-owned transcription/alignment worker through the same injectable process style; exact engine/model pins are captured by the spike/setup work. Estimated timing remains readable for legacy diagnostics but cannot satisfy production subtitle or render readiness.

The canonical speech-timing JSON is persisted and version/hash bound to segment audio hashes. A pure caption formatter then applies configured maximum characters per line, maximum two lines, punctuation-aware breaks, reading-speed bounds, minimum/maximum cue duration, non-overlap, and safe gaps. SRT, VTT, and rich timing JSON are serialized from the same formatted cue list. This keeps future word animation possible without treating presentational line grouping as the source transcript.

Using provider duration alone was rejected because Kokoro supplies no native word timing. Treating SRT as the source of truth was rejected because it loses provenance, confidence, word detail, and stable links needed by the production timeline.

### 4. Add a dedicated versioned production timeline after audio and timing

`src/timeline/` will own a schema-versioned `artifacts/production-timeline/active.json`, previous valid versions, deterministic hashing/validation, and a scriptable service boundary. Each timeline records exact input identities and hashes for script approval, storyboard approval, narration state, segment audio, speech timing, and formatted cues. Timeline entries link stable `sceneId`, `scriptSectionId`, `segmentId`, `audioArtifactRef`, and `cueIds`; spoken spans and explicit pause/transition spans are different record types.

Approved storyboard scenes gain structured `scriptSectionIds`. Scene `narration` remains review text but validation requires its normalized non-empty content, in scene order, to match the linked approved script text within deterministic normalization rules; prose notes cannot serve as linkage. Existing storyboard `startSeconds`/`endSeconds` become editorial relative weights and ordering hints, not the production clock. Timeline generation allocates each section's measured spoken span across its linked ordered scenes using those positive relative weights, then applies explicit configured pause/transition records. Ambiguous, missing, duplicated, or text-divergent links block generation and require storyboard correction and re-approval.

This dedicated post-audio planning step is preferred over preserving storyboard absolute seconds, which caused the current divergence, and over free automatic text matching, which could silently bind the wrong approved content. A full manual timeline editor is deferred; deterministic proportional allocation gives the first publish-candidate milestone an auditable rule.

### 5. Make input identity and invalidation explicit

Audio regeneration invalidates timing for affected segment hashes, all formatted caption exports, and the production timeline. Retiming invalidates formatted exports and the production timeline. Caption formatting/export changes invalidate the timeline. Script or storyboard changes continue to use existing workspace/approval staleness and also stale the production timeline. Old files may remain in version/history directories for inspection, but only active manifest registrations count toward readiness; superseded active export registrations are removed or replaced atomically.

Timeline readiness validates complete script/scene/audio/caption coverage, ordered non-overlapping spans, no unexplained gaps, exact input hashes, and agreement between final scene end, audio plus explicit pauses/transitions, cue coverage, and timeline duration within a documented tolerance. Renderer preflight consumes this readiness and artifact reference rather than independently reconciling storyboard seconds and narration summaries.

Deleting invalidated files immediately was rejected because it weakens debugging and rollback. Leaving stale manifest registrations active was rejected because the shell and renderer would disagree about what is current.

### 6. Return one narration-stage read model after every read or mutation

The narration boundary will compose segment/audio validity, total measured duration, timing version/quality and cue count, active exports, warnings, readiness, invalidations, last successful action, and a machine-readable `recommendedNextAction`. Mutations return an action outcome plus the refreshed stage model. The backend exposes this contract directly, and the React tab renders success text/timestamps, prerequisite-aware controls, and explicit messages such as “Timing regenerated; subtitle exports and production timeline must be regenerated.”

Separate low-level service operations remain scriptable, but the shell no longer reconstructs workflow state from discarded mutation payloads and preview-only refreshes.

## Risks / Trade-offs

- [Kokoro or alignment packages/models are unavailable or too costly on a supported machine] → Make the spike a hard gate, keep process boundaries injectable, document supported platforms and resource observations, and amend the provider decision before downstream implementation if the gate fails.
- [Python/model installation drifts across machines] → Pin versions and model identities, add an offline verification command, validate every prerequisite with actionable messages, and never depend on shell activation or agent state.
- [Transcription differs slightly from the approved synthetic speech text] → Retain approved text as the lexical reference, normalize deterministically, record confidence/provenance, and block low-confidence or materially divergent alignment for operator recovery.
- [Proportional scene allocation produces editorially awkward cuts] → Preserve explicit relative timing weights and pauses, surface the generated timeline for review, and keep a future timeline-editor seam without weakening first-milestone determinism.
- [Schema migration makes current projects appear to regress] → Load legacy state read-only, classify it precisely as metadata-only/non-renderable, preserve files, and show one-click targeted regeneration guidance.
- [Cross-module invalidation becomes partially wired] → Centralize dependency identity in timeline/narration read models, use manifest registrations as the active set, and cover the full action sequence with service, route, component, and sample-project integration tests.

## Migration Plan

1. Run and document the Kokoro/alignment spike. Pin the Python environment, models, voices, setup verification, and failure diagnostics before production adapter work proceeds.
2. Add provider IDs/configuration validation and the versioned process protocol; rename the deterministic adapter to `mock-tts` while retaining a read-only `local-tts` legacy alias.
3. Version the narration schema, load v1 metadata-only state into guided legacy status, implement verified WAV generation and measured media inspection, and regenerate sample narration through normal routes.
4. Add versioned speech timing, caption formatting, rich JSON/SRT/VTT generation, manifest supersession, and invalidation rules.
5. Extend storyboard structured links and validation; update the `video-script` schema/guidance and migrate the sample storyboard through explicit review and re-approval.
6. Add the production timeline service/artifact, registration and stale propagation, renderer-reader integration, and duration/coverage validation.
7. Replace the narration shell payload with the unified stage model and cover each visible next-action transition.
8. Run focused tests, the full TypeScript/test suite, the optional real Kokoro smoke test, FFprobe verification, and a sample-project timeline reconciliation check.

Rollback keeps version/history and generated media files intact, restores `mock-tts` as the development selection, and disables production readiness/timeline generation. It must not reinterpret metadata-only legacy files as playable audio or reactivate stale manifest registrations.

## Open Questions

- Resolved by Phase 1 spike: CPython 3.12.13, `kokoro-onnx` 0.5.0,
  Kokoro v1.0 int8, `af_heart` at speed 1.0, and `faster-whisper` 1.2.1 with
  pinned tiny.en revision `0d3d19a32d3338f10357c0889762bd8d64bbdeba` satisfy
  the project-owned subprocess boundary on Linux x86_64 CPU. The fixed sample
  produced a FFprobe-verified 4.331-second WAV and exact aligned text in 6.006
  seconds cold-start with 351.52 MiB observed peak RSS. Portable evidence lives
  in `runtime/narration/spike-result.json`; no readiness or process-boundary
  design amendment is required.
- The first timeline uses proportional scene allocation. A later render-package change may add an approved manual timing override artifact, but it must preserve the same input-hash, coverage, and explicit-pause invariants.
