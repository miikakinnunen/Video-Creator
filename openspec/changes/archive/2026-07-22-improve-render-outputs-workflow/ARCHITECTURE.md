# Architecture: Improve Render Outputs Workflow

## What This Slice Built

The local shell now keeps Render workflow state tied to the project, handoff, assessment, and output that produced it, presents lifecycle and review actions according to their real prerequisites, and turns Outputs into a usable deliverable browser. Operators can select current or historical renders, play an MP4 with captions, download it, and copy its project-relative path without giving the browser access to arbitrary project files.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/backend/output-delivery-service.ts` | Resolves exact renderer-discovered video and caption identities to contained regular files and exposes safe metadata and streams; it does not parse HTTP ranges or reveal host paths. |
| `src/backend/server.ts` | Registers the media/download and review routes, maps delivery failures to typed HTTP responses, and handles MP4 range and HEAD requests. |
| `src/backend/start.ts` | Wires renderer output discovery into the delivery service during normal local-shell startup. |
| `src/frontend/api-client.ts` | Builds encoded media, caption, and download URLs from exact output identities and supports cancellation of obsolete frame requests. |
| `src/frontend/production-workflow-presentation.ts` | Purely derives package actions, unmet prerequisites, and honest active or terminal render labels; it performs no mutations. |
| `src/frontend/App.tsx` | Owns identity-scoped transient state, authoritative assessment reconciliation, review controls, frame loading, and the Render and Outputs user interfaces. |
| `src/frontend/styles.css` | Provides the responsive, accessible presentation for workflow steps, prerequisites, output metadata, player controls, and diagnostics. |
| `src/quality/index.ts` | Defines the discriminated accepted, rejected, and request-changes inputs and the typed review-prerequisite failures. |
| `src/quality/publish-candidate-quality-service.ts` | Enforces exact current evidence for every review outcome, acceptance-only positive evidence, and a non-blank reason for negative outcomes. |
| `src/shared/shell-contracts.ts` | Carries the decision-discriminated quality contract across the shell boundary without duplicating the project ID from the route. |
| `src/index.ts` | Exports the output-delivery factory, selectors, metadata, and result types as part of the package surface. |
| `playwright.config.ts` | Runs the deterministic installed-Chrome workflow smoke against the local frontend. |
| `package.json` | Adds the `test:e2e` entry point and Playwright test dependency. |
| `docs/production-workflow-quality.md` | Documents how to repeat the browser workflow proof and its local prerequisites. |
| `tests/20_improve-render-outputs-workflow/` | Holds the service, route, client, presentation, component, and browser regressions for this slice. |

## How It Fits Together

    Render mutations
        → await authoritative workflow refresh
        → reconcile the exact task / assessment / report identity
        → present lifecycle actions and review prerequisites

    Outputs selection
        → exact project + attempt + output-hash identity
        → typed client media / caption / download URL
        → Fastify delivery route
        → renderer discovery + canonical containment check
        → MP4 or caption stream

The UI ignores late completions from an identity that is no longer selected, and bounded assessment polling ends in an `assessment-publication-delayed` recovery state instead of showing stale evidence as current. Delivery returns `409` for stale output identities and typed `404` results for missing, unsafe, or unsupported artifacts; malformed ranges return `400` and unsatisfiable ranges return `416`. Review submission returns typed stale or missing-prerequisite issues rather than recording an invalid decision.

## Entry Points

- `src/frontend/App.tsx :: OutputsTab` — start here for deliverable selection, playback, captions, download, and copy-path behavior.
- `src/backend/output-delivery-service.ts :: createOutputDeliveryService` — start here for the filesystem safety and renderer-identity boundary.
- `src/frontend/production-workflow-presentation.ts :: presentPackageLifecycle / presentRenderAttempt` — start here for lifecycle labels and action eligibility.

## Key Decisions in Plain Language

- **What:** Every transient UI result is scoped to its durable project, task, assessment, or output identity. **Why:** A late response must never appear under a newly selected handoff or report.
- **What:** Review rules branch by decision: acceptance needs all positive evidence, while rejection and change requests need current evidence plus a reason. **Why:** Operators must be able to record why a candidate should not advance without first satisfying acceptance criteria.
- **What:** The browser requests artifacts by renderer-owned identity, never by a filesystem path. **Why:** This permits playback and download without turning the shell into a general project-file server.
- **What:** Outputs is a read-only consumer of deliverables and quality history; quality mutations remain on Render. **Why:** A single mutation surface avoids duplicated state and keeps Outputs focused on retrieval.
- **What:** Terminal render status is separate from the last internal stage, and repeated log rows receive view-only identities. **Why:** Finished work should not look active, while repeated diagnostic evidence must remain visible without changing persisted records.

## What This Slice Does NOT Own

- Does not run or supervise Codex or other external authoring agents.
- Does not change render-package, render-attempt, quality-report, review-decision, or output persistence formats.
- Does not provide arbitrary project-file serving, cloud storage, transcoding, or reveal-in-folder behavior.
- Does not move assessment, baseline, or publish-review mutations into Outputs; those remain on Render.
- Does not deduplicate durable renderer log entries, because repetition can be meaningful diagnostic evidence.
- Does not introduce new credentials, services, feature flags, media binaries, or runtime environment variables.

## How to Verify

    npm run test:e2e

This runs the installed-Chrome workflow smoke for handoff switching, delayed assessment publication, terminal render presentation, all review outcomes, MP4 metadata, captions, and download delivery. The final integration audit also passed the full `npm test`, `npm run build:shell`, and `git diff --check` gates.
