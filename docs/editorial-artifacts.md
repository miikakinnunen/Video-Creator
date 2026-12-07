# Editorial Artifact Import Reference

For the user workflow, see the [README](../README.md#project-workflow). This reference describes the combined editorial JSON import, validation and legacy migration.

The handoff layer has task kinds for `research-brief`, `script`, `storyboard`, `source-claims-map`, and `render-package`. Editorial import still expects one complete JSON bundle containing the first four logical artifacts together. Render-package handoff is specialized: its manifest owns the complete multi-file package inventory. The local shell does not yet provide a fully automated in-app "run Codex/Claude now" flow.

The workspace `video-script-with-images-v2` skill supplies editorial and scene-image instructions. After storyboard approval and narration/caption/timeline reconciliation, explicit Render-tab request creation prepares missing registry/ledger records without inventing visual fulfillment. The external `video-render-package` skill can author scoped pending original graphics; other missing media requires its existing workflow. Requests declare complete inputs/outputs, bounded authorization and recovery guidance. Codex invocation remains external.

The imported bundle is persisted as:

```text
artifacts/research-script-storyboard/active.json
```

Paste the artifact set itself into **Import artifact JSON** in the app. API callers wrap it in the following request:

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
- Every storyboard scene must include one stable `visualRequirement`. Supported kinds are `generated-graphic`, `source-capture`, `approved-asset`, `footage-placeholder`, `typography-only`, and `supplied-image`; their required source, asset, or text fields are validated structurally. `visualDescription` remains creative direction and is never parsed as readiness.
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

## Using generated results

On a fresh checkout, run `npm ci` to install the local static image decoder along with the app, and use a writable `VIDEO_CREATOR_WORKSPACE_ROOT`. Make the workspace [`video-script-with-images-v2` skill directory](../.codex/skills/video-script-with-images-v2/) available in the agent environment, including `references/scene-image-handoff.md`. Give the agent the selected project folder after capturing sources. [Setup and launch](../README.md#setup-and-launch)

The skill presents sourced images and AI briefs in one review and publishes only the images you select. If image generation is unavailable, the agent can still prepare approved archival images or publish the editorial bundle alone. The app reads finished local PNG, JPEG or WebP files. A deliberate skip-all or a run with no successful images publishes an empty manifest and uses the same **Import generated results** action. Use **Import artifact JSON** for the pasted bundle from `video-script`.

1. Select **Import generated results** in an editorial tab. The app reads the two fixed handoff files and their declared image files inside the current project.
2. In **Storyboard → Scene images**, preview each candidate and its **Fit** or **Fill** framing. Clear any image you want to skip. Use **Approve Storyboard and apply selected images** for a fresh approval, or **Confirm selected images** when the current storyboard is already approved.
3. If prompted, use **Review visual assignments** and confirm the reconciliation. This resumes eligible confirmed attachments while preserving existing assignments. Generated assets retain a separate rights review.

If publication is missing or inconsistent, finish or rerun the companion skill and select **Import generated results** again. If a staged preview or attachment is unavailable, reimport the complete result and use **Retry confirmed images** for a confirmed result with saved approval. Review and explicitly confirm a changed result. A skipped or unavailable image can also be attached manually in **Storyboard → Scene images**. If **Render** blocks on an unresolved image, use **Resolve [scene ID] visual on Storyboard** to open the affected scene. Once its assignment is ready, request the render package with the current inputs. [Manual image intake and render recovery](render-package.md#scene-image-intake-and-package-consumption)

## Generated storyboard image handoff v1

The `video-script-with-images-v2` skill publishes these files relative to the selected project root.

| File | Project-relative path |
| --- | --- |
| Schema-3 editorial JSON | `artifacts/research-script-storyboard/generated-artifact-set.json` |
| Manifest v1 | `artifacts/research-script-storyboard/generated-scene-images.json` |
| Static image | `artifacts/research-script-storyboard/generated-scene-images/<run-id>/<image-file>` |

Write the editorial JSON and image files first. Use a new run directory for changed image bytes. Compute SHA-256 over the exact finished files, write the manifest to a temporary sibling, and atomically rename it to the fixed manifest path as the final publication step.

The manifest below uses illustrative digests. Replace them with the lowercase hexadecimal digests of the saved files.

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

All shown fields are required. The optional `provenance.tool` and `provenance.model` are strings when known. Use the exact project, scene and requirement IDs. Each entry must identify a unique `supplied-image` scene requirement and use `contain` (Fit) or `cover` (Fill). Image paths must stay beneath the generated image directory and use regular files without symbolic links. Publish `"images": []` for an intentional editorial-only result.

For an archival image, place the downloaded static file in the same image directory and use archival provenance. A manifest can include both kinds.

```json
{
  "kind": "archival",
  "sourceUrl": "https://example.com/archive/photograph",
  "credit": "City photo archive",
  "rightsStatus": "unclear",
  "rightsNotes": "Review permission for publication."
}
```

The source URL must use HTTP or HTTPS. Use a project asset rights status such as `unknown`, `unclear`, or `licensed`. The storyboard preview displays the supplied credit and rights status. Confirmation attaches the local image and saves the source and credit in the asset registry for rights review. `rightsNotes` is optional.

The manifest limit is 1 MiB, the editorial JSON limit is 16 MiB, and the batch limit is 32 images and 128 MiB of encoded image bytes. Each image also follows the static PNG, JPEG or WebP limits used by scene image intake, including the default 20 MiB encoded limit. If a batch exceeds a limit, reduce the number or size of the images and republish the editorial JSON, images and manifest together. If the file identities disagree, finish or rerun generation before retrying. Older editorial bundles can still use **Import artifact JSON**.

Generated import uses the existing local image decoder and a writable project workspace. If publication is interrupted, preserve the producer files and app-owned `artifacts/research-script-storyboard/imported-generated-results/` directory, restore storage access, and retry the import. For decoder installation or a stopped process that left a lock, follow the existing scene image setup and recovery instructions. [Decoder setup](render-package.md#setup-and-limits) · [Storage and lock recovery](render-package.md#storage-recovery-and-retention)
