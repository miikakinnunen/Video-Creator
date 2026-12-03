# Architecture: Import Generated Storyboard Images

## What This Slice Built

**Import generated results** loads an editorial bundle and its proposed scene images from the current project in one action. The operator can preview the images, choose which to keep, and confirm the selection in Storyboard review. Confirmed images fill unresolved scene requirements through the existing image intake service, so they reach render packages as ordinary scene images without individual uploads.

## Module Map

Paths are relative to the repository root.

| File | Responsibility |
|---|---|
| `src/artifacts/generated-result-contract.ts` | Defines the producer's fixed paths, v1 manifest, provenance, and input limits. |
| `src/artifacts/generated-result-validation.ts` | Checks the editorial bundle, scene mappings, file containment, hashes, and static image decoding before import. |
| `src/artifacts/generated-result-service.ts` | Stages exact image bytes, publishes and recovers version-bound receipts, and serves verified previews. |
| `src/artifacts/research-script-storyboard-artifact-service.ts` | Coordinates receipt preparation and commit with normal editorial publication under the project lease. |
| `src/artifacts/generated-image-confirmation-service.ts` | Saves and reads the confirmed selection against the current result, editorial version, and storyboard approval. |
| `src/filesystem/read-bounded-project-file.ts` | Reads contained project files with a byte limit. |
| `src/filesystem/atomic-project-file.ts` | Writes contained project files with atomic replacement. |
| `src/visual-materialization/generated-image-attachment-service.ts` | Applies or retries confirmed candidates and resumes after explicit reconciliation through production image intake. |
| `src/visual-materialization/media-candidate-store.ts` | Accepts staged image bytes through the existing intake path. |
| `src/backend/start.ts` | Wires the generated result, confirmation, and attachment services into default startup. |
| `src/backend/server.ts` | Mounts generated-result routes and coordinates selection confirmation and attachment with storyboard approval. |
| `src/backend/generated-result-routes.ts` | Handles import, current result, preview, confirmation lookup, and retry requests. |
| `src/backend/scene-image-routes.ts` | Resumes confirmed attachment after successful visual reconciliation and returns its outcome. |
| `src/backend/workflow-summaries.ts` | Exposes the current storyboard approval ID for explicit confirmation against an existing approval. |
| `src/shared/generated-result-contracts.ts` | Defines request and response types, route builders, and response validation. |
| `src/shared/shell-contracts.ts` | Carries generated selection and the current approval ID through the shell's approval contract. |
| `src/shared/scene-image-contracts.ts` | Carries the attachment outcome alongside a reconciliation result. |
| `src/shared/index.ts` | Exports the generated-result contracts. |
| `src/frontend/api-client.ts` | Sends typed generated-result requests and validates responses for the active project and result. |
| `src/frontend/App.tsx` | Places import and review in the editorial workflow and refreshes the shell after mutations. |
| `src/frontend/generated-storyboard-review.tsx` | Presents candidate previews, inclusion, confirmation, and retry, scoped to the current review. |
| `src/frontend/scene-image-state.ts` | Loads generated results and saved confirmation alongside current scene assignments. |
| `src/frontend/scene-image-intent-panel.tsx` | Places generated review beside the existing manual scene-image controls. |
| `src/frontend/scene-image-reconciliation-panel.tsx` | Passes the attachment outcome back to generated review after explicit reconciliation. |
| `src/frontend/styles.css` | Styles the generated import and review controls at desktop and narrow widths. |
| `README.md` | Describes setup and how to choose an editorial producer. |
| `docs/editorial-artifacts.md` | Documents the producer handoff, first-use workflow, and scene-specific recovery. |

The focused suite contains the [handoff fixture](../../../../tests/36_import-generated-storyboard-images/fixtures/generated-handoff.ts) and covers [validation](../../../../tests/36_import-generated-storyboard-images/validation.test.ts), [publication and recovery](../../../../tests/36_import-generated-storyboard-images/publication.test.ts), [default HTTP and attachment](../../../../tests/36_import-generated-storyboard-images/default-generated-http.test.ts), and [storyboard review](../../../../tests/36_import-generated-storyboard-images/generated-review-ui.test.tsx). The [browser evidence](design-evidence/generated-storyboard-images-browser-evidence.md) records the prototype checks, and [Phase 2](evidence/phase-2.md#task-25) records the production browser checks.

## How It Fits Together

The external producer writes `generated-artifact-set.json` and the selected images under `artifacts/research-script-storyboard/`, then atomically publishes `generated-scene-images.json`. The app checks the manifest, exact file hashes, and image-to-scene mappings, then stages the inspected bytes and publishes a receipt tied to the active editorial version. Storyboard review previews those staged bytes and includes candidates by default. The operator can skip candidates before approving or explicitly confirming against an existing current approval. The app saves the selection and attaches eligible images using the existing scene-image intake, which records their assets and Fit/Fill settings. Package authoring freezes the registered bytes and renders them at the timeline's canonical scene times after separate package approval.

Missing or invalid inputs return typed import issues and leave active editorial and visual state intact. An interrupted publication can return a retryable conflict, and preview or confirmation against a stale result is refused. Attachment reports per-scene failures separately from saved approval, waits for explicit reconciliation when needed, and lets the operator retry unresolved selections while their confirmation is current.

## Entry Points

- `src/artifacts/generated-result-service.ts` · `createGeneratedResultService` for import, receipt publication, and preview reads.
- `src/backend/server.ts` · `POST /api/projects/:projectId/approvals` for the transition from storyboard approval to saved selection and attachment.
- `src/visual-materialization/generated-image-attachment-service.ts` · `createGeneratedImageAttachmentService` for applying, retrying, and resuming attachment.

## Key Decisions in Plain Language

- **Publish the manifest last.** The schema-1 manifest binds exact SHA-256 digests to the existing schema-3 editorial bundle and image files, so import can detect incomplete or changed output. An empty image list is a valid editorial-only result.
- **Stage inspected bytes before publication.** Preview and attachment use the app's saved copy, so rerunning generation cannot change the image under review. An identical import reuses its result, while a changed manifest can produce a new result on the same editorial version.
- **Confirm a specific selection.** Saved confirmation ties the candidate IDs to the result, editorial version, and storyboard approval. A new result on an already-approved storyboard still requires explicit confirmation.
- **Fill unresolved requirements through existing intake.** Attachment preserves manual or reconciled assignments and their framing, keeps the normal rights review, and produces the same scene-image records the renderer already consumes.

## Ownership Boundaries

- The external `video-script-with-images` skill owns scene proposals, generation, and publication of the handoff files. The app starts at import. [Producer instructions](../../../../docs/editorial-artifacts.md#generated-storyboard-image-handoff-v1)
- The existing scene-image and asset workflows own manual replacement, Fit/Fill edits, reconciliation, and rights review. Each scene still uses the existing single-image assignment.
- The existing render-package workflow owns package authoring, package approval, and rendering. General agent task management, video intake, and source screenshot byte intake retain their recorded owners. [Integration audit](evidence/phase-3.md#whole-change-public-surface-and-integration-audit)

## How to Verify

```sh
npm test -- tests/36_import-generated-storyboard-images --maxWorkers=2
```

For the full producer-to-video check, see the retained [companion import proof](evidence/phase-3.md#task-31) and [render proof](evidence/phase-3.md#task-32). The render proof checks exact package member bytes and decoded frames containing both the generated image and a regular composition graphic.
