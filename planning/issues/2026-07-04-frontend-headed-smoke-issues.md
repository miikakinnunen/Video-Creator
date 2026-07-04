# Frontend Headed Smoke Issues - 2026-07-04

This file captures issues found while exercising the local app at `http://127.0.0.1:5173` through a headed Chromium session on 2026-07-04. The app was started through `start.sh`, with backend on `127.0.0.1:5174` and frontend on `127.0.0.1:5173`.

Smoke project created during testing:

- `Codex headed feature smoke 2026-07-04T09-20-26-794Z`
- Project id: `618367bd-ce7e-43a6-b6c4-fe913f5bb199`

## Issue 1: Playwright MCP Headed Mode Cannot Launch

Status: Unsolved

Description:
The Playwright MCP headed browser could not start because it expects a system Chrome binary at `/opt/google/chrome/chrome`. The MCP returned:

```text
Chromium distribution 'chrome' is not found at /opt/google/chrome/chrome
Run "npx playwright install chrome"
```

Running `npx playwright install chrome` attempted to use `sudo` and failed because sudo requires an interactive password. A bundled Playwright Chromium could be installed and launched manually, but the MCP still insisted on system Chrome.

Impact:
Agents cannot use the Playwright MCP headed workflow in this environment without a workaround. Browser checks have to use a lower-level headed Chrome-for-Testing + CDP path, which is more fragile and not the requested MCP path.

Evidence:
- MCP launch failed before navigation.
- `which google-chrome`, `which chromium`, and `which chromium-browser` found no browser binary.
- `/opt/google/chrome` does not exist.

Solution proposal:
Install a system Chrome/Chromium binary at the path expected by the MCP, or change the MCP browser configuration to use the Playwright-managed Chromium binary under `~/.cache/ms-playwright`. If the project should support repeatable local browser testing, document a setup step in developer docs or add a setup script that installs the browser dependency explicitly. After installation/configuration, rerun `mcp__playwright.browser_tabs` in headed mode against `http://127.0.0.1:5173`.

## Issue 2: Project Browser Rows Are Visually Cramped

Status: Unsolved

Description:
Project rows render multiple labels in a single button with no spacing, followed immediately by a separate reopen button. In the browser this appears as text such as:

```text
CatsourcesResume SourcesReopen Cat
```

The relevant markup is in `src/frontend/App.tsx`, where each project row is rendered inside an unstyled `div` with spans for title, stage, and resume label, followed by another map that renders separate reopen buttons.

Impact:
The first screen is difficult to scan and the controls look broken. It is unclear where the project title ends, what the stage badge means, and which control resumes versus reopens.

Evidence:
- Desktop and mobile screenshots showed the same compressed text.
- Body text from the browser snapshot was `Projects ... CatsourcesResume SourcesReopen Cat`.
- Relevant area: `src/frontend/App.tsx` around the project list rendering.

Solution proposal:
Refactor the project list into structured rows. Use one container per project with visible spacing and labels, for example:

- project title and folder name in a text block,
- stage/status as a small badge or separate text element,
- a primary `Resume <stage>` button,
- a secondary `Reopen <title>` button only if it has distinct behavior.

Add CSS for the project list container and row layout in `src/frontend/styles.css`, including responsive wrapping for mobile. Consider removing duplicate project maps so each project is rendered once. Add/update a frontend test that asserts project title, stage, resume button, and reopen button are separately accessible.

## Issue 3: Sources Tab Returns 501 In Local Startup

Status: Unsolved

Description:
After creating or reopening a project, the Sources tab attempts to call `/api/projects/:projectId/sources/issues`. The backend returns `501` with:

```json
{"kind":"not-found","message":"source read routes are not available.","choices":[]}
```

The UI then shows a raw `Shell API ... failed with 501` alert while also rendering `No source issues`, which is contradictory.

Impact:
The Sources tab cannot show real source readiness/issues in the local app. The UI tells the user both that the route failed and that there are no source issues.

Evidence:
- Browser network log recorded `501` for `/api/projects/618367bd-ce7e-43a6-b6c4-fe913f5bb199/sources/issues`.
- Backend route returns `501` when `dependencies.sources?.readReadiness` is undefined.
- Local startup in `src/backend/start.ts` does not wire the source discovery/capture service into `createLocalShellServer`.

Solution proposal:
Wire `createSourceDiscoveryCaptureService` into `src/backend/start.ts` and pass it as `sources` to `createLocalShellServer`, using the same workspace dependency and appropriate local provider configuration. If the source service cannot be fully configured in local mode, return an explicit unavailable payload that the frontend can render without claiming `No source issues`. On the frontend, avoid rendering `No source issues` when stage loading failed.

## Issue 4: Artifact Import Crashes With 500 For Empty Or Malformed JSON

Status: Unsolved

Description:
On the Research Brief, Script, and Storyboard tabs, clicking `Import artifacts` with an empty textarea or malformed JSON produces a backend `500`:

```text
Cannot read properties of undefined (reading 'find')
```

The frontend sends the textarea value directly as `artifactSet`, so the backend receives a string. The artifact service expects an object-shaped artifact set with fields such as `versionHistory`, then crashes when those fields are missing.

Impact:
Invalid user input causes an internal server error instead of a controlled validation message. This makes manual artifact import unsafe and noisy.

Evidence:
- Browser network log recorded repeated `500` responses from `/api/projects/:projectId/artifacts/import`.
- UI alert showed `Shell API ... artifacts/import failed with 500`.
- Frontend sends `artifactSet: importPayload` in `src/frontend/App.tsx`.
- Backend forwards `request.body.artifactSet` directly to `dependencies.artifacts.importArtifactSet`.

Solution proposal:
Parse and validate the import textarea before calling the API. Suggested frontend behavior:

1. If the textarea is empty, show an inline validation message and do not send a request.
2. If JSON parsing fails, show a parse error and do not send a request.
3. If parsing succeeds, send the parsed object as `artifactSet`.

Also harden the backend route so non-object artifact sets return `400` with structured validation issues instead of reaching service code that assumes object fields. Add tests for empty input, malformed JSON, and non-object JSON.

## Issue 5: Raw Shell API Errors Leak Into The UI

Status: Unsolved

Description:
Several failure paths display raw transport errors directly to the user, for example:

```text
Shell API /api/projects/.../sources/issues failed with 501: {"kind":"not-found","message":"source read routes are not available.","choices":[]}
```

This happened for source route failures, artifact import failures, narration conflicts, and renderer unavailability.

Impact:
The UI is technically accurate but not operator-friendly. It exposes route internals and JSON payloads instead of explaining what the user can do next.

Evidence:
- `App.tsx` catches errors and dispatches `route-error` using `error.message`.
- `ShellApiError.message` is intentionally route/JSON-heavy.
- Headed smoke testing showed these messages in visible alert blocks.

Solution proposal:
Introduce frontend error presentation helpers that map `ShellApiError.payload` into user-facing messages. Keep route/status details available in logs or expandable diagnostics, but show concise action-oriented text in the main UI. For example:

- `501 source read routes are not available` -> `Source issue checking is not configured in this local server.`
- `409 narration blocked` -> show the returned validation issues, not the route string.
- `503 renderer unavailable` -> `Renderer service is not configured for this local server.`

Add tests around representative `ShellApiError` payloads to ensure alert text is stable and useful.

## Issue 6: Newly Created Project Shows Stale Empty Provider Summary

Status: Unsolved

Description:
Immediately after creating a project, the dashboard shows `No provider issues`. After returning to the project browser and reopening the same project, the dashboard shows real provider state:

- `discovery` / `brave-search` / `Needs configuration`
- `tts` / `local-tts` / `Configured`

The create path builds a dashboard locally via `createDashboardFromProject`, using empty provider data instead of loading the full backend dashboard.

Impact:
The first dashboard view after project creation hides provider configuration problems, especially the missing discovery provider.

Evidence:
- Screenshot after create showed `No provider issues`.
- Screenshot after reopen showed provider cards.
- `createDashboardFromProject` in `src/frontend/App.tsx` sets `providers: { selections: {}, providers: [] }`.
- Opening an existing project calls the backend and receives complete dashboard data.

Solution proposal:
After `createProject`, call `openProject(created.project.projectId)` or have the create route return the same dashboard DTO as the open route. Prefer using one dashboard-loading path so created and reopened projects render identical provider/readiness state. Add a frontend test that mocks a provider issue and verifies it appears immediately after project creation.

## Issue 7: Narration Actions Return 409 For New Project Without Clear Guidance

Status: Unsolved

Description:
On a newly created project with no approved script artifact, Narration Subtitles actions return `409 Conflict` for preview/generate/timing/export flows. The conflict is likely workflow-correct because narration depends on an approved script, but the UI does not make the prerequisite clear enough.

Impact:
Users can click narration actions before the required script approval exists and receive backend conflict noise instead of guidance.

Evidence:
- Browser network log recorded `409` for narration preview, generate, timing, and export endpoints.
- The new project had no imported/approved script artifact.
- The UI rendered route-level failure alerts for some of these paths.

Solution proposal:
Render narration prerequisite state explicitly. If preview returns blocked because the approved script is missing, show a message such as `Approve a script before generating narration` and disable generate/timing/export buttons until prerequisites are satisfied. Continue using the backend as source of truth, but translate blocked payloads into actionable UI state.

## Issue 8: Render And Outputs Tabs Return 503 In Local Startup

Status: Unsolved

Description:
Render preflight/status/logs and output discovery return `503 Service Unavailable` because no renderer dependency is passed to `createLocalShellServer` in local startup.

Impact:
The Render and Outputs tabs cannot be meaningfully exercised in the local app. Users see backend unavailable errors instead of a stable preflight/unavailable panel.

Evidence:
- Browser network log recorded `503` for:
  - `/api/projects/:projectId/render/preflight`
  - `/api/projects/:projectId/render/status`
  - `/api/projects/:projectId/render/logs`
  - `/api/projects/:projectId/outputs`
- Backend routes explicitly return `createRendererUnavailableResponse()` when `dependencies.renderer` is undefined.
- Local startup wires workspace, provider configuration, artifacts, approvals, and narration, but not renderer.

Solution proposal:
Decide whether local startup should wire a real storyboard renderer service or expose renderer as intentionally unavailable. If intentionally unavailable, adjust frontend stage loading so `503` renderer unavailable is converted into an `unavailable` stage model instead of a raw route error. If local rendering is expected, instantiate and pass the renderer service in `src/backend/start.ts`, then add a smoke test for render preflight and output discovery.

## Issue 9: Missing Favicon Produces Console Noise

Status: Unsolved

Description:
The browser requests `/favicon.ico` and receives `404`.

Impact:
This is low severity, but it creates avoidable console/network noise during smoke checks.

Evidence:
- Browser log recorded `GET http://127.0.0.1:5173/favicon.ico` as `404`.

Solution proposal:
Add a minimal favicon asset and reference it from `src/frontend/index.html`, or configure Vite/static assets so `/favicon.ico` resolves successfully. Add no complex branding work unless a project icon already exists.

