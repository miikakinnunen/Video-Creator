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
- Generate deterministic local narration metadata with the `local-tts` provider.
- Generate subtitle timing and export `.srt` and `.vtt` subtitle files.
- Validate render readiness, including storyboard state, approvals, assets, narration/subtitles, local tools, and warnings.
- Start isolated render attempts through a renderer boundary, preserve logs, and discover successful outputs.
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

## Intended Workflow After Sources

After sources are discovered, captured, and approved in the Sources tab, the next intended step is AI-assisted content generation. The project was designed so Codex or Claude-style agent skills can read the approved source material and produce the core editorial artifacts, while the app validates and stores those artifacts as inspectable project files.

The intended flow is:

1. Use the Sources tab to discover or add URLs, capture readable source content, resolve source issues, and approve the current source set.
2. Generate a research/script/storyboard artifact set from those source materials. This may be done by Codex, Claude, or a manual JSON-producing workflow.
3. Import the generated artifact set into the project.
4. Review and approve the Research Brief, Script, and Storyboard stages.
5. Generate narration and subtitles from the approved script.
6. Run render preflight and render the approved storyboard locally.

The handoff layer has task kinds for `research-brief`, `script`, `storyboard`, and `source-claims-map`, but the artifact service ultimately expects one complete JSON bundle containing all four logical artifacts together. The local shell currently validates/imports that bundle; it does not yet provide a fully automated in-app "run Codex/Claude now" flow.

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
  "schemaVersion": 1,
  "projectId": "path-of-exile-2-return-of-the-ancients-content",
  "researchBrief": {
    "metadata": {
      "artifactId": "research-brief",
      "kind": "research_brief",
      "schemaVersion": 1,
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
      "schemaVersion": 1,
      "title": "Explainer Script",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "sections": [
      { "kind": "hook", "text": "Opening narration.", "claimIds": ["claim-1"] },
      { "kind": "context", "text": "Background and setup.", "claimIds": ["claim-1"] },
      { "kind": "timeline", "text": "What happened and when.", "claimIds": ["claim-2"] },
      { "kind": "why_it_matters", "text": "Why the story matters.", "claimIds": ["claim-3"] },
      {
        "kind": "competing_interpretations",
        "text": "",
        "claimIds": [],
        "absenceReason": "Available sources did not identify a material competing interpretation."
      },
      { "kind": "grounded_conclusion", "text": "Careful source-grounded conclusion.", "claimIds": ["claim-2", "claim-3"] }
    ],
    "notes": []
  },
  "storyboard": {
    "metadata": {
      "artifactId": "storyboard",
      "kind": "storyboard",
      "schemaVersion": 1,
      "title": "Storyboard",
      "createdAt": "2026-07-08T00:00:00.000Z",
      "updatedAt": "2026-07-08T00:00:00.000Z"
    },
    "scenes": [
      {
        "sceneId": "scene-1",
        "order": 1,
        "startSeconds": 0,
        "endSeconds": 8,
        "visualDescription": "Visual direction for this moment.",
        "narration": "Narration aligned to this scene.",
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
      "schemaVersion": 1,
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
- Every `claimId` referenced by script sections must exist in `sourceClaimsMap.claims`.
- Important claims must have at least one `sourceRefs` entry.
- Each `sourceRef.sourceId` must match an existing source ID in the project source collection.
- Each source reference must include either `evidenceRef` or `excerpt`.
- `version` is optional on import; the artifact service adds version and hash metadata when the bundle is accepted.

## Requirements

- Node.js 22 or newer
- npm
- For real local rendering:
  - HyperFrames CLI/runtime availability
  - FFmpeg and FFprobe
  - Browser/Chrome support as required by HyperFrames
  - Enough local disk space for render attempts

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
- The default `local-tts` provider writes deterministic pseudo-audio metadata for local/offline development; production-quality TTS providers are future integrations.
- Rendering is local and depends on the configured toolchain. Missing tools are reported through preflight rather than hidden.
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
