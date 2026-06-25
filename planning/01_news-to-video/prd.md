# PRD: News-to-Video Local Creator System

## Problem Statement

Creating a factual YouTube-style news explainer from a topic or recent-news query is too manual and too scattered. The operator has to find sources, capture useful visuals, keep track of rights and attribution, synthesize the story, write a neutral script, produce narration and subtitles, assemble visuals, render the final video, and remember which parts were reviewed or approved.

The first version needs to make that workflow local, inspectable, resumable, and guided. It should not require cloud hosting, a multi-user backend, direct publishing, or paid providers to prove the end-to-end system. It should let one local creator/operator produce a polished 5-10 minute news explainer or current-events recap with human approval gates before the script and video are finalized.

## Solution

Build a local-first application that turns a topic, company, person, event, or recent-news query into a structured video project. The app gathers and captures candidate sources where practical, lets the user curate sources and add their own URLs, notes, screenshots, or assets, and then hands AI-heavy synthesis work to Codex/Claude skills through a stable file contract.

The frontend becomes the normal operator surface: a local browser app with a project browser and stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. The user reviews, edits, approves, regenerates, retries, or continues with warnings at the right points. The system stores all intermediate artifacts in a predictable local project workspace so projects can be reopened and resumed without mixing state.

The MVP produces a 5-10 minute narrated video with source visuals, burned-in subtitles, source labels, and exported subtitle files. It uses conservative visual sourcing, tracks rights and attribution metadata, and treats official-source clips as rights-sensitive unless clearly licensed, user-provided, or manually approved as a fair-use candidate.

## User Stories

1. As a local creator/operator, I want to create a new video project from a topic or recent-news query, so that I can start a complete explainer workflow from one place.
2. As a local creator/operator, I want projects stored in isolated local folders, so that sources, drafts, renders, and approvals do not get mixed between videos.
3. As a local creator/operator, I want a project browser, so that I can switch between existing projects and resume the one I need.
4. As a local creator/operator, I want each project to reopen at the last valid stage, so that interrupted work can continue without reconstructing state manually.
5. As a local creator/operator, I want the app to gather candidate sources from a topic or query, so that I do not need to arrive with every URL prepared.
6. As a local creator/operator, I want Brave Search to be the default source discovery provider, so that research stays deterministic and cost-conscious.
7. As a local creator/operator, I want to choose OpenRouter Perplexity/Sonar for deeper research-style discovery, so that I can use stronger research behavior when it is worth the cost.
8. As a local creator/operator, I want to add URLs manually, so that I can include sources the automated search missed.
9. As a local creator/operator, I want to upload or attach screenshots and assets, so that visuals I already trust can be used in the project.
10. As a local creator/operator, I want to add notes and information at each review stage, so that my own context can shape the final script and storyboard.
11. As a local creator/operator, I want fetched sources to include readable extracted text, screenshots where possible, and metadata, so that later AI and review steps can use stable local inputs.
12. As a local creator/operator, I want failed or partial sources to appear as issue cards, so that I can retry, remove, paste text, upload a screenshot, or approve continuing without them.
13. As a local creator/operator, I want successful sources preserved when some sources fail, so that one bad fetch does not wipe out useful progress.
14. As a local creator/operator, I want duplicate, low-quality, paywalled, or blocked sources clearly marked, so that I can decide whether they are useful.
15. As a local creator/operator, I want source metadata and attribution retained, so that visuals and claims can be traced later.
16. As a local creator/operator, I want visual assets to track rights notes and approval status, so that unclear media does not silently enter the render.
17. As a local creator/operator, I want official-source clips to be treated as rights-sensitive, so that the system does not imply they are automatically copyright-safe.
18. As a local creator/operator, I want rights-unclear clips to be flagged before render, so that I can remove them, approve them, or replace them.
19. As a local creator/operator, I want screenshots, user-provided assets, generated charts/timelines/maps, and open-license media supported in the MVP, so that the video can be visually useful without relying on risky third-party clips.
20. As a local creator/operator, I want Codex/Claude skills to synthesize sources into a research brief, so that reasoning-heavy work can use interactive AI tooling without becoming a hidden runtime API dependency.
21. As a local creator/operator, I want Codex/Claude skills to draft scripts and storyboard suggestions from local project files, so that the app and skills coordinate through inspectable artifacts.
22. As a local creator/operator, I want the frontend to write task request files for AI steps, so that I know what skill should be run and what outputs are expected.
23. As a local creator/operator, I want each skill run to produce structured JSON plus Markdown companions, so that the frontend can validate outputs while I can still read them in the IDE.
24. As a local creator/operator, I want per-task result/status files, so that AI steps are independently trackable, retryable, and debuggable.
25. As a local creator/operator, I want the frontend to validate imported AI artifacts, so that malformed, missing, or unsupported outputs do not corrupt the project.
26. As a local creator/operator, I want previous valid artifacts preserved when a new import fails, so that one bad skill run does not destroy approved work.
27. As a local creator/operator, I want the app to show rerun instructions when a skill output is invalid, so that I can recover without guessing.
28. As a local creator/operator, I want to manually edit imported artifacts when appropriate, so that small fixes do not always require another AI run.
29. As a local creator/operator, I want a research brief/source summary approval gate, so that I can verify the material before script generation.
30. As a local creator/operator, I want a script approval gate, so that narration is not generated from an unreviewed script.
31. As a local creator/operator, I want a storyboard/video plan approval gate, so that rendering does not start from an unapproved visual plan.
32. As a local creator/operator, I want approvals tied to artifact versions or hashes, so that later edits can invalidate stale approvals.
33. As a local creator/operator, I want downstream stages marked stale after important upstream edits, so that the system does not pretend old renders or narration still match.
34. As a local creator/operator, I want inline editing for summaries, scripts, and storyboard fields, so that normal review happens in the frontend instead of requiring file edits.
35. As a local creator/operator, I want request-regenerate controls for AI-generated stages, so that weak outputs can be replaced.
36. As a local creator/operator, I want the script to use a neutral factual YouTube explainer style, so that the video feels grounded rather than sensational.
37. As a local creator/operator, I want the script to include a clear hook, context, timeline, why-it-matters section, competing interpretations where relevant, and grounded conclusion, so that the story is coherent.
38. As a local creator/operator, I want scripts to avoid hype, political dunking, fake certainty, and unsupported claims, so that the output is credible.
39. As a local creator/operator, I want each important claim mapped back to sources, so that I can audit whether the video is supported.
40. As a local creator/operator, I want the minimum AI artifact set to include `research_brief`, `script`, `storyboard`, and `source_claims_map`, so that traceability is present before rendering.
41. As a local creator/operator, I want narration generated from approved script segments, so that audio matches reviewed text.
42. As a local creator/operator, I want a free/local TTS provider as the default where quality is acceptable, so that the MVP can run without paid voice services.
43. As a local creator/operator, I want TTS providers to be pluggable, so that paid or higher-quality voices can be added later.
44. As a local creator/operator, I want to preview narration by segment, so that bad voice output can be caught before final render.
45. As a local creator/operator, I want to regenerate narration per segment, so that a small problem does not force full regeneration.
46. As a local creator/operator, I want subtitles generated from narration timing, so that captions match the final audio.
47. As a local creator/operator, I want subtitles burned into the video by default, so that the output is watchable on platforms where captions may not be enabled.
48. As a local creator/operator, I want `.srt` and `.vtt` subtitle exports, so that captions remain available outside the burned-in video.
49. As a local creator/operator, I want final render blocked only when required narration or subtitle timing is missing, so that non-critical warnings do not stop progress.
50. As a local creator/operator, I want a storyboard/timeline JSON intermediate format, so that the visual plan can be previewed and validated before rendering.
51. As a local creator/operator, I want the video to include intro title cards, chapter/segment cards, source screenshots or approved clips, generated charts/timelines/maps where useful, lower-third source labels, burned-in subtitles, and an outro/summary card, so that the output feels intentionally composed.
52. As a local creator/operator, I want HyperFrames used for video composition, so that agents can compose video templates with HTML, CSS, and JavaScript while fitting the local workflow.
53. As a local creator/operator, I want FFmpeg-backed rendering, so that final video generation stays local and scriptable.
54. As a local creator/operator, I want render preflight checks for required assets, storyboard timing, rights warnings, and disk space, so that preventable render failures are caught early.
55. As a local creator/operator, I want renders written to temporary outputs first, so that partial failed renders do not overwrite a previous good video.
56. As a local creator/operator, I want previous successful renders preserved, so that retries do not destroy usable output.
57. As a local creator/operator, I want render logs preserved, so that failures can be diagnosed.
58. As a local creator/operator, I want guided recovery for each stage, so that errors lead to retry, skip, regenerate, manual edit, or continue-with-warning choices.
59. As a local creator/operator, I want the app to detect external file changes while the frontend is open, so that edits from the IDE or skill outputs do not silently conflict with loaded state.
60. As a local creator/operator, I want corrupted or missing project metadata to trigger repair/import-backup/create-copy options, so that projects remain recoverable.
61. As a local creator/operator, I want provider settings and API keys handled separately from project artifacts, so that project folders remain portable and secrets are not mixed into generated outputs.
62. As a local creator/operator, I want the system to aim for local/free publish-candidate quality, so that the result is more than a rough draft even if public upload still needs human review.
63. As a future implementer, I want stable module boundaries and artifact contracts, so that Codex/Claude skill steps can later be replaced by local or API providers without changing the project workspace contract.
64. As a future implementer, I want Node.js 22+ available for the repo, so that HyperFrames can run in the expected runtime.
65. As a future implementer, I want TypeScript schemas for project state, artifacts, approvals, and task handoffs, so that the frontend and backend agree on valid data.

## Module Design

### Project Workspace & Manifest

This new module encapsulates local video project folders, schema versioning, artifact references, stage statuses, approvals, timestamps, version/hash tracking, external-change detection, backup import, and repaired-copy flows.

Its public interface should expose project creation, project discovery, project loading, manifest validation, stage status updates, artifact registration, approval registration, stale-stage detection, conflict detection, backup import, and repaired-copy creation. Callers should not need to know the exact file layout beyond stable project and artifact identifiers.

This should be a deep module because nearly every other part of the system depends on the project-state contract staying predictable.

### Source Discovery & Capture

This new module encapsulates topic/query search, manual URL intake, Brave Search API discovery, optional OpenRouter Perplexity/Sonar discovery mode, page fetching, readable text extraction, screenshots, source metadata, issue states, retries, removals, manual pasted text, and continue-without-source decisions.

Its public interface should expose source search, source add, source fetch/capture, source retry, source removal, source issue updates, source metadata reads, and source approval/readiness state. Callers should see source records with status, extracted content references, screenshot references, and issue details rather than raw scraping internals.

### Asset & Rights Registry

This new module encapsulates screenshots, uploaded assets, source-page captures, generated simple visuals, stock/open-license media, user-provided clips, official-source clip metadata, attribution, rights notes, clip length, approval status, and render warnings.

Its public interface should expose asset registration, asset metadata updates, rights-status updates, attribution reads, usage checks, and render-readiness warnings. It should make rights-unclear media visible to the frontend and renderer without pretending to provide legal judgment.

### Agent Skill Handoff

This new module encapsulates the file contract between the application and Codex/Claude skills. It owns per-task request/result files, expected inputs, expected outputs, timestamps, output artifact references, validation state, error and warning messages, JSON plus Markdown companion artifacts, and previous-valid-version preservation.

Its public interface should expose task request creation, task status reads, result import, output validation, reimport, rerun-instruction generation, and recovery choices. Callers should not need to parse arbitrary skill directories directly.

### Research/Script/Storyboard Artifact Model

This new module encapsulates the required AI-generated artifact types: `research_brief`, `script`, `storyboard`, and `source_claims_map`. It hides validation, versioning, claim-to-source traceability, inline-edit persistence, artifact hashing, and downstream invalidation triggers.

Its public interface should expose artifact load/save, schema validation, version/hash generation, editable fields, claim-source lookups, and artifact-to-stage readiness checks.

The decision-rich artifact set from the grill-me is:

```ts
type RequiredAiArtifacts =
  | "research_brief"
  | "script"
  | "storyboard"
  | "source_claims_map";
```

The exact schemas can evolve during implementation, but they must preserve source traceability, reviewability, and frontend validation.

### Approval Workflow

This new module encapsulates approval gates for research brief/source summary, script, and storyboard/video plan. It owns approval records tied to artifact version/hash and determines when edits invalidate downstream stages.

Its public interface should expose approval creation, approval reads, approval invalidation, stage unlock decisions, and stale-approval warnings. Approval should be explicit rather than inferred from file existence.

The approval record should preserve the decision from the grill-me:

```ts
type ApprovalRecord = {
  stage: "research_brief" | "script" | "storyboard";
  artifactVersion: string;
  artifactHash: string;
  approver: string;
  approvedAt: string;
  notes?: string;
  invalidatesDownstream: boolean;
};
```

### Local Frontend

This new module is a Vite + React + TypeScript local browser app. It encapsulates the project browser, project dashboard, stage tabs, review/edit surfaces, upload controls, source issue cards, provider selection, approval controls, regeneration requests, narration previews, render readiness, outputs, and guided recovery states.

Its public interface is user-facing rather than library-facing: screens and interactions for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. Internally it should talk to backend APIs and shared schemas rather than directly mutating arbitrary project files.

### Local Orchestration Backend

This new module is a Fastify + TypeScript local orchestration backend. It encapsulates file I/O, typed route handling, schema validation, multipart uploads, project APIs, source jobs, skill handoff APIs, TTS jobs, render jobs, logs, and coordination between frontend interactions and local project files.

Its public interface should be local HTTP APIs consumed by the frontend. It should provide stable endpoints for project management, source operations, asset upload, artifact import/edit, approval actions, narration/subtitle jobs, render preflight, render execution, and output discovery.

### Narration & Subtitle Pipeline

This new module encapsulates pluggable TTS providers, the free/local default voice path, segment-level narration generation, preview, regeneration, skip/edit choices where safe, subtitle timing, `.srt`/`.vtt` export, burned-in subtitle readiness, and blocking rules for missing required audio/timing.

Its public interface should expose provider configuration, segment generation, segment preview metadata, regeneration, subtitle generation, subtitle export, readiness validation, and narration/subtitle warnings.

### Storyboard Timeline & HyperFrames Renderer

This new module encapsulates storyboard/timeline JSON, template-based composition, title cards, chapter/segment cards, source screenshots or approved clips, subtle pan/zoom, generated charts/timelines/maps where useful, lower-third source labels, burned-in subtitles, outro/summary cards, render preflight, temporary output handling, FFmpeg/HyperFrames execution, logs, and preservation of previous successful renders.

Its public interface should expose storyboard validation, timeline preparation, render preflight, render start/status, log retrieval, output registration, and previous-render preservation. It should use HyperFrames by HeyGen for composition and FFmpeg for local rendering.

### Provider Configuration

This new module encapsulates provider settings for Brave Search, OpenRouter Perplexity/Sonar, future local/API AI providers, and future paid services. It should keep provider configuration and secrets separate from portable project artifacts.

Its public interface should expose available providers, selected provider per stage where relevant, validation of required configuration, and cost-conscious defaults. Brave Search should be the default discovery provider, and OpenRouter Perplexity/Sonar should be selectable when deeper research behavior is useful.

## Implementation Decisions

- The project is a single integrated system, not a set of independent sections.
- The primary user is the local creator/operator.
- The MVP format is a 5-10 minute news explainer or current-events recap from a topic, company, person, event, or recent-news query.
- The app should support app-driven source discovery/capture where practical and manual curation by the user. It should not require the user to have all sources ready up front.
- Source discovery should default to Brave Search API, with an OpenRouter Perplexity/Sonar option available in the frontend for deeper research-style behavior.
- Application code owns deterministic product infrastructure: local frontend, project file/folder contract, source fetching/capture, asset tracking, approval state, narration/subtitles/render orchestration, and video rendering.
- Codex/Claude skills are the development-phase AI execution layer for source synthesis, research brief generation, script drafting/revision, and storyboard suggestions.
- Skill steps coordinate with the app through manifest/status handoff. The frontend writes task request/status files; the user runs the skill from CLI/IDE; the skill writes outputs and completion/status files; the frontend detects or imports completion and validates artifacts.
- Skill artifacts should include structured JSON for app consumption plus Markdown companions for human review/debugging.
- Each AI step should have its own request/result files, timestamps, input references, output references, validation state, and error/warning messages.
- The minimum AI-generated artifacts before render are `research_brief`, `script`, `storyboard`, and `source_claims_map`.
- The `source_claims_map` must link important script claims back to sources so that the final video remains evidence-traceable.
- The local browser frontend should be visually pleasing and should be the normal review/edit/approval surface.
- The frontend structure should be project browser first, then project dashboard stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.
- Review/edit mechanics should include inline edits for summaries, scripts, and storyboard fields, plus stage-specific notes, URL additions, screenshot uploads, and approve/request-regenerate controls.
- Approval records should be tied to artifact version/hash and include stage, artifact version/hash, approver, timestamp, notes, and downstream invalidation behavior.
- MVP storage should be local file-based project workspaces with one isolated folder per video project.
- Each project should have a versioned manifest with schema version, stage statuses, timestamps, and artifact paths.
- The frontend should detect external changes, validate metadata on load, warn on conflicts, and offer reload, import backup, or create repaired copy.
- The failure/recovery posture is guided recovery: preserve files, show stage-specific errors, allow retry/skip/regenerate where safe, and keep projects resumable from the last valid step.
- Source gathering failures should keep successful sources, mark failed/partial sources with issue cards, and let the user retry, remove, manually paste text, upload a screenshot, or approve continuing without that source.
- Skill output failures should be caught by frontend import validation. The system should keep the previous valid version and offer reimport, rerun instructions, manual edit, or continue with warnings.
- Narration/subtitle generation should work by script segment, with preview status per segment and per-segment regeneration/edit/skip where safe.
- Final render should be blocked only when required narration or subtitle timing is missing.
- Render failures should be mitigated through preflight checks, temporary outputs, preserved logs, previous successful render preservation, and retry after fixes.
- Script style should be neutral, factual YouTube explainer voice with a clear hook, concise context, timeline, why-it-matters section, competing interpretations where relevant, and grounded conclusion.
- The script should avoid hype, sensational claims, political dunking, and fake certainty.
- Visual/media baseline should be conservative: source-page screenshots, user-provided screenshots/assets, generated simple charts/timelines/maps, and stock/open-license media when available.
- Third-party video clips are out of the default MVP path unless user-provided or clearly rights-allowed.
- Official-source clips are not automatically copyright-safe. They should require clear reuse/press-kit/license terms, user-provided/manual approval, or short attributed commentary/news/explainer use treated as a fair-use candidate. The system should store source URL, rights note, clip length, and approval status, and flag rights unclear before render.
- Narration should begin with the best reasonable free/local TTS option behind a pluggable provider interface.
- Paid/high-quality voices and AI voice cloning are future directions, not MVP requirements.
- Subtitles should be generated from narration timing, burned into the video by default, and exported as `.srt` and `.vtt`.
- Rendering should use a template/storyboard-based renderer with storyboard/timeline JSON as the intermediate format.
- Video composition should use HyperFrames by HeyGen, selected because it is agent-oriented, supports AI skills, and lets agents compose videos with HTML, CSS, and JavaScript while fitting the local render/storyboard workflow.
- HyperFrames requires Node.js 22+ and FFmpeg. Implementation should make Node.js 22+ available for this repo, such as with a project-local `.nvmrc`, and ensure tooling uses Node 22 rather than a Node 20 PATH.
- The local frontend/backend stack should be Vite + React + TypeScript with a Fastify + TypeScript local orchestration backend.
- Fastify is chosen for the local backend because its plugin model, typed route handling, schema validation, and multipart ecosystem fit project files, upload handling, task status APIs, TTS jobs, and HyperFrames/FFmpeg render orchestration.
- During development, keep everything free/local where practical and prove the system end-to-end before adding paid features.
- Providers should be swappable so later paid/local providers can be added without changing the project file contract.
- MVP output should target local/free publish-candidate quality: coherent story, understandable narration, readable/timed subtitles, traceable claims, no broken or missing required assets, visually intentional template output, and recoverable errors. Public upload still requires human review and may need manual polish.

## Testing Decisions

- Write automated tests for Project Workspace & Manifest. Good tests cover project creation, project discovery, manifest schema validation, artifact registration, approval registration, stale-stage detection, external-change detection, corrupted metadata handling, and repaired-copy/backup-import behavior.
- Write automated tests for Source Discovery & Capture. Good tests cover provider selection, manual URL intake, successful source capture, failed/partial source issue states, retries, removals, pasted text fallback, screenshot fallback, and continuing without a failed source.
- Write automated tests for Agent Skill Handoff. Good tests cover request file creation, expected input/output declarations, status/result import, missing output handling, invalid JSON handling, schema validation errors, previous-valid-version preservation, and rerun/reimport/manual-edit recovery states.
- Write automated tests for Research/Script/Storyboard Artifact Model. Good tests cover required artifact validation, artifact version/hash changes after edits, claim-to-source lookup, source claims map validation, inline edit persistence, and downstream invalidation triggers.
- Write automated tests for Approval Workflow. Good tests cover approval creation, approvals tied to artifact versions/hashes, stale approval detection after edits, downstream invalidation, and stage unlock decisions.
- Write automated tests for Local Orchestration Backend. Good tests cover typed route validation, project APIs, upload handling, source operation APIs, artifact import/edit APIs, approval APIs, narration job APIs, render preflight APIs, and error responses.
- Write automated tests for Narration & Subtitle Pipeline. Good tests cover segment generation state, segment preview metadata, regeneration, missing audio/timing blocking rules, subtitle timing output, `.srt`/`.vtt` export, and provider configuration errors.
- Write automated tests for Storyboard Timeline & HyperFrames Renderer. Good tests cover storyboard validation, missing asset detection, rights-warning propagation, timing validation, disk/preflight failure reporting, temporary output handling, previous successful render preservation, and log capture.
- Add lighter but focused frontend component/workflow tests for project switching, source issue cards, provider selection, inline artifact editing, approval state, artifact import validation, narration segment status, render readiness, and outputs display.
- Use shared schemas in tests wherever possible so frontend, backend, and file artifacts are validated against the same contract.
- Do not attempt to fully test legal/copyright judgment because the MVP does not make legal determinations. Test that rights metadata, warnings, and manual approval gates behave correctly.
- Do not require full end-to-end video quality assertions in early tests. Start with preflight, timeline, and render-output existence/integrity checks, then add visual regression or sample-render checks once templates stabilize.

## Out of Scope

- Multi-user workflows.
- Cloud hosting.
- Fully automated publishing.
- Direct YouTube upload.
- Advanced timeline editing.
- Automatic legal or copyright judgment.
- Paid provider integrations as required MVP dependencies.
- Voice cloning.
- Thumbnail generation.
- Analytics.
- Evergreen documentaries.
- Tutorials.
- Fictional storytelling.
- Shorts.
- Highly edited entertainment formats.
- Treating official-source video clips as automatically copyright-safe.
- Using Codex or Claude subscription access as a hidden in-app runtime API.
- A full collaborative editor with comments, change tracking, and rich multi-user review.
- Timeline-first editing as the main MVP interface.

## Further Notes

- There were no unresolved items under `## Open flags` in the grill-me file.
- Brave Search API has a cost boundary: the user has an API key with monthly free usage, with paid usage after the included credits. The product should make this cost posture visible enough that provider choices are intentional.
- OpenRouter Perplexity/Sonar is optional and usage-based. It should be selectable when deeper research behavior is useful, not the default requirement.
- The system should keep project artifacts portable and inspectable. Secrets and provider credentials should not be embedded in project outputs.
- The MVP should maintain a clear split between application code and AI skills. App code should gather, organize, validate, and render; skills should synthesize, draft, and suggest using stable local inputs and outputs.
- Later product direction may replace skill-driven AI steps with local or API provider adapters, but the project file contract should remain stable enough that this does not require redesigning the frontend workflow.
- Later product direction may include paid AI voice services and the user's own AI-cloned voice, but this is explicitly deferred from the MVP.
- The first implementation should prioritize getting the full local workflow working end to end before optimizing for polish, provider variety, or automation breadth.
