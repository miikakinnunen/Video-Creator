## Context

The repository currently exposes TypeScript services and command entry points for project manifests, provider configuration, source capture, asset rights, agent handoff tasks, research/script/storyboard artifacts, and approval workflow. Those modules own the durable file model and recovery behavior, but there is no local HTTP API or browser surface that lets an operator run the intended news-to-video workflow end to end.

This change introduces a local-only Fastify backend and a Vite/React frontend shell. The backend must preserve the current module boundaries: it orchestrates existing services, translates their results into typed route DTOs, and avoids duplicating persistence logic. The frontend must be the first visible user surface, opening directly to a project browser and stage dashboard rather than a landing page.

## Goals / Non-Goals

**Goals:**

- Provide a typed local HTTP API for projects, providers, sources, assets, artifacts, approvals, stage readiness, recovery state, and future media pipeline route shapes.
- Provide a Vite/React project browser and dashboard with stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.
- Make project creation, selection, reopening, last-valid-stage resume, source issue resolution, inline artifact editing, artifact import validation, approval, request-regenerate, external-change warnings, and corrupted-metadata recovery visible in the UI.
- Add focused route and frontend workflow smoke tests for the operator shell.

**Non-Goals:**

- Do not implement real TTS generation, subtitle timing/export, HyperFrames rendering, FFmpeg execution, output publishing, thumbnails, analytics, or advanced timeline editing.
- Do not replace the existing services with frontend-owned file mutations.
- Do not introduce multi-user auth, remote deployment, or public APIs.
- Do not broaden existing module requirements unless the shell exposes a missing integration through a new adapter.

## Decisions

1. **Backend as a local orchestration boundary**

   The backend will live in a dedicated local server module and expose Fastify routes that call existing service factories. Route handlers will return typed DTOs that are stable for the frontend and derived from existing domain results.

   Alternatives considered: call command entry points from the UI process, or let the frontend mutate project files directly. Those options would blur boundaries, make recovery harder to test, and bypass existing service contracts.

2. **Shared route contracts over ad hoc fetch shapes**

   Define request and response types for each route group in shared TypeScript modules used by both backend tests and frontend client code. Runtime validation can stay focused at service boundaries where it already exists, with backend route validation added for externally supplied body fields such as artifact edits, pasted source text, uploaded screenshot metadata, and recovery choices.

   Alternatives considered: generate an OpenAPI client immediately. That adds tooling before the local shell has stabilized and is not required for smoke-level coverage.

3. **Frontend organized around workflow stages**

   The React app will open to a project browser. After selecting or creating a project, it shows a dashboard with stable stage tabs: Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs. Each tab reads backend state and presents available actions for that stage.

   Alternatives considered: separate pages per module. A stage dashboard better matches the operator workflow and supports resume to the last valid stage.

4. **Adapters for cross-module workflow summaries**

   Add small backend summary functions where the shell needs combined state, such as last valid stage, project recovery display, source issues with available actions, artifact readiness with approval status, and placeholder media readiness. These adapters must compose service outputs without becoming new persistence owners.

   Alternatives considered: expose raw service results only and force the frontend to infer workflow state. That would scatter domain decisions into UI components and make smoke tests brittle.

5. **Readiness placeholders for later pipelines**

   Narration/Subtitles, Render, and Outputs tabs and routes will expose explicit placeholder states such as not implemented, waiting on approved artifact, preflight unavailable, or no outputs yet. These route shapes reserve the future API surface without performing media work.

   Alternatives considered: omit those tabs until later slices. That would hide the intended workflow and defer integration problems around stage navigation.

6. **Smoke tests through public seams**

   Backend smoke tests should exercise route groups with temporary projects and existing service fixtures. Frontend smoke tests should render the app with a mock or in-memory API client and cover project switching, provider display, source issue actions, artifact import/edit validation, approval state, regeneration requests, and recovery display.

   Alternatives considered: full browser end-to-end tests now. The slice asks for smoke coverage, and broad E2E infrastructure would be heavier than the shell needs at this stage.

## Risks / Trade-offs

- Route DTOs can drift from service types -> Export shared DTOs from one place and assert route responses in smoke tests.
- The shell can accidentally duplicate domain behavior -> Keep orchestration adapters small and delegate persistence, validation, and recovery decisions to existing services.
- Frontend workflows can become too broad for one slice -> Prioritize visible, state-backed controls and smoke-tested flows over polished media pipeline depth.
- New dependencies can disrupt the TypeScript build -> Add scripts and config in small steps and keep server/client TypeScript boundaries explicit.
- Placeholder tabs can look like implemented features -> Label backend states and UI affordances as unavailable/readiness-only through state, with disabled actions where work is out of scope.

## Migration Plan

1. Add backend, frontend, and shared route-contract module structure without changing existing service APIs.
2. Add Fastify route groups that compose existing services and return typed DTOs.
3. Add Vite/React app shell, API client, project browser, dashboard tabs, and workflow controls.
4. Add smoke tests for backend routes and frontend workflow states.
5. Add development and verification scripts, then run build and smoke tests.

Rollback is straightforward while this remains a local shell: remove the new route/frontend modules, scripts, and dependencies. Existing service modules and specs remain the source of truth.

## Open Questions

- The exact frontend test runner can be selected during implementation based on the least disruptive fit with the current Vitest setup.
- The dev server port defaults should be chosen during implementation and documented in package scripts.
