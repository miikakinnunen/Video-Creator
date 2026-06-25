# News-to-Video: grill-me / Discovery Notes
Date: 2026-06-18 · Goal: Discover and capture requirements for a local-first system that researches news or topics, supports human review, drafts an approved script, and generates a narrated YouTube-style video with subtitles and source/media visuals.

## Topics
- [x] 1. Product goal and target user
- [x] 2. Supported video types and topics
- [x] 3. News/research source discovery
- [x] 4. User review and approval workflow
- [x] 4a. Operator interface for review/edit/approval - added because: user raised that terminal interaction would feel clunky and asked whether approvals should happen through the IDE or a separate local frontend.
- [x] 5. Script generation and editorial style
- [x] 6. Media capture, screenshots, clips, and copyright limits
- [x] 7. Narration, subtitles, and voice options
- [x] 8. Video composition and rendering pipeline
- [x] 9. Free/open-source vs paid service boundaries
- [x] 10. Codex skills vs application code split
- [x] 11. Storage, project state, and resumability
- [x] 12. MVP scope and acceptance criteria
- [x] 13. Failure modes and recovery - added 2026-06-24 because the newer grill-me rules require dedicated failure-mode coverage for external I/O, multi-step pipelines, user-provided input, and background/asynchronous processes.
- [x] 14. Agent-skill handoff and artifact contracts - added 2026-06-24 because the newer grill-me rules require handoff/coordination mechanics, not only data-contract decisions, when multiple components or agents exchange work.
- [x] 15. Frontend workflow and approval UX details - added 2026-06-24 because the initial interview locked "local browser frontend" but did not deeply cover screens, edit/review mechanics, validation, or how user additions attach to approval stages.
- [x] 16. MVP exclusions and quality bar - added 2026-06-24 because the initial interview captured broad acceptance criteria but not enough explicit v1 exclusions, minimum quality thresholds, or stop/go standards.

## Summary / key decisions
- Project shape: single integrated system, not split into independent sections.
- Planning priority: MVP that runs locally where possible.
- Cost posture: prefer free/open-source options, while explicitly flagging where paid APIs may be unavoidable or materially better.
- Workflow intent: research recent news or a given topic, organize fetched/user-provided materials into a deterministic project structure, use agent skills for AI-heavy synthesis/script/storyboard steps during development, request user approvals in the frontend, then generate a narrated video with subtitles and source/media visuals.
- Product target: primary user is the local creator/operator. The first version should produce one polished 5-10 minute YouTube-ready video from a topic or recent-news query, with manual approval gates before script finalization and before video rendering.
- Supported MVP format: news explainer/current-events recap videos from a user-provided topic, company/person/event, or recent-news query. Evergreen documentaries, tutorials, fictional storytelling, shorts, and highly edited entertainment formats are out of scope for the MVP.
- Research approach: use a hybrid flow where application code handles deterministic source gathering where practical: user-provided URLs, web/RSS/search-page discovery, page fetching, readable text extraction, screenshots, and source metadata. Agent skills handle reasoning-heavy work over the gathered source files: deduplication, compact summaries, gap detection, and synthesis. The user can add URLs, notes, or screenshots before script generation.
- Approval gates: use three approval gates in the local browser frontend: approve or edit gathered source summary/research brief, approve or edit generated script, and approve a lightweight video plan/storyboard before rendering.
- Operator interface: MVP should use a visually pleasing local browser frontend for user review/edit/approval. The terminal may remain useful for orchestration/logs and the IDE for advanced edits/debugging, but normal use should happen in the frontend. Each human approval section should support additional user input such as URLs, notes/information additions, and uploaded/provided screenshots.
- Script style: neutral, factual YouTube explainer voice with a clear hook, concise context, timeline of what happened, why it matters, competing interpretations where relevant, and a grounded conclusion. Avoid hype, sensational claims, political dunking, or fake certainty. Script output should include narration text plus scene/visual suggestions tied to sources.
- Visual/media baseline: start conservatively with screenshots of source pages, user-provided screenshots/assets, generated simple charts/timelines/maps where useful, and stock/open-license media when available. Avoid downloading or reusing third-party video clips in the MVP unless the user explicitly provides them or rights are clearly allowed. Always retain source attribution metadata for visuals.
- Official-source video clips policy: official source does not automatically mean copyright-safe. Use official-source clips only when clear reuse/press-kit/license terms allow it, the user manually marks the clip as approved/provided and accepts responsibility, or the use is short, attributed, commentary/news/explainer-driven, and treated as a fair-use candidate rather than copyright-free. The system should store source URL, rights note, clip length, and approval status, and visually flag "rights unclear" before render.
- Narration/subtitles: MVP should start with generated narration using the best reasonable free/local TTS option, behind a pluggable provider interface so paid/high-quality voices can be added later. Later direction may include paid AI voice services that can generate narration using the user's own AI-cloned voice. Subtitles should be generated from narration timing, burned into the video by default, and exported as `.srt`/`.vtt`. User should be able to preview/regenerate narration before final render.
- Rendering approach: MVP should use a template-based renderer with intro title card, chapter/segment cards, source screenshots or clips with subtle pan/zoom, generated charts/timelines when useful, lower-third source labels, burned-in subtitles, and outro/summary card. Use `ffmpeg` or a wrapper around it for final rendering, with storyboard/timeline JSON as the intermediate format that the frontend can preview before final render.
- Cost boundary: during development, keep everything free/local where practical and prove the system end-to-end before adding paid features. Local project storage, local rendering, local/browser frontend, open-source scraping/capture tools, local TTS if acceptable, and local subtitle generation are preferred for MVP. Paid services may be added later only if they provide enough value, especially for higher-quality LLM research/scripting, web search APIs, premium TTS/voice cloning, stock media, and hosting/deployment. Providers should be swappable.
- Codex/Claude vs code split: use normal application code for deterministic product infrastructure: local frontend, project file/folder contract, source fetching/capture, asset tracking, approval state, narration/subtitles/render orchestration, and video rendering. Use Codex/Claude skills as the development-phase AI execution layer for source synthesis, research brief generation, script drafting/revision, and storyboard suggestions. The app writes predictable inputs; skills read them and write structured outputs; the frontend reloads and presents those outputs. Later, each skill step can be replaced by local/API provider adapters without changing the project file contract.
- Storage/resumability: MVP should use local file-based project workspaces, with one isolated folder per video project. Store sources, extracted text, screenshots/assets, user notes, research briefs, script drafts, storyboard JSON, narration audio, subtitle files, render outputs, and approval state in predictable locations. The frontend should support a multi-folder/project browser so the user can switch between projects without mixing state, and it should reopen existing projects at the last completed step.
- Source gathering clarification: MVP should not require the user to have all sources ready, and should not rely on AI blindly gathering everything as the primary pipeline. The app should perform basic source discovery/capture where practical, the user curates by adding/removing URLs, notes, screenshots, and assets, and skills synthesize/evaluate the gathered source folder and suggest missing searches/sources.
- MVP acceptance criteria: a successful MVP lets the user create a new local video project, enter a topic/query, gather candidate sources/assets through app-driven source discovery/capture where practical, add or remove URLs/notes/screenshots/assets manually, invoke Codex/Claude skills over the project folder to generate a research brief, script, and storyboard, review/edit/approve each stage in the frontend, generate local narration/subtitles, render a 5-10 minute video with source visuals and burned-in subtitles, and reopen/switch between projects without state mixing.
- Failure/recovery posture: MVP should use guided recovery. It should preserve project files, show stage-specific error states, allow retry/skip/regenerate where safe, and keep projects resumable from the last valid step.
- Source gathering failures: keep successful sources, mark failed/partial sources with per-source issue cards, and let the user retry, remove, manually paste text, upload a screenshot, or approve continuing without that source.
- Skill output failures: frontend should validate expected files, schemas, and required fields when importing Codex/Claude skill outputs. It should flag unsupported or malformed outputs, keep the previous valid version, and offer re-import, rerun instructions, manual edit, or continue with warnings.
- Narration/subtitle failures: generate and preview narration/subtitles by script segment. Show status per segment, allow regenerate/edit/skip where safe, and block final render only if required narration or subtitle timing is missing.
- Render failures: run preflight checks for required assets, storyboard timing, and disk space; write renders to a temporary output; preserve logs; keep the previous successful render; and offer retry after fixes.
- Project storage conflicts: each project should have a versioned manifest with schema version, stage statuses, timestamps, and artifact paths. The frontend should detect external changes, validate metadata on load, warn on conflicts, and offer reload, import backup, or create repaired copy.
- Agent-skill coordination: use manifest/status handoff. The frontend writes a task request/status file with expected inputs and outputs; the user runs the Codex/Claude skill from CLI/IDE; the skill writes outputs plus a completion/status file; the frontend detects or imports completion and validates artifacts.
- Skill artifact format: skills should write structured JSON for app consumption plus Markdown companion files for human review/debugging. JSON artifacts are validated by the frontend; Markdown files make CLI/IDE workflows readable.
- Skill task status: use per-task request/result files. Each AI step should have its own request file, status/result file, timestamps, input artifact references, output artifact references, validation state, and error/warning messages.
- Minimum AI-generated artifacts before render: `research_brief`, `script`, `storyboard`, and `source_claims_map`. The `source_claims_map` should link important claims back to sources so the script has traceable evidence.
- Frontend workflow structure: use a project browser first, then each project has dashboard-style stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. Each stage should show status and approval controls.
- Frontend review/edit mechanics: each stage should support inline edits for summaries, scripts, and storyboard fields, plus stage-specific notes, URL additions, screenshot uploads, and approve/request-regenerate controls.
- Approval state: use approval records tied to artifact version/hash. Each approval stores stage, artifact version/hash, approver, timestamp, notes, and whether later edits invalidate downstream stages.
- MVP exclusions: exclude multi-user/cloud hosting, fully automated publishing, advanced timeline editing, automatic legal/copyright judgment, paid provider integrations, voice cloning, thumbnail generation, analytics, and direct YouTube upload. Keep basic source discovery/capture, screenshots, skill workflow, local narration/subtitles, and template rendering in scope.
- MVP quality bar: target local/free publish-candidate quality, between private-use draft and publish-ready automation. Main priority is a working end-to-end system, but it should aim to produce quality videos rather than rough drafts: coherent story, understandable narration, readable/timed subtitles, traceable claims, no broken or missing required assets, visually intentional template output, and recoverable errors. Public upload should still require human review and may need manual polish.

## Decision table
| Area | Decision | Rationale | Status |
| --- | --- | --- | --- |
| Project shape | Single integrated system | Workflow state, approvals, source assets, AI skill outputs, narration, subtitles, and rendering are tightly coupled for MVP. | Locked |
| Primary user | Local creator/operator | First version is for personal/local operation, not multi-user SaaS. | Locked |
| MVP video format | 5-10 minute news explainer/current-events recap | Keeps pipeline focused and avoids documentary/tutorial/shorts scope expansion. | Locked |
| Research approach | App gathers/captures sources where practical; user curates; skills synthesize | Keeps source state inspectable and reproducible while using AI for reasoning-heavy work. | Locked |
| Review interface | Visually pleasing local browser frontend | Terminal/IDE-only approval would be clunky for source cards, scripts, screenshots, and storyboard review. | Locked |
| Approval gates | Research brief/source summary, script, and lightweight storyboard/video plan | Human review remains in control before script finalization and rendering. | Locked |
| Runtime AI during development | Codex/Claude skills over project folders | Uses subscription-backed interactive tools without treating them as product APIs. | Locked |
| Future AI providers | Swappable local/API provider adapters | Allows paid/local providers later without changing the project file contract. | Locked |
| Media rights posture | Conservative rights tracking and explicit approval for unclear official-source clips | Official source does not automatically mean copyright-safe. | Locked |
| Storage | Local file-based project workspaces with one isolated folder per video | Supports resumability, project switching, and skill/file-contract workflows. | Locked |
| Rendering | Template/storyboard-based renderer using ffmpeg or wrapper | Keeps MVP buildable while allowing richer templates later. | Locked |
| Failure recovery | Guided recovery | Preserves files and gives retry/skip/regenerate controls without overbuilding automated repair in v1. | Locked |
| Project state integrity | Versioned project manifest | Lets the frontend detect external changes, validate project metadata, and recover from conflicts or corruption. | Locked |
| Agent-skill handoff | Manifest/status files | Keeps skill execution manual/subscription-friendly while giving the frontend deterministic completion and validation signals. | Locked |
| Skill artifact format | Structured JSON plus Markdown companions | Gives the app a stable contract while keeping outputs readable/debuggable in CLI/IDE workflows. | Locked |
| Skill task status | Per-task request/result files | Makes each AI step independently trackable, retryable, and debuggable. | Locked |
| Required AI artifacts | `research_brief`, `script`, `storyboard`, `source_claims_map` | Keeps MVP focused while preserving traceability from script claims to sources. | Locked |
| Frontend structure | Project dashboard with stage tabs | Keeps pipeline progress visible and avoids making the MVP timeline-first too early. | Locked |
| Review/edit UX | Inline edits plus notes/additions | Makes the frontend the normal operator surface without building a full collaborative editor in MVP. | Locked |
| Approval state | Approval records with artifact version/hash | Prevents stale approvals when edited artifacts should invalidate downstream stages. | Locked |
| MVP exclusions | Balanced exclusions | Keeps v1 useful while avoiding multi-user/cloud/publishing/advanced editing/provider sprawl. | Locked |
| MVP quality bar | Local/free publish-candidate quality | Aim for quality videos with free/local tools while accepting that public upload still requires human review and possible manual polish. | Locked |

## Pivots / revisions
- 2026-06-18: Research/source workflow revised after Topic 10. Initial phrasing implied the system might directly summarize/deduplicate inside app code; final decision is a hybrid file-contract workflow where app code gathers/captures deterministic materials and Codex/Claude skills handle AI-heavy synthesis/script/storyboard tasks.
- 2026-06-24: Supplemental pass added to align this capture with the newer grill-me rules. Four topics were added: failure modes and recovery, agent-skill handoff/artifact contracts, frontend workflow/approval UX details, and MVP exclusions/quality bar.

## Q&A log
### Q1 - Product goal and target user
- Asked: Who is this system primarily for, and what should a successful first version produce?
- Captured: User accepted the recommended answer: the system is primarily for them as a local creator/operator, and the first version should produce one polished 5-10 minute YouTube-ready video from a topic or recent-news query, with manual approval gates before script finalization and before video rendering.
- Flags: None.

### Q2 - Supported video types and topics
- Asked: What kinds of videos should the MVP support first?
- Captured: User accepted the recommended answer: start with news explainer/current-events recap videos where the user provides either a topic, a company/person/event, or a recent-news query. Exclude evergreen documentaries, tutorials, fictional storytelling, shorts, and highly edited entertainment formats from the MVP so the pipeline stays focused.
- Flags: None.

### Q3 - News/research source discovery
- Asked: How should the MVP find and choose sources for a topic?
- Captured: User initially accepted the recommended answer: use a hybrid approach where the system searches the web for recent articles and primary sources, prioritizes reputable outlets and original documents, deduplicates repeated reporting, and presents a compact source summary with links. Later revised under Topic 10: application code should handle deterministic source gathering/capture into files where practical, while Codex/Claude skills handle AI-heavy deduplication, summarization, gap detection, and synthesis over those files. The user can add URLs, notes, or screenshots manually before script generation.
- Flags: Updated by Topic 10 hybrid file-contract decision.

### Q4 - User review and approval workflow
- Asked: Where should the MVP require manual review or approval?
- Captured: User accepted the recommended three approval gates: source summary review/edit, script review/edit, and lightweight video plan/storyboard review before rendering. User also raised a product/interface concern: terminal interaction feels clunky, and they want to decide whether approvals happen through the IDE or a separate local frontend.
- Flags: Resolved by Q4a: approval/edit interaction should happen in a local browser frontend.

### Q4a - Operator interface for review/edit/approval
- Asked: Can we lock in a local browser frontend for user review/edit/approval, backed by local application code?
- Captured: User agreed the frontend is the way to go. It should be visually pleasing and support additional user input for each human approval section, including URLs, information additions/notes, and screenshots.
- Flags: None.

### Q5 - Script generation and editorial style
- Asked: What should the generated script sound like?
- Captured: User accepted the recommended answer: use a neutral, factual YouTube explainer style with a clear hook, concise context, timeline of what happened, why it matters, competing interpretations where relevant, and a grounded conclusion. Avoid hype, sensational claims, political dunking, or fake certainty. The script should include narration text plus scene/visual suggestions tied to sources.
- Flags: None.

### Q6 - Media capture, screenshots, clips, and copyright limits
- Asked: What should the MVP be allowed to use visually?
- Captured: User accepted the recommended conservative visual policy: use screenshots of source pages, user-provided screenshots/assets, generated simple charts/timelines/maps, and stock/open-license media when available; avoid downloading/reusing third-party video clips unless user-provided or rights are clearly allowed; retain source attribution metadata. User also asked whether clips from official sources, such as game publisher patch videos, are likely okay from a copyright perspective.
- Flags: Resolved by Q6a: official-source clips are not automatically copyright-safe and require clear rights, user approval, or fair-use-candidate handling.

### Q6a - Official-source video clip policy
- Asked: Can we lock in a policy that official-source clips are allowed only with clear reuse/press-kit/license terms, user-provided/manual approval, or short attributed commentary/news/explainer use treated as a fair-use candidate rather than copyright-free?
- Captured: User agreed to lock the policy. Official-source clips should not be treated as automatically copyright-safe. The system should retain source URL, rights note, clip length, and approval status, and flag rights-unclear assets before render.
- Flags: None.

### Q7 - Narration, subtitles, and voice options
- Asked: What narration and subtitle setup should the MVP use?
- Captured: User accepted the recommended answer: start with generated narration using the best free/local TTS option we can reasonably support, with a pluggable provider interface so paid/high-quality voices can be added later. Generate accurate subtitles from narration timing, burn them into the video by default, and export `.srt`/`.vtt` subtitle files. Allow the user to preview/regenerate narration before final render. User also noted a likely later direction: paid AI voice services that can create narration with their own AI-generated/cloned voice.
- Flags: None.

### Q8 - Video composition and rendering pipeline
- Asked: What should the generated video look like structurally?
- Captured: User accepted the recommended answer: use a template-based renderer for the MVP with intro title card, chapter/segment cards, source screenshots or clips with subtle pan/zoom, generated charts/timelines when useful, lower-third source labels, burned-in subtitles, and an outro/summary card. Use `ffmpeg` or a wrapper around it for rendering, with storyboard/timeline JSON as the intermediate format that the frontend can preview before final render.
- Flags: None.

### Q9 - Free/open-source vs paid service boundaries
- Asked: Where are you willing to use paid services, and where should the system stay free/local?
- Captured: User accepted the recommended answer and clarified that in the development phase they want to keep everything free. Once the system is working, paid features can be implemented if they provide enough value. MVP should be free/local wherever practical: local project storage, local rendering, local/browser frontend, open-source scraping/capture tools, local TTS if quality is acceptable, and local subtitle generation from narration timing. Paid services are acceptable later or optionally for higher-quality LLM research/scripting, web search APIs, premium TTS/voice cloning, stock media, and hosting/deployment. Architecture should make providers swappable.
- Flags: None.

### Q10 discussion - Codex subscription for AI runtime work
- Asked: Before locking the Codex skills vs application code split, user asked whether script making and related AI processes can use the Codex subscription.
- Captured: At this point no implementation decision was locked yet. The session distinguished Codex as a development/agent surface from the app's runtime LLM provider and investigated whether Codex subscription access could or should power local app runtime steps like research summarization and script generation.
- Flags: Resolved by Q10: MVP uses a hybrid file-contract workflow with Codex/Claude skills for development-phase AI work, not direct in-app subscription-backed API calls.

### Q10 discussion - Claude Code CLI/SDK for AI runtime work
- Asked: Would the case be different if using Claude Code CLI; could AI-required parts be handed to that?
- Captured: Claude Code CLI can be used with a Claude subscription for interactive and one-off coding-agent workflows, but current Claude Agent SDK docs say SDK/product integrations should use API-key authentication and that Anthropic does not allow third-party developers to offer claude.ai login or rate limits for products unless previously approved. For this project, shelling out to Claude Code CLI with a subscription might be possible as a personal local automation experiment, but it is not the recommended runtime architecture for source summarization/script generation. The cleaner design remains a swappable runtime provider interface: local/free models first, then API-key providers such as Anthropic/OpenAI if paid features are worth it.
- Flags: Resolved by Q10: use Codex/Claude skills as the development-phase AI execution layer, with future local/API provider adapters possible.

### Q10 discussion - Frontend gathers materials, CLI/IDE skill performs AI tasks
- Asked: Could the frontend gather information into predetermined places, then a Codex/Claude skill used directly from CLI/IDE points at those materials to perform AI-heavy tasks such as script generation?
- Captured: User proposed a hybrid workflow: the local frontend/app owns gathering and organizing inputs into predictable files/locations, while Codex/Claude skills are invoked manually from CLI/IDE to perform AI tasks over those materials. This could use subscription-backed interactive tooling without pretending it is a normal product API. The session then decided this is the intended MVP workflow, not just an optional development/bridge mode.
- Flags: Resolved by Q10: this hybrid frontend-plus-agent-skill workflow is the intended MVP architecture.

### Q10 - Codex skills vs application code split
- Asked: Should the MVP use normal application code, Codex/Claude skills, or a hybrid for AI-related steps?
- Captured: User agreed to the hybrid file-contract architecture. Normal application code should handle deterministic infrastructure and UI: frontend, project folders/files, user uploads, source fetching/capture where practical, approval state, asset tracking, narration/subtitles/render orchestration, and final rendering. Codex/Claude skills should handle development-phase AI-heavy tasks using subscription-backed interactive tooling: source synthesis, research brief generation, script drafting/revision, and storyboard suggestions. The frontend/app writes predictable inputs; skills read those materials and write structured outputs; the frontend presents outputs for review. Earlier research-gathering decisions should be revised as needed to reflect this split. Later, skill steps can be replaced by local/API provider adapters without changing the file contract.
- Flags: None.

### Q11 - Storage, project state, and resumability
- Asked: How should projects and intermediate artifacts be stored?
- Captured: User accepted the recommended answer: use a local file-based project workspace for the MVP, with one folder per video project. Store sources, extracted text, screenshots/assets, user notes, research briefs, script drafts, storyboard JSON, narration audio, subtitle files, render outputs, and approval state in predictable locations. The frontend should be able to reopen an existing project and resume from the last completed step. User added that the frontend should support a multi-folder/project-browser structure so they can switch between projects and avoid confusing or mixing projects with each other.
- Flags: None.

### Q12 discussion - Source gathering ownership
- Asked: For MVP acceptance, should source/asset gathering use hardcoded predetermined sources, skills, or application code; does the user need to already have news sources available?
- Captured: User accepted the recommended clarification: MVP should support app-driven source discovery/capture where practical, plus manual user curation. It should not require the user to already have all sources, and should not make AI skills the only/main gathering mechanism. A user should be able to start with a topic/query; the app gathers candidate sources using feasible free/local methods and configurable source inputs; the user adds/removes URLs, notes, screenshots, and assets; skills then summarize/evaluate gathered sources and can recommend missing searches/sources.
- Flags: None.

### Q12 - MVP scope and acceptance criteria
- Asked: Can we lock the final MVP acceptance criteria?
- Captured: User agreed to lock the updated MVP acceptance criteria: create a new local video project, enter a topic/query, gather candidate sources/assets through app-driven source discovery/capture where practical, add or remove URLs/notes/screenshots/assets manually, invoke Codex/Claude skills over the project folder to generate a research brief, script, and storyboard, review/edit/approve each stage in the frontend, generate local narration/subtitles, render a 5-10 minute video with source visuals and burned-in subtitles, and reopen/switch between projects without state mixing.
- Flags: None.

### Q13 - Failure modes and recovery
- Asked: For the MVP, what should happen when a workflow step fails, partially completes, or produces bad output?
- Options offered: 1. Minimal recovery - show the error, preserve files, and let the user manually retry or fix inputs. 2. Guided recovery (Recommended) - preserve files, show stage-specific error states, allow retry/skip/regenerate where safe, and keep the project resumable from the last valid step. 3. Automated recovery - automatically retry, repair, or continue through failures where possible, with user review only for serious errors.
- Captured: User selected option 2, guided recovery. The MVP should preserve files, show stage-specific error states, allow retry/skip/regenerate where safe, and keep the project resumable from the last valid step.
- Impact: Adds a cross-cutting recovery posture for source fetching, user uploads, skill-generated outputs, narration, subtitles, rendering, and project switching.
- Flags: Resolved by Q13a-Q13e with per-stage handling for source gathering, skill outputs, narration/subtitles, rendering, and project storage conflicts.

### Q13a - Source gathering failures
- Asked: How should the MVP handle source gathering failures: failed fetches, paywalled pages, unreadable pages, blocked screenshots, duplicate/low-quality sources, or partial extraction?
- Options offered: 1. Strict blocking - any failed source blocks the research step until fixed or removed. 2. Per-source issue cards (Recommended) - keep successful sources, mark failed/partial sources with issue cards, let the user retry, remove, manually paste text, upload a screenshot, or approve continuing without that source. 3. Silent best-effort - ignore failed sources and continue with whatever worked, only showing warnings in logs.
- Captured: User selected option 2, per-source issue cards. Successful sources should remain usable. Failed or partial sources should be visible with retry/remove/manual paste/screenshot upload/continue-without controls.
- Impact: Refines source gathering and frontend approval UX.
- Flags: Resolved by Q13b-Q13e.

### Q13b - Skill output failures
- Asked: How should the MVP handle Codex/Claude skill output failures: missing files, invalid JSON, incomplete research brief/script/storyboard, hallucinated unsupported claims, or a skill run that never finishes?
- Options offered: 1. Manual validation only - user inspects files and fixes/reruns from CLI. 2. Import validation with repair choices (Recommended) - frontend validates expected files/schema/required fields, flags unsupported or malformed outputs, keeps the previous valid version, and offers re-import, rerun instructions, manual edit, or continue with warnings. 3. Auto-repair - frontend attempts to repair malformed skill outputs automatically and only asks the user if repair fails.
- Captured: User selected option 2, import validation with repair choices. The frontend should validate expected files/schema/required fields, flag unsupported or malformed outputs, keep the previous valid version, and offer re-import, rerun instructions, manual edit, or continue with warnings.
- Impact: Refines hybrid frontend-plus-agent-skill workflow and artifact contract expectations.
- Flags: Resolved by Q13c-Q13e.

### Q13c - Narration/subtitle failures
- Asked: How should the MVP handle narration/subtitle failures: TTS crashes, poor voice output, mismatched timings, missing subtitle segments, or narration that no longer matches an edited script?
- Options offered: 1. Block until fixed - narration/subtitles must be regenerated successfully before render can proceed. 2. Preview and regenerate per segment (Recommended) - split narration/subtitle generation by script segment, show preview status per segment, allow regenerate/edit/skip where safe, and block final render only if required narration or subtitle timing is missing. 3. Render anyway - allow final video render even with missing or mismatched narration/subtitles, with warnings only.
- Captured: User selected option 2, preview and regenerate per segment. Narration/subtitle generation should be split by script segment, show preview status per segment, allow regenerate/edit/skip where safe, and block final render only if required narration or subtitle timing is missing.
- Impact: Refines narration/subtitle workflow and final render readiness checks.
- Flags: Resolved by Q13d-Q13e.

### Q13d - Render failures and partial outputs
- Asked: How should the MVP handle render failures and partial outputs: `ffmpeg` errors, missing assets, bad storyboard timing, disk-space issues, or a partially written video file?
- Options offered: 1. Fail hard - stop rendering, show log output, and require manual cleanup before retry. 2. Render preflight + safe retry (Recommended) - run preflight checks for required assets/timing/disk space, write renders to a temporary output, preserve logs, keep the previous successful render, and offer retry after fixes. 3. Best-effort render - render whatever is available, replacing missing assets with placeholders and producing a video even if incomplete.
- Captured: User selected option 2, render preflight + safe retry. MVP should run preflight checks for required assets, storyboard timing, and disk space; write renders to a temporary output; preserve logs; keep the previous successful render; and offer retry after fixes.
- Impact: Refines renderer behavior and final output safety.
- Flags: Resolved by Q13e.

### Q13e - Project storage conflicts
- Asked: How should the MVP handle project storage conflicts: two projects with similar names, user edits files outside the frontend, skill writes while frontend is open, or corrupted/missing project metadata?
- Options offered: 1. Simple file trust - assume files are valid and reload whatever is on disk. 2. Versioned project manifest (Recommended) - each project has a manifest with schema version, stage statuses, timestamps, and artifact paths; frontend detects external changes, validates metadata on load, warns on conflicts, and offers reload/import backup/create repaired copy. 3. Database-first state - store project state in a local database and treat files as attachments, reducing direct file conflict risk.
- Captured: User selected option 2, versioned project manifest. Each project should have a manifest with schema version, stage statuses, timestamps, and artifact paths. The frontend should detect external changes, validate metadata on load, warn on conflicts, and offer reload, import backup, or create repaired copy.
- Impact: Refines storage/resumability and establishes project state integrity requirements.
- Flags: None.

### Q14 - Agent-skill handoff and artifact contracts
- Asked: How should the frontend and Codex/Claude skills coordinate when a skill-generated step is needed?
- Options offered: 1. Manual file workflow - frontend shows the project path and expected command; user runs the skill; user clicks "reload outputs" when done. 2. Manifest/status handoff (Recommended) - frontend writes a task request/status file with expected inputs/outputs; user runs the skill from CLI/IDE; skill writes outputs plus a completion/status file; frontend detects or imports completion and validates artifacts. 3. Fully automated agent runner - frontend launches Codex/Claude skill commands directly and monitors them as child processes.
- Captured: User selected option 2, manifest/status handoff. The frontend writes a task request/status file with expected inputs and outputs; the user runs the skill from CLI/IDE; the skill writes outputs plus a completion/status file; the frontend detects or imports completion and validates artifacts.
- Impact: Refines hybrid frontend-plus-agent-skill workflow and project artifact contract.
- Flags: Resolved by Q14a-Q14c.

### Q14a - Skill artifact format
- Asked: What artifact contract should skills use for research/script/storyboard outputs?
- Options offered: 1. Markdown-first - skills write mostly Markdown files with human-readable sections; frontend parses lightly where needed. 2. Structured JSON plus Markdown companion (Recommended) - skills write validated JSON for app consumption plus Markdown previews for human review/debugging. 3. JSON only - skills write strict JSON artifacts only; frontend is the only viewing/editing surface.
- Captured: User selected option 2, structured JSON plus Markdown companion. Skills should write validated JSON for app consumption plus Markdown previews for human review/debugging.
- Impact: Refines project artifact contracts and frontend import validation.
- Flags: Resolved by Q14b-Q14c.

### Q14b - Skill task status files
- Asked: How should task completion/status files work between the frontend and skills?
- Options offered: 1. One global project status - one `status.json` tracks everything for all steps. 2. Per-task request/result files (Recommended) - each AI step has its own request file, status/result file, timestamps, input artifact references, output artifact references, validation state, and error/warning messages. 3. Directory existence convention - frontend infers completion from whether expected output files exist.
- Captured: User selected option 2, per-task request/result files. Each AI step should have its own request file, status/result file, timestamps, input artifact references, output artifact references, validation state, and error/warning messages.
- Impact: Refines agent-skill coordination, resumability, and validation.
- Flags: Resolved by Q14c.

### Q14c - Minimum AI-generated artifact set
- Asked: What minimum AI-generated artifacts should the MVP require before rendering?
- Options offered: 1. Three artifacts - `research_brief`, `script`, and `storyboard`. 2. Four artifacts (Recommended) - `research_brief`, `script`, `storyboard`, and `source_claims_map` linking important claims back to sources. 3. Five artifacts - all of option 2 plus a `publishing_package` with title, description, tags, and thumbnail ideas.
- Captured: User selected option 2, four required artifacts: `research_brief`, `script`, `storyboard`, and `source_claims_map`. The `source_claims_map` links important claims back to sources.
- Impact: Completes the minimum skill artifact contract for MVP.
- Flags: None.

### Q15 - Frontend workflow and approval UX details
- Asked: What should the frontend's main workflow structure look like?
- Options offered: 1. Simple wizard - one screen per stage with next/back navigation. 2. Project dashboard with stage tabs (Recommended) - project browser first, then each project has tabs/stages for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs, each with status and approval controls. 3. Timeline-first editor - primary UI is a video timeline, with research/script/source panels nested around it.
- Captured: User selected option 2, project dashboard with stage tabs. The frontend should start with a project browser; each project should have tabs/stages for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs, each with status and approval controls.
- Impact: Refines local frontend UX and project navigation.
- Flags: Resolved by Q15a-Q15b.

### Q15a - Stage review/edit mechanics
- Asked: How should review/edit approval work inside each stage?
- Options offered: 1. Approve-only with file editing elsewhere - frontend previews artifacts, but user edits files in IDE. 2. Inline edit plus notes/additions (Recommended) - frontend supports inline edits for summaries/scripts/storyboard fields, plus stage-specific notes, URL additions, screenshot uploads, and approve/request-regenerate controls. 3. Full collaborative editor - rich document editing, comments, change tracking, and version comparison.
- Captured: User selected option 2, inline edit plus notes/additions. The frontend should support inline edits for summaries, scripts, and storyboard fields, plus stage-specific notes, URL additions, screenshot uploads, and approve/request-regenerate controls.
- Impact: Refines approval UX and user input handling.
- Flags: Resolved by Q15b.

### Q15b - Approval state representation
- Asked: How should approvals be represented so later stages know whether they can proceed?
- Options offered: 1. Simple approved boolean per stage - enough to unlock next stage. 2. Approval records with artifact hash/version (Recommended) - approval stores stage, artifact version/hash, approver, timestamp, notes, and whether later edits invalidate downstream stages. 3. No formal approval state - approval is implied by files existing in the right folder.
- Captured: User selected option 2, approval records with artifact hash/version. Each approval should store stage, artifact version/hash, approver, timestamp, notes, and whether later edits invalidate downstream stages.
- Impact: Refines approval workflow, project manifest/state, and downstream invalidation behavior.
- Flags: None.

### Q16 - MVP exclusions
- Asked: What should be explicitly out of scope for the first MVP?
- Options offered: 1. Narrowest MVP - no automatic source discovery, no screenshots, no video clips, no storyboard preview, only manual inputs and basic render. 2. Balanced MVP exclusions (Recommended) - exclude multi-user/cloud hosting, fully automated publishing, advanced timeline editing, automatic legal/copyright judgment, paid provider integrations, voice cloning, thumbnail generation, analytics, and direct YouTube upload; keep basic source discovery/capture, screenshots, skill workflow, local narration/subtitles, and template rendering. 3. Ambitious MVP - include direct YouTube upload, thumbnail/title generation, richer source discovery, and paid provider hooks from the start.
- Captured: User selected option 2, balanced MVP exclusions. Exclude multi-user/cloud hosting, fully automated publishing, advanced timeline editing, automatic legal/copyright judgment, paid provider integrations, voice cloning, thumbnail generation, analytics, and direct YouTube upload. Keep basic source discovery/capture, screenshots, skill workflow, local narration/subtitles, and template rendering.
- Impact: Refines MVP boundary and acceptance criteria.
- Flags: Resolved by Q16a.

### Q16a - MVP quality bar
- Asked: What minimum quality bar should the MVP meet before you consider it successful?
- Options offered: 1. Prototype quality - proves the workflow end-to-end, rough visuals/audio acceptable. 2. Private-use quality (Recommended) - reliable enough for repeated personal use, produces watchable draft videos with understandable narration/subtitles, traceable claims, no broken/missing required assets, and recoverable errors, but not necessarily polished enough for public upload without manual review. 3. Publish-ready quality - generated output should usually be good enough to upload publicly with only small edits.
- Captured: User chose a target between options 2 and 3. They want video quality to be as good as possible without requiring paid providers at this point. The main point is that the system works, but it should aim to produce quality videos rather than just drafts. Interpreted as local/free publish-candidate quality: coherent story, understandable narration, readable/timed subtitles, traceable claims, no broken or missing required assets, visually intentional template output, and recoverable errors; public upload still requires human review and may need manual polish.
- Impact: Refines MVP acceptance criteria and quality expectations.
- Flags: None.

## Open flags (pending input)

## Tech Scout - Solution Decisions
Date: 2026-06-25

### Source discovery and research providers
- Problem: Source discovery had a direction but no concrete provider choices for search and research.
- Chosen: Brave Search API as the default research/source-discovery provider, with an OpenRouter Perplexity/Sonar option available in a frontend dropdown.
- Rationale: The user has a Brave Search API key with monthly free usage, and an OpenRouter API key that can access Perplexity/Sonar for research-style synthesis. The default should stay deterministic and cost-conscious with Brave Search, while the frontend lets the user switch to OpenRouter/Perplexity/Sonar when deeper research behavior is useful.
- Cost: Brave Search API includes $5 monthly credits and is priced at $5 per 1,000 requests after that; OpenRouter Perplexity/Sonar is usage-based.
- Flagged for PRD: yes

### Video rendering
- Problem: Rendering had been described as ffmpeg or a wrapper, but the concrete rendering framework was not chosen.
- Chosen: HyperFrames by HeyGen.
- Rationale: The user chose HyperFrames because it is agent-oriented, supports AI skills, and lets agents compose videos with HTML, CSS, and JavaScript while still fitting the local render/storyboard workflow.
- Cost: Free/open-source Apache 2.0 for the framework; local rendering requires Node.js 22+ and FFmpeg.
- Implementation note: HyperFrames implementation should start by making Node.js 22+ available for this repo, such as adding a project-local `.nvmrc` and ensuring Codex/tooling commands use the Node 22 runtime rather than the current Node 20 PATH.
- Flagged for PRD: yes

### Local frontend and orchestration backend
- Problem: The frontend decision locked a local browser UI but did not specify the backend framework for file I/O, TTS jobs, render jobs, uploads, validation, and skill handoff.
- Chosen: Vite + React + TypeScript frontend with a Fastify + TypeScript local orchestration backend.
- Rationale: Fastify fits the local orchestration backend better than a bare/generic Node backend because its plugin model, typed route handling, schema validation, and multipart ecosystem map well to project files, upload handling, task status APIs, TTS jobs, and HyperFrames/FFmpeg render orchestration.
- Cost: Free/open-source.
- Flagged for PRD: yes
