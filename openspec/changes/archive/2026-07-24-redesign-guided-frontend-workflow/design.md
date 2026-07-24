## Context

The React shell now operates the full local production workflow, but its presentation still resembles the smoke-test shell from the original frontend slice. `src/frontend/App.tsx` owns the project browser, seven stage surfaces, mutations, recovery, render-package workflow, quality review, and output consumption in one large module. `src/frontend/styles.css` supplies a small set of generic element rules, so complex workflow state is visually flattened into paragraphs, bordered articles, and a horizontally scrolling tab row.

The backend already provides the frontend with ordered stage identifiers, project stage badges, last-valid-stage selection, dashboard readiness summaries, typed recovery data, and stage-specific action/readiness models. The redesign must consume those existing responses without moving workflow policy into the browser or requiring new backend routes. Existing accessible names and route-backed behavior are extensively covered by frontend tests.

Open Design is installed as a local MCP server and is the required authoring environment for the new visual direction. It is a development-time design dependency only; the shipped local application must remain self-contained.

## Goals / Non-Goals

**Goals:**

- Make the current workflow understandable to a technical solo creator who has not memorized the production pipeline.
- Give projects and stages a consistent hierarchy: context, current state, recommended action, prerequisites, working content, completion condition, and optional diagnostics.
- Establish a professional, responsive production-studio visual system and reusable frontend component vocabulary.
- Derive guidance from current shell responses in pure frontend presentation helpers while preserving domain and backend ownership of workflow truth.
- Preserve every existing workflow mutation, route contract, recovery path, project identity, and durable artifact behavior.
- Preserve or improve keyboard access, focus visibility, accessible naming, semantic status announcements, and narrow-screen usability.

**Non-Goals:**

- Do not change backend routes, domain services, persistence formats, workflow ordering, stage identifiers, or approval policy.
- Do not add authentication, collaboration, cloud deployment, publishing destinations, a media timeline editor, or new production capabilities.
- Do not add dark-mode switching in this change; the initial visual system uses a calm light workspace with dark navigation.
- Do not make Open Design a runtime package or copy generated prototype code into production without adapting it to repository contracts and tests.
- Do not rewrite stage-specific business logic merely to make components visually uniform.

## Decisions

### 1. Open Design artifacts gate frontend implementation

At the start of implementation, create one dedicated Open Design project for the Video Creator redesign. Use Open Design's `design-brief` capability to encode the agreed direction and `frontend-design` to produce at least three representative interactive views:

1. project browser and project creation;
2. a mid-pipeline Script or Storyboard workspace;
3. the deliverable-oriented Review & Publish experience.

The artifact set must include normal, blocked/needs-attention, and completed examples plus narrow-width behavior. Review the result with Open Design's design-review capability and exercise its preview with the available browser-validation capability before translating the accepted system into React and CSS. Record the Open Design project identity and artifact entry path in the change handoff or implementation notes so later work can retrieve the full bundle with `get_artifact`.

Alternative considered: style the existing DOM directly from an informal palette. That would repeat the current incremental styling pattern and would not satisfy the requirement that frontend designs originate in Open Design.

### 2. Keep workflow truth in existing responses and derive a frontend presentation model

Add pure presentation helpers that combine `ShellDashboardDto.project.stages`, `ShellDashboardDto.readiness`, `lastValidStage`, the selected stage, and the selected stage's existing action/readiness model into view-oriented data. The presentation model will contain display status, label, summary, blockers, completion guidance, and an optional recommended action identifier/label. It must not decide whether a mutation is valid; existing route-backed state and disabled-action prerequisites remain authoritative.

When a stage already exposes a machine-readable recommended action, the presenter uses it. Otherwise it selects only from actions already exposed as valid by that stage's current view model. If no lifecycle-valid mutation is available, guidance explains the blocker or identifies the stage as complete instead of inventing an action.

Alternative considered: add a backend-wide `recommendedNextAction` endpoint. That would centralize presentation state but expands the backend contract without being necessary for this redesign. It can be proposed separately if frontend derivation later proves ambiguous.

### 3. Replace flat tabs with an ordered, inspectable workflow navigator

The seven existing stage identifiers and routes remain unchanged. Their operator-facing sequence is presented as numbered steps:

1. Sources
2. Research Brief
3. Script
4. Storyboard
5. Narration & Subtitles
6. Render
7. Review & Publish (`outputs` internally)

Each step displays one of a small semantic states: complete, current/in progress, needs attention, blocked, stale, or upcoming. Future and blocked stages remain selectable for inspection. On selection, the workspace explains prerequisites and unavailable actions rather than hiding the stage or silently disabling navigation. This accommodates regeneration loops and stale downstream work without falsely presenting the pipeline as permanently linear.

Alternative considered: a locked wizard that only permits forward navigation. That would conceal durable history, make recovery harder, and conflict with existing inspectable stages.

### 4. Use one shared workspace composition with stage-owned primary actions

The project workspace uses three conceptual regions on wide screens: workflow navigation, selected-stage content, and contextual project health. The selected-stage content follows a shared structure:

- step number, title, and purpose;
- current status and prominent next-action guidance;
- prerequisites or blockers;
- stage-owned working surface and controls;
- explicit completion condition;
- expandable technical diagnostics where present.

Stage components continue to own their mutation handlers. Shared guidance passes an action descriptor to the owning stage or points to the existing primary control; it does not duplicate mutations in the application shell. At narrower widths, navigation becomes a compact horizontal/expandable step control and contextual health moves below the primary content so the next action remains early in document order.

Alternative considered: a global command dispatcher for every stage mutation. That would enlarge the refactor and couple unrelated stage behavior.

### 5. Build a restrained production-studio design system

Translate the accepted Open Design artifact into repository-owned CSS custom properties and reusable React presentation components. The starting direction is a warm neutral content canvas, graphite navigation, a single cool production accent, amber warning semantics, editorial heading contrast, restrained borders/shadows, and media-first layouts for video and representative-frame evidence.

The component vocabulary should cover application shell, project cards, step navigator items, status badges, guidance panels, prerequisite lists, action groups, empty states, recovery notices, inspector/details panels, media cards, and responsive layout primitives. Semantic colors always accompany text or icons; color alone never communicates state.

Alternative considered: introduce a broad component framework such as shadcn/ui. No new runtime UI dependency is needed to implement the accepted design, and a framework migration would add scope unrelated to the workflow problem.

### 6. Refactor by presentation boundary while preserving behavioral seams

Break the monolithic frontend into focused presentation modules incrementally. The top-level app retains project selection, data loading, and reducer coordination. Project browser, workspace shell, navigator, shared feedback components, and stage surfaces move behind explicit props and existing API-client calls. Existing public accessible names for actions should remain stable unless the specification intentionally changes the operator label.

Tests will prioritize semantic roles, state, and behavior rather than incidental DOM structure. Existing exact-text assertions are updated only where the new guidance copy intentionally replaces internal terminology.

Alternative considered: rewrite the frontend and state management wholesale. The current reducer and API client already work and are well tested; replacing them would increase regression risk without improving the core experience.

### 7. Treat diagnostics and errors as layered information

Primary feedback uses concise operator-facing language: what happened, what is affected, and what to do next. Typed validation and recovery detail remains visible near the relevant action. Route identifiers, raw payloads, hashes, paths, logs, and diagnostic metadata remain available only where useful, typically in expandable inspector regions. Partial readable evidence must remain visible when one subread fails.

Alternative considered: hide all technical detail. This is an operator tool, so diagnostics remain important for troubleshooting; they simply should not dominate routine workflow use.

## Risks / Trade-offs

- **Frontend-derived guidance could drift from domain rules** → Derive only from typed existing responses, select only actions already exposed by stage models, and test representative complete, blocked, stale, and partial states.
- **A broad visual refactor could break mature workflows** → Preserve API-client and reducer seams, migrate one surface at a time, and run focused frontend tests plus the existing Playwright workflow.
- **Open Design output may not map directly to current React constraints** → Treat it as the visual and interaction source of truth, then adapt its patterns to existing semantic markup and behavior rather than copying generated code blindly.
- **Seven stages can make a numbered navigator crowded** → Use a persistent vertical rail on wide screens and a compact scrollable/expandable representation on narrow screens, while preserving full accessible labels.
- **A linear stepper can misrepresent regeneration and stale states** → Keep every stage inspectable and explicitly visualize stale/needs-attention states and upstream causes.
- **Component extraction can become a second project** → Extract only shared layout and presentation boundaries needed by the accepted design; keep stage-specific workflow logic local.

## Migration Plan

1. Generate and review the Open Design artifact set and record its retrievable project/artifact identity.
2. Add frontend presentation-model tests for stage status and recommended guidance using existing DTO fixtures.
3. Introduce design tokens and shared presentation components without changing mutations.
4. Migrate the project browser and application workspace shell.
5. Replace the flat tab row with the guided navigator and stage template.
6. Migrate stage content incrementally, starting with the representative Open Design screens and then applying the same system to remaining stages.
7. Validate normal, blocked, stale, recovery, partial-data, loading, empty, and completed states at desktop and narrow widths.
8. Run the TypeScript build, focused frontend suites, full tests as proportionate, and Playwright workflow verification.

Rollback is frontend-only: restore the prior component composition and stylesheet while retaining the unchanged API client, backend routes, and project data. Open Design files remain an external development artifact and do not affect runtime rollback.

## Open Questions

No blocking design questions remain. The initial implementation assumes a technical solo operator, a calm light workspace with dark navigation, and inspectable future stages. Dark-mode support and any backend-owned universal next-action contract require separate proposals if desired later.

