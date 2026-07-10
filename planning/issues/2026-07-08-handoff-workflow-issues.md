# 2026-07-08 Handoff Workflow Issues

## Issue 1: Agent Handoff Is Not Wired Into The Local Shell Source-To-Artifact Workflow

**Change name:** wire-agent-handoff-local-shell

Status: Unsolved

Description:
The project has a completed `agent-skill-handoff` domain slice, but the current local frontend/backend shell does not expose an operator workflow for creating a handoff request after sources are fetched and approved. The user can fetch/capture sources in the Sources tab, but there is no visible "create handoff", "generate artifact instructions", or equivalent control that produces the project-local task packet intended for Codex/Claude.

The archived handoff architecture says the handoff layer can create task request/status/result files under `agent-handoff/tasks/<taskId>/`, import declared JSON/Markdown outputs, generate rerun instructions, and record recovery choices. It also explicitly says the slice does not invoke AI tools and does not build UI. The current shell only shows handoff summaries if they are already present, and its "Request regenerate" button calls the approval workflow rather than creating a handoff task.

Impact:
After source capture, operators are left to manually ask Codex/Claude to generate the importable artifact JSON. That works as a workaround, but it bypasses the intended project-local handoff protocol: no request file, no declared expected outputs, no task status, no rerun instructions, no transactional handoff result import, and no clear UI path from "approved sources" to "AI task packet ready".

Evidence:
- `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:5` says the slice built a project-local handoff layer for asking Codex/Claude to produce bounded work and importing resulting files safely.
- `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:20` documents the intended flow: `createAgentSkillHandoffService(deps)` -> `createTaskRequest(...)` -> `agent-handoff/tasks/<taskId>/{request,status,result}.json` -> `importTaskOutput(...)`.
- `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:46` says the slice does not implement Codex/Claude skills or invoke AI tools.
- `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:48` says the slice does not build UI.
- `src/backend/server.ts:63` has an optional `handoffs?: Partial<AgentSkillHandoffService>` dependency, but no observed route creates a handoff request from project sources.
- `src/frontend/App.tsx:946` renders handoff summaries inside `ApprovalControls`, but only if summaries are already in stage data.
- `src/frontend/App.tsx:954` renders `Request regenerate`, but `src/backend/server.ts:388` routes that to `/api/projects/:projectId/regenerate`.
- `src/backend/server.ts:395` handles regeneration through `dependencies.approvals.requestRegenerate(...)`, not the handoff service.
- `src/shared/shell-contracts.ts:781` describes `RequestRegenerationBody` as "asking an agent handoff to regenerate a stage", but the backend implementation currently records an approval regeneration request.

Solution proposal:
Implement a `wire-agent-handoff-local-shell` slice that connects the existing handoff domain service to the local operator workflow.

Suggested backend work:
- Construct `createAgentSkillHandoffService` in `src/backend/start.ts` with real workspace and file-reference dependencies.
- Inject the created service into `createLocalShellServer` as `handoffs`.
- Add route contracts in `src/shared/shell-contracts.ts` for creating handoff tasks, reading handoff status/result, generating rerun instructions, importing declared outputs, and recording recovery choices.
- Add backend routes in `src/backend/server.ts`, likely under `/api/projects/:projectId/handoffs/*`.
- Keep `/api/projects/:projectId/regenerate` behavior clear: either rename it as approval-only regeneration or have it create a handoff request when that is the desired operator action.

Suggested frontend work:
- Add a visible action after source readiness approval, such as "Create artifact handoff" or "Generate AI task instructions".
- Show the created request path, task status, expected outputs, and next action.
- Let the operator copy/open the request file path to send to Codex/Claude.
- After the agent writes output files, provide a UI action to import the declared output or import the final artifact set manually.
- Render graceful unavailable states if handoff dependencies are not injected.

Suggested tests:
- Backend route tests proving handoff create/read/import/rerun/recovery routes delegate to `AgentSkillHandoffService`.
- Frontend tests proving the Sources or Research Brief stage shows the handoff creation action after source readiness is approved.
- Startup wiring tests proving `createLocalShellServerDependencies` injects a handoff service.
- Smoke tests proving the UI no longer leaves operators with no next action after sources are captured and approved.

## Issue 2: Artifact Import From Handoff Is Stubbed In Local Startup

Status: Unsolved

Description:
The artifact import route accepts `source: "handoff"` with a `taskId`, and the artifact service has `importFromHandoff(...)`. However, local startup currently injects an artifact `handoffResultReader` that always returns `not-found`. This means handoff-backed artifact import exists as a type/service surface, but the local app cannot practically load a handoff result and import it into `artifacts/research-script-storyboard/active.json`.

Impact:
Even if a handoff task is manually created and an agent writes output files, the local app lacks the bridge that reads a handoff result and supplies the complete artifact set to `ResearchScriptStoryboardArtifactService`. Operators must use `source: "manual-json"` or another workaround instead of the intended handoff import path.

Evidence:
- `src/backend/server.ts:321` defines `POST /api/projects/:projectId/artifacts/import`.
- `src/backend/server.ts:324` branches on `request.body.source === "handoff" && request.body.taskId !== undefined`.
- `src/backend/server.ts:329` calls `dependencies.artifacts.importFromHandoff(...)`.
- `src/backend/start.ts:93` injects `handoffResultReader.readArtifactSet`.
- `src/backend/start.ts:94` returns `{ status: "not-found", taskId: "local-shell" }` for every artifact handoff read.
- `src/shared/shell-contracts.ts:737` defines `ImportArtifactRequestBody`.
- `src/shared/shell-contracts.ts:740` allows `source: "handoff" | "manual-json"`.
- `src/shared/shell-contracts.ts:743` includes an optional handoff `taskId`.

Solution proposal:
Build a real `ArtifactHandoffResultReader` adapter that reads the existing handoff service result for a task and resolves the expected structured JSON output into a complete `ResearchScriptStoryboardArtifactSet`.

Implementation notes:
- Start in `src/backend/start.ts`; replace the stubbed `handoffResultReader` with an adapter backed by `AgentSkillHandoffService`.
- Decide the canonical expected output for artifact generation. The most useful target is one structured JSON output containing the full `artifactSet`, not four independent active files.
- The adapter should read the handoff result, find the declared/imported structured JSON output for the artifact set, load/parse that file from the project workspace, and return `{ status: "read", artifactSet }`.
- Preserve structured `not-found` and `invalid` states for missing task, missing output, invalid JSON, and wrong output shape.
- Add tests in the artifact and local shell suites proving `source: "handoff"` imports the same artifact set shape accepted by `source: "manual-json"`.

Expected artifact JSON shape:

```json
{
  "schemaVersion": 1,
  "projectId": "project-id",
  "researchBrief": {
    "metadata": {
      "artifactId": "research-brief",
      "kind": "research_brief",
      "schemaVersion": 1,
      "title": "Research Brief",
      "createdAt": "ISO timestamp",
      "updatedAt": "ISO timestamp"
    },
    "topic": "Short topic name",
    "thesis": "Source-grounded framing statement",
    "summaries": [
      {
        "summaryId": "summary-1",
        "text": "Key source-grounded finding",
        "sourceRefs": [
          {
            "sourceId": "source-id-from-source-list",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note"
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
      "createdAt": "ISO timestamp",
      "updatedAt": "ISO timestamp"
    },
    "sections": [
      { "kind": "hook", "text": "Opening narration.", "claimIds": ["claim-1"] },
      { "kind": "context", "text": "Background and setup.", "claimIds": ["claim-2"] },
      { "kind": "timeline", "text": "What happened and when.", "claimIds": ["claim-3"] },
      { "kind": "why_it_matters", "text": "Why viewers should care.", "claimIds": ["claim-4"] },
      {
        "kind": "competing_interpretations",
        "text": "",
        "claimIds": [],
        "absenceReason": "Available sources did not identify a material competing interpretation."
      },
      { "kind": "grounded_conclusion", "text": "Careful conclusion.", "claimIds": ["claim-5"] }
    ],
    "notes": []
  },
  "storyboard": {
    "metadata": {
      "artifactId": "storyboard",
      "kind": "storyboard",
      "schemaVersion": 1,
      "title": "Storyboard",
      "createdAt": "ISO timestamp",
      "updatedAt": "ISO timestamp"
    },
    "scenes": [
      {
        "sceneId": "scene-1",
        "order": 1,
        "startSeconds": 0,
        "endSeconds": 10,
        "visualDescription": "Concrete renderable visual direction",
        "narration": "Narration aligned to this scene",
        "onScreenText": "Optional title or label",
        "sourceRefs": [
          {
            "sourceId": "source-id-from-source-list",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note"
          }
        ]
      }
    ]
  },
  "sourceClaimsMap": {
    "metadata": {
      "artifactId": "source-claims-map",
      "kind": "source_claims_map",
      "schemaVersion": 1,
      "title": "Source Claims Map",
      "createdAt": "ISO timestamp",
      "updatedAt": "ISO timestamp"
    },
    "claims": [
      {
        "claimId": "claim-1",
        "text": "Important claim made in the script",
        "important": true,
        "sourceRefs": [
          {
            "sourceId": "source-id-from-source-list",
            "evidenceRef": "sources/content/local-shell-1.md",
            "excerpt": "Short supporting excerpt or note"
          }
        ]
      }
    ]
  },
  "reviewFlags": [],
  "versionHistory": [],
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

Validation requirements to preserve:
- `script.sections` must contain `hook`, `context`, `timeline`, `why_it_matters`, `competing_interpretations`, and `grounded_conclusion`.
- Every script `claimId` must exist in `sourceClaimsMap.claims`.
- Important claims must include at least one `sourceRefs` entry.
- Each `sourceRef.sourceId` must exist in `sources/source-list.json`.
- Each source reference must include either `evidenceRef` or `excerpt`.
- Do not require input `version`; the artifact service adds version/hash metadata on accepted import.

## Issue 3: No Canonical Handoff Request Template For Generating The Importable Artifact Set

Status: Partially solved

Description:
The session clarified the desired AI task: after sources are approved, an agent should read `project.json`, `sources/source-list.json`, and `sources/content/*.md`, then produce one complete importable `artifactSet` JSON bundle. A draft skill/instruction file now exists in the repo as `artifact-creator-skill.md` and a copied/renamed variant appears as `video-script.md`, but the product has no canonical handoff request generator that embeds this guidance in the handoff request itself.

Impact:
Future agents or operators may generate inconsistent output: four separate files instead of one bundle, missing claim-source mappings, invalid script section names, unsupported source IDs, or ungrounded claims. This also makes it harder to use the handoff service safely because the request file may not contain enough task-specific quality guidance.

Evidence:
- `artifact-creator-skill.md` documents the intended skill instructions for producing the importable `artifactSet`.
- The active editor shows `video-script.md` with similar instructions and frontmatter `name: video-script`.
- The app expects one combined artifact bundle, based on `src/shared/shell-contracts.ts:737` and `src/backend/server.ts:321`.
- `REAMDE.md` now documents the "Intended Workflow After Sources" and a compact artifact set skeleton.
- The handoff architecture says task-family-specific schemas were left for later slices: `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:42`.
- The handoff architecture says it does not define full research brief, script, storyboard, or source-claims-map schemas: `openspec/changes/archive/2026-06-29-agent-skill-handoff/ARCHITECTURE.md:47`.

Solution proposal:
Turn the ad hoc artifact-creator guidance into a canonical handoff request template used by the local shell.

Suggested behavior:
- Create a handoff task kind or template specifically for `research-script-storyboard-artifact-set`.
- The request should instruct the agent to produce one structured JSON output containing `researchBrief`, `script`, `storyboard`, `sourceClaimsMap`, and `reviewFlags`.
- Expected inputs should include:
  - `project.json`
  - `sources/source-list.json`
  - `sources/content/*.md`
  - optional operator notes or editorial preferences
  - `REAMDE.md` or a concise embedded schema excerpt
- Expected output should be one structured JSON file, for example:
  - `agent-handoff/tasks/<taskId>/outputs/artifact-set.json`
  - `schemaId: "research-script-storyboard-artifact-set.v1"`
- Optional Markdown companions may be useful for human review, but the app import should rely on the structured JSON output.

Guidance that should be embedded in the generated request:
- Ask the operator for target audience, target length, tone, visual style, and editorial angle when missing.
- Default to an informed gaming audience, 5-10 minute factual explainer, neutral analytical tone, source-grounded visuals, and no fake certainty.
- Produce a synthesized research brief, not a list of source summaries.
- Ground every important script claim in `sourceClaimsMap`.
- Use review flags for unresolved concerns instead of hiding uncertainty.
- Keep storyboard scenes locally renderable with concrete visual direction and source references.
- Treat copyrighted/gameplay footage as rights-sensitive unless the source or operator explicitly clears it.

Suggested tests:
- Unit test a request factory/helper that creates the canonical expected inputs/outputs and instructions.
- Backend route test proving the UI action creates this canonical request from a project with approved sources.
- Frontend test proving the generated request path and expected output path are visible to the operator.
- Import test proving the produced `artifact-set.json` can be imported through the handoff path and then becomes `artifacts/research-script-storyboard/active.json`.
