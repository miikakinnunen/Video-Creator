# Production graphics command

Run from the Video Creator repository with Node >=22 and dependencies installed (`npm ci`). Recording requires a writable project root; inspection needs readable current inputs. Mounted/outside-repository projects are supported. No backend, browser, provider, credential or network is required.

```bash
npm run render-package:visuals -- \
  --project /absolute/path/to/project \
  --request agent-handoff/tasks/TASK-ID/request.json \
  --operation inspect
```

Use the actual registered request path. Absolute request/declaration paths are accepted only when normalized and contained in the project. From another directory, use `npm --prefix /absolute/path/to/video_creator run render-package:visuals -- ...` with an absolute project root. For JSON-only output use `node /absolute/path/to/video_creator/scripts/render-package-visuals.mjs` with the same flags.

Success exits 0 with `{ok:true, code, data}` on stdout. Failure exits 1 with `{ok:false, code, data:{status, issues}}` on stderr. Inspect returns `data.status: "current"`, current six-field `identities`, workspace `registrations`, `pendingGraphics`, `visualReadiness` and read-only `sceneImages` (scene/requirement/asset IDs, contentHash, sourcePath, byteSize, mediaType, fit). Copy exact supplied image bytes into frozen-media members and declare exhaustive sceneImageUses; preserve EXIF and use centered orientation-aware contain/cover. Inspection never initializes missing files. Supported pending graphics are authorable but cannot be sealed/imported/rendered yet.

Write a producer-owned JSON file inside the project, outside the package root, such as `producer-work/TASK-ID/scene-1.json`:

```json
{
  "sceneId": "scene-1",
  "requirementId": "graphic-1",
  "declaration": {
    "declarationId": "graphic-1-diagram",
    "kind": "diagram",
    "sourceRefs": [],
    "dataIdentities": [],
    "parameters": { "labels": ["Input", "Process", "Result"] }
  }
}
```

Use actual approved content and scope IDs. Kinds are `typography`, `layout`, `diagram`, `chart`, `timeline`, and `map`.

```bash
npm run render-package:visuals -- \
  --project /absolute/path/to/project \
  --request agent-handoff/tasks/TASK-ID/request.json \
  --operation record-composition \
  --declaration producer-work/TASK-ID/scene-1.json
```

Recording returns `data.status: "saved"` or `"unchanged"` and refreshed evidence under `data.current`. Identical declarations are idempotent. Replacements of fulfilled evidence conflict: reuse it or request a new approved workflow. Existing context and unrelated entries are preserved.

The command verifies stored task/project identity, current storyboard approval, canonical declarations, current registered bytes and bounded supported requirements. Only validated ledger evolution is permitted between recordings; other task-bound registrations, including the reused registry, stay pinned. Supplied sceneImages stay pinned too: replacements and fit-only changes block the old task and require a fresh application request. No producer operation uploads images or edits framing. Inspect after each record and before finalizing. Use current six identities, never the task's initial ledger version/hash. Workspace registration hashes retain UTF-8 hashing; frozen-media content identities hash raw bytes. All requirements must be fulfilled; membership, qualityReview, creative proof and application import remain separate gates.

Paths must be normalized and contained; symlinked project contents are rejected. The command never prepares records, obtains media, rewrites task/status/results, imports, approves or renders. Root-public callers can use `runRenderPackageVisualCommand` or `createRenderPackageVisualProducer`; production factories own domain layout.

An atomic `.render-package-visuals.lock` rejects overlapping producer mutations. Wait, inspect and retry. For an interrupted process, confirm it stopped before removing its empty lock directory with `rmdir`. The command never removes a foreign lock. This is cooperative producer serialization, not a transaction across arbitrary application/external writers; fresh checks and domain expected-approval/ledger guards reject detected changes.

Restore a missing repository launcher and run `npm ci` for absent tsx; switch via `.nvmrc` for old Node. Restore the exact root/input paths and permissions for missing/unreadable/unwritable inputs. Legacy timeline-only tasks or absent bounded authorization require explicit preparation in the Render tab and a new request. Preserve old task history and previous package bytes.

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
