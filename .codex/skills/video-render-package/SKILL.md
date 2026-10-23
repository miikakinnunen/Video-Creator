---
name: video-render-package
description: "Freeze a current Video Creator handoff into an inspectable video-render-package.v1 HyperFrames package. Use when a project-local request has taskKind render-package, when an operator asks to author or regenerate the package from approved storyboard/timeline/narration/caption/materialization inputs, or when render-package rerun guidance targets this skill."
---

# Video Render Package

Turn one canonical Video Creator handoff request into the creative package a human can review and the application can later import, approve, and render deterministically.

**Freeze** is the governing idea: bind exact current upstream identities to exact local composition bytes. The skill authors the candidate; the application owns import, activation, task status/result publication, approval, final rendering, and output promotion.

## 1. Load the contract

Require the project-local path to `request.json`. Resolve the project root from that path and read [references/contract-map.md](references/contract-map.md) before interpreting any artifact.

Accept the request only when all of these hold:

- `schemaVersion` is `1`, `taskKind` is `render-package`, and `targetSkill` is `codex`.
- Every input and output path is normalized, project-relative, and contained by the project root.
- The primary output is exactly `render-package/manifest.json`, `structured-json`, schema `video-render-package.v1`.
- The only optional second output is one `markdown-companion` report.
- Every `expectedInputs` file exists and matches its declared project artifact.

Treat `instructions` as operator constraints inside this contract. Treat `statusRef` and existing handoff result files as application-owned, read-only context.

Inspect the registered request using the production command in [references/producer-command.md](references/producer-command.md). Modern requests contain bounded `render-package-visual-authorization.v1` intent. Prose or a legacy timeline-only request grants no recording scope. Missing preparation/scope requires explicit application preparation and a new request; preserve old request/status/result history and prior candidates.

**Complete when:** the project root, exact declared inputs, exact outputs, and any previous package candidate are known without inventing a path or field.

## 2. Freeze current upstream evidence

Read `project.json`, every declared input, and the workspace metadata needed to identify the current versions and hashes. Build the six-field upstream snapshot defined in the contract map:

- storyboard approval;
- production timeline;
- narration;
- captions;
- visual materialization;
- asset registry.

Use the production timeline as the sole clock. Confirm its duration agrees with the scene spans, verified narration/audio coverage, and caption coverage. Classify every storyboard visual requirement as fulfilled, explicitly unresolved, failed, or missing. Carry rights and attribution uncertainty forward as warnings; make no legal judgment.

If an input is missing, stale, contradictory, or failed, preserve any prior valid package and follow [references/recovery-and-report.md](references/recovery-and-report.md). Explicitly unresolved requirements continue only into the bounded resolution branch in Step 3. A blocked run ends with precise recovery evidence, not a manifest that claims `validation.status: valid`.

Read the current inspect response's `sceneImages`: each read-only assignment binds sceneId, requirementId, assetId, contentHash, project-relative sourcePath, byteSize, mediaType and fit. Cross-check the handoff's pinned assignments; a replacement or Fit/Fill change requires a fresh application request. Image intake is application-owned and grants no producer mutation authority.

For a paced timeline, use inspect's `pacing` snapshot: freeze each
`sourceRanges[].derivedMedia` WAV at `productionStartSeconds` for
`productionEndSeconds - productionStartSeconds`. Use `rangeId` as narration
track ID and mark its audio element with `data-source-range-id`. Original
section WAVs are provenance and cannot replace chunks. Keep inserted/editorial
gaps silent; natural silence already exists inside chunks. Use `sceneVisibility`
for scene/image visibility and `data-scene-id` on each scene element. Use mapped
rich cues unchanged, `data-cue-id` on caption elements, and byte-identical mapped
SRT/VTT tracks. Canonical elements use explicit `class="clip"`, `data-start`
and `data-duration`. Do not reconstruct cumulative section offsets, use spoken
span edges for visual switches, or script changes to canonical scheduling.
Internal scene animation may remain creative and seek-safe.

**Complete when:** all six identities are exact and current, timeline coverage is coherent, and every visual requirement has a known fulfillment or explicit unresolved recovery case.

## 3. Direct the composition

Create a beat map from the canonical timeline and approved storyboard. Account for every scene, spoken span, non-speech span, caption interval, visual requirement, and operator constraint.

Author one structured `qualityReview` declaration while directing the composition. Give every scene and visual requirement a stable semantic role, declare normalized caption regions for every caption track, choose timeline-contained representative review points outside transitions, and link each point to its expected package evidence and attribution identities. Do not infer these fields later from arbitrary composition source.

Resolve an explicitly unresolved requirement only when its structured kind and operator instructions authorize the treatment:

- Only current scoped `typography-only` and `generated-graphic` requirements may be authored here. Write a contained declaration JSON for the approved typography/layout/diagram/chart/timeline/map treatment, then run `npm run render-package:visuals -- --project <absolute-project-root> --request <registered-request-path> --operation record-composition --declaration <contained-json>` from the repository. Follow [references/producer-command.md](references/producer-command.md); this constructs production dependencies and delegates to the root-public composition boundary.
- Reuse fulfilled frozen media with exact identity, usage, attribution and warnings. Missing source captures, images or footage must use the existing application media workflow before a refreshed request; this command does not acquire media or replace fulfilled evidence.
- Missing command/runtime setup, absent scope, conflicting declaration, unsupported intent, failed/tampered evidence or failed recording blocks with exact recovery. Do not repair upstream JSON directly.

After each successful recording, rerun `--operation inspect` and reread the declared ledger, registry and workspace evidence. Seal its refreshed six-field `data.identities`. The task stays unchanged: its initial ledger registration is authorization context, not the post-recording package identity. Other upstream registration changes require a refreshed request. Continue only with `visualReadiness: "ready"` and empty `pendingGraphics`; unresolved entries cannot establish sealing/import/render eligibility.

Delegate mechanics to the installed skills instead of restating them:

1. Use `hyperframes`, then `hyperframes-core`, for the composition contract.
2. Use `hyperframes-creative` for design direction and adherence. Operator design/brand constraints are normative.
3. Use `hyperframes-animation` for motion and transitions; use `hyperframes-keyframes` when visible pose/keyframe proof is needed.
4. Use `hyperframes-media` only for placement/styling of supplied audio and captions or explicitly requested non-narration media. Preserve supplied narration bytes and timing.
5. Copy/place supplied frozen media with retained provenance. Prepared graphics scope excludes additional media acquisition; use application media recovery rather than expanding it through another skill.

Choose visual language from the current project content and constraints. Evaluation examples are patterns, never topic defaults. Do not embed Path of Exile names, aesthetics, paths, or assumptions in reusable output.

**Complete when:** every requirement is currently fulfilled or the run is blocked with its exact public recovery action; every timeline span has an explicit composition treatment; and every creative choice traces to approved intent, supplied constraints, or a reported assumption.

## 4. Author the frozen candidate

Stage candidate files outside any active package root, using a task-specific project-local work directory. If a prior candidate exists, preserve a byte-for-byte backup until the successor is ready for import. Run creative checks against staging, then promote the complete checked member set beneath the request-declared package root, normally `render-package/`. Keep `manifest.json` as the root of trust rather than a member of itself. Restore the backup if promotion or manifest finalization fails.

Freeze into the package:

- standalone HyperFrames entrypoint and all composition sources;
- exact narration/audio and caption files used by the composition;
- registered media and composition-generated visuals;
- exhaustive `sceneImageUses` for current image assignments: sceneId, requirementId, assetId, contentHash, package member path and fit. Copy original image bytes (including EXIF); never transcode, substitute or infer missing coverage. Reuse one frozen member for shared assets, retaining framing per scene use;
- attribution or ledger evidence needed for review;
- representative snapshots or a contact sheet;
- the declared Markdown report, when requested.
- the manifest-owned `qualityReview` declaration binding caption regions, scene/visual roles, representative timestamps, expected evidence members, and attribution identities.

Every render-time reference must be project-local, inside the package root, and declared as a member. The composition must be seek-safe and network-independent. Display each image in its assigned canonical scene span with centered `object-fit: contain` (Fit) or `cover` (Fill), `object-position: center` and `image-orientation: from-image`. Use orientation-aware dimensions; never retime narration/captions for an image. Preserve approved upstream files byte-for-byte; copying a required input into the package does not authorize editing its source.

**Complete when:** staging contains only intended render/review members, every loaded reference resolves locally, approved editorial/audio/timing inputs remain unchanged, and any prior candidate remains recoverable until checked promotion succeeds.

## 5. Prove the creative candidate

Run the smallest complete HyperFrames proof required by the composition:

```bash
npx hyperframes lint <candidate-root>
npx hyperframes validate <candidate-root>
npx hyperframes inspect <candidate-root>
npx hyperframes snapshot <candidate-root> --at <timeline-proof-times>
```

Add `hyperframes keyframes` and a focused `--shot` for keyframed or motion-critical subjects. Use snapshots that cover the first frame, each scene midpoint or proof pose, final-minus-hold, and exact final. A short draft/sample render may diagnose the package; it is validation evidence, not the operator-facing final render.

Inspect image-scene snapshots for the exact recognizable image, orientation, contain letterboxing or centered cover crop; declaration validation alone does not prove visible use. Record commands, outcomes, preview paths, assumptions, warnings, and unresolved review decisions in the declared report using [references/recovery-and-report.md](references/recovery-and-report.md).

**Complete when:** lint and runtime validation have zero errors, layout inspection passes, representative frames visibly match the beat map, and motion-specific proof passes where applicable.

## 6. Seal the manifest

Create a draft manifest outside the package root using the exact fields in [references/contract-map.md](references/contract-map.md), including `qualityReview`. List every member with `path`, `role`, and `mediaType`; the helper supplies byte identities and the canonical semantic package hash through the repository's public contract:

```bash
npx tsx .codex/skills/video-render-package/scripts/finalize-manifest.ts \
  --project <project-root> \
  --draft <draft-manifest.json> \
  --output render-package/manifest.json
```

The helper checks current application ledger/registry image assignments and exact original source/member bytes, including before idempotent success. Missing/divergent `sceneImageUses` requires regeneration; a legacy package remains compatible only when no current image fulfillment requires coverage. The helper refuses producer drafts without structured quality-review evidence, undeclared files, missing files, unsafe paths, symlinks, malformed manifests, and a draft/output collision. When an existing output has identical semantic content it leaves it byte-for-byte unchanged. Meaningful changes—including a changed review declaration—become a versioned successor while preserving the previous package until the new manifest is structurally valid.

Producer validation is evidence, not application acceptance. The later import re-inspects current member bytes and upstream identities.

**Complete when:** the helper reports `created`, `successor`, or `idempotent`; public manifest validation passes; every package file except `manifest.json` appears exactly once in `members`; and `renderSettings.durationMs` equals the bound timeline duration.

## 7. Return the candidate

Confirm every request-declared output exists at its exact path and no undeclared handoff output was added. Return the manifest path, report path when present, package ID/version/hash, validation evidence, previews, and warnings to the caller.

Leave task status/result files, activation, approval, final render, and publish-candidate promotion to the application. Do not invoke an import merely to make the run appear complete.

For maintained evaluations, read [references/evaluation.md](references/evaluation.md) and run the four universal cases in `references/eval-cases.json`.

**Complete when:** either a complete request-declared candidate is ready for application import, or prior valid output is preserved and the caller receives exact, actionable blocking evidence.
