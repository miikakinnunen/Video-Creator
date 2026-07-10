# Architecture: Surface Artifact Review Shell

## What This Slice Built

The local browser shell can now turn a valid imported artifact bundle into review screens for the Research Brief, Script, and Storyboard, including inline edits, approval state, and validation guidance. The same shell now treats an unavailable narration preview as expected workflow guidance instead of an API failure, while still rejecting narration changes that are not allowed to run.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/shared/shell-contracts.ts` | Defines the artifact, editable-field, approval, handoff, and narration-preview shapes shared by the backend and browser. It does not define the persisted artifact bundle. |
| `src/backend/workflow-summaries.ts` | Converts a validated artifact bundle and approval reads into the three review-tab summaries. It does not persist, validate, edit, or approve artifacts. |
| `src/backend/server.ts` | Composes artifact, readiness, metadata, and approval reads for the active-artifact route, and keeps readable narration preview states separate from blocked narration mutations. |
| `src/frontend/api-client.ts` | Calls the active-artifact, edit, approval, regeneration, and narration routes used by the review workflow; the slice relies on this existing client surface. |
| `src/frontend/App.tsx` | Consumes backend-supplied editable fields and approval summaries in the review tabs, and renders blocked narration preview issues in the Narration/Subtitles tab; the slice relies on these existing views rather than redesigning them. |
| `tests/12_surface-artifact-review-shell/` | Proves the backend response shape, all three browser review tabs, edit-coordinate forwarding, import feedback, approval controls, and readable blocked narration previews. |
| `planning/issues/2026-07-08-handoff-workflow-issues.md` | Records the agent-task creation, discovery, result-import, and canonical request work intentionally deferred from this slice. |

## How It Fits Together

    browser tab -> GET /artifacts/active
                -> load and validate active artifact bundle
                -> read readiness, approval metadata, and approvals
                -> createShellArtifactReviewSummaries(...)
                   + createShellApprovalSummaries(...)
                -> { artifacts, approvals, handoffs: [] }
                -> existing tab editors and approval controls

The browser sends edits back using the `stageId`, `path`, `kind`, and `value` supplied by this response. Narration preview follows a parallel read path: `GET /narration/preview` returns either ready rows or a blocked payload with HTTP 200 so the tab can show recovery guidance.

If the artifact service is unavailable, the route returns HTTP 501; missing or invalid active artifacts remain structured `not-found` or `invalid` results for the caller to handle. Blocked narration mutations still return HTTP 409, so callers cannot mistake a refused generate, timing, or export operation for a successful read.

## Entry Points

- `src/backend/server.ts :: createLocalShellServer` — start here for the active-artifact composition and the different read-versus-mutation narration status behavior.
- `src/backend/workflow-summaries.ts :: createShellArtifactReviewSummaries` — start here for stage summaries, editable paths, metadata, and validation issue mapping.
- `src/frontend/App.tsx :: ArtifactTab` — start here to see how the browser renders and submits the backend-provided review model.

## Key Decisions in Plain Language

- **What:** The shell adapts the durable artifact bundle into a browser-facing read model. **Why:** The stored JSON remains the domain and downstream-service contract instead of becoming coupled to the UI.
- **What:** Editable field coordinates come from the backend and the browser submits them unchanged. **Why:** Research summaries, script sections, and storyboard fields continue to use paths already accepted by the artifact service.
- **What:** Approval is offered only when the artifact bundle is ready and the stage does not already have a current approval. **Why:** The browser should not offer an approval action that the workflow cannot meaningfully record.
- **What:** The manual workflow returns `handoffs: []`; this is a documented divergence from the original missing/pending handoff-summary design. **Why:** Manual `video-script` imports do not create an agent task, and task-backed workflow support belongs to a later slice.
- **What:** Expected blocked narration preview reads return HTTP 200, while blocked narration mutations keep HTTP 409. **Why:** Missing preview data is displayable workflow state, but a refused operation is still an operation failure.

## What This Slice Does NOT Own

- Does not change the artifact-set schema, `active.json` persistence, or artifact validation rules.
- Does not generate Research Brief, Script, or Storyboard content inside the app; manual JSON import remains the supported workflow.
- Does not create, discover, monitor, or import agent handoff tasks — that belongs to the future `wire-agent-handoff-local-shell` slice.
- Does not redesign the shell or add new providers, credentials, binaries, or local tools.
- Does not bypass current Script approval before narration generation.

## How to Verify

    npm test -- tests/12_surface-artifact-review-shell/
    npm run build
