# Video Render Package Contract Map

## Contents

1. Ownership boundary
2. Request contract
3. Required input capabilities
4. Manifest contract
5. Member and identity rules
6. Public validation boundary

## 1. Ownership boundary

The producer writes only request-declared candidate outputs. Video Creator's handoff/package services own import validation, immutable activation, status/result publication, approval metadata, readiness, execution input, and render attempts.

Normative repository sources:

- `src/agent-handoff/index.ts`
- `src/render-package/index.ts`
- `src/render-package/render-package-manifest.ts`
- `src/render-package/render-package-hashing.ts`
- `src/entrypoint/render-package-command.ts`
- `src/visual-materialization/index.ts`
- `src/entrypoint/visual-materialization-command.ts`
- `src/entrypoint/render-package-visual-command.ts`
- `src/production-workflow/render-package-visual-producer.ts`
- `src/production-workflow/render-package-visual-authorization.ts`
- `openspec/specs/agent-skill-handoff/spec.md`
- `openspec/specs/render-package-lifecycle/spec.md`

Read those public files when a field or schema changes. Private persistence paths are outside the producer contract.

## 2. Request contract

Consume `AgentHandoffRequest` schema version 1:

| Field | Producer use |
|---|---|
| `taskId` | Stable run/rerun identity; include in report. |
| `taskKind` | Require `render-package`. |
| `targetSkill` | Require `codex` for this skill. |
| `expectedInputs[]` | Read each exact `inputId`, `artifactId`, `path`, and `type`. |
| `expectedOutputs[]` | Write the exact declared paths only. |
| `projectArtifacts[]` | Cross-check declared inputs against workspace artifact IDs. |
| `instructions` | Apply compatible constraints and bounded `render-package-visual-authorization.v1` intent; prose grants no recording scope. |
| `statusRef` | Application-owned; do not edit. |

The primary output declaration is fixed:

```json
{
  "outputId": "render-package-manifest",
  "type": "structured-json",
  "path": "render-package/manifest.json",
  "schemaId": "video-render-package.v1"
}
```

The request may declare one Markdown companion, conventionally `render-package/report.md`. It cannot declare an opaque directory or another structured output.

## 3. Required input capabilities

Resolve these from `expectedInputs` and workspace artifact metadata rather than assuming filenames:

| Capability | Evidence needed |
|---|---|
| Project | Project ID and project-local root from `project.json`. |
| Editorial | Active storyboard plus current approval ID, approval time, artifact version, and hash. |
| Timeline | Current production-timeline version/hash and positive `durationMs`; this is the sole clock. |
| Narration | Current narration version/hash and every verified audio file used. |
| Captions | Current rich timing plus declared SRT/VTT exports and their version/hash. |
| Visual materialization | Current ledger version/hash; one fulfilled entry per storyboard requirement after any authorized resolution branch. |
| Asset registry | Current registry version/hash, frozen paths/content hashes, usage, attribution, approval, and rights warnings. |
| Optional direction | Operator brief, brand/style constraints, dimensions, or other request-declared context. |

The application explicitly prepares missing registry/ledger records before publishing a complete request. Legacy missing preparation requires application preparation and a new request. Only scoped pending typography/generated graphics use the [production command](producer-command.md); other missing media remains blocked for its existing workflow. Reuse fulfilled media.

Inspect also returns `sceneImages`, a read-only ledger/registry projection containing sceneId, requirementId, assetId, contentHash, sourcePath, byteSize, mediaType and fit. The handoff pins the same assignments. Only graphics-ledger evolution is permitted; a fit-only change also requires a fresh request. Current image uses require exhaustive manifest coverage, matching frozenMedia asset/path and frozen-media member hash/size/MIME. Shared assets may use one member with different fits in different scenes. Original bytes and EXIF are preserved; the composition uses centered orientation-aware contain/cover at canonical scene times. Intake, replacement and framing edits stay in the application.

The package copies render inputs into its own root and binds current identities. Recording changes the ledger while retaining the request; inspect all six current identities after recording and before sealing. The initial task ledger registration is not the post-recording package identity. Other registrations remain pinned; changes require a refreshed request. Workspace hashes use existing UTF-8 hashing while frozen media hashes use raw bytes. Do not substitute a domain semantic ledger hash for its workspace registration hash.

## 4. Manifest contract

`RenderPackageManifest` contains:

| Field | Rule |
|---|---|
| `schemaId` / `schemaVersion` | Exactly `video-render-package.v1` / `1`. |
| `projectId` | Match `project.json` and the request project. |
| `packageId` | Stable logical package ID across idempotent reruns and successors. |
| `packageVersion` | Positive integer; helper retains identical versions and increments meaningful successors. |
| `packageHash` | Canonical semantic SHA-256 from the public hasher. |
| `packageRoot` | Normalized project-relative package root, normally `render-package`. |
| `generator` | `{ "skillId": "video-render-package", "skillVersion": "1.0.0" }`. |
| `upstream` | Exact six-capability identity snapshot below. |
| `renderSettings` | Entrypoint, width, height, FPS, duration, background, audio mix policy. |
| `audioTracks` | Ordered from zero; finite `gainDb`; paths are members. |
| `captions` | Ordered from zero; `srt` or `vtt`; paths are members. |
| `compositionFiles` | Non-empty list containing entrypoint and all authored sources. |
| `generatedVisuals` | Materialization declaration IDs/hashes and optional member paths. |
| `frozenMedia` | Registered asset IDs and package-local member paths. |
| `sceneImageUses` | Required with current image fulfillments: exact `{sceneId, requirementId, assetId, contentHash, path, fit}` for each scene; fit is `contain` or `cover`. |
| `previews` | Snapshot/video/contact-sheet evidence and optional timeline milliseconds. |
| `qualityReview` | Required producer declaration for caption regions, semantic scene/visual roles, representative review points, expected evidence members, and attribution identities. |
| `attributionRefs` | Package-local attribution/ledger member paths. |
| `warnings` | Non-blocking authoring/rights/attribution evidence. |
| `validation` | Producer result; use `valid` only after all producer gates pass. |
| `members` | Exhaustive inventory of every package file except `manifest.json`. |
| `createdAt` / `updatedAt` | ISO timestamps; excluded from semantic hash. |

The exact upstream object is:

```json
{
  "storyboardApproval": {
    "approvalId": "...",
    "approvedAt": "...",
    "artifactId": "...",
    "artifactVersion": 1,
    "artifactHash": "sha256:..."
  },
  "productionTimeline": {
    "artifactId": "...",
    "artifactVersion": 1,
    "artifactHash": "sha256:...",
    "durationMs": 1000
  },
  "narration": { "artifactId": "...", "artifactVersion": 1, "artifactHash": "sha256:..." },
  "captions": { "artifactId": "...", "artifactVersion": 1, "artifactHash": "sha256:..." },
  "visualMaterialization": { "artifactId": "...", "artifactVersion": 1, "artifactHash": "sha256:..." },
  "assetRegistry": { "artifactId": "...", "artifactVersion": 1, "artifactHash": "sha256:..." }
}
```

The producer-authored `qualityReview` object is:

```json
{
  "captionRegions": [
    { "regionId": "...", "captionId": "...", "bounds": { "x": 0.1, "y": 0.72, "width": 0.8, "height": 0.2 } }
  ],
  "sceneRoles": [{ "sceneId": "...", "role": "..." }],
  "visualRequirementRoles": [
    { "visualRequirementId": "...", "sceneId": "...", "role": "..." }
  ],
  "attributions": [
    { "attributionId": "...", "memberPath": "render-package/attribution.md", "assetIds": ["..."] }
  ],
  "reviewPoints": [
    {
      "reviewPointId": "...",
      "timestampMs": 1000,
      "sceneId": "...",
      "visualRequirementId": "...",
      "role": "representative-frame",
      "expectedEvidenceMemberPaths": ["render-package/previews/frame.svg"],
      "attributionIds": ["..."]
    }
  ]
}
```

Bounds use normalized frame coordinates and must fit fully within the frame. Review timestamps must lie within the canonical timeline. Caption, scene, visual-requirement, member, frozen-asset, and attribution references must resolve inside the manifest. A legacy imported v1 manifest may omit this field and remain technically renderable, but every new producer draft must include it so downstream quality assessment never guesses from composition code.

## 5. Member and identity rules

Allowed member roles are:

- `composition-entrypoint`
- `composition-source`
- `audio`
- `captions`
- `frozen-media`
- `generated-visual`
- `preview`
- `attribution`
- `report`

Every member has a normalized project-relative `path`, role, media type, non-negative byte size, and `sha256:<64 lowercase hex>` content hash. The manifest is not a self-hashed member.

All referenced entrypoints, tracks, composition files, generated visual paths, frozen media, previews, attribution files, and the report must be members. Array order remains semantic except member inventory and sceneImageUses, which canonical hashing sorts. Absent sceneImageUses retains legacy hashes; do not synthesize declarations for legacy image packages. Remote render inputs, absolute paths, traversal, symlinks, undeclared files, duplicate paths, and changed bytes invalidate the candidate.

Every `qualityReview.expectedEvidenceMemberPaths` and attribution `memberPath` is also a member reference. Every attribution asset ID resolves to `frozenMedia`; every caption region resolves to `captions`; and every review point resolves to declared scene, visual-requirement, and attribution identities.

`packageHash` excludes `packageVersion`, `packageHash`, `createdAt`, and `updatedAt`. It includes creative order, upstream identities, settings, warnings, validation evidence, and member identities.

## 6. Public validation boundary

Use root-public functions:

- `validateRenderPackageManifest(value)` for structure and cross-field invariants.
- `hashRenderPackageManifest(manifest)` for canonical semantic identity.
- The request's later handoff import for current byte containment, reference closure, upstream currency, activation, and result publication.

The helper at `scripts/finalize-manifest.ts` uses the first two functions and performs producer-side inventory checks. Its success is necessary evidence, not a substitute for application import.

## Paced production inputs

Current inspect results include optional `pacing`, the complete schema-1
canonical plan bound to `identities.productionTimeline`. Prepared requests pin
content-addressed `paced-narration-audio` registrations for every derived WAV.
Workspace registration hashes use UTF-8 hashing; `derivedMedia.hash` and frozen
member hashes use raw bytes. Chunk registration/recovery is owned by timeline
publication; missing registrations require explicit timeline regeneration and
request refresh, never producer edits to upstream state.

Freeze each derived range as a narration track with `trackId: rangeId`; use
`data-source-range-id` on its audio element, `data-scene-id` on each canonical
scene, and `data-cue-id` on each mapped caption. Set clip start/duration directly
from production ranges, sceneVisibility and rich cue intervals respectively.
Keep automatic/editorial inserted intervals silent. Multiple ranges can share
one source section or one content-addressed member; schedule every range once.
Never reconstruct raw offsets or reschedule continuous source WAVs. Images use
canonical visibility independently of speech. The finalizer checks copied
chunk/caption identities before any idempotent return; import independently
verifies actual composition placements. Policy tuning requires a new current
request/package and approval; retry uses exact previously frozen bytes.
