## Context

The editorial importer accepts a schema-3 artifact set. The storyboard already expresses image intent through `supplied-image`, and the default backend has a contained static-image intake service with version-bound approvals, coordinated media/registry/ledger updates, and explicit reconciliation for stale visual assignments. Render packages already consume any current registered scene image. This change wires generated files into those existing boundaries.

## Goals / Non-Goals

**Goals**

- One in-app import action for the storyboard and proposed images, with no file paths to enter and no per-image uploads.
- Preview the exact candidate bytes during storyboard review. The normal approval action authorizes attaching the included candidates.
- Reuse existing image validation, freshness, rights review, Fit/Fill, and render-package behavior.

**Non-goals**

- In-app agent execution, provider integration, a general agent task manager, or image generation at render time.
- Video intake, source-evidence upload, an asset library, and additional image layers per scene.

## Decisions

### 1. Publish one project-local result with a versioned companion manifest

**Import generated results** reads two fixed paths under the selected project:

- `artifacts/research-script-storyboard/generated-artifact-set.json`
- `artifacts/research-script-storyboard/generated-scene-images.json`

The artifact-set file uses the existing schema. The companion file follows this v1 contract (hashes are shortened here for readability):

```json
{
  "schemaVersion": 1,
  "projectId": "project-id",
  "artifactSetSha256": "<64 lowercase hexadecimal characters>",
  "images": [
    {
      "sceneId": "scene-4",
      "requirementId": "visual-scene-4",
      "path": "artifacts/research-script-storyboard/generated-scene-images/run-1/scene-4.png",
      "sha256": "<64 lowercase hexadecimal characters>",
      "fit": "cover",
      "provenance": {
        "kind": "ai-generated",
        "prompt": "Editorial illustration of a nearly empty train platform at dusk.",
        "tool": "image generation tool used for this image",
        "model": "optional model identifier when known"
      }
    }
  ]
}
```

Use SHA-256 over exact on-disk bytes. Require all shown fields except `tool` and `model`. Require nonempty prompt, `fit` of `contain` or `cover`, and at most one entry per scene/requirement pair. Each entry must match exactly one `supplied-image` requirement in the companion artifact set. The path is relative to the project root and must stay beneath the generated image directory after containment checks. An empty `images` array represents an intentional editorial-only result. A missing manifest returns recovery for the generated-result action, with pasted JSON available for older skill output.

`video-script-with-images` writes the artifact set and image files first, uses a new run directory for changed image bytes, then publishes the manifest atomically as its last step. The app computes the hashes independently. If it reads files during publication and observes inconsistent identity, it asks the operator to finish or rerun generation and retry import. A companion manifest keeps binary delivery and generation metadata outside the schema-3 editorial content.

### 2. Accept and freeze pending candidates before exposing them

Validate the project, complete artifact set, manifest, mappings, hashes and all declared images before changing active editorial state. Reuse production static-image decoding and limits, add bounded manifest/batch input appropriate for a local project, and reject traversal, symbolic links, absolute paths and remote media. Read and verify bounded bytes as the server stages app-owned immutable copies, so later overwrites of skill output cannot change the approved preview or attachment.

Use the normal editorial importer for validated content and bind the app-owned result receipt to the returned active artifact-set version and hash. Coordinate publishing the receipt with the editorial import under existing project mutation conventions. Use a recoverable checkpoint if persistence needs separate commits. Concurrent editorial mutations must never bind pending images to a different version. Failed validation preserves the prior active bundle and visible image state. A persistence interruption must preserve or recover a consistent state with a retry path, and must never expose an unbound candidate as current. Exact repeated imports are idempotent.

Serve pending previews by project-scoped opaque identity, using the inspected MIME, current result identity and the existing Fit/Fill presentation semantics. Keep provenance on the durable candidate and link it to the resulting generated asset assignment. Display the AI-generated origin in scene review and preserve useful attribution and existing rights warnings through the registry. Generation does not establish licensing or asset approval.

### 3. Capture confirmation in the storyboard approval flow

Show pending previews in **Storyboard → Scene images** and make them accessible from storyboard review. Include proposed candidates by default and let the operator skip any before confirming. The approval request carries the result identity and included candidate IDs. Validate those against the current imported snapshot before approval. After approval succeeds, persist authorization for that exact result, candidate selection, and approval identity. An already-current storyboard can confirm a newly imported image set through the same review surface using existing current approval authority. Import, page load and a pre-existing approval alone do not authorize a new set.

Automatically apply confirmed images to still-unresolved eligible requirements via the production scene-image service with fresh expected storyboard, registry, ledger and prior-fulfillment identities. Serialize or re-read state between scene updates. If there is a stale ledger, resume following the existing explicit visual reconciliation. Reconciliation carries forward verified assignments first, and the automatic path preserves any carried-forward or manually attached image, including a manual Fit/Fill choice. An operator can explicitly replace an existing image via the manual workflow.

Keep editorial approval and attachment outcomes distinct. A failure in one attachment leaves successful siblings and editorial approval inspectable. Provide an explicit retry of remaining confirmed eligible images, including after reload or restart. Revalidate authorization, sealed bytes and current assignment at every attempt. If the artifact version or confirming approval changes, old authorization stops and the UI directs the operator to generate/import current results or attach manually. Retry and reads cannot trigger unsolicited replacement or reconciliation. Refresh editorial, visual and dashboard state through the existing mutation refresh path.

### 4. Use the existing render handoff

Activation yields an ordinary registered image assignment and per-scene presentation. Package preparation, `sceneImageUses`, the producer's exact-byte copy, canonical timing and separate package approval already consume these records. Verify the complete path with real decoded video frames. If attachment is unresolved, use the existing render blocker and link it to scene-level recovery.

### 5. Coordinate the companion skill outside this repository

The producer for generated results is `video-script-with-images`. In the local skills checkout its entry is `~/project-skills/.claude/skills/video-script-with-images/SKILL.md`, and its manifest instructions and example are in `references/scene-image-handoff.md` within that skill folder. Decision 1 defines the app's input contract. Use the skill's handoff reference to check producer compatibility and its real output to verify integration. The original `video-script` supplies editorial-only output through the existing import flow.

After drafting scene briefs, `video-script-with-images` presents one review of proposed images by scene, with what the scene says, the intended depiction and why it fits. The operator can select all or some, revise briefs, or skip all. The skill generates only selected images and emits their exact assignments, with `supplied-image` chosen for successfully generated images. If generation is unavailable or fails, the skill reports the missing capability or failure and finishes the editorial result using an appropriate existing visual intent, or leaves explicit manual image intent when the operator wants to supply a file. The app needs the existing local decoder and workspace access. Publish the exact handoff example in the repo docs and verify an output from `video-script-with-images` against it before declaring integration complete.

## Risks / Trade-offs

- **Partial or changed generator output.** Validate every declared file and freeze inspected bytes before publication. Report the exact scene or file when the operator needs to recover.
- **Edits, approvals or manual uploads race with attachment.** Use current identity guards and treat a newer scene assignment as authoritative. Keep retry scoped to confirmed unresolved candidates.
- **More visible items at storyboard review.** Reuse the current scene image panel and approval surface. Extend the existing Open Design artifacts and validate desktop and narrow-width paths before React translation.

## Migration Plan

Deploy the backend and client together, then use `video-script-with-images` for the generated-result import workflow. Older projects and pasted JSON keep their current path. A legacy app can still use the schema-3 artifact set and existing manual attachment. Preserve any activated assets, ledger history and packages during rollback.

## Open Questions

No product decision blocks implementation. Select concrete manifest and batch size limits in the first phase using the existing image limits and representative storyboard sizes. Document both the chosen limits and recovery.
