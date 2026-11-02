# Architecture: Resolve Numeric Acoustic References

## What This Slice Built

Video Creator can now turn numeric display text such as `12`, `1989` and `12.5%` into spoken references without rewriting scripts or captions. New narration sends a reviewed speech plan to the selected voice provider and records it with the verified audio. Existing recordings can use saved provenance, a validated spoken counterpart or a separately saved listening confirmation. One English numeric policy connects these readings to caption correspondence, acoustic verification and production freshness, while preserving original recordings and measured timing.

## Module Map

Paths are relative to the repository root. Small export and wiring changes are included so readers can trace the complete application path.

| File | Responsibility |
|------|----------------|
| `src/shared/numeric-speech.ts` | Parses complete expressions and supplies bounded English readings; owns no audio or storage. |
| `src/shared/speech-lexical-spans.ts` | Supplies original lexical ranges used by numeric parsing. |
| `src/shared/speech-lexical-equivalence.ts` | Delegates numeric meaning comparisons to the shared parser. |
| `src/shared/measured-numeric-text.ts` | Rejoins numeric pieces only when original phrase text proves their exact coverage. |
| `src/shared/numeric-speech-issues.ts` | Defines source-specific diagnostics and recovery instructions. |
| `src/shared/numeric-speech-contracts.ts` | Reuses service types for HTTP requests and results. |
| `src/shared/shell-contracts.ts` | Adds pronunciation review to shell actions. |
| `src/shared/index.ts` | Exports shared numeric contracts and diagnostics. |
| `src/narration/numeric-speech-plan.ts` | Composes spoken requests with original-range mappings; validates custom readings. |
| `src/narration/numeric-speech-service.ts` | Reads, saves and revokes pronunciation decisions with revision and source checks. |
| `src/narration/numeric-speech-current.ts` | Validates audio-bound plans and detects changed synthesis intent. |
| `src/narration/numeric-speech-runtime.ts` | Builds trusted source and registered-audio readers from workspace services. |
| `src/narration/numeric-pronunciation-preview.ts` | Reads bounded contextual WAV previews; grants no cut permission. |
| `src/filesystem/pcm-wave.ts` | Inspects, hashes and slices native PCM WAV data for preview and pacing. |
| `src/narration/narration-activation.ts` | Owns narration locks, staged publication, journals and conservative restart recovery. |
| `src/narration/narration-subtitle-service.ts` | Preflights the requested synthesis set, sends spoken text and publishes verified audio with its plan. |
| `src/narration/narration-state.ts` | Validates stored narration and speech-plan provenance while retaining legacy readers. |
| `src/narration/index.ts` | Defines narration types, numeric plan fields and compatible version contracts. |
| `src/narration/mock-tts-provider.ts` | Defines provider input text as the exact composed speech request. |
| `src/narration/production-speech-timing-service.ts` | Applies current numeric correspondence during alignment and cached caption refresh. |
| `src/narration/script-word-reconciliation.ts` | Dispatches reconciliation and carries numeric inputs through validation. |
| `src/narration/script-word-reconciliation-v3.ts` | Extends anchored matching with complete numeric semantics and original support. |
| `src/narration/script-word-reconciliation-v4.ts` | Adds freshly resolved numeric authority to the current correction result. |
| `src/narration/anchored-caption-correspondence.ts` | Verifies numeric display-to-speech correspondence without inventing internal timing. |
| `src/narration/narration-stage.ts` | Projects numeric blockers and the correct next action into Narration. |
| `src/timeline/numeric-acoustic-references.ts` | Resolves complete source groups into spoken model references with provenance. |
| `src/timeline/timeline-acoustic-reference-groups.ts` | Prepares original measured groups for both acoustic reference consumers. |
| `src/timeline/numeric-reference-authority.ts` | Hashes and validates complete reference snapshots; source readers still verify current inputs. |
| `src/timeline/numeric-candidate-policy.ts` | Evaluates bounded candidate evidence; currently qualifies no family for automatic selection. |
| `src/timeline/acoustic-reference.ts` | Shares accent decomposition and model alphabet encoding. |
| `src/timeline/effective-caption-support.ts` | Validates current numeric and earlier caption support proofs. |
| `src/timeline/scene-speech-boundaries.ts` | Matches approved scene speech while keeping complete numeric groups indivisible. |
| `src/timeline/speech-edge-contexts.ts` | Builds acoustic crops from resolved groups, including removed recognized speech. |
| `src/timeline/scene-acoustic-boundaries.ts` | Checks expected endpoints against current reference authority and existing cut rules. |
| `src/timeline/scene-speech-edge-provider.ts` | Sends bounded worker requests and retains full authority in durable evidence. |
| `src/timeline/timeline-input-reader.ts` | Carries current plans, choices and numeric diagnostics into timeline inputs. |
| `src/timeline/production-timeline-runtime.ts` | Injects numeric state before timeline readiness and evidence reuse. |
| `src/timeline/scene-pacing-plan.ts` | Defines the current pacing format with its numeric authority hash. |
| `src/timeline/scene-pacing-policy.ts` | Accepts the current pacing algorithm alongside historical versions. |
| `src/timeline/scene-pacing-planner.ts` | Binds numeric authority into newly planned pacing. |
| `src/timeline/scene-silence-planner.ts` | Requires numeric-bound acoustic evidence for current refined silence planning. |
| `src/timeline/pacing-validation.ts` | Rejects stale pacing or incompatible numeric evidence. |
| `src/timeline/pacing-media-adapter.ts` | Uses shared PCM helpers while preserving native source samples. |
| `src/timeline/pacing-derived-timing.ts` | Rejects changed numeric authority before deriving paced word timing. |
| `src/timeline/pacing-captions.ts` | Carries numeric reconciliation through paced caption mapping. |
| `src/timeline/paced-effective-captions.ts` | Preserves current numeric support in effective paced captions. |
| `src/timeline/index.ts` | Exposes numeric reference and evidence contracts. |
| `src/backend/start.ts` | Constructs the real numeric runtime, injects consumers and supplies restart-unique decision IDs. |
| `src/backend/numeric-speech-routes.ts` | Registers typed read, set, revoke and binary preview routes. |
| `src/backend/server.ts` | Installs numeric routes and exposes preview metadata through CORS. |
| `src/backend/workflow-projection.ts` | Carries pronunciation review into workflow actions. |
| `src/backend/workflow-summaries.ts` | Explains numeric blockers without inventing scene ownership. |
| `src/entrypoint/numeric-speech-command.ts` | Exposes the same four operations to programmatic command callers. |
| `src/entrypoint/render-package-visual-command.ts` | Injects the numeric runtime into standalone package preparation. |
| `src/frontend/api-client.ts` | Handles typed mutations, JSON-body DELETE, cancellable reads and WAV previews. |
| `src/frontend/numeric-speech-panel.tsx` | Owns drafts, alternatives, custom entry, listening confirmation and save/revoke controls. |
| `src/frontend/App.tsx` | Mounts project-keyed pronunciation controls in ready and blocked Narration views. |
| `src/frontend/styles.css` | Styles the pronunciation controls for narrow layouts. |
| `src/workspace/workspace-service.ts` | Supports workspace access during journaled narration publication. |
| `src/index.ts` | Exports the numeric service, runtime, preview and command surfaces. |
| `docs/numeric-speech.md` | Documents supported expressions, defaults, limits and operator recovery. |
| `docs/narration-runtime.md` | Documents existing runtime prerequisites and activation recovery. |
| `vitest.config.ts` | Allows the longer timeout required by application integration checks. |

## How It Fits Together

Approved display text enters the shared parser. The plan composer expands only numeric ranges; narration preflights every requested segment before calling TTS, then publishes the exact request, verified audio identity and plan together. Existing audio instead supplies original measured groups and validated plans, counterparts or listening-confirmed choices. Caption reconciliation preserves display text and complete source support. Acoustic requests and endpoint validation consume the same resolved groups. Their hashes flow into pacing and readiness, including package/render consumers.

Missing interpretation or pronunciation returns a typed blocked result before synthesis; semantic conflicts and unsupported notation remain explicit issues. Stale revisions or replaced sources return conflict, while missing runtime, media or storage returns blocked recovery; HTTP maps these to 409 or 503, malformed input to 400, missing targets to 404, and domain blockers to 200 with `status: blocked`. Resolved wording still leaves independent acoustic/PCM failures blocked.

## Entry Points

- `src/narration/numeric-speech-service.ts :: createNumericSpeechService` — start here for the pronunciation lifecycle and public result types.
- `src/narration/numeric-speech-plan.ts :: composeNumericSpeechPlan` — follow display text into the exact provider request and source map.
- `src/timeline/timeline-acoustic-reference-groups.ts :: resolveTimelineAcousticReferenceGroups` — follow original measured support into shared acoustic references.

## Key Decisions in Plain Language

- **What:** One versioned English parser preserves exact value, sign, precision, unit and occurrence identity. **Why:** Matching fragments or equal-looking values could change meaning or attach a choice to the wrong occurrence. Limits are 999,999,999,999 for cardinal magnitude, six fractional digits, 64 UTF-16 units for notation, 512 for spoken forms and eight readings.
- **What:** Synthesis intent and existing-audio confirmation are separate, revisioned records. **Why:** Changing future speech requires explicit audio generation; confirming existing speech preserves its WAV and allows cached caption refresh. Choices/plans use schema 1 in `artifacts/narration/numeric-speech.json`; verified audio-bound plans live with active narration in `artifacts/narration/active.json`.
- **What:** Historical candidate selection has no automatically eligible families. **Why:** The evaluated scores did not establish a safe general wording selector; unresolved recordings require listening confirmation, and confirmed wording never establishes a safe cut.
- **What:** Numeric authority participates in currentness before ready/cache shortcuts. **Why:** Changed pronunciation must invalidate downstream results while historical outputs remain inspectable. Current formats are narration schema 3, reconciliation schema 3/algorithm 4, acoustic evidence schema 2/algorithm 3 and pacing schema/algorithm 3; earlier readers remain available.
- **What:** Approved implementation refinements use bounded opaque expression IDs, source-proved measured-piece joins and worker requests that omit repeated full authority. **Why:** These design refinements handle repeated occurrences, split expressions such as `12`/`.5`/`%`, and the existing 4 MiB transport limit without relaxing grammar, source checks or cut thresholds. Full authority remains locally hashed and durably validated.

## What This Slice Does NOT Own

- General cut review, cut confirmations/revocations and contextual confidence calibration belong to `improve-acoustic-boundary-recovery`.
- It does not supply arbitrary-language reading, unrestricted text replacement, scientific notation, automatic fraction reading or general mixed-identifier interpretation.
- It does not change approved display wording, original WAVs, raw recognition, measured internal timing or frozen packages. Explicit generation/refresh produces successors.
- Saving or revoking pronunciation does not run TTS/recognition, regenerate production outputs or approve an insertion point. Existing acoustic confidence, crop and PCM checks remain independent.
- It does not introduce a model, provider, dependency or hidden download. Existing pinned runtime and FFmpeg/FFprobe setup remains documented in `docs/narration-runtime.md`.

## How to Verify

Run the public numeric suite, including service persistence, provider preflight, HTTP/client/UI operations, cached refresh, reference validation, readiness and worker transport:

```sh
./node_modules/.bin/vitest run tests/32_resolve-numeric-acoustic-references --maxWorkers=2
npm run build
```

Loopback/process access is required by integration cases. Real-provider, pinned-worker listening and frozen-output acceptance is recorded in [Phase 3 evidence](evidence/phase-3.md#whole-change-final-gate); the suite alone does not repeat every manual/runtime probe.

The recorded whole-change gate passed 2,977 tests and the build, with eight existing opt-in tests skipped. The later [preview-context follow-up](preview-context-follow-up.md) passed its 59-test selection and build; that full-suite count predates the follow-up. Previews now include up to one second on each side of the complete target, reducing padding to respect the 30-second/4 MiB limits. Target support stays in `startSeconds`/`endSeconds`; actual playback bounds are `startFrame`/`endFrame`. Browser acceptance verified saved/revoked state after explicit reload/restart; it did not establish reliable immediate refresh timing.
