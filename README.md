# Video Creator

Video Creator is a local-first TypeScript application for building factual news explainer videos from project-local files. The current MVP covers the production workflow spine: resumable project folders, source and asset state, AI handoff artifacts, human approvals, narration/subtitle preparation, frozen render packages, deterministic local rendering, automated quality evidence, human review, and output discovery.

The project is intentionally file-based and inspectable. Domain services own durable project state, while the local Fastify/React shell exposes that state through a browser workflow.

## What It Can Do

- Create and discover local video project workspaces.
- Track project manifests, artifact hashes, approval records, stale stages, conflicts, and recovery paths.
- Capture source state and preserve source-related issues for guided recovery.
- Track media assets, attribution, rights review state, and non-blocking rights warnings.
- Attach static PNG/JPEG/WebP scene images, preview Fit/Fill framing, and preserve their original bytes through approved packages and rendering.
- Store bounded AI handoff request/status/result artifacts for Codex or Claude-style work.
- Import and validate a complete research/script/storyboard artifact bundle:
  - `research_brief`
  - `script`
  - `storyboard`
  - `source_claims_map`
- Bind human approvals to exact artifact versions and content hashes.
- Mark downstream stages stale when approved upstream content changes.
- Generate and FFprobe-verify playable local Kokoro narration, while preserving explicit mock/legacy recovery states.
- Align phrase/word timing, format shared rich/SRT/VTT captions, and reconcile them into a versioned canonical production timeline.
- Author a frozen `video-render-package.v1` HyperFrames candidate from a canonical project handoff request through the repo-versioned [`video-render-package`](.codex/skills/video-render-package/SKILL.md) Codex skill.
- Consume the canonical production timeline through a renderer boundary that validates assets and local tools and reports timeline identity, coverage, duration, warnings, and stale-input diagnostics.
- Execute approved render packages locally and assess exact outputs with machine checks, representative frames, baselines, and human publish decisions.
- Run a local operator shell with project browsing, stage tabs, artifact import/editing, approvals, narration controls, package/render/quality controls, output discovery, and recovery displays.

## Current MVP Shape

The MVP is not a fully automated "type a topic, get a finished published video" product. It is a local workflow system where AI-generated editorial artifacts and externally authored render packages are imported, reviewed, approved, rendered, and quality-assessed on the operator's machine.

The main workflow stages are:

1. Sources
2. Research Brief
3. Script
4. Storyboard
5. Narration/Subtitles
6. Render
7. Outputs

The stage names describe the intended product workflow, not a claim that every production implementation is complete. In the current local startup:

- `kokoro-local` generates verified playable WAVs; `mock-tts` and legacy `local-tts` metadata remain non-renderable by design.
- The narration workflow produces aligned phrase/word timing, formatted cues, exports, and one canonical production timeline.
- The `video-render-package` skill exists in `.codex/skills/` and is invoked from Codex with a project-local handoff request; the application does not launch the skill automatically.
- Default backend startup wires the local HyperFrames/FFmpeg renderer and production quality analyzers. Missing local prerequisites appear as actionable blocked state.
- Structured visual requirements are materialized before package authoring; the skill turns their registered assets and composition declarations into reviewed HyperFrames composition bytes.

## Current Workflow After Sources

After sources are discovered, captured, and approved in the Sources tab, the next step is AI-assisted content generation. Codex or Claude-style agent skills can read the approved source material and produce the core editorial artifacts, while the app validates and stores those artifacts as inspectable project files.

The current manual editorial flow is:

1. Use the Sources tab to discover or add URLs, capture readable source content, resolve source issues, and approve the current source set.
2. Point Codex or Claude at the project folder and use the `video-script` skill to generate one research/script/storyboard/source-claims artifact set.
3. Copy or otherwise import the generated JSON artifact set into the project.
4. Review and approve the Research Brief, Script, and Storyboard stages.
5. Use the Narration/Subtitles tab to generate narration, timing, caption exports, and the canonical production timeline.

The production flow extends that workflow as follows:

1. Generate verified local Kokoro narration from the approved script.
2. Generate aligned phrase/word timing, shared caption exports, and the canonical timeline linking the approved script, audio, captions, and storyboard scenes.
3. Create a canonical `render-package` handoff request whose primary output is `render-package/manifest.json` with schema `video-render-package.v1`.
4. Invoke Codex with the repo-versioned `video-render-package` skill and the project-local `request.json`. The skill reads only the declared inputs, authors and validates a frozen HyperFrames candidate, and writes the declared manifest and optional report.
5. Import the declared outputs through the handoff service. The application revalidates current member bytes and upstream identities, activates the immutable package version, and publishes canonical task status/result artifacts.
6. Review previews and warnings, then explicitly approve the exact active package version and hash.
7. Click **Start render** in the frontend. The backend runs preflight and executes the exact approved package through HyperFrames and FFmpeg without asking AI to redesign it.
8. Preserve render progress, logs, failures, and previous successful outputs, assess the MP4, inspect representative frames, accept a visual baseline, and record an exact human review decision before presenting it as a publish candidate.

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

The handoff layer has task kinds for `research-brief`, `script`, `storyboard`, `source-claims-map`, and `render-package`. Editorial import still expects one complete JSON bundle containing the first four logical artifacts together. Render-package handoff is specialized: its manifest owns the complete multi-file package inventory. The local shell does not yet provide a fully automated in-app "run Codex/Claude now" flow.

The existing `video-script` skill supplies editorial generation instructions. After storyboard approval and narration/caption/timeline reconciliation, explicit Render-tab request creation prepares missing registry/ledger records without inventing visual fulfillment. The external `video-render-package` skill can author scoped pending original graphics; other missing media requires its existing workflow. Requests declare complete inputs/outputs, bounded authorization and recovery guidance. Codex invocation remains external.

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
  "schemaVersion": 3,
  "projectId": "path-of-exile-2-return-of-the-ancients-content",
  "researchBrief": {
    "metadata": {
      "artifactId": "research-brief",
      "kind": "research_brief",
      "schemaVersion": 3,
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
      "schemaVersion": 3,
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
      "schemaVersion": 3,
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
        "visualRequirement": {
          "requirementId": "visual-scene-1",
          "kind": "generated-graphic",
          "brief": "Create a local source-grounded graphic for this moment.",
          "sourceRefs": [
            {
              "sourceId": "source-1",
              "evidenceRef": "sources/content/local-shell-1.md",
              "excerpt": "Short supporting excerpt or note."
            }
          ]
        },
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
      "schemaVersion": 3,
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
- Every storyboard scene must include one stable `visualRequirement`. Supported kinds are `generated-graphic`, `source-capture`, `approved-asset`, `footage-placeholder`, and `typography-only`; their required source, asset, or text fields are validated structurally. `visualDescription` remains creative direction and is never parsed as readiness.
- Storyboard narration, concatenated for each contiguous linkage group, must match the linked approved script text after deterministic Unicode, case, punctuation, and whitespace normalization. Notes or visual prose do not count as linkage.
- Every `claimId` referenced by script sections must exist in `sourceClaimsMap.claims`.
- Important claims must have at least one `sourceRefs` entry.
- Each `sourceRef.sourceId` must match an existing source ID in the project source collection.
- Each source reference must include either `evidenceRef` or `excerpt`.
- `version` is optional on import; the artifact service adds version and hash metadata when the bundle is accepted.

Legacy schema-1 and schema-2 storyboards are retained for review but cannot satisfy the current editorial contract. When import reports structured-link or visual-requirement migration diagnostics:

1. Keep the rejected candidate in `artifacts/research-script-storyboard/failed-attempts/` for comparison.
2. Add ordered `scriptSectionIds` to every scene and reconcile scene narration with the linked approved script text.
3. Add a stable, kind-specific `visualRequirement` to every scene without inferring its kind from `visualDescription` keywords.
4. Change the top-level and nested artifact metadata schema versions to `3`, then import the corrected bundle through the normal artifact path.
5. Review and approve the new Storyboard version. An approval bound to a previous schema or storyboard hash is not current for timeline or visual-materialization readiness.

## Narration, TTS, And Subtitle Workflow

TTS means text-to-speech. Narration audio and subtitle files are separate artifacts:

```text
approved script -> TTS provider -> FFprobe-verified WAV audio
                                      |
                                      v
                              timing/alignment
                                      |
                                      v
                       formatted rich/SRT/VTT captions
                                      |
approved storyboard -----------------+
                                      v
                         canonical production timeline
                                      |
                                      v
                  renderer preflight / later render package
```

An `.srt` file contains caption text and timestamps. It does not contain audio and cannot be converted into narration merely by starting a video render. A real TTS engine or recorded voice must produce playable audio first; rendering then combines that audio with visuals and burns or overlays the timed captions.

### Provider distinctions

`kokoro-local` is the default production provider. It creates playable WAV audio, verifies every promoted file with FFprobe, and records portable provider/media provenance. `mock-tts` is selectable for deterministic development tests but creates metadata rather than playable audio. `local-tts` is the read-only identity for older `*.local-tts.json` state; it cannot be selected. Mock and legacy output never satisfy production readiness.

Install and verify the pinned Kokoro, voice, alignment, Python, and FFprobe baseline before production use:

```bash
uv sync --project runtime/narration
npm run verify:narration-runtime
```

The verifier performs no downloads and gives an actionable issue code and recovery instruction for missing or drifted prerequisites. Cache layout, checksums, supported overrides, and clean-machine recovery are documented in [`docs/narration-runtime.md`](docs/narration-runtime.md).

### Narration tab controls

The controls behave as follows:

| Control | Current behavior |
| --- | --- |
| **Refresh Narration Subtitles** | Reloads the unified stage: measured audio duration, timing quality/cue count, current and invalidated artifacts, blockers, last success, and recommended next action. |
| **Generate narration** | Generates every approved script section through the selected provider and invalidates timing, captions, and the production timeline. |
| **Regenerate `<segment>`** | Replaces one section while preserving other segment records, then invalidates all downstream timing/caption/timeline authority. |
| **Generate subtitle timing** | Aligns approved text to verified audio, writes phrase/word timing and rich formatted cues, and invalidates subtitle exports and the timeline. |
| **Export subtitles** | Writes rich JSON, `subtitles.srt`, and `subtitles.vtt` from the same cues, registers them as current, and invalidates the timeline. |
| **Generate production timeline** | Reconciles current approved editorial inputs, measured audio, and captions into the versioned canonical clock. |

The current button order is:

```text
Generate narration
        -> Generate subtitle timing
        -> Export subtitles
        -> Generate production timeline
        -> Ready for render-package preparation
```

Active files live under `artifacts/narration/` (`active.json`, segment WAVs, `speech-timing.json`, `subtitles.json`, `subtitles.srt`, and `subtitles.vtt`). The canonical clock lives at `artifacts/production-timeline/active.json`, with inspectable history under `artifacts/production-timeline/versions/`. The project manifest advertises only current artifacts.

Measured narration duration is authoritative for the production clock. Storyboard `startSeconds` and `endSeconds` preserve editorial order and provide positive relative weights when spoken time is allocated across linked scenes; they are not renderer timestamps. The renderer consumes canonical scene and cue spans from the current production timeline instead of independently using storyboard seconds.

The stage value `ready-for-render` means that narration, timing, caption exports, and the canonical production timeline are current. A separate current `video-render-package.v1` import and approval is still required before the wired local renderer can start.

Regeneration, retiming, re-export, and changed approvals invalidate their dependent artifacts even when historical files remain on disk. Follow the displayed recommended next action; never infer currentness from file existence. Legacy `local-tts` or `mock-tts` projects recover by selecting a verified `kokoro-local` runtime and regenerating audio. Legacy storyboards must be migrated to schema 3 with `scriptSectionIds`, structured `visualRequirement` values, and a fresh approval.

## Visual Materialization Workflow

Every approved storyboard scene has one stable visual requirement identity. Author `generated-graphic` for a structured local composition, `supplied-image` for image intent before selecting a file, `source-capture` for source-derived frozen media, `approved-asset` for a known registry asset, `footage-placeholder` when replacement media is still required, or `typography-only` for an explicit text composition. Keep `visualDescription` as creative direction; neither readiness nor rendering infers fulfillment from its words.

Fulfill each requirement through the public visual-materialization operations:

- `record-composition` stores a structured `typography | layout | diagram | chart | timeline | map` declaration and its meaningful hash. Include source/attribution references, review-warning references, and any assumptions in the entry context.
- `resolve-candidate` accepts a contained project file or an allowed supplied local/temporary file. It inspects the bytes, computes SHA-256 and byte size, freezes supported media at `assets/media/<sha256>.<extension>`, records exact scene/requirement usage in `assets/asset-registry.json`, and activates the matching ledger entry together. A URL alone is source metadata, never renderable media.
- `record-unresolved` and `record-failure` keep incomplete work visible. They do not satisfy renderer preflight.
- `read-state` and `validate` expose structured readiness and recovery without leaking machine-absolute storage paths.

The active ledger is `artifacts/visual-materialization/active.json`; inspectable versions live under `artifacts/visual-materialization/versions/`. The project manifest registers the active ledger and asset registry. Repeating an identical meaningful operation is idempotent, while failed validation or activation preserves the previous valid current state.

Readiness is bound to the exact storyboard version/hash and current approval, complete scene/requirement coverage, registry usage and content hashes, current frozen file bytes, and composition declaration hashes. Recover as follows:

- Changed storyboard, requirement, or approval: complete the reported editorial reapprovals, then use **Review visual assignments** to carry forward only reviewed, unchanged, verified requirements. Changed/new requirements remain unresolved. If historical evidence is missing, explicitly reset current coverage to unresolved; history is preserved.
- Missing or changed frozen bytes: restore the registered content or resolve the requirement with newly inspected media; do not edit stored hashes by hand.
- Incomplete, malformed, unresolved, or failed ledger entry: use the reported scene/requirement recovery action and rerun validation.
- Rights or attribution uncertainty: keep the warning visible for operator review. A `rights-warning` is non-blocking when the required bytes/declaration are otherwise current, and it never claims that use is legal, illegal, licensed, or fair use.

Renderer preflight and the implemented render-package lifecycle consume this ledger and the canonical production timeline: the timeline remains the only clock, while materialization supplies portable asset/content-hash or composition/declaration-hash identity. Packages must bind those exact identities rather than reconstructing intent from prose, remote URLs, evidence prefixes, or machine-local paths. Default production startup constructs the local renderer; missing package or tool prerequisites remain typed, actionable workflow state.

### Attach scene images

On **Storyboard**, select the scene under **Scene images**. For a graphic scene, choose **Change visual to image**, edit/review the brief, then explicitly **Save image intent**. This changes the shared editorial bundle version: review and reapprove Research Brief, Script and Storyboard as reported, even where Research/Script content did not change. Regenerate narration/timing when their current-input checks require it. On an already-materialized project, review visual assignments after reapproval before attaching the changed scene's image.

Once approval is current, choose a static PNG, JPEG or WebP, inspect its local preview, enter rights/attribution, select **Fit** (contain the whole image) or **Fill** (center crop), then explicitly attach. **Replace** changes fulfillment within the approved brief; edit the brief separately when intent changes. Saved assignment and unsaved framing previews are labeled separately. Refresh/reopen reconstructs saved state from verified bytes. Upload alone does not establish rights approval.

Cancel before saving leaves intent unchanged; cancel after saving leaves the visible edited storyboard requiring review. Cancelling file selection or a failed upload preserves the previous assignment. A successful editorial save is retained if later attachment fails. Framing is per scene, so the same image can be reused with different Fit/Fill choices. Replacement or framing changes stale downstream packages; create a fresh Render request, author externally, import, review/approve, then render. Existing packages and outputs remain available.

Defaults are **20 MiB encoded**, **40 million decoded pixels**, **16384 pixels per dimension**, and **one frame**. Full decoding verifies original bytes and EXIF orientation. Animated PNG/WebP, GIF, SVG and video are rejected. Images need no provider credentials or additional service. Install with Node >=22 and `npm ci` including optional native dependencies; decoder failures direct you to `npm rebuild sharp` and a restart. See [image setup, configuration, recovery and retention](docs/render-package.md#scene-image-intake-and-package-consumption).

The Sources action **Record screenshot metadata** records evidence metadata only; it uploads no screenshot bytes and assigns no final-video image. Actual source screenshot upload has its own future delivery. Video intake is also future scope: muted footage may accompany narration, while audible footage must own a separate canonical interval with narration resuming afterward. Timeline/caption offsets, audio sequencing, codecs and clip boundaries belong to that delivery; this image workflow exposes no clip audio controls.

## Render Package And Final Rendering

Storyboard prose is not itself a finished video composition. A scene such as "show an animated Atlas map" still needs creative interpretation, asset resolution, HTML/CSS/JavaScript composition, and animation. The intended seam is a versioned render package authored by a Codex video skill and then executed deterministically by the application.

A package resembles:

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

`manifest.json` binds the package to exact approved input hashes and declares its entrypoint, dimensions, frame rate, duration, audio tracks, caption source, local asset members, rights/attribution records, validation results, and generator/skill version. The package receives its own approval and becomes stale when relevant storyboard, narration, timing, or asset inputs change.

The repo-versioned [`video-render-package`](.codex/skills/video-render-package/SKILL.md) skill owns package authoring. Invoke it from Codex with the canonical project-local request, for example:

```text
Use $video-render-package with
Projects/<project>/agent-handoff/tasks/<task-id>/request.json
```

The skill follows this boundary:

1. Validate the request and read its exact declared upstream artifacts.
2. Bind the current storyboard approval, production timeline, narration, captions, visual-materialization ledger, and asset-registry identities.
3. Use the installed HyperFrames and media skills to author the creative composition without replacing approved narration or editorial inputs.
4. Stage and validate the candidate with HyperFrames lint, runtime validation, layout inspection, motion proof when needed, and representative snapshots.
5. Seal every render-relevant local file into `manifest.json` with byte size/content hashes and a canonical semantic package hash.
6. Return only the request-declared candidate outputs. The application owns import, status/result publication, activation, approval, final rendering, and output promotion.

An unchanged rerun is idempotent; a meaningful creative change becomes a clear successor version. Missing or stale upstream inputs, unresolved visual requirements that cannot be materialized, remote-only media, or failed package validation preserve the previous candidate and return exact recovery evidence. See [the render-package contract and recovery guide](docs/render-package.md) for the consumer lifecycle.

Prepared graphics have a production-backed local command. Install Node >=22 and repository dependencies (`npm ci`), then run from this repository:

```bash
npm run render-package:visuals -- \
  --project /absolute/path/to/project \
  --request agent-handoff/tasks/TASK-ID/request.json \
  --operation inspect
```

Use the actual registered request path. To fulfill one authorized pending typography/generated graphic, use `--operation record-composition --declaration producer-work/TASK-ID/scene.json`, containing `sceneId`, `requirementId` and a `declaration`. Inspect again after recording and bind the refreshed six identities before sealing. The command supports mounted/outside-repository roots with readable inputs and writable recording paths, requires no backend/provider/network, and returns JSON success or exact recovery issues. It rejects unsafe/symlinked paths, stale scope, replacements and conflicting producer writes. Missing Node/tsx/command/project setup has explicit diagnostics. The application owns import, approval and rendering. Legacy timeline-only tasks need explicit preparation and a new request; their history is retained. See [command setup, declaration shape, lock recovery and identity rules](docs/render-package.md#prepared-graphics-and-local-producer-command).

The [optional prepared-graphics browser smoke](docs/render-package.md#local-render-runtime-setup)
checks first-run and legacy recovery through real producer processes, browser
snapshots, finalization and selected-task import in disposable projects. It
retains review evidence under `/tmp`, using disclosed synthetic source/speech
fixtures and leaving operator projects untouched.

The skill may run a short sample render as authoring evidence, but it does not promote an operator-facing final video. Production **Start render** remains a deterministic application action against the separately approved package.

Once an approved package exists, the frontend **Start render** action:

1. Check package approval/staleness, assets, narration/captions, HyperFrames, Chrome, FFmpeg/FFprobe, and disk space.
2. Create an isolated durable render attempt.
3. Execute the frozen package without further AI involvement.
4. Mix real narration and optional music/SFX, render captions, and write a temporary MP4.
5. Inspect video/audio streams and duration before promoting the output.
6. Preserve logs, failed attempts, and previous successful outputs across backend restarts.

## Production Pipeline Status

The production workflow now includes the canonical timeline, visual
materialization, immutable render-package lifecycle and producer skill, local
HyperFrames execution, operator package controls, automated quality checks,
representative-frame baselines, and exact human publish decisions. See
[Production Workflow and Quality Review](docs/production-workflow-quality.md).

The editorial `video-script` handoff integration is intentionally optional/deferred because the current manual skill invocation and JSON import already work. It becomes valuable when repeated projects need stable request files, automatic result discovery/import, provenance, and rerun recovery.

## Requirements

- Node.js 22 or newer
- npm
- For real local rendering:
  - HyperFrames CLI/runtime availability
  - FFmpeg and FFprobe
  - Browser/Chrome support as required by HyperFrames
  - Enough local disk space for render attempts
- For production local narration:
  - uv with the pinned CPython/runtime from `runtime/narration/uv.lock`
  - Kokoro v1.0 int8 model and `af_heart` voice files in the documented cache
  - pinned faster-whisper tiny.en alignment model
  - FFprobe on `PATH`
  - optional language tooling only for languages added beyond the supported English baseline

`npm install` does not install media models or the Python runtime. Follow [`docs/narration-runtime.md`](docs/narration-runtime.md), then run `npm run verify:narration-runtime` before generating production audio.

The test suite uses deterministic fake boundaries where appropriate, so not every external render dependency is required to run tests.

For clean-machine renderer setup, tool diagnostics, the opt-in technical smoke,
disk requirements, and interrupted-attempt recovery, follow
[`docs/render-package.md`](docs/render-package.md#local-render-runtime-setup).
For operator steps, quality thresholds, the representative sample, baselines,
and warning/rollback semantics, follow
[`docs/production-workflow-quality.md`](docs/production-workflow-quality.md).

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

### Scriptable Render-Package Lifecycle

Library callers can import `runRenderPackageCommand` from the package root and
inject `RenderPackageServiceDependencies`. The command supports
`validate-candidate`, `import-candidate`, `read-state`, `read-version`,
`check-readiness`, `read-approval-metadata`, and `resolve-execution-input`.
Every operation returns structured lifecycle results without exposing the
private active-pointer or immutable-version file layout.

```ts
import { runRenderPackageCommand } from "video-creator";

const result = await runRenderPackageCommand({
  command: "check-readiness",
  dependencies,
  projectId
});
```

This is an injected command boundary rather than a process-argument CLI.
Default startup and the local shell use these same production boundaries.

The pinned 24.8-second production proof can be run through the public workflow
with `npm run sample:production`. Its opt-in real render and quality gate is
`npm run test:sample:production`; it requires the local rendering prerequisites
listed above.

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
  narration/       Playable narration, media verification, speech timing, captions, and stage state
  providers/       Provider selection and validation boundaries
  render/          Storyboard renderer preflight, attempts, logs, outputs
  render-package/  Immutable package validation, lifecycle, and execution input
  schemas/         Manifest schemas and serialization
  shared/          Frontend/backend route contracts
  sources/         Source discovery/capture state
  timeline/        Canonical production clock, allocation, validation, and persistence
  workspace/       Project workspace and manifest service
.codex/skills/
  video-render-package/  Codex producer for frozen HyperFrames render packages
```

## Important Boundaries

- The app validates and stores imported AI artifacts; it does not yet provide a complete in-app AI research/script/storyboard generation experience.
- The asset registry records rights metadata and warnings, but it does not make copyright or fair-use decisions.
- `kokoro-local` is the production narration provider; `mock-tts` is development-only and `local-tts` exists only to diagnose legacy metadata.
- The intended final render is initiated through the frontend and executed locally by the backend, while Codex skills author the creative render package beforehand.
- The application validates, versions, imports, approves, deterministically executes, and quality-assesses render packages. The repo-versioned `video-render-package` skill owns external creative authoring; the Render tab owns operator-controlled import through review.
- Publishing is not implemented: no YouTube upload, thumbnails, scheduling, analytics, or public distribution.
- There is no full video editor or advanced timeline editing UI.

## Improvement Opportunities

These are possible next investments, not currently implemented features:

- Connect the existing editorial handoff contracts to an optional in-app agent workflow, while retaining manual JSON import and explicit external-agent boundaries.
- Add publishing/export integrations for thumbnails, platform upload, scheduling, and delivery history after publish-candidate acceptance.
- Add a visual timeline/composition editor for operator adjustments without weakening immutable package approval and successor history.
- Expand real production fixtures beyond the single 24.8-second sample to cover longer videos, additional aspect ratios, denser captions, and more media combinations.
- Add optional music and sound-effects authoring only after preserving narration intelligibility, deterministic timing, attribution, and loudness policy.
- Improve operator comparison tools for baseline successors, including side-by-side or visual-diff review of changed representative frames.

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

Run the opt-in real representative production proof:

```bash
npm run test:sample:production
```

The tests are organized by OpenSpec slice under `tests/`, matching the project roadmap and archived change history.

## Implementation Approach

Video Creator is built as a sequence of OpenSpec slices. Each slice adds a focused vertical capability, tests it with Vitest, and archives an `ARCHITECTURE.md` note under `openspec/changes/archive/`.

This keeps the workflow contracts explicit: project files, service boundaries, command entry points, backend routes, frontend DTOs, and recovery behavior are all designed to stay inspectable and testable.
