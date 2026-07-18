# Production Video Pipeline Issues - 2026-07-10

This handoff captures the gaps found while exercising the Path of Exile 2 project through the local React/Fastify shell, inspecting its persisted artifacts, tracing narration and renderer code, and comparing the implementation with the project PRD and archived OpenSpec slices.

The application can now capture sources, import and approve a schema-3 research/script/storyboard bundle with structured visual requirements, generate FFprobe-verified Kokoro WAV narration, derive aligned phrase/word timing and formatted captions, reconcile approved editorial and media inputs into one canonical production timeline, materialize every storyboard scene, author a frozen render-package candidate through the repo-versioned `video-render-package` Codex skill, and validate/import/approve/execute the immutable package contract through injected public boundaries. It still cannot produce a publish-candidate video through the normal product runtime: production renderer dependency construction, the operator package workflow, and publish-candidate quality gates remain separately owned work.

The issues below are intentionally more detailed than a normal bug list. They preserve the evidence and proposed decisions from the original investigation, plus current resolution evidence where work has completed, so future proposal work does not need to reconstruct this history. For solved issues, the Description, Impact, Evidence, Decision needed, and Solution proposal sections describe the state at discovery; Resolution evidence describes the current implementation.

## Recommended dependency order

```text
Production narration and canonical timing
                  |
                  v
Structured visual asset materialization
                  |
                  v
Agent-authored, versioned render package
                  |
                  v
Local HyperFrames render runtime
                  |
                  v
Operator feedback and publish-candidate quality gates
```

Do not mechanically create one OpenSpec proposal per issue. Use the following delivery split and implementation order:

Issues 1–5 (completed by `production-narration-timeline`)
    ↓
Issue 6 (completed by `structured-visual-asset-materialization`)
    ↓
Issues 9–10 (completed by `render-package-handoff-lifecycle`)
    ↓
Issue 8 (completed repo-versioned `video-render-package` skill)
    ↓
Issues 11–13
    ↓
Issue 14
    ↓
Issue 7, optionally

Issue 8 informed the render-package request and manifest design through a hand-authored deterministic package fixture and is now implemented against the stable Issue 6 and Issues 9–10 contracts. Phases inside an OpenSpec change manage implementation context; they do not make Issues 6, 8, 9, and 10 one reviewable or independently reversible unit.

### Confirmed ownership split after Issues 9–10

- Issue 8 / `video-render-package` now provides canonical package authoring, deterministic manifest finalization, and producer eval fixtures.
- Issues 11–13 / `complete-local-render-runtime` own construction of package/approval/renderer adapters, local startup registration, tool setup, durable attempts, and execution reachability.
- Issue 14 / `surface-production-workflow-and-quality` owns operator request creation, import/rerun recovery, preview, explicit package approval UI, and publish-candidate quality surfaces.

Until Issues 11–14 land, external invocation of the repo-versioned skill plus the root scriptable package/handoff commands remain the supported integration surface. The local shell must keep package/renderer absence explicit and actionable rather than implying the operator workflow is available.

## Existing capabilities that should be reused

- The external `video-script` skill already creates the combined research/script/storyboard/source-claims artifact set. It should be integrated with the handoff contract, not recreated.
- HyperFrames skills already cover composition structure, creative direction, animation, CLI use, media resolution, and audio workflows.
- `hyperframes-media` documents a Kokoro local fallback and a TTS-to-Whisper caption workflow. The application now has its own stable Kokoro/alignment runtime and project artifact contracts, so narration does not depend on an agent skill being present at runtime.
- The repository has renderer service contracts, canonical-timeline validation and planning, structured visual requirements, a versioned materialization ledger, safe frozen-media intake, a repo-versioned render-package producer skill, routes, frontend tabs, and fake-driven tests. Remaining work centers on production render adapters and persistence, the operator package workflow, and publish-candidate validation.

## Issue 1: The Configured `local-tts` Provider Produces Metadata, Not Audio

Status: Solved

Resolved by: `production-narration-timeline`

Description:
The frontend and project state report six narration segments as `generated`, but the selected `local-tts` adapter writes `.json` files containing text, estimated duration, and timing quality. It does not create WAV, MP3, or another playable audio file. The artifact type and UI therefore imply a capability that does not exist.

Impact:
There is no narration stream to mix into a video. Render readiness can appear much closer to complete than it is, and downstream code cannot distinguish development metadata from playable media.

Evidence:
- `src/narration/local-tts-provider.ts` calculates duration from `input.text.trim().length / 45` and writes `${segmentId}.local-tts.json`.
- `Projects/path-of-exile-2-return-of-the-ancients-content/artifacts/narration/audio/` contains JSON metadata files and no audio media.
- The narration preview shows every segment as `generated` with provider `local-tts`.
- `REAMDE.md` describes the current provider as deterministic pseudo-audio metadata for development.

Decision needed:
Decide whether to rename the current adapter/provider ID to `mock-tts` immediately or preserve `local-tts` as a compatibility alias while introducing a real provider ID such as `kokoro-local`.

Solution proposal:
- Preserve the existing adapter as an explicitly test-only/development `mock-tts` provider.
- Define a provider result contract that requires a playable project-relative audio artifact, real measured duration, codec/container metadata, sample rate, and timing provenance.
- Prevent narration readiness from treating metadata-only artifacts as renderable audio.
- Migrate or clearly mark existing pseudo-audio project state so old projects receive guided regeneration rather than failing mysteriously.
- Update provider summaries and narration rows to distinguish `mock`, `real local`, and network-backed providers.
- Add tests proving a provider cannot return `generated` render readiness without a real readable audio artifact.

Acceptance evidence:
- A generated segment references an existing WAV or other supported audio file.
- FFprobe reports a nonzero audio duration and valid audio stream.
- Metadata-only legacy segments are reported as non-renderable with a useful recovery action.

Resolution evidence:
- The default startup graph generated all six Path of Exile sample segments through the normal narration route with `kokoro-local`.
- Every active segment references a registered mono 24 kHz PCM WAV with nonzero duration independently confirmed by FFprobe.
- `mock-tts` and read-only legacy `local-tts` state remain inspectable but return guided `regenerate-production-audio` recovery and never satisfy render readiness.

## Issue 2: Kokoro Is Not Installed or Integrated as the Real Local TTS Provider

Status: Solved

Resolved by: `production-narration-timeline`

Description:
The preferred candidate for free local narration is Kokoro, but it is not installed in the current environment and the application has no Kokoro adapter. The available HyperFrames media tooling documents Kokoro-82M as a local fallback, but the application needs a stable, testable runtime boundary rather than relying on an agent to run audio commands manually.

Impact:
Until a real provider is selected and integrated, the product cannot generate narration audio locally. An unclear invocation boundary could also make development work on one machine but fail in the frontend/backend runtime or on a fresh installation.

Evidence:
- User preference from this planning session is to explore Kokoro.
- `/home/miika/.agents/skills/hyperframes-media/references/requirements.md` documents `kokoro-onnx` and `soundfile`, model downloads, and optional `espeak-ng` for non-English text.
- `hyperframes-media` documents that Kokoro does not provide native word timestamps and recommends transcription afterward.
- The installed HyperFrames CLI is version `0.7.26`, but Kokoro dependencies have not been installed or verified.

Decision needed:
Run a bounded spike and choose one supported application boundary:

1. invoke the pinned HyperFrames Kokoro CLI from a TypeScript adapter;
2. invoke a project-owned Python/Kokoro subprocess with a stable JSON protocol; or
3. run a small local service.

The decision should consider installation, model caching, cancellation, concurrent requests, stdout/stderr parsing, Windows/macOS/Linux portability, and how voice IDs are configured.

Solution proposal:
- First create a spike that installs Kokoro in a documented local environment and generates one English WAV from a fixed sentence.
- Verify voice selection, speed control, model download/cache location, cold-start time, peak memory, output format, deterministic failure messages, and FFprobe duration.
- Select a default voice only after listening to representative narration; store the voice ID and speed in provider configuration, not inside portable project artifacts unless needed for reproducibility.
- Implement `KokoroTtsProviderAdapter` behind the existing provider factory.
- Generate to a temporary file, validate the output, then atomically promote it into `artifacts/narration/audio/`.
- Capture provider version, voice, speed, duration source, and generation timestamp in narration state.
- Add preflight guidance that identifies missing Python packages/models or unsupported language requirements.
- Document installation and an offline verification command without requiring hidden agent state.

Acceptance evidence:
- A fresh documented setup can install dependencies and generate a playable WAV.
- The backend can generate and regenerate one segment through the normal narration route.
- Failures return typed recovery issues rather than raw subprocess errors.
- Tests use a fake process boundary; an optional local smoke test exercises real Kokoro.

Resolution evidence:
- The supported Linux x86_64 CPU baseline pins CPython, `kokoro-onnx`, the Kokoro model and voice, `faster-whisper`, the alignment model revision, and FFprobe expectations.
- `npm run verify:narration-runtime` verifies the offline environment with actionable recovery, while `docs/narration-runtime.md` documents clean-machine setup and cache recovery.
- The real startup graph and normal backend route generated verified WAV narration; process failures remain behind typed JSON boundaries and the real-model spike stays opt-in outside the default fake-driven suite.

## Issue 3: Subtitle Timing Is Estimated and Produces Paragraph-Sized Cues

Status: Solved

Resolved by: `production-narration-timeline`

Dependencies: Issues 1-2

Description:
Subtitle generation currently creates exactly one cue per script section using the estimated segment duration. The Path of Exile project therefore has six long paragraphs displayed for roughly 9-15 seconds each. This is unsuitable for burned-in captions and is not aligned to real speech.

Impact:
Captions will be unreadable, timing will drift from actual narration, and visual composition cannot use phrase or word timing for emphasis. Regenerating a voice or changing its speed invalidates all estimates.

Evidence:
- `src/narration/subtitle-export.ts::generateSubtitleCues` maps one narration segment to one cue.
- Current cues contain full script-section paragraphs.
- `timingQuality` is `estimated` for all current segments.
- Kokoro does not provide native word timestamps according to the existing HyperFrames media documentation.

Decision needed:
Choose the first production timing quality target:

- phrase/sentence timestamps from forced alignment or transcription; or
- word timestamps plus a caption line-breaking/layout pass.

Phrase-level cues are sufficient for the first publish-candidate milestone, but the artifact schema should not prevent later word-level animation.

Solution proposal:
- Generate real audio first, then transcribe/align it to obtain timestamps. For Kokoro, evaluate the existing HyperFrames transcription path or a project-owned Whisper adapter.
- Store word or phrase timing separately from rendered caption grouping.
- Add a deterministic caption formatter with maximum characters per line, maximum lines, minimum/maximum cue duration, reading-speed checks, punctuation-aware breaks, and safe-gap handling.
- Export SRT/VTT from the formatted cues while retaining richer timing JSON for HyperFrames captions.
- Mark timing provenance (`provider-native`, `transcribed`, `forced-aligned`, `estimated`) and confidence.
- Add tests for long sentences, punctuation, numbers, overlapping timestamps, very short words, and regeneration invalidation.

Acceptance evidence:
- Representative captions are readable at normal playback speed and contain at most the configured line/length limits.
- Cue end time closely matches the measured audio duration.
- SRT/VTT and rich timing JSON are generated from the same canonical timing artifact.

Resolution evidence:
- Production timing is derived from verified audio with phrase/word records, input-audio hashes, confidence, and pinned alignment provenance rather than text-length estimates.
- A deterministic formatter enforces punctuation-aware breaks, line/character limits, reading speed, cue duration, non-overlap, and safe gaps.
- The reconciled sample contains 85 synchronized cues; rich JSON, SRT, and VTT share those cue identities and remain bounded by measured audio duration.

## Issue 4: Narration Actions Hide Success, Next Steps, and Invalidation State

Status: Solved

Resolved by: `production-narration-timeline`

Description:
The Narration tab discards successful mutation payloads and reloads only the segment preview. `Generate subtitle timing` returned HTTP 200 with six cues during browser testing, but the page appeared unchanged. Generating timing also clears export records, yet the tab does not explain that `Export subtitles` is now required.

Impact:
Operators repeat actions because they cannot tell whether anything happened. The UI can show the narration stage as completed while readiness is blocked by missing exports. Old SRT/VTT files and manifest registrations may remain on disk even after active export records are invalidated, increasing confusion.

Evidence:
- Browser reproduction observed `POST /narration/timing` return HTTP 200 followed by an almost identical tab.
- `src/frontend/App.tsx::runNarrationAction` awaits the result and discards it.
- The narration stage loader reads only `/narration/preview`; readiness requires a separate button.
- `generateSubtitleTiming` sets `exports: []`.
- Current readiness after retiming reports `missing-export`.

Solution proposal:
- Create one narration-stage read model containing segment generation, audio validity, total measured duration, cue count/timing quality, export records, warnings, readiness, and a machine-readable recommended next action.
- Display action-specific success messages and timestamps.
- Show invalidation explicitly: `Timing regenerated; subtitle exports must be regenerated.`
- Disable or visually de-emphasize actions whose prerequisites are not met.
- Make stage completion derive from current readiness rather than the existence of earlier artifacts.
- Define cleanup or supersession semantics for invalidated export files and manifest entries.
- Add browser/component tests for the full button sequence and visible next-action transitions.

Acceptance evidence:
- After every narration action, the operator can see what changed and what to do next.
- Stage status, readiness, active export records, and manifest registrations agree.

Resolution evidence:
- Preview, readiness, and every narration mutation now expose one refreshed stage model with action outcomes, timestamps, blockers, invalidations, last-success metadata, and a recommended next action.
- The React workflow enforces and tests audio → timing → exports → timeline progression, including visible rollback after segment regeneration and guided mock/legacy recovery.
- Active manifest registrations, narration readiness, timeline freshness, renderer preflight, and the operator stage now agree while historical files remain inspectable but inactive.

## Issue 5: There Is No Canonical Timeline Linking Script, Audio, Captions, and Storyboard Scenes

Status: Solved — render-package consumption deferred

Resolved by: `production-narration-timeline`

Downstream dependency: `render-package-handoff-lifecycle` must bind the canonical timeline into the future frozen render package.

Dependencies: Issues 1-3

Description:
The approved Path of Exile storyboard ends at 372 seconds, while the current narration metadata totals 78.19 seconds. Storyboard scenes contain independently written narration and timing, while narration generation reads the six script sections. No validation establishes which timing source is authoritative or ensures scene narration matches approved script/audio.

Impact:
Even with a working renderer, visuals, audio, and captions would drift or leave long silent regions. Approval does not currently guarantee that the editorial plan is physically renderable.

Evidence:
- `artifacts/research-script-storyboard/active.json` contains 12 scenes ending at 372 seconds.
- `artifacts/narration/active.json` currently ends at 78.19 seconds.
- The renderer validates scene ordering and overlap but does not compare storyboard duration with narration duration.
- The `video-script` skill already advises matching narration length to scene timing, but the imported project demonstrates that schema/runtime enforcement is still required.

Decision needed:
Adopt real narration audio as the canonical clock. Decide whether scene timing is recalculated automatically from narration alignment, explicitly edited and re-approved, or produced by a dedicated timeline planning step after audio generation.

Solution proposal:
- Introduce a versioned canonical timeline artifact after real narration generation.
- Link every scene to script section IDs, narration segment/audio refs, and caption cue IDs using structured fields rather than notes-only conventions.
- Define transition/pause timing separately from spoken duration.
- Validate total duration, scene coverage, gaps, overlaps, audio coverage, and caption coverage.
- Mark the storyboard/timeline/render package stale when approved script, audio, voice speed, or scene structure changes.
- Update `video-script` output guidance or schema so storyboard narration cannot silently diverge from the script.

Acceptance evidence:
- The final scene end, audio duration, caption coverage, and render-package duration agree within an explicit tolerance.
- Every scene has traceable approved narration/caption inputs.

Resolution evidence:
- The schema-1 production timeline links exact approved script/storyboard identities, verified narration segments and audio hashes, production speech timing, caption exports, scenes, and cue IDs.
- Measured narration owns the production clock; storyboard seconds provide only positive relative scene weights, and renderer planning consumes canonical timeline spans instead of treating storyboard seconds as another clock.
- The sample timeline covers all 12 scenes and all 85 cues exactly once. Its final scene end, measured audio plus explicit non-speech duration, and timeline total agree at 208.96 seconds within 0.01 seconds.
- No render package exists yet, so agreement with render-package duration is intentionally deferred to `render-package-handoff-lifecycle`; this does not leave the canonical-timeline capability itself incomplete.

## Issue 6: Visual Directions Are Not Materialized Into Registered Render Assets

Status: Solved — render-package consumption deferred

Resolved by: `structured-visual-asset-materialization`

Archived change: `openspec/changes/archive/2026-07-15-structured-visual-asset-materialization/`

Downstream dependency: `render-package-handoff-lifecycle` and the repo-versioned `video-render-package` skill must consume the portable materialization identities; package authoring and execution remain outside this issue.

Dependencies: Issue 5

Description:
The storyboard contains useful prose such as timeline strips, diagrams, Atlas maps, interface mockups, silhouettes, and recap cards, but the exercised project has no project-local asset registry or frozen visual asset files. Source evidence references point to captured Markdown, not renderable media or `generated:` visual artifacts.

Impact:
The existing renderer validator blocks the project, and a composition agent has no explicit ledger of which media is approved, generated, missing, or rights-sensitive.

Evidence:
- No `assets/` project directory or asset registry was found.
- Running the current timeline validator produced ten blocking issues across scenes 1, 3, 4, 5, 7, 9, 10, 11, and 12.
- Several visual descriptions pass/fail through keyword heuristics rather than structured visual requirements.
- The asset-rights service exists but is not wired into a content-production workflow for this project.

Solution proposal:
- Replace keyword-based inference with structured scene visual requirements: generated graphic, source capture, approved asset, footage placeholder, or typography-only composition.
- Add a media-resolution step that produces/fetches/freezes each required asset and registers it with attribution, rights status, content hash, and intended scene usage.
- Let typography/diagram scenes declare no external asset requirement when the HyperFrames composition itself is the generated visual.
- Use the existing `media-use` skill/provider cascade where appropriate, but freeze all selected media into the project and record a ledger; do not hotlink remote URLs.
- Surface unresolved rights and missing media before render-package approval.

Acceptance evidence:
- Every scene has either a resolvable registered asset or an explicit composition-generated visual declaration.
- Preflight reports no missing-media blockers for the sample project.
- Rights and attribution warnings remain visible without pretending to make legal judgments.

Resolution evidence:
- Storyboard schema 3 gives every current scene one stable, kind-specific `visualRequirement`; `visualDescription` remains creative direction and is no longer parsed for readiness. Legacy schema-2 storyboards receive guided, non-activating migration proposals and require normal import, review, and fresh storyboard approval.
- Asset-registry schema 2 records exact SHA-256 content identity, byte size, supported media type, and distinct `sceneId`/`requirementId` intended usages while preserving rights, attribution, approval, and warning context as separate dimensions. Legacy records remain inspectable but cannot fulfill a requirement until their local files are verified and upgraded.
- The schema-1 visual-materialization ledger records every scene requirement as fulfilled, unresolved, or failed and supports exactly two ready forms: a registered asset bound to its current content hash or a composition-generated declaration bound to its declaration hash. Readiness recomputes currency against the exact approved storyboard, registry usage, inspected local bytes, and declaration identity.
- Safe candidate intake accepts contained project files or allowed supplied local files, inspects PNG/JPEG/GIF/WebP/MP4/WebM byte signatures, freezes accepted bytes under content-addressed `assets/media/` paths, and coordinates media, registry, and ledger activation. Remote URLs remain metadata only; validation or activation failure preserves the previous valid state and rolls back newly promoted media.
- The public `resolve-candidate`, `record-composition`, `record-unresolved`, `record-failure`, `read-state`, and `validate` commands return structured recovery results without exposing private storage paths. Renderer preflight now consumes materialization readiness and portable asset/content-hash or declaration/declaration-hash identities while the canonical production timeline remains the only clock.
- The Path of Exile sample was migrated and re-approved at storyboard version 4. All 12 scene requirements are fulfilled through explicit composition declarations in ledger version 12; the schema-2 registry is intentionally empty, renderer preflight reports zero missing-media blockers, and 12 rights/review warnings remain visible as non-blocking, non-legal warnings.
- Final verification passed 152 files and 478 tests, `npm run build`, strict OpenSpec validation, and `git diff --check`. The synced main specs and architecture document were archived with the completed change on 2026-07-15.

## Issue 7: The Existing `video-script` Skill Is Not Integrated With a Canonical Handoff Task

Status: Partially solved

Candidate change: `agent-render-package-handoff` or a prerequisite handoff integration change

Related existing handoff: `planning/issues/2026-07-08-handoff-workflow-issues.md`

Description:
The `video-script` skill already contains detailed instructions for producing the complete importable editorial artifact set. The local application still lacks a canonical handoff task kind/template that declares the combined bundle as one expected output and guides the operator from approved sources to skill invocation and validated import.

Impact:
Operators must manually point Codex at project files. The app does not get task status, declared inputs/outputs, rerun instructions, or transactional result import even though the generic handoff service exists.

Evidence:
- Existing skill: `/home/miika/project-skills/.claude/skills/video-script/SKILL.md`.
- `agentHandoffTaskKinds` currently lists separate `research-brief`, `script`, `storyboard`, and `source-claims-map` task kinds.
- The artifact service expects one combined bundle.
- The previous issue handoff already documents the missing local-shell handoff workflow.

Solution proposal:
- Do not create another editorial skill.
- Add a canonical task/template such as `research-script-storyboard-artifact-set` with declared project/source inputs and one schema-validated JSON output.
- Make the request explicitly target the installed `video-script` skill while keeping the artifact contract independent of a particular agent vendor.
- Expose request creation, request path, expected output, status, import, and rerun guidance through the shell.
- Add an integration fixture proving the current `video-script` result imports successfully.

Acceptance evidence:
- From approved sources, the frontend can create a bounded request and show the exact skill/input/output contract.
- A produced artifact set imports transactionally and becomes the active editorial bundle.

## Issue 8: A Project-Specific Codex Skill for Authoring Render Packages Does Not Exist

Status: Solved

Resolved by: repo-versioned `.codex/skills/video-render-package` created through `skill-creator` and structured with `writing-great-skills`

Dependencies: Issues 3, 5-6, 9-10

Implementation order: Use a hand-authored sample package or disposable producer spike to pressure-test the Issue 9–10 contracts early. Build the production skill after Issue 6 and the Issue 9–10 request, manifest, import, approval, and staleness contracts are stable.

Required implementation reading:

- `docs/render-package.md` — read first for the supported v1 package shape, manual lifecycle, recovery behavior, and the ownership boundary between package authoring, product runtime, and operator UI.
- `openspec/changes/archive/2026-07-15-render-package-handoff-lifecycle/ARCHITECTURE.md` — use as the five-minute map of the modules, entrypoints, data flow, key decisions, and capabilities intentionally left outside Issues 9–10.
- `openspec/specs/render-package-lifecycle/spec.md` and `openspec/specs/agent-skill-handoff/spec.md` — treat these as the normative producer-output and handoff acceptance behavior. They define what a valid package and import must accomplish without coupling the skill to private persistence code.
- `openspec/specs/approval-workflow/spec.md` and `openspec/specs/storyboard-renderer-output/spec.md` — read the render-package portions to understand what review metadata and frozen execution evidence downstream consumers require. The skill must produce compatible evidence but must not approve or render its own output.
- `src/render-package/index.ts`, `src/agent-handoff/index.ts`, and `src/entrypoint/render-package-command.ts` — use these root-public TypeScript contracts for exact field names, supported schema/issue codes, request/result shapes, and validation/import operations. Do not import private persistence paths or duplicate their behavior inside the skill.
- `tests/15_render-package-handoff-lifecycle/fixtures/render-package-fixtures.ts` — use the hand-authored package as the canonical concrete example of a valid manifest, member inventory, settings, upstream identities, previews, warnings, and frozen media declarations.
- `tests/15_render-package-handoff-lifecycle/render-package-representative-lifecycle.test.ts` — use this as the executable consumer journey: canonical request, import, activation, approval, staleness, preflight, immutable retry, rejected successor, and previous-valid recovery.
- `/home/miika/project-skills/.claude/skills/video-script/SKILL.md` — follow the established project-specific skill style and understand the exact editorial artifact set that stops where render-package authoring begins.
- The installed `hyperframes`, `hyperframes-core`, `hyperframes-creative`, `hyperframes-animation`, `hyperframes-keyframes`, `hyperframes-media`, `hyperframes-cli`, and `media-use` skills — delegate composition, animation, media resolution, audio, and CLI mechanics to these skills instead of copying their instructions into `video-render-package`.

Why this source set is sufficient:

- The synced main specs provide the required behavior, while the public TypeScript surfaces provide the exact machine-readable contract.
- The fixture provides one known-valid producer output, and the representative lifecycle test proves how that output is consumed across handoff, approval, freshness, and rendering boundaries.
- The package guide and architecture document explain recovery and ownership decisions that are deliberately not obvious from types alone.
- The existing project and HyperFrames skills provide the authoring workflow and media/composition mechanics, so the new skill only needs to orchestrate them for Video Creator.
- Together these sources cover intent, normative behavior, exact API shape, a valid example, and end-to-end consumption. The implementation agent should inspect deeper service bodies only when a public contract is ambiguous, a fixture cannot explain a required value, or a test fails in a way the documented boundary does not explain.

Delivery workflow:

- Build this as a separate repo-versioned skill in a fresh agent session using `skill-creator`, with the required reading above completed before scaffolding.
- Before editing, write a short source map listing the exact request, manifest, result, validation, and recovery contracts the skill will consume or produce; this prevents invented fields and private-path coupling.
- Validate the skill folder, then forward-test it from fresh contexts against typography-only, generated-diagram, source-screenshot, and mixed-media requests.
- Open a new OpenSpec proposal only if implementation discovers a missing or contradictory product contract that requires application/spec changes. Do not use a proposal merely to restate the already-archived Issues 9–10 lifecycle.

Description:
HyperFrames provides general composition and media skills, but Video Creator needs a project-specific orchestrator that converts approved editorial artifacts, canonical timing, real audio, captions, and registered assets into one frozen, inspectable render package. This creative step should happen through Codex skills; the final render should remain deterministic and frontend-triggered.

Impact:
Without this skill, the app has only prose visual descriptions and a shallow generic render plan. There is no repeatable bridge from approved storyboard intent to a high-quality HyperFrames composition.

Evidence:
- The available HyperFrames skills are general-purpose and do not know Video Creator's project manifest, approvals, artifact hashes, or handoff result contract.
- No project-specific render-package skill or `SKILL.md` exists in this repository.
- The current `video-script` skill stops at the editorial artifact set and does not author a HyperFrames package.
- The renderer's current planner only translates structured storyboard fields into generic plan items.

Required skill specification:

- Suggested name: `video-render-package`.
- Trigger: a Video Creator project has current storyboard approval, canonical narration/timing, and render-ready or explicitly unresolved assets.
- Primary input: a project-local handoff `request.json`, not an ad hoc list of paths.
- Required inputs declared by the request:
  - `project.json`;
  - active editorial artifact set and approval metadata;
  - canonical timeline;
  - narration state and real audio files;
  - rich caption timing plus SRT/VTT exports;
  - asset registry and frozen media ledger;
  - optional operator design brief, brand/style constraints, and target dimensions.
- Required outputs:
  - `render-package/manifest.json`;
  - HyperFrames composition files;
  - frozen generated/resolved assets and media ledger updates;
  - a human-readable design/render report;
  - handoff status/result artifacts matching declared outputs.
- The skill should use the existing `hyperframes`, `hyperframes-core`, `hyperframes-creative`, `hyperframes-animation`, `hyperframes-keyframes`, `hyperframes-media`, `hyperframes-cli`, and `media-use` capabilities as needed rather than re-documenting their internals.
- The skill must not edit approved upstream editorial artifacts, silently replace narration, use unregistered remote assets, or promote the final video output.
- The skill may run lint/validate/snapshot/sample-render commands to verify its package, but the operator-facing final render remains a backend/UI responsibility.

Solution proposal:
- Use the `skill-creator` workflow when implementation begins.
- Keep the skill, fixtures, eval cases, and schema-version compatibility rules under version control; do not treat it as an untracked machine-local helper.
- Start from a single bounded sample: 20-30 seconds, 2-3 Path of Exile scenes, real narration, phrase captions, and locally generated graphics.
- Define deterministic completion checks: manifest validates, all asset refs are local, composition duration matches the canonical timeline, HyperFrames lint/validate passes, and representative frames can be captured.
- Include recovery behavior for missing assets, unsupported visual intent, stale inputs, failed media resolution, and package validation errors.
- Add eval fixtures for typography-only, generated diagram, source screenshot, and mixed-media scenes.
- Document how the skill reports assumptions and warnings without changing approval state.

Acceptance evidence:
- Running the skill from a canonical request creates a complete package in the declared paths.
- Re-running with unchanged inputs is idempotent or produces a clearly versioned successor.
- A future agent can understand every input/output and validation rule from the skill and schema without reading this session transcript.

Resolution evidence:
- `.codex/skills/video-render-package/SKILL.md` implements a model-invoked seven-step freeze workflow from canonical `request.json` through upstream identity checks, bounded unresolved-visual recovery, HyperFrames authoring/proof, manifest sealing, and request-declared output handoff. Every step has a checkable completion criterion.
- Progressive references keep the public request/manifest/result ownership map, recovery/report behavior, and producer evaluation guidance separate from the core workflow. The skill delegates composition, animation, keyframe, media, and CLI mechanics to the installed HyperFrames/media skills instead of duplicating them.
- `.codex/skills/video-render-package/scripts/finalize-manifest.ts` inventories current local bytes, rejects unsafe/missing/undeclared members, calls the root-public manifest validator and semantic hasher, preserves byte-identical reruns, and creates clear successor versions for meaningful changes.
- The four universal producer cases live in `references/eval-cases.json`: typography-only, generated diagram, source screenshot, and mixed media. Path of Exile remains optional bounded test material rather than reusable skill logic.
- `tests/16_video-render-package-skill/finalize-manifest.test.ts` proves initial creation, public schema validity, byte-for-byte idempotency, meaningful successor versioning, rejection of undeclared content, and preservation of the previous valid manifest after failure.
- Skill validation, `npm run build`, and the focused 31-test request/manifest/hash/member/representative-lifecycle/finalizer gate passed during delivery. No missing or contradictory application contract required a new OpenSpec proposal.

Carry forward:
- The skill writes only request-declared candidate outputs. Canonical handoff status/result publication, package activation, approval, final rendering, and output promotion remain application-owned; Issues 11–14 must not move those responsibilities back into the skill.
- Fresh-context creative runs over the four checked-in eval cases remain useful quality evaluation, but they do not block the implemented deterministic producer contract. A bounded Path of Exile run may be added once a canonical project request is created without treating its subject or visual language as a default.
- Issues 11–13 still own production dependency construction and execution reachability. Issue 14 still owns operator request creation, import/rerun recovery, preview, explicit package approval, and publish-candidate quality surfaces.

## Issue 9: The Agent Handoff Contract Cannot Represent Render-Package Work

Status: Solved

Resolved by: `render-package-handoff-lifecycle`

Completed change: `render-package-handoff-lifecycle`

Archived artifact: `openspec/changes/archive/2026-07-15-render-package-handoff-lifecycle/`

Dependencies: Issue 6 and the manifest-contract phase of Issue 10

Design input: Issue 8 supplies producer use cases and a representative package fixture, but the production skill is not an implementation prerequisite.

Description:
The generic handoff contract only recognizes editorial task kinds and structured JSON/Markdown output categories. A render-package task needs directory/package outputs, multiple frozen media files, composition entrypoints, content hashes, and potentially large binary artifacts.

Impact:
The missing render-package skill cannot be invoked or imported safely through the existing handoff service. Treating the entire package as an undeclared side effect would bypass validation and stale-input protection.

Evidence:
- `src/agent-handoff/index.ts::agentHandoffTaskKinds` contains only editorial task families.
- Expected outputs support `structured-json` and `markdown-companion` only.
- Imported outputs are modeled as individual file references.

Decision:
Declare the manifest as the primary structured handoff output and treat every package file as a manifest-owned hashed member. Do not add a generic opaque directory output that bypasses member-level validation.

Solution proposal:
- Prefer a manifest-owned package: the handoff declares `render-package/manifest.json` as the primary structured output, and the manifest enumerates every required member with type, path, size/hash, and role.
- Add task kind `render-package` and schema ID such as `video-render-package.v1`.
- Validate path containment, missing members, unexpected external refs, hashes, canonical input hashes, and composition entrypoint before import.
- Preserve previous valid package versions when a new import fails.
- Generate rerun instructions containing exact stale or invalid members.
- Avoid copying large binaries unnecessarily when they already live safely inside the project; import should still validate and register them transactionally.

Acceptance evidence:
- A valid multi-file package imports atomically through the handoff service.
- Missing, changed, or out-of-project members produce structured validation errors while the previous package remains active.

Resolution evidence:
- `render-package` is a specialized handoff task kind with canonical `render-package/manifest.json` primary output and optional Markdown report; it does not introduce an opaque directory output.
- Complete member/upstream validation and package activation occur before handoff result publication, with coordinated rollback and exact member/upstream rerun diagnostics.
- The representative lifecycle test imports the hand-authored package through the real handoff/package boundaries and proves a rejected successor preserves the previous package and result.
- The lifecycle and specialized handoff contracts, validators, service factory, rollback operation, and scriptable commands are exported through the root public entrypoint without exposing private package storage paths.
- The completed change, including its plain-language `ARCHITECTURE.md`, was archived on 2026-07-15 after its delta requirements were synced into the main `agent-skill-handoff` and new `render-package-lifecycle` specs.

## Issue 10: There Is No Versioned Render-Package Schema, Approval, or Staleness Model

Status: Solved

Resolved by: `render-package-handoff-lifecycle`

Completed change: `render-package-handoff-lifecycle`

Archived artifact: `openspec/changes/archive/2026-07-15-render-package-handoff-lifecycle/`

Dependencies: Issues 5-6

Implementation order within the change: define and validate the `video-render-package.v1` manifest contract first; implement Issue 9 handoff transport and atomic import second; then complete package persistence, approval, staleness, and render-preflight enforcement from this issue.

Description:
The product currently jumps conceptually from storyboard to renderer planning. It lacks a durable artifact representing the exact creative composition, assets, audio, captions, and settings that the operator reviewed and intends to render.

Impact:
Clicking Start render cannot guarantee it executes the same creative package that was reviewed. Upstream changes cannot reliably invalidate a package, and a Codex-generated composition could change between retries.

Evidence:
- No `render-package/manifest.json` or equivalent project artifact exists.
- Current approvals cover research brief, script, and storyboard, but not the generated composition and its frozen media.
- Renderer planning happens after Start render rather than loading an approved creative package.

Solution proposal:
- Define `video-render-package.v1` with:
  - project ID and package version;
  - hashes/versions of storyboard approval, canonical timeline, narration, captions, and asset registry;
  - HyperFrames entrypoint and package root;
  - width, height, FPS, duration, and background/audio mix policy;
  - ordered audio tracks and caption artifact refs;
  - composition-generated visual declarations and frozen media members;
  - attribution/rights references;
  - validation results, warnings, timestamps, and generator/skill version.
- Add a human approval bound to the package hash.
- Mark packages stale after relevant upstream changes.
- Add preview/snapshot references so the frontend can show what was reviewed.
- Keep generation separate from final rendering: package approval freezes creative intent; Start render executes it without AI involvement.

Acceptance evidence:
- The backend can load, validate, approve, and invalidate a render package.
- Render preflight refuses stale/unapproved packages and identifies the changed upstream artifact.

Resolution evidence:
- `video-render-package.v1` now binds exact upstream, member, render-setting, preview, warning, and generator identities to one deterministic package hash and immutable version history.
- Package approval is explicit and version/hash-bound; package replacement, member mutation, or upstream change makes approval non-current without rewriting immutable content.
- Root scriptable commands expose validation/import/state/history/readiness/approval/execution operations, and renderer preflight/start consume only current approved frozen package input.
- Start render revalidates the exact package, approval, timeline, settings, and member evidence immediately before executing the frozen HyperFrames entrypoint; missing package boundaries fail actionably without legacy composition generation.
- Final closure passed the 114-file / 424-test focused gate, the full 174-file / 561-test suite, `npm run build`, and strict OpenSpec validation. The completed change and `ARCHITECTURE.md` were archived on 2026-07-15 after syncing `render-package-lifecycle`, `approval-workflow`, and `storyboard-renderer-output` into the main specs; production startup construction remains correctly assigned to Issue 11.

## Issue 11: The Production Storyboard Renderer Is Not Wired Into Local Startup

Status: Solved

Candidate change: `complete-local-render-runtime`

Dependencies: Issue 10

Description:
Renderer interfaces, orchestration, API routes, and tests exist, but `createLocalShellServerDependencies` does not construct or return a renderer. Opening the Render tab causes preflight, status, and logs requests to return HTTP 503.

Impact:
The frontend cannot run preflight or start a render even though HyperFrames, Chrome, FFmpeg, FFprobe, and sufficient disk space are available locally.

Evidence:
- Browser reproduction returned `Renderer service is not configured for the local shell.` for all render reads.
- `src/backend/start.ts` returns workspace, providers, sources, artifacts, approvals, and narration, but no renderer.
- Local checks found HyperFrames `0.7.26`, Google Chrome, FFmpeg, FFprobe, and approximately 920 GB free disk.
- Renderer tests inject fake dependencies; no production adapter module was found.

Solution proposal:
- Implement production adapters for package/timeline reading, approvals, assets, narration readiness, tool checks, attempt workspaces, composition/package copying, process execution, output inspection, promotion, and artifact registration.
- Wire the asset-rights service and render-package service into local startup.
- Make tool checks return actionable version/path diagnostics.
- Execute a pinned project-local HyperFrames CLI rather than an unrelated global binary.
- Add a backend integration test using fake executors and an optional real local smoke render.

Acceptance evidence:
- The Render tab displays real preflight results instead of 503.
- A valid approved sample package can start and complete through the backend route.

Resolution evidence:
- `createProductionRenderRuntime` composes production package, approval, upstream, durable-attempt, repository-pinned tool, process, FFprobe inspection, promotion, registration, discovery, and renderer adapters; default `createLocalShellServerDependencies` constructs it while explicit `renderer: null` preserves typed unavailable behavior.
- Fastify injection over default startup proved ready preflight, prompt queued Start, durable terminal status/log reads, and actionable missing-tool state without HTTP 503.
- `npm run test:render-smoke` passed with repository-pinned HyperFrames v0.7.26, its managed Chrome, FFmpeg, and FFprobe, producing a disposable technical video with verified audio/video streams and duration.
- Final verification passed the disposable restart flow, the 41-file / 180-test focused runtime/UI gate, the full 191-file / 612-test suite, TypeScript build, strict OpenSpec validation, and diff hygiene.

## Issue 12: The Existing Composition Plan Omits Real Audio and Does Not Consume Canonical Caption Timing

Status: Solved — publish-candidate quality deferred to Issue 14

Candidate change: `complete-local-render-runtime`

Dependencies: Issues 3, 5, 10-11

Description:
The renderer plan creates intro, segment, optional media/generated-visual, subtitle, and outro items. It does not create narration-audio track items. Its subtitle items use each storyboard scene's entire narration text over the whole scene rather than the generated caption cues.

Impact:
Even after runtime wiring, the resulting composition would be silent or incorrectly captioned and would not represent the approved narration artifacts.

Evidence:
- `src/render/storyboard-renderer-service.ts::planComposition` has no audio plan item.
- Subtitle items use `scene.narration` with scene start/end timing.
- Narration readiness only contributes subtitle artifact refs to output registration; it does not supply composition audio tracks.

Solution proposal:
- Make the renderer consume the approved render-package manifest rather than synthesizing a shallow creative plan at Start render time.
- Require explicit audio track refs, offsets, measured durations, gain, and channel policy.
- Require rich caption timing or a declared SRT/VTT burn-in path tied to the same canonical timeline.
- Mix narration and optional music/SFX with explicit ducking and loudness policy.
- Verify the temporary output contains both video and audio streams and matches expected duration.
- Retain the generic planner only as a development fallback if it is clearly labeled and cannot produce a publish-candidate output.

Acceptance evidence:
- Rendered sample contains audible narration synchronized with visuals and readable captions.
- FFprobe confirms expected audio/video streams and duration.

Resolution evidence:
- Production Start render no longer uses the legacy composition planner. It executes only the exact current approved `video-render-package.v1` entrypoint, whose immutable manifest binds ordered audio/caption tracks, canonical timeline identity, render settings, and member hashes.
- Launch-time revalidation fails before command execution when package, approval, upstream, or member identity changes; no legacy composition-generation fallback exists.
- FFprobe-backed inspection requires a readable nonempty output with video and audio streams and duration within tolerance before promotion. The real local smoke passed those technical integrity checks.
- Caption correctness is structurally bound to the approved package and canonical caption artifacts. Perceptual readability, safe-area/reading-speed checks, loudness policy, representative review, and publish-candidate classification remain explicitly unsolved under Issue 14; this resolution does not claim them.

## Issue 13: Render Attempts, Logs, Errors, and Recovery Are Not Production-Durable

Status: Solved — operator package workflow remains deferred to Issue 14

Candidate changes: `complete-local-render-runtime`, `surface-production-workflow-and-quality`

Dependencies: Issue 11

Description:
Renderer status, logs, outputs, and blocking issues are stored in process-local maps. Backend restart loses them. The frontend loads preflight, status, and logs through one `Promise.all`, so one unavailable route discards all stage data and exposes a raw `ShellApiError` payload.

Impact:
Long renders cannot be monitored reliably, failed attempts are not recoverable across restarts, and the operator sees transport internals rather than guided recovery.

Evidence:
- `createStoryboardRendererService` stores latest attempts/logs/outputs/issues in `Map` instances.
- Browser reproduction showed a raw 503 route/JSON alert plus generic `Renderer stage data is unavailable.`
- The Render button remained disabled without actionable remediation.

Solution proposal:
- Persist attempt metadata and chronological logs under isolated project-local attempt directories.
- Define explicit queued/preparing/rendering/inspecting/promoting/succeeded/failed/cancelled states.
- Decide whether Start render is asynchronous with polling/SSE; do not hold a single request open for a long full render without progress semantics.
- Load render subresources independently or return one aggregate backend read model so partial availability is representable.
- Map typed backend states to operator-facing messages; keep raw diagnostics in expandable logs.
- Support safe retry of the exact approved package and preserve previous successful outputs.
- Add restart-recovery and failed-render integration tests.

Acceptance evidence:
- Restarting the backend preserves latest attempt state and logs.
- The UI shows progress, failure stage, actionable recovery, and previous successful output without raw transport JSON.

Resolution evidence:
- Project-local atomic attempt/index state, append-only chronological logs, current-first reads, runtime ownership, isolated attempt workspaces, and durable output discovery replace process-local renderer maps.
- Startup/first-read reconciliation marks foreign-owner non-terminal attempts failed at their last stage, preserves logs and temporary evidence, and supplies exact-package retry guidance without promoting uncertain output. The disposable restart flow passed.
- Start is asynchronous and enqueues one durable attempt per project; the UI polls queued/preparing/rendering/inspecting/promoting state to a terminal result and stops cleanly.
- The aggregate backend/client model isolates preflight, attempt, logs, and outputs as available/blocked/empty/unavailable resources. A failed subread preserves siblings, failed retries preserve previous technical output, diagnostics are expandable, and raw `ShellApiError` JSON is not rendered.
- Section 6 passed 5 files / 43 tests; final focused and full gates passed 41 files / 180 tests and 191 files / 612 tests respectively. Package request/import/rerun, preview, and approval UI remain named Issue 14 work rather than being claimed here.

## Issue 14: Publish-Candidate Quality Gates and a Representative Sample Render Are Missing

Status: Solved

Candidate change: `surface-production-workflow-and-quality`

Dependencies: Issues 1-13

Description:
The automated suite validates contracts and fake renderer behavior but does not yet prove that the real pipeline produces an understandable, synchronized, visually intentional video. No stable sample render or visual/audio quality checklist exists.

Impact:
A technically successful MP4 could still be silent, mistimed, illegible, visually empty, too loud/quiet, missing attribution, or substantially different from the approved package.

Evidence:
- Existing renderer tests use fake composition writers, command executors, inspectors, and promoters.
- No real output exists under the Path of Exile project.
- The roadmap explicitly deferred visual regression/sample-render checks until templates stabilized.
- Current integrity logic focuses on nonempty output and optional duration rather than perceptual or editorial quality.

Solution proposal:
- Establish a 20-30 second Path of Exile sample covering 2-3 scene types: kinetic title/typography, generated diagram/timeline, and an approved/frozen source or media asset.
- Add machine checks for nonzero audio/video streams, duration tolerance, resolution/FPS, black/frozen frames, missing assets, caption safe areas, caption reading speed, and audio loudness/peak limits.
- Capture deterministic representative frames for visual regression with an explicit review/update process.
- Produce a human review report containing package/input hashes, warnings, attribution, tool versions, and sample thumbnails.
- Add optional music/SFX only after narration intelligibility and deterministic timing are proven.
- Define the threshold between `technical render`, `review candidate`, and `publish candidate` so the UI does not overstate output quality.

Acceptance evidence:
- A repeatable local command and frontend flow produce the sample MP4.
- Automated checks pass, representative frames are reviewable, narration is intelligible, captions are readable, and all assets are traceable.

Resolution evidence:
- The pinned 24.8-second Path of Exile sample covers kinetic typography, a generated timeline/diagram, and approved frozen media through the normal production package/render/quality facade and Render-tab controls.
- `npm run test:sample:production` passed against default startup with a real MP4 containing audio/video, all 13 automated checks passing, three representative PNG frames, complete human checklist availability, readable structured captions, and exact attribution evidence.
- The operator guide documents clean-machine dependencies, v1 thresholds, candidate terminology, baseline updates, rights-warning boundaries, and immutable rollback/history behavior.

## Investigation side effects and current project state

- Browser testing invoked `Generate subtitle timing` on the Path of Exile project. This created a newer narration-state version and cleared active subtitle export records as designed.
- Existing SRT/VTT files and older manifest registrations remain present, but current narration readiness reports `missing-export` until subtitles are exported again.
- The project and `.dev-server/backend.log` were already in a dirty worktree and remain modified. No application code was changed during the investigation or creation of this handoff.

## Proposal-generation guidance

When turning this file into OpenSpec work:

1. Reconfirm Kokoro as the selected provider after the installation/invocation spike.
2. Create proposals in dependency order, beginning with `production-narration-timeline`.
3. Keep the creative skill boundary explicit: Codex authors a frozen render package; the frontend/backend validates, approves, renders, logs, and promotes it.
4. Revisit remaining issue scopes after each completed change because new schemas may resolve or reshape later issues.
5. Update statuses in this file as work is implemented and verified; do not mark an issue solved because a proposal was created.
