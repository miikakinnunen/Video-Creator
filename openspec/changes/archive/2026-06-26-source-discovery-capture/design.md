## Context

The repo currently has two implemented contracts: local project workspaces/manifests and provider configuration. Source discovery and capture is the next vertical slice and must integrate with both without leaking scraping details into project callers. The current codebase is a TypeScript library with scriptable entrypoints and Vitest coverage, so this change should introduce a source module and entrypoint before any full frontend issue-card UI exists.

Source state must be project-linked, resumable, and inspectable. The implementation should preserve successful source records when other records fail, store content artifacts inside the project workspace, and expose structured statuses for later AI handoff and review stages.

## Goals / Non-Goals

**Goals:**

- Provide a source discovery and capture service that callers can use for project topic/query discovery, manual URLs, capture, retry, removal, issue updates, and readiness reads.
- Use provider configuration to select and validate the discovery provider before automated discovery.
- Store source records with stable IDs, lifecycle status, content references, screenshot references, metadata, attribution, issues, and approval/readiness state.
- Support deterministic tests by allowing injected discovery, fetch, extraction, screenshot, clock, and ID dependencies.
- Keep implementation local-first and scriptable through a minimal entrypoint.

**Non-Goals:**

- Build the full frontend issue-card UI.
- Add a production browser automation or screenshot dependency unless the implementation can keep it optional and mockable.
- Make legal, copyright, or editorial-quality judgments.
- Generate research briefs, scripts, storyboards, or AI handoff artifacts.
- Require live Brave Search, OpenRouter, or network access in automated tests.

## Decisions

1. Add a dedicated `src/sources` module with a public `SourceDiscoveryCaptureService`.

   Rationale: source behavior is a deep domain module with its own state transitions, dependencies, and recovery operations. Keeping it behind a service matches the existing workspace and provider modules while preventing callers from depending on raw fetch or scraping internals.

   Alternative considered: add source operations directly to `WorkspaceService`. That would blur project metadata ownership with source-specific lifecycle behavior and make future capture backends harder to swap.

2. Store source state in a project-local source collection artifact and register it with the workspace manifest.

   Rationale: the existing manifest already owns artifact references, versions, hashes, and stage status. A source collection file such as `sources/source-list.json` can hold richer source state without expanding the core manifest schema for every source detail.

   Alternative considered: store every source record directly in the manifest. That would make manifest validation and conflict handling heavier, and it would force frequent manifest churn for source-level edits.

3. Represent captured content and screenshots as project-relative artifact references from each source record.

   Rationale: later AI and review stages need stable local references, not transient fetched text. A source record can reference files such as extracted Markdown/text, metadata JSON, and screenshots while keeping the source collection easy to inspect.

   Alternative considered: inline all extracted text in the source list. That simplifies small tests but makes large pages unwieldy and increases conflict risk.

4. Use dependency injection for provider discovery, page fetching, readable extraction, and screenshot capture.

   Rationale: tests must be deterministic and must not require network access or browser automation. Production implementations can be simple first and upgraded later without changing the service contract.

   Alternative considered: implement direct network clients in the service. That would make failures, rate limits, and external configuration harder to test safely.

5. Model source recovery as explicit actions and statuses.

   Rationale: the frontend and later AI handoff need to distinguish failed, partial, skipped, removed, low-quality, duplicate, paywalled, blocked, and ready sources. A structured issue model allows retry, remove, paste text, attach screenshot, mark issue, and continue-without-source without losing successful records.

   Alternative considered: use a simple success/failure boolean. That would be too coarse for guided recovery and would hide whether a source is usable for downstream work.

## Risks / Trade-offs

- Capture quality varies by site → Store partial results and issue codes separately so callers can recover manually without discarding usable metadata.
- Screenshot support may require heavier tooling later → Keep screenshot capture behind an optional dependency and allow screenshot fallback attachments from tests and callers.
- Source files can become large → Store extracted content as separate project-local files and keep the source list to metadata plus references.
- Duplicate detection can be imperfect → Start with deterministic normalized URL matching and allow explicit duplicate marking for operator judgment.
- Provider APIs may be unavailable or unconfigured → Validate selected providers through the provider configuration service and return actionable discovery issues before network work.
