# Video Creator

Video Creator turns a topic and captured sources into a narrated, captioned explainer video. You work through a local browser app, review the content and visuals, and download the finished MP4 and subtitles. Projects are stored in local folders so you can stop and resume later.

The app handles approvals, narration, rendering and quality review. You invoke an external agent for two creative steps: generating the editorial content and authoring the visual composition.

## Project workflow

1. **Create a project.** Enter a topic or news query in the project browser and select **Create project**.

2. **Collect and approve sources.** In **Sources**, search for relevant articles or add URLs manually. Capture their content, inspect the evidence, resolve issues and approve the source set.

3. **Generate and import the content.** Give the agent your project folder, audience, desired length, tone and angle. Choose the import path for your agent's output.

   - **With proposed scene images**, invoke `video-script-with-images` and choose which scene briefs to generate. After the agent publishes the project-local files, select **Import generated results** in an editorial tab. This also accepts a result with an empty image list. [Generated results setup and recovery](docs/editorial-artifacts.md#using-generated-results)
   - **With pasted JSON**, invoke `video-script`. Paste its research brief, script, storyboard and source-claims bundle into **Import artifact JSON** in an editorial tab, then select **Import artifacts**.

4. **Review the editorial stages and scene images.** Review and approve **Research Brief**, **Script** and **Storyboard**. For a generated result, preview the proposals in **Storyboard → Scene images**, clear the inclusion checkbox for any image you want to skip, and confirm the selection through storyboard review. [Resolve review flags](#resolving-review-flags) · [Upload your own screenshots](#uploading-your-own-screenshots)

5. **Generate narration and subtitles.** In **Narration & Subtitles**, use the production `kokoro-local` provider and run these controls in order:

   **Generate narration → Generate subtitle timing → Export subtitles → Generate production timeline**

   Resolve any timing or readiness issues before continuing. Scene changes use verified speech boundaries and default to 1.0 second of total silence, with the incoming scene visible 0.4 seconds before speech. [Pause-only tuning](docs/narration-runtime.md#natural-scene-pauses-and-pause-only-tuning) reuses source narration and alignment; then prepare and approve a successor render package.

6. **Have the agent build the visuals.** In **Render**, select **Request render package**. Give the displayed project-local request path to Codex and invoke the repository’s `video-render-package` skill. It builds the composition using the approved content, images and timing. This is an external step; the app does not launch the agent.

   Example instruction to Codex:

   > Use the video-render-package skill with this request: `path/to/request.json`.

7. **Import, approve and render.** Return to **Render**, select the matching task, refresh its status and choose **Import render package**. Inspect the previews and warnings, select **Approve current render package**, then **Start render**. The backend renders the approved composition locally; progress and logs appear in the app.

   Import and approval success appear immediately while readiness checks run. If a check fails or is busy, use **Retry readiness check**; this only rereads evidence. Start render stays disabled until current package/approval checks pass. See [readiness budgets and recovery](docs/render-package.md#readiness-checks-and-read-only-retry).

8. **Review and download.** In **Render**, select **Assess technical render** and inspect the findings and representative frames. For failures, use **Prepare correction guidance** or the indicated upstream recovery, then repeat authoring/import/approval/render/assessment as needed. Once checks pass, review and accept the representative-frame baseline, complete the human checklist, address every warning and select **Accept publish candidate**. Open **Review & Publish** to play and download the video and subtitle files.

A successful render is a technical output; acceptance records your decision that it is ready to publish. Uploading to YouTube or another platform happens separately.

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

## Setup and launch

The supported narration baseline is Linux x86_64 with English speech. You need Node.js 22+, npm, uv, FFmpeg/FFprobe, and Chrome/Chromium or the HyperFrames-managed browser. Allow at least 1 GiB free on the project filesystem for rendering.

```bash
npm ci
```

Before producing a video, complete the [narration setup](docs/narration-runtime.md#clean-machine-setup), including model downloads, and the [render runtime setup](docs/render-package.md#local-render-runtime-setup). Verify narration with:

```bash
npm run verify:narration-runtime
```

Scene transitions that need independent speech-edge measurements use a separate [pinned acoustic model and first-use checks](docs/narration-runtime.md#independent-acoustic-scene-edges). In Narration, an eligible uncertain transition offers [optional listening review](docs/narration-runtime.md#reviewing-or-omitting-a-scene-pause). When current source and timing are valid, an unresolved pause can be omitted while keeping the original audio and moving on to package preparation.

Render and workflow inspection have a 60-second budget; each tool-discovery command gets at most five seconds. These limits apply to readiness checks, not video rendering. The preserved representative workload completes readiness in about 15 seconds on a warm local copy, retaining both full validation passes. For first-use tool/storage checks and diagnosis, follow the [render setup and diagnostics guide](docs/render-package.md#readiness-diagnostics).

Create a local `.env` using `.env.example` as a template. Set `VIDEO_CREATOR_WORKSPACE_ROOT` to the folder where you want projects saved. Add `BRAVE_SEARCH_API_KEY` for automatic source search; you can add URLs manually without it.

Start both servers from the repository root:

```bash
./start.sh
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Use `./stop.sh` to stop both servers. Logs are in `.dev-server/`.

You also need an agent environment with `video-script` for pasted editorial bundles or `video-script-with-images` for generated results. The image-enabled skill can use an optional image tool that saves a local PNG, JPEG or WebP. Render-package authoring uses Codex with the repository’s [video-render-package skill](.codex/skills/video-render-package/SKILL.md) and its documented skill dependencies.

## Further reading

- [Editorial JSON import and validation](docs/editorial-artifacts.md)
- [Numeric readings, pronunciation review and revocation](docs/numeric-speech.md)
- [Narration runtime and recovery](docs/narration-runtime.md)
- [Scene images, render packages and recovery](docs/render-package.md)
- [Quality review, correction guidance and baselines](docs/production-workflow-quality.md)

## Development

```bash
npm run check        # TypeScript checks and unit/integration tests
npm run build:shell  # Build the frontend
npm run test:e2e     # Browser checks; requires Chrome
```

For separate development terminals, use `npm run dev:backend` and `npm run dev:frontend`. The backend defaults to port 5174 and the frontend to 5173. Real rendering checks are opt-in; see the runtime and quality guides above.
