# Scene image handoff

## Plan and review

- Choose a static image when it adds information, context, or a concrete subject for the audience to inspect. Prefer original material for documentary details and verified charts or diagrams for relationships and processes. Use AI for illustrative concepts and reconstructions, with visible labeling when a viewer might read them as documentary images.
- For an archival candidate, check acceptable captured sources and local material first. If you need to search, focus on the specific scene and prefer the creator, publisher, institution, or a collection with traceable provenance. Verify what the image actually shows and preserve the original item URL, credit, and any reuse terms you can substantiate. Use the actual asset or a faithful preview in the operator review.
- Review archival and AI candidates together. Include the scene ID, a short description of the narration it serves, why the visual fits, and any consequential framing or labeling. For an archival image, include its source, credit, and rights status. For an AI image, show what the approved brief will depict. If there are multiple options for one scene, give them distinct labels and ask the operator to choose the option to publish.
- Match the project aspect ratio when known. Plan space for captions and keep essential subjects within the crop. Use `contain` (Fit) when the full frame matters and `cover` (Fill) when a centered crop is acceptable.

## Prepare approved images

- Fetch the selected archival file from the verified source, or use the verified bytes already staged for preview. Keep the source image faithful to the reviewed candidate. Include any proposed crop, composite, restoration, or overlaid text in the review when it affects what the image communicates. If a reviewed scene requires multiple images at once, publish a single approved composition for that scene and retain the component sources and credits.
- For an approved AI brief, use an image tool that can deliver a real local file. Record the actual creative prompt sent to the tool. A tool without accessible output bytes cannot fulfill a scene.
- Inspect each result against the approved candidate. Save a static PNG, JPEG or WebP. Preserve the narration, timing and scene/requirement IDs. For each usable selection, set `visualRequirement` to `kind: "supplied-image"` with the stable `requirementId` and a brief, and align `visualDescription` with the selected image. Report rejected files or unavailable tools and use the storyboard's fallback for that scene. Keep a manual `supplied-image` requirement if the operator chooses to provide the file.

## Write the result

All paths are relative to the selected project's root:

| Output | Location |
| --- | --- |
| Schema-3 editorial artifact set | `artifacts/research-script-storyboard/generated-artifact-set.json` |
| Scene image manifest | `artifacts/research-script-storyboard/generated-scene-images.json` |
| Image files | `artifacts/research-script-storyboard/generated-scene-images/<run-id>/<image-file>` |

Use a new run directory for changed image bytes so they cannot overwrite earlier output files. Keep paths contained in the selected project, with no symbolic links. Publish the exact editorial JSON and image files first, then compute SHA-256 over their final on-disk bytes. Use lowercase 64-character hexadecimal digests. Write the manifest as a temporary sibling and atomically rename it to the fixed manifest path as the final publication step. Finish the files before directing the operator to import them.

The app owns `artifacts/research-script-storyboard/active.json` and all approvals, image assignments and render state. Publish only the handoff files above.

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
    },
    {
      "sceneId": "scene-6",
      "requirementId": "visual-scene-6",
      "path": "artifacts/research-script-storyboard/generated-scene-images/run-1/scene-6.jpg",
      "sha256": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      "fit": "contain",
      "provenance": {
        "kind": "archival",
        "sourceUrl": "https://example.com/archive/photograph",
        "credit": "City photo archive",
        "rightsStatus": "unclear",
        "rightsNotes": "Reuse terms are not confirmed."
      }
    }
  ]
}
```

All entry fields shown are required except `provenance.rightsNotes`. AI provenance may also include `tool` and `model` when known. Use `archival` for sourced images of any date. Use a stable HTTP or HTTPS source page and a concrete credit. Use `unknown` when rights information is missing and `unclear` when the available terms do not establish reuse. Use an applicable supported rights status when you have grounds for it. Keep any relevant terms or additional sources for a composite in `rightsNotes`. Storyboard confirmation attaches the asset with these details for rights review.

Use the exact project ID from `project.json` and the exact `sceneId` and `visualRequirement.requirementId` from the saved editorial bundle. Each pair can appear at most once and must identify a `supplied-image` requirement. Keep `path` beneath the generated image directory and use `contain` or `cover` for `fit`.

If no images were selected or none succeeded, publish `"images": []` with the same project ID and freshly computed artifact digest. If only some succeeded, include only those. Before publication, parse both JSON files, check the selected candidates and their scene/requirement pairs, and recompute each digest against the exact saved bytes.
