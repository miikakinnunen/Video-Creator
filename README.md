# Video Creator

Video Creator turns a topic and captured sources into a narrated, captioned explainer video. You work through a local browser app, review the content and visuals, and download the finished MP4 and subtitles. Projects are stored in local folders so you can stop and resume later.

The app handles approvals, narration, rendering and quality review. You invoke an external agent for two creative steps: generating the editorial content and authoring the visual composition.

## Project workflow

1. **Create a project.** Enter a topic or news query in the project browser and select **Create project**.

2. **Collect and approve sources.** In **Sources**, search for relevant articles or add URLs manually. Capture their content, inspect the evidence, resolve issues and approve the source set.

3. **Generate and import the content.** In your agent session, use the installed `video-script` skill with the project folder. Give it your audience, desired length, tone and angle. It produces one JSON bundle containing the research brief, script, storyboard and source-claims map. Paste that bundle into **Import artifact JSON** in an editorial tab, then select **Import artifacts**.

4. **Review the editorial stages and scene images.** Review and approve **Research Brief**, **Script** and **Storyboard**, resolving blocking review flags. In Storyboard, you can attach static PNG, JPEG or WebP images and choose **Fit** or **Fill**. If a scene needs different visual intent, use **Change visual to image**, save and complete the requested editorial reapprovals before attaching. Use **Review visual assignments** when prompted to reconcile previous assignments.

5. **Generate narration and subtitles.** In **Narration & Subtitles**, use the production `kokoro-local` provider and run these controls in order:

   **Generate narration → Generate subtitle timing → Export subtitles → Generate production timeline**

   Resolve any timing or readiness issues before continuing. The measured narration sets the video’s timing.

6. **Have the agent build the visuals.** In **Render**, select **Request render package**. Give the displayed project-local request path to Codex and invoke the repository’s `video-render-package` skill. It builds the composition using the approved content, images and timing. This is an external step; the app does not launch the agent.

   Example instruction to Codex:

   > Use the video-render-package skill with this request: `path/to/request.json`.

7. **Import, approve and render.** Return to **Render**, select the matching task, refresh its status and choose **Import render package**. Inspect the previews and warnings, select **Approve current render package**, then **Start render**. The backend renders the approved composition locally; progress and logs appear in the app.

8. **Review and download.** In **Render**, select **Assess technical render** and inspect the findings and representative frames. For failures, use **Prepare correction guidance** or the indicated upstream recovery, then repeat authoring/import/approval/render/assessment as needed. Once checks pass, review and accept the representative-frame baseline, complete the human checklist, address every warning and select **Accept publish candidate**. Open **Review & Publish** to play and download the video and subtitle files.

A successful render is a technical output; acceptance records your decision that it is ready to publish. Uploading to YouTube or another platform happens separately.

If you change approved content, images or framing, follow the app’s stale-input guidance. Regenerate affected steps and create a fresh package request when needed. Previous versions and successful outputs remain available.

## Setup and launch

The supported narration baseline is Linux x86_64 with English speech. You need Node.js 22+, npm, uv, FFmpeg/FFprobe, and Chrome/Chromium or the HyperFrames-managed browser. Allow at least 1 GiB free on the project filesystem for rendering.

```bash
npm install
```

Before producing a video, complete the [narration setup](docs/narration-runtime.md#clean-machine-setup), including model downloads, and the [render runtime setup](docs/render-package.md#local-render-runtime-setup). Verify narration with:

```bash
npm run verify:narration-runtime
```

Create a local `.env` using `.env.example` as a template. Set `VIDEO_CREATOR_WORKSPACE_ROOT` to the folder where you want projects saved. Add `BRAVE_SEARCH_API_KEY` for automatic source search; you can add URLs manually without it.

Start both servers from the repository root:

```bash
./start.sh
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Use `./stop.sh` to stop both servers. Logs are in `.dev-server/`.

You also need an agent environment with the `video-script` skill for editorial generation. Render-package authoring uses Codex with the repository’s [video-render-package skill](.codex/skills/video-render-package/SKILL.md) and its documented skill dependencies.

## Further reading

- [Editorial JSON import and validation](docs/editorial-artifacts.md)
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
