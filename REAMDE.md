# Video Creator

Video Creator is a local-first TypeScript application for building factual news explainer videos from project-local files. The current MVP focuses on the workflow spine: resumable project folders, source and asset state, AI handoff artifacts, human approvals, narration/subtitle preparation, local render preflight, render attempts, logs, and output discovery.

The project is intentionally file-based and inspectable. Domain services own durable project state, while the local Fastify/React shell exposes that state through a browser workflow.

## What It Can Do

- Create and discover local video project workspaces.
- Track project manifests, artifact hashes, approval records, stale stages, conflicts, and recovery paths.
- Capture source state and preserve source-related issues for guided recovery.
- Track media assets, attribution, rights review state, and non-blocking rights warnings.
- Store bounded AI handoff request/status/result artifacts for Codex or Claude-style work.
- Import and validate a complete research/script/storyboard artifact bundle:
  - `research_brief`
  - `script`
  - `storyboard`
  - `source_claims_map`
- Bind human approvals to exact artifact versions and content hashes.
- Mark downstream stages stale when approved upstream content changes.
- Generate deterministic narration metadata with the development-only `local-tts` placeholder.
- Generate estimated subtitle timing and export `.srt` and `.vtt` subtitle files.
- Define and test a renderer boundary that validates storyboard state, approvals, assets, narration/subtitles, local tools, and warnings.
- Expose render/preflight/output API and frontend contracts, returning an explicit unavailable state when the production renderer is not wired.
- Run a local operator shell with project browsing, stage tabs, artifact import/editing, approvals, narration controls, render controls, output discovery, and recovery displays.

## Current MVP Shape

The MVP is not a fully automated "type a topic, get a finished published video" product yet. It is a local workflow system where AI-generated research/script/storyboard artifacts can be imported, reviewed, approved, narrated, and rendered through explicit project state.

The main workflow stages are:

1. Sources
2. Research Brief
3. Script
4. Storyboard
5. Narration/Subtitles
6. Render
7. Outputs

The stage names describe the intended product workflow, not a claim that every production implementation is complete. In the current local startup:

- `local-tts` writes JSON pseudo-audio metadata, not playable narration audio.
- Subtitle timing is estimated and contains one long cue per script section.
- The renderer domain service and shell routes exist, but production renderer dependencies are not wired into `src/backend/start.ts`.
- Opening the Render tab therefore reports `renderer-unavailable`; it does not currently invoke HyperFrames.
- Storyboard visual descriptions are editorial instructions until a later creative step materializes them as renderable assets and composition files.

## Intended Workflow After Sources

After sources are discovered, captured, and approved in the Sources tab, the next intended step is AI-assisted content generation. The project was designed so Codex or Claude-style agent skills can read the approved source material and produce the core editorial artifacts, while the app validates and stores those artifacts as inspectable project files.

The current manual editorial flow is:

1. Use the Sources tab to discover or add URLs, capture readable source content, resolve source issues, and approve the current source set.
2. Point Codex or Claude at the project folder and use the `video-script` skill to generate one research/script/storyboard/source-claims artifact set.
3. Copy or otherwise import the generated JSON artifact set into the project.
4. Review and approve the Research Brief, Script, and Storyboard stages.
5. Use the Narration/Subtitles tab to exercise the current metadata/timing/export workflow.

The intended production flow extends that workflow as follows:

1. Generate real narration audio from the approved script through a local or configured TTS provider. Kokoro is the preferred local candidate, but it is not installed or integrated yet.
2. Derive phrase- or word-level caption timing from the real audio and create a canonical timeline linking the approved script, audio, captions, and storyboard scenes.
3. Use a project-specific Codex skill to turn the approved storyboard, canonical timeline, narration, captions, and registered assets into a frozen HyperFrames render package.
4. Import, validate, preview, and approve that package in the app.
5. Click **Start render** in the frontend. The backend runs preflight and executes the exact approved package through HyperFrames and FFmpeg without asking AI to redesign it.
6. Preserve render progress, logs, failures, and previous successful outputs, then validate the resulting MP4 before presenting it as a review or publish candidate.

The ownership boundary is intentional:

```text
Codex/video skills
  editorial synthesis + creative composition authoring
                         |
                         v
              frozen project artifacts
                         |
                         v
Frontend/backend
  validation + approval + deterministic render + logs + outputs
```

Codex skills make creative decisions such as layouts, diagrams, motion, media selection, and HyperFrames composition authoring. The application owns portable project state, approval hashes, stale-input detection, tool checks, deterministic execution, retry/recovery, and output registration. Clicking **Start render** should never trigger an unreviewed AI redesign.

The handoff layer has task kinds for `research-brief`, `script`, `storyboard`, and `source-claims-map`, but the artifact service ultimately expects one complete JSON bundle containing all four logical artifacts together. The local shell currently validates/imports that bundle; it does not yet provide a fully automated in-app "run Codex/Claude now" flow.

The existing `video-script` skill already supplies the editorial generation instructions. A formal app handoff would remove manual JSON copy/paste and add declared inputs/outputs, task status, validation, rerun guidance, and provenance, but it would still not invoke Codex automatically. That integration is useful for repeatability and automation, but it is not required to prove the first end-to-end video pipeline.

The imported bundle is persisted as:

```text
artifacts/research-script-storyboard/active.json
```

The frontend import route accepts:

```json
{
  "source": "manual-json",
  "artifactSet": {}
}
```

The `artifactSet` must use this top-level shape:

```json
{
  "schemaVersion": 2,
  "projectId": "path-of-exile-2-return-of-the-ancients-content",
  "researchBrief": {
    "metadata": {
      "artifactId": "research-brief",
      "kind": "research_brief",
      "schemaVersion": 2,
      "title": "Research Brief",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "topic": "Topic or angle being explained",
    "thesis": "Source-grounded framing statement",
    "summaries": [
      {
        "summaryId": "summary-1",
        "text": "A key fact or finding from the sources.",
        "sourceRefs": [
          {
            "sourceId": "source-1",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note."
          }
        ]
      }
    ],
    "openQuestions": []
  },
  "script": {
    "metadata": {
      "artifactId": "script",
      "kind": "script",
      "schemaVersion": 2,
      "title": "Explainer Script",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "sections": [
      { "kind": "hook", "text": "Opening narration.", "claimIds": ["claim-1"] },
      { "kind": "context", "text": "Background and setup.", "claimIds": ["claim-1"] },
      { "kind": "timeline", "text": "What happened and when.", "claimIds": ["claim-1"] },
      { "kind": "why_it_matters", "text": "Why the story matters.", "claimIds": ["claim-1"] },
      {
        "kind": "competing_interpretations",
        "text": "",
        "claimIds": [],
        "absenceReason": "Available sources did not identify a material competing interpretation."
      },
      { "kind": "grounded_conclusion", "text": "Careful source-grounded conclusion.", "claimIds": ["claim-1"] }
    ],
    "notes": []
  },
  "storyboard": {
    "metadata": {
      "artifactId": "storyboard",
      "kind": "storyboard",
      "schemaVersion": 2,
      "title": "Storyboard",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "scenes": [
      {
        "sceneId": "scene-1",
        "order": 1,
        "scriptSectionIds": ["hook", "context", "timeline", "why_it_matters", "grounded_conclusion"],
        "startSeconds": 0,
        "endSeconds": 20,
        "visualDescription": "Visual direction for this moment.",
        "narration": "Opening narration. Background and setup. What happened and when. Why the story matters. Careful source-grounded conclusion.",
        "onScreenText": "Optional title or label",
        "sourceRefs": [
          {
            "sourceId": "source-1",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note."
          }
        ],
        "notes": "Optional reviewer or production note."
      }
    ]
  },
  "sourceClaimsMap": {
    "metadata": {
      "artifactId": "source-claims-map",
      "kind": "source_claims_map",
      "schemaVersion": 2,
      "title": "Source Claims Map",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "claims": [
      {
        "claimId": "claim-1",
        "text": "Important claim made in the script.",
        "important": true,
        "sourceRefs": [
          {
            "sourceId": "source-1",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note."
          }
        ],
        "notes": "Optional grounding note."
      }
    ]
  },
  "reviewFlags": [],
  "versionHistory": [],
  "createdAt": "2026-07-08T00:00:00.000Z",
  "updatedAt": "2026-07-08T00:00:00.000Z"
}
```

Validation rules that matter most:

- `script.sections` must contain all six required section kinds: `hook`, `context`, `timeline`, `why_it_matters`, `competing_interpretations`, and `grounded_conclusion`.
- Every storyboard scene must include a non-empty ordered `scriptSectionIds` array. The links must cover every spoken script section in script order; a section may span consecutive scenes but cannot recur after later coverage begins.
- Storyboard narration, concatenated for each contiguous linkage group, must match the linked approved script text after deterministic Unicode, case, punctuation, and whitespace normalization. Notes or visual prose do not count as linkage.
- Every `claimId` referenced by script sections must exist in `sourceClaimsMap.claims`.
- Important claims must have at least one `sourceRefs` entry.
- Each `sourceRef.sourceId` must match an existing source ID in the project source collection.
- Each source reference must include either `evidenceRef` or `excerpt`.
- `version` is optional on import; the artifact service adds version and hash metadata when the bundle is accepted.

Legacy schema-1 storyboards are retained for review but cannot be approved for production timeline generation. When import reports `legacy-storyboard-linkage-required`:

1. Keep the rejected candidate in `artifacts/research-script-storyboard/failed-attempts/` for comparison.
2. Add ordered `scriptSectionIds` to every scene and reconcile scene narration with the linked approved script text.
3. Change the top-level and nested artifact metadata schema versions to `2`, then import the corrected bundle through the normal artifact path.
4. Review and approve the new Storyboard version. An approval bound to the schema-1 or previous storyboard hash is not current for timeline generation.

## Narration, TTS, And Subtitle Workflow

TTS means text-to-speech. Narration audio and subtitle files are separate artifacts:

```text
approved script text
       |                         |
       v                         v
TTS provider -> WAV/audio   timing/alignment -> SRT/VTT captions
       |                         |
       +------------+------------+
                    v
       HyperFrames/FFmpeg render
                    v
             final video with audio
```

An `.srt` file contains caption text and timestamps. It does not contain audio and cannot be converted into narration merely by starting a video render. A real TTS engine or recorded voice must produce playable audio first; rendering then combines that audio with visuals and burns or overlays the timed captions.

### Current `local-tts` behavior

The current `local-tts` provider is a deterministic development placeholder. For each script section it writes a JSON file containing the text and a duration estimated from text length. It does not create WAV or MP3 audio. Existing `*.local-tts.json` files must therefore not be treated as publishable narration.

The planned local path is to evaluate and integrate Kokoro behind the existing TTS provider boundary. The first implementation step is an installation/invocation spike that verifies model setup, voice selection, output WAV generation, resource use, failure reporting, and FFprobe duration. Kokoro does not supply native word timestamps, so production captions will also require transcription or forced alignment, likely through a Whisper-compatible boundary.

### Narration tab controls

The controls currently behave as follows:

| Control | Current behavior |
| --- | --- |
| **Refresh Narration Subtitles** | Reloads segment preview rows from persisted narration state. It does not currently load the full cue/export/readiness summary. |
| **Generate narration** | Regenerates all approved script sections through the selected provider. With `local-tts`, this creates metadata only and invalidates downstream timing/exports. |
| **Regenerate `<segment>`** | Regenerates one script section while preserving other segment records. Timing and exports must be regenerated afterward. |
| **Generate subtitle timing** | Creates sequential estimated cues from segment durations and clears previous active export records. It does not write SRT/VTT files. |
| **Export subtitles** | Serializes the current cues into `subtitles.srt` and `subtitles.vtt` and registers them as project artifacts. |
| **Refresh readiness** | Checks whether narration, timing, and subtitle exports exist and still match the current approved script. It does not generate anything. |

The current button order is:

```text
Generate narration
        -> Generate subtitle timing
        -> Export subtitles
        -> Refresh readiness
```

Successful narration actions currently provide little visible confirmation because the frontend discards their response and reloads the segment preview. The intended stage read model should show generated audio count, real total duration, timing quality and cue count, export state, warnings, readiness, and the recommended next action.

## Render Package And Final Rendering

Storyboard prose is not itself a finished video composition. A scene such as "show an animated Atlas map" still needs creative interpretation, asset resolution, HTML/CSS/JavaScript composition, and animation. The intended seam is a versioned render package authored by a Codex video skill and then executed deterministically by the application.

A future package is expected to resemble:

```text
render-package/
  manifest.json
  composition/
    index.html
    styles.css
    animation.js
  assets/
  audio/
  captions/
```

`manifest.json` should bind the package to exact approved input hashes and declare its entrypoint, dimensions, frame rate, duration, audio tracks, caption source, local asset members, rights/attribution records, validation results, and generator/skill version. The package receives its own approval and becomes stale when relevant storyboard, narration, timing, or asset inputs change.

The missing project-specific skill is tentatively named `video-render-package`. It should use the existing HyperFrames and media skills to create and validate the frozen package. It may run lint, snapshot, and sample-render checks while authoring, but it must not silently edit approved editorial inputs or promote the operator-facing final output.

Once an approved package exists, the frontend **Start render** action should:

1. Check package approval/staleness, assets, narration/captions, HyperFrames, Chrome, FFmpeg/FFprobe, and disk space.
2. Create an isolated durable render attempt.
3. Execute the frozen package without further AI involvement.
4. Mix real narration and optional music/SFX, render captions, and write a temporary MP4.
5. Inspect video/audio streams and duration before promoting the output.
6. Preserve logs, failed attempts, and previous successful outputs across backend restarts.

## Production Pipeline Work Remaining

The detailed investigation and implementation handoff is recorded in [`planning/issues/2026-07-10-production-video-pipeline-issues.md`](planning/issues/2026-07-10-production-video-pipeline-issues.md). The recommended change order is:

1. `production-narration-timeline` — real Kokoro candidate integration, aligned captions, canonical timeline, and truthful narration readiness.
2. `agent-render-package-handoff` — materialized assets, render-package schema/approval, handoff extensions, and the `video-render-package` skill.
3. `complete-local-render-runtime` — production adapters, audio/caption composition, durable attempts, HyperFrames execution, and validated outputs.
4. `publish-candidate-quality-gates` — representative sample render, audio/visual/caption checks, attribution report, and review-candidate classifications.

The editorial `video-script` handoff integration is intentionally optional/deferred because the current manual skill invocation and JSON import already work. It becomes valuable when repeated projects need stable request files, automatic result discovery/import, provenance, and rerun recovery.

## Requirements

- Node.js 22 or newer
- npm
- For real local rendering:
  - HyperFrames CLI/runtime availability
  - FFmpeg and FFprobe
  - Browser/Chrome support as required by HyperFrames
  - Enough local disk space for render attempts
- For planned local Kokoro narration:
  - Python 3.8 or newer
  - `kokoro-onnx` and `soundfile`
  - Kokoro model and voice files
  - `espeak-ng` for languages that require it

Kokoro requirements describe the intended candidate path and are not installed or validated by `npm install` today.

The test suite uses deterministic fake boundaries where appropriate, so not every external render dependency is required to run tests.

## Install

```bash
npm install
```

## Development Commands

```bash
npm run build
npm test
npm run check
```

Shell-specific commands:

```bash
npm run dev:backend
npm run dev:frontend
npm run build:shell
npm run test:shell
```

## Running The Local Shell

Start the backend:

```bash
npm run dev:backend
```

By default, the backend listens on:

```text
http://127.0.0.1:5174
```

Start the frontend in another terminal:

```bash
npm run dev:frontend
```

By default, the frontend Vite server listens on:

```text
http://127.0.0.1:5173
```

Backend environment overrides:

```bash
BRAVE_SEARCH_API_KEY=...
VIDEO_CREATOR_WORKSPACE_ROOT=/path/to/workspaces
VIDEO_CREATOR_BACKEND_HOST=127.0.0.1
VIDEO_CREATOR_BACKEND_PORT=5174
```

`BRAVE_SEARCH_API_KEY` is only required for automatic Brave Search source discovery. If it is missing or blank, the Sources tab still loads and discovery returns an actionable provider configuration issue instead of a route-level `501` or generic server error.

For `start.sh`, put local values in `.env`; the script loads that file before starting the backend and frontend. Use `.env.example` as the template and keep real secrets out of commits.

Example:

```bash
VIDEO_CREATOR_WORKSPACE_ROOT="$PWD/.video-projects" npm run dev:backend
```

### Dev API Proxy

The frontend calls same-origin `/api/*` routes. In development, Vite proxies those requests to the backend at `http://127.0.0.1:5174`, so keep the backend running while using the frontend dev server.

## Project Structure

```text
src/
  agent-handoff/   Local AI task request/status/result artifacts
  approvals/       Human approval records and unlock decisions
  artifacts/       Research/script/storyboard artifact bundle validation
  assets/          Asset registry, attribution, and rights-warning state
  backend/         Fastify local shell routes and startup
  entrypoint/      Scriptable command wrappers
  frontend/        React operator shell
  narration/       Local narration metadata and subtitle exports
  providers/       Provider selection and validation boundaries
  render/          Storyboard renderer preflight, attempts, logs, outputs
  schemas/         Manifest schemas and serialization
  shared/          Frontend/backend route contracts
  sources/         Source discovery/capture state
  workspace/       Project workspace and manifest service
```

## Important Boundaries

- The app validates and stores imported AI artifacts; it does not yet provide a complete in-app AI research/script/storyboard generation experience.
- The asset registry records rights metadata and warnings, but it does not make copyright or fair-use decisions.
- The default `local-tts` provider writes deterministic pseudo-audio metadata for local/offline development; it is not playable audio. Kokoro is a planned candidate, not an installed capability.
- The intended final render is initiated through the frontend and executed locally by the backend, while Codex skills author the creative render package beforehand.
- Renderer contracts and tests exist, but the default local backend does not yet wire the production renderer service; the Render tab currently reports an explicit unavailable state.
- Publishing is not implemented: no YouTube upload, thumbnails, scheduling, analytics, or public distribution.
- There is no full video editor or advanced timeline editing UI.

## Testing

Run everything:

```bash
npm test
```

Run TypeScript checks:

```bash
npm run build
```

Run the full check:

```bash
npm run check
```

Run only the shell tests:

```bash
npm run test:shell
```

The tests are organized by OpenSpec slice under `tests/`, matching the project roadmap and archived change history.

## Implementation Approach

Video Creator is built as a sequence of OpenSpec slices. Each slice adds a focused vertical capability, tests it with Vitest, and archives an `ARCHITECTURE.md` note under `openspec/changes/archive/`.

This keeps the workflow contracts explicit: project files, service boundaries, command entry points, backend routes, frontend DTOs, and recovery behavior are all designed to stay inspectable and testable.
