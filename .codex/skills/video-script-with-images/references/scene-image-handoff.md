# Scene image handoff

## Plan and generate

- Propose images only where an illustration adds something to the scene. Keep actual source captures, charts and factual graphics in their appropriate visual types. Use generated images as illustrations. Never use them as source evidence or represent them as genuine documentary captures.
- Match the project aspect ratio when known. Plan space for captions and on-screen labels, and keep essential subjects within the crop. Use `contain` (Fit) when the full frame matters and `cover` (Fill) when a centered crop is acceptable. Include significant composition choices in the brief shown to the operator.
- After the operator chooses, use each approved brief as the basis for the generation prompt. Record the actual creative prompt sent to the tool. A tool without accessible output bytes cannot fulfill a scene. If generation is unavailable, explain what capability is missing and how to continue with editorial-only output or manual attachment.
- Inspect each result against the approved brief and save only a usable static PNG, JPEG or WebP. Preserve the narration, timing and scene/requirement IDs. For each successful scene, set `visualRequirement` to an object containing `kind: "supplied-image"`, the stable `requirementId`, and the non-empty image `brief`. Align `visualDescription` with that brief. An approved proposal without usable image bytes has no manifest entry.

## Write the result

All paths are relative to the selected project's root:

| Output | Location |
| --- | --- |
| Schema-3 editorial artifact set | `artifacts/research-script-storyboard/generated-artifact-set.json` |
| Scene image manifest | `artifacts/research-script-storyboard/generated-scene-images.json` |
| Image files | `artifacts/research-script-storyboard/generated-scene-images/<run-id>/<image-file>` |

Use a new run directory for changed image bytes so they cannot overwrite earlier output files. Keep paths contained in the selected project, with no symbolic links. Publish the exact editorial JSON and image files first, then compute SHA-256 over their final on-disk bytes. Use lowercase 64-character hexadecimal digests. Write the manifest as a temporary sibling and atomically rename it to the fixed manifest path as the final publication step. Finish the files before directing the operator to import them.

The app owns `artifacts/research-script-storyboard/active.json` and all approvals, image assignments and render state. Publish only the generated files above.

## Manifest v1

The hashes below are illustrative. Compute the real digests from the finished files.

```json
{
  "schemaVersion": 1,
  "projectId": "project-id",
  "artifactSetSha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "images": [
    {
      "sceneId": "scene-4",
      "requirementId": "visual-scene-4",
      "path": "artifacts/research-script-storyboard/generated-scene-images/run-1/scene-4.png",
      "sha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "fit": "cover",
      "provenance": {
        "kind": "ai-generated",
        "prompt": "Editorial illustration of a nearly empty train platform at dusk, with room for an on-screen date."
      }
    }
  ]
}
```

All fields shown are required. The optional `provenance.tool` and `provenance.model` may be included as strings when known. Omit unknown values. Use the exact project ID from `project.json` and the exact `sceneId` and `visualRequirement.requirementId` from the saved editorial bundle. Each pair can appear at most once and must identify a `supplied-image` requirement. `path` must resolve to a file beneath the generated image directory. Use `contain` or `cover` for `fit`.

If no images were selected or none succeeded, publish `"images": []` with the same project ID and freshly computed artifact digest. If only some succeeded, include only those. Before publication, parse both JSON files, check all pair mappings and selected briefs, and recompute each digest against the exact saved bytes.
