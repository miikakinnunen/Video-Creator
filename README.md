# Video Creator

Video Creator is a local browser app that turns a topic and captured sources into a narrated, captioned MP4. It handles source capture, approvals, narration, rendering, and quality review. An external agent drafts the research brief, script, and storyboard, can generate AI illustrations for selected scenes, and later authors the render composition. Projects live in local folders so you can resume them.

<details>
    <summary><strong>🟦 View project screenshots — click to expand</strong></summary>
    <img src="./media/preview-images/01-sources.png" width="300" alt="Sources tab with discovery, capture, and source readiness" />
    <img src="./media/preview-images/02-research-brief.png" width="300" alt="Research Brief tab with editable evidence summaries" />
    <img src="./media/preview-images/03-script.png" width="300" alt="Script tab with a resolved claim review flag" />
    <img src="./media/preview-images/03b-script-editor.png" width="300" alt="Close-up of the script hook editor" />
    <img src="./media/preview-images/04-storyboard.png" width="300" alt="Storyboard tab with scene image controls" />
    <img src="./media/preview-images/04b-storyboard-scene.png" width="300" alt="Close-up of a scene with visual description, narration, and on-screen text" />
    <img src="./media/preview-images/05-narration-subtitles.png" width="300" alt="Narration and Subtitles tab with timing controls and caption warnings" />
    <img src="./media/preview-images/06-render.png" width="300" alt="Render tab with a package handoff and readiness controls" />
    <img src="./media/preview-images/07-review-and-publish.png" width="300" alt="Review and Publish tab with a rendered video and download controls" />
</details>

## Setup and launch

1. Install Node.js 22+ and npm, then run `npm ci` from the repository root.
2. Copy `.env.example` to `.env` if you do not already have one. Set `preview-images_WORKSPACE_ROOT` to a writable folder for your projects. Add `BRAVE_SEARCH_API_KEY` for automatic source discovery, or add source URLs manually in the app.
3. Run `./start.sh` and open [http://127.0.0.1:5173](http://127.0.0.1:5173). Use `./stop.sh` to stop both servers. Logs are in `.dev-server/`.

Render readiness has a 30-minute backend inspection deadline. The browser waits up to 30 minutes 15 seconds for Render and Review & Publish evidence, and up to 32 minutes for a full dashboard read or retry. If a readiness check times out or reports that cleanup is still active, use the read-only **Retry readiness check** after cleanup. [Readiness checks and recovery](docs/render-package.md#readiness-checks-and-read-only-retry)

To investigate a slow check, start the app with `VIDEO_CREATOR_TRACE_WORKFLOW_READS=1 ./start.sh` (restart first if it is running). Look for `workflow-read` entries in `.dev-server/backend.log`. Each dashboard, Narration preview, and Render workflow request has its own ID. The log shows elapsed times, outstanding checks every minute and on disconnect, and results that settle afterward.

### Before your first render

- **Narration.** The supported baseline is Linux x86_64 with English speech. Install uv and FFmpeg/FFprobe, follow the model download instructions, and run `npm run verify:narration-runtime`. [Narration setup](docs/narration-runtime.md#clean-machine-setup)
- **Rendering.** Check that FFmpeg/FFprobe and Chrome, Chromium, or the HyperFrames-managed browser are available. Keep at least 1 GiB free on the project filesystem. [Render runtime setup](docs/render-package.md#local-render-runtime-setup)
- **Agent skills.** Start Codex from the repository so it can access the [editorial and scene-image skill](.codex/skills/video-script-with-images-v2/) and the [render-package skill](.codex/skills/video-render-package/). For AI scene illustrations, give the agent an image-generation tool that can save local PNG, JPEG, or WebP files. The render-package skill lists its HyperFrames skill dependencies.

## Project workflow

1. **Create a project.** Enter a topic or news query in the project browser and select **Create project**.

2. **Collect and approve sources.** In **Sources**, search for relevant articles or add URLs manually. Capture their content, inspect the evidence, resolve issues and approve the source set.

3. **Draft the content and choose scene images.** Give Codex the project folder, audience, length, tone, and angle, then invoke [`video-script-with-images-v2`](.codex/skills/video-script-with-images-v2/SKILL.md). The skill drafts the research brief, script, and storyboard, then proposes suitable archival images and AI illustrations in one review. Approve specific candidates, revise briefs, or skip images. The agent saves the selected images with the editorial bundle in the project folder.

   In an editorial tab, select **Import generated results** to load the bundle and stage any images for review. Use the same button for an editorial-only result. If you already have an editorial JSON bundle from `video-script`, paste it into **Import artifact JSON** and select **Import artifacts**. [Generated results setup and recovery](docs/editorial-artifacts.md#using-generated-results)

4. **Review and approve the editorial stages.** Approve **Research Brief** and **Script**, then open **Storyboard → Scene images** to preview generated images and choose which ones to use. Select **Approve Storyboard and apply selected images**, or **Confirm selected images** if the current storyboard is already approved. If you have no staged images to apply, approve the storyboard as usual. [Resolve review flags](#resolving-review-flags) · [Upload your own screenshots](#uploading-your-own-screenshots)

5. **Generate audio, captions, and the timeline.** In **Narration & Subtitles**, use the `kokoro-local` provider and run the controls in order.

   **Generate narration → Generate subtitle timing → Export subtitles → Generate production timeline**

   **Export subtitles** saves the caption files to the project for the production timeline. Resolve timing or readiness issues before continuing. [Narration and timing recovery](docs/narration-runtime.md#caption-synchronization-and-blocked-recovery)

6. **Have Codex author the render package.** In **Render**, select **Request render package** and give the displayed request path to Codex. The [`video-render-package` skill](.codex/skills/video-render-package/SKILL.md) builds the composition from the approved content, visuals, and timing.

   > Use the video-render-package skill with this request: `path/to/request.json`.

7. **Import, approve, and render.** Return to **Render**, select the matching task, refresh its status, and choose **Import render package**. Inspect the previews and warnings, select **Approve current render package**, then **Start render**. The app renders the approved composition locally and shows progress and logs.

   Import and approval success appear immediately while readiness checks run. If a check fails or is busy, use **Retry readiness check**; this only rereads evidence. Start render stays disabled until current package/approval checks pass. See [readiness budgets and recovery](docs/render-package.md#readiness-checks-and-read-only-retry).

8. **Review the output.** Open **Review & Publish** to play or download the MP4 as soon as the render finishes. To mark it ready to publish, run **Assess technical render** in **Render**. Use **Prepare correction guidance** for failed checks, then import and approve the corrected package, render, and reassess. Once checks pass, review and accept the representative frame baseline, complete the checklist, record how you addressed each warning, and select **Accept publish candidate**. Uploading to a publishing platform happens separately. [Quality review and correction guidance](docs/production-workflow-quality.md)

If you change approved content, images or framing, follow the app’s stale-input guidance. Regenerate affected steps and create a fresh package request when needed. Previous versions and successful outputs remain available.

### Resolving review flags

Correct the affected content, then enter **Resolution notes** and click **Resolve review flag**. For unsupported claims, check the evidence; add/capture better sources and reapprove them if needed. Remove or qualify unsupported statements. For tone, hype or fake certainty, revise the wording. If the flag is mistaken, record why the existing content is justified.

**Resolution notes record your decision; they do not change the content.** Writing “fixed” or “do not use this” clears that flag’s blocker when you click Resolve, but does not remove the claim or instruct later stages to skip it. Narration uses the approved script text. Later agents are not guaranteed to apply these notes.

Editing a Research Brief summary does not update the already-generated script or storyboard. For a correction spanning multiple artifacts, ask the agent to update all affected text and claim references and return a consistent bundle. Reimport, review and reapprove it. Inline edits are available, but script/storyboard mismatches can be rejected. Correcting text alone does not automatically resolve its flag.

### Uploading your own screenshots

Upload final-video screenshots in **Storyboard → Scene images**, before requesting the render package. The screenshot control on **Sources** currently records metadata only.

1. Select the scene. If its intent is already **supplied image**, skip to choosing a file once approvals are current. Otherwise, click **Change visual to image**.
2. Edit **Image brief** to describe your screenshot, then click **Review image intent**. This enables **Save image intent**; editing the brief again requires another review click.
3. Click **Save image intent**. This saves the scene’s intended visual, not an uploaded file.
4. Follow **Review Research Brief**, **Review Script** and **Review Storyboard**, explicitly approving their current versions. Saving image intent can stale all three approvals even when other text is unchanged. Opening a review does not approve it.
5. Return to **Scene images** and refresh its state. Use **Review visual assignments** if prompted, then **Choose a static image** (PNG, JPEG or WebP).
6. Preview **Fit** or **Fill**, enter rights/attribution details and click **Attach image**. Selecting a local file alone does not save it.

“Current approved storyboard inputs are unavailable” means the app cannot use current approval evidence; review approvals and refresh. Image attachment stays blocked until that evidence is current. Later image or framing changes require a fresh package request and the authoring/import/approval/render cycle.

## Further reading

- [Editorial JSON import and validation](docs/editorial-artifacts.md)
- [Numeric readings, pronunciation review and revocation](docs/numeric-speech.md)
- [Narration runtime and recovery](docs/narration-runtime.md)
- [Acoustic model setup](docs/narration-runtime.md#independent-acoustic-scene-edges) and [listening review for scene pauses](docs/narration-runtime.md#reviewing-or-omitting-a-scene-pause)
- [Scene images, render packages and recovery](docs/render-package.md)
- [Quality review, correction guidance and baselines](docs/production-workflow-quality.md)

## Development

```bash
npm run check        # TypeScript checks and unit/integration tests
npm run build:shell  # Build the frontend
npm run test:e2e     # Browser checks; requires Chrome
```

For separate development terminals, use `npm run dev:backend` and `npm run dev:frontend`. The backend defaults to port 5174 and the frontend to 5173. Real rendering checks are opt-in; see the runtime and quality guides above.

