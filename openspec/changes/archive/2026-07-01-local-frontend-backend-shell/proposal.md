## Why

The project now has local-first modules for workspaces, providers, sources, assets, agent handoffs, research/script/storyboard artifacts, and approvals, but operators still need a visible workflow that ties them together. This change adds the local browser app and orchestration backend shell so normal project review, recovery, editing, approval, and resume flows can happen through one typed interface.

## What Changes

- Add a Fastify + TypeScript local backend shell with typed routes for project management, provider reads, source operations, asset reads/uploads, artifact import/edit, approval actions, stage readiness, and guided recovery state.
- Add a Vite + React + TypeScript frontend that opens to a project browser and supports project creation, selection, reopening, and last-valid-stage resume.
- Add stage tabs for Sources, Research Brief, Script, Storyboard, Narration/Subtitles, Render, and Outputs.
- Surface source issue cards with retry, remove, paste text, upload screenshot, and continue-with-warning actions backed by source state.
- Support inline artifact editing, stage notes, artifact import validation, approval, request-regenerate, provider selection display, external-change warnings, and corrupted-metadata recovery choices.
- Provide readiness placeholders and stable route shapes for later narration, subtitle, render, and output pipelines without implementing those pipelines.
- Add backend route smoke tests and frontend workflow smoke tests for the operator shell.

## Capabilities

### New Capabilities

- `local-frontend-backend-shell`: Local HTTP orchestration backend and browser workflow shell for operating project stages across existing modules.

### Modified Capabilities

- None.

## Impact

- Adds local backend and frontend entry points, likely under new `src/backend` and `src/frontend` areas or equivalent local module boundaries.
- Adds shared request/response schemas or types for backend routes and frontend client calls.
- Adds Fastify, Vite, React, React DOM, and frontend/backend test tooling dependencies as needed.
- Extends package scripts for local development and smoke/workflow verification.
- Uses existing workspace, provider, source, asset, artifact, agent handoff, and approval services as the persistence and domain behavior boundaries.
