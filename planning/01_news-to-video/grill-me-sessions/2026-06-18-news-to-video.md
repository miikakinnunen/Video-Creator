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
- Captured: No implementation decision locked yet. Need distinguish Codex as a development/agent surface from the app's runtime LLM provider. Investigate whether Codex subscription access can or should power local app runtime steps like research summarization and script generation.
- Flags: Resolved by Q10: MVP uses a hybrid file-contract workflow with Codex/Claude skills for development-phase AI work, not direct in-app subscription-backed API calls.

### Q10 discussion - Claude Code CLI/SDK for AI runtime work
- Asked: Would the case be different if using Claude Code CLI; could AI-required parts be handed to that?
- Captured: Claude Code CLI can be used with a Claude subscription for interactive and one-off coding-agent workflows, but current Claude Agent SDK docs say SDK/product integrations should use API-key authentication and that Anthropic does not allow third-party developers to offer claude.ai login or rate limits for products unless previously approved. For this project, shelling out to Claude Code CLI with a subscription might be possible as a personal local automation experiment, but it is not the recommended runtime architecture for source summarization/script generation. The cleaner design remains a swappable runtime provider interface: local/free models first, then API-key providers such as Anthropic/OpenAI if paid features are worth it.
- Flags: Resolved by Q10: use Codex/Claude skills as the development-phase AI execution layer, with future local/API provider adapters possible.

### Q10 discussion - Frontend gathers materials, CLI/IDE skill performs AI tasks
- Asked: Could the frontend gather information into predetermined places, then a Codex/Claude skill used directly from CLI/IDE points at those materials to perform AI-heavy tasks such as script generation?
- Captured: User proposed a hybrid workflow: the local frontend/app owns gathering and organizing inputs into predictable files/locations, while Codex/Claude skills are invoked manually from CLI/IDE to perform AI tasks over those materials. This could use subscription-backed interactive tooling without pretending it is a normal product API. Need decide whether this is the intended MVP workflow or just an optional development/bridge mode.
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

## Open flags (pending input)
