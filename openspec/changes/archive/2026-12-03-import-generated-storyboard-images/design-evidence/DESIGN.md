# Video Creator Production Application Design System

## Resolved Design Brief

```text
[PLAN:@DESIGN|type=production_application]
  |palette=earth_tones|accent=electric_blue
  |typography=inter|display=playfair
  |layout=two_column|max_width=1200px
  |mood=professional_minimal
  |density=balanced|section_gap=72px|content_padding=24px/40px
  |workflow=sources,research_brief,script,storyboard,narration_subtitles,render,outputs
  |exclude=gradients,carousel
  |responsive=wide_to_single_column
```

This system presents Video Creator as a calm production studio: a warm evidence canvas, a deep navigation rail, editorial headings, one cool action color, and restrained structure that keeps workflow guidance ahead of diagnostics.

## Visual Theme & Atmosphere

- Mood: professional_minimal
- Feel: calm, capable, editorial, and operationally reassuring
- References: professional production desks, editorial review rooms, and media asset workspaces—not generic admin dashboards
- Visual posture: use generous content grouping, strong heading contrast, restrained borders, and media-first evidence layouts
- Priority posture: show the selected stage, its state, and its recommended next action before project health or technical detail
- Evidence posture: keep readable evidence visible when a subread fails; place concise recovery guidance above expandable diagnostics
- Decoration posture: no ornamental effects that compete with workflow priority; no gradients or carousels

## Color Palette & Roles

- Background: `#FFFBEB` — warm workspace canvas
- Surface: `#FEF3C7` — cards, grouped evidence, and elevated workspace regions
- Text primary: `#451A03` — body copy, dark navigation, and strong labels
- Text secondary: `#92400E` — supporting copy, metadata, and warning semantics
- Accent: `#3B82F6` — recommended actions, selection, focus, and active production progress
- Accent hover: `#2563EB` — interactive hover/pressed emphasis

Semantic color is always paired with text or an accessible label. Amber warning meaning uses Text secondary on Background or Surface. Blocked, stale, needs-attention, upcoming, and complete states must never rely on hue alone.

## Typography Rules

- Display: Playfair Display, 700, `clamp(2rem, 5vw, 3.5rem)`
- Body: Inter, 400, `1rem/1.6`
- Mono: JetBrains Mono, 400, `0.875rem`
- Use Display only for project titles, stage titles, and major empty/recovery headings.
- Use Body for actions, guidance, editorial content, metadata, and navigation.
- Use Mono only for identifiers, timestamps, route names, diagnostics, render package names, and machine-facing values.
- Prefer sentence case. Keep internal terms out of primary copy; show `outputs` only in diagnostics or implementation annotations while the interface says “Review & Publish.”

## Component Stylings

- Buttons: rounded-md, Accent background, contrasting text; only one prominent lifecycle-valid recommended action in the selected-stage header when the route-backed model exposes one
- Cards: Surface background, subtle border, 12px radius; cards group evidence or decisions rather than decorate empty space
- Inputs: transparent background with a bottom border; labels remain visible after entry
- Navigation items: stage number, user-facing name, explicit state label, and optional concise blocker summary
- State badge: semantic text plus icon or shape; never color-only; expose the same state in the accessible name
- Recommended Action panel: purpose, action label, prerequisites or blocker, and completion/continuation note; rendered only from backend-authorized operations
- Evidence panel: title, provenance/freshness, readable content, partial-data notice, and expandable diagnostics
- Media frame: stable aspect ratio, caption, status, keyboard-operable controls, and contained overflow
- Health summary: compact project-level readiness, last-valid stage, stale/attention counts, and recovery entry point
- Diagnostic disclosure: concise operator guidance outside; route, internal stage id, error code, timestamps, and raw detail inside
- Empty state: explains what belongs here, why it is empty, and the valid action that can populate it
- Loading state: preserves page structure, announces status, and avoids replacing stable evidence with a full-page spinner
- Recovery state: preserves last readable evidence and separates safe retry from destructive or invalid operations
- Cards and controls use restrained borders. Shadows: none.

## Layout Principles

- Max width: 1200px
- Grid: two-column application shell, with workflow navigation and selected-stage content; project health is contextual and subordinate
- Section spacing: 72px
- Content padding: 24px on narrow viewports / 40px on wide viewports
- Wide hierarchy: persistent workflow navigation → selected-stage header and recommended action → working content/evidence → contextual project health → diagnostics
- Narrow hierarchy: compact operable workflow navigation → selected-stage header → recommended action → working content/evidence → project health → diagnostics
- The application canvas fills the available viewport; the max-width constrains reading columns inside the stage workspace, not the global shell.
- Media and text share space based on evidence value. Storyboard frames and review deliverables receive the larger column; metadata and controls remain secondary.
- No horizontal page overflow. Wide tables become labeled stacked records or contained scroll regions with keyboard access; media uses fluid sizing.

### Information hierarchy

1. **Orientation:** project name, selected stage, explicit semantic state, and current route-backed context.
2. **Recommended continuation:** one prominent valid action, or a plain explanation of why no mutation is currently valid.
3. **Stage purpose and completion:** what this stage produces, prerequisites, current working content, and completion condition.
4. **Evidence and work surface:** the source material, script, storyboard, narration assets, render package, or deliverables the operator is acting on.
5. **Project health:** authoritative dashboard badges, readiness summary, last-valid stage, selection, and attention/staleness signals.
6. **Recovery and diagnostics:** concise operator guidance first; expandable technical detail second.

### Route and workflow labels

| Order | User-facing stage | Internal stage id | Primary operator question |
|---:|---|---|---|
| 1 | Sources | `sources` | Do I have trustworthy material to begin research? |
| 2 | Research Brief | `research_brief` | Is the evidence synthesized enough to guide the script? |
| 3 | Script | `script` | Is the narration structurally and editorially ready? |
| 4 | Storyboard | `storyboard` | Does every script beat have a clear visual plan? |
| 5 | Narration & Subtitles | `narration_subtitles` | Are timing, voice, and captions ready for assembly? |
| 6 | Render | `render` | Is a valid render package selected and rendering correctly? |
| 7 | Review & Publish | `outputs` | Are the finished deliverables ready to consume, verify, and publish? |

The order is immutable. “Review & Publish” is a deliverable-consumption surface, not an extension of Render. It emphasizes playback, output variants, checks, download/publish actions, and evidence of readiness rather than render configuration.

## Representative Views

### Project browser and creation

- Lead with recent projects, explicit stage/status, last activity, and the most useful valid continuation.
- Project cards expose name, selected/current stage, last-valid stage, attention/stale state, and last modified time.
- Project creation asks only for backend-supported fields, explains the first step, and never implies that later stages are pre-authorized.
- Empty browser state explains how a project begins at Sources and offers the valid create action.
- Loading and partial-data states preserve available project cards and label unavailable summaries individually.

### Script or Storyboard workspace

- Header: stage title, explicit state, concise purpose, completion condition, and one recommended valid action.
- Primary work area: editor or storyboard evidence, with provenance/freshness and save or generation state.
- Context rail: prerequisites, blocker/attention guidance, authoritative readiness data, and project health.
- A completed stage points to the next incomplete or needs-attention stage; it does not default to editing completed work.
- Blocked and upcoming stages remain inspectable. Invalid controls are unavailable and explain prerequisites adjacent to the control or through an accessible description.
- If a subread fails, retain successful sections and last-valid evidence, show a short recovery instruction, then expose technical details in a disclosure.

### Review & Publish (`outputs`)

- Lead with the selected render package and playable/downloadable deliverables.
- Separate deliverable readiness from render process status. Render errors belong to Render; output verification and publishing readiness belong here.
- Present video, subtitles, metadata, thumbnails, and package provenance as evidence modules with explicit complete/partial/stale states.
- Preserve URL-backed render-package selection and its keyboard behavior unchanged.
- Primary action is the backend-exposed lifecycle-valid consume/publish/download operation; never infer authorization from frontend state.

## State Model and Matrices

### Shared semantic state matrix

| State | Operator-facing label | Meaning | Visual/content treatment | Mutation rule |
|---|---|---|---|---|
| Normal/current/in progress | In progress | This is the active valid stage and work is underway. | Selected navigation item, stage progress copy, current work visible. | Offer one valid recommended action when exposed. |
| Complete | Complete | Completion criteria are met. | Completion summary and evidence remain readable. | Point to next incomplete or needs-attention stage. |
| Needs attention | Needs attention | Work exists but a decision, correction, or review is required. | Put concise issue and recovery action near the affected evidence. | Offer only exposed corrective operations. |
| Blocked | Blocked | A prerequisite or backend rule prevents continuation. | Keep stage inspectable; name prerequisite and where to resolve it. | Disable or omit invalid mutation and explain why. |
| Stale | Stale | Evidence exists but is older than an authoritative upstream change. | Preserve content, label freshness and affected dependency. | Offer exposed refresh/regenerate operation only. |
| Upcoming | Upcoming | A future stage is not yet actionable. | Keep inspectable with purpose and prerequisites. | No unauthorized mutation; direct to required earlier step. |
| Empty | Nothing here yet | Valid container exists without content. | Explain expected content and valid creation path. | Offer valid create/generate action if exposed. |
| Loading | Loading… | Requested data is pending. | Preserve shell and stable evidence; announce status. | Prevent duplicate mutations; keep safe navigation. |
| Recovery | Recovery available | A prior operation or read failed but a safe recovery path exists. | Show short recovery guidance over expandable diagnostics. | Present only backend-supported retry/recover actions. |
| Partial data | Some details unavailable | One or more subreads failed while other evidence remains valid. | Render successful evidence and label missing regions individually. | Never discard valid data or infer whole-stage failure. |

### Workflow navigation behavior matrix

| Stage condition | Navigation remains available | Stage can be inspected | Primary guidance |
|---|---:|---:|---|
| Current/in progress | Yes | Yes | Continue the route-backed recommended operation. |
| Complete | Yes | Yes | Review evidence or continue to the next incomplete/attention stage. |
| Needs attention | Yes | Yes | Resolve the named issue using an exposed operation. |
| Blocked | Yes | Yes | Inspect prerequisite and return to the resolving stage. |
| Stale | Yes | Yes | Inspect what changed upstream and use exposed refresh behavior. |
| Upcoming | Yes | Yes | Learn the stage purpose and inspect unmet prerequisites. |

### Stage header content contract

Every selected stage answers, in this order:

1. **Purpose:** what outcome this stage contributes.
2. **Current state:** a plain-language semantic label and concise summary.
3. **Prerequisites or blockers:** authoritative dependencies and where to resolve them.
4. **Working content:** available evidence, editor, assets, or deliverables.
5. **Completion condition:** what must be true before the stage is complete.
6. **Continuation:** one valid recommended action, or an explanation that no valid mutation is exposed.

## Interaction Rules

- Treat backend stage badges, readiness summaries, last-valid stage, selection, stage-specific action/readiness data, persisted data, and route models as authoritative.
- Frontend heuristics may rank or select only among operations already exposed as valid. They never create authorization or send an invalid mutation.
- Keep exactly one prominent recommended lifecycle action per selected stage. Secondary valid operations use lower emphasis.
- Disabled or unavailable operations must have a visible reason and an accessible description; do not place essential explanations only in tooltips.
- Selecting blocked, stale, upcoming, or complete stages changes inspection context without mutating workflow state.
- Preserve existing internal stage identifiers, API contracts, recovery behavior, URL-backed render-package selection, and keyboard behavior.
- Preserve selection across non-destructive refreshes. Never silently redirect away from readable partial evidence.
- Use status announcements for load, save, generation, recovery, and render changes. Avoid repeated announcements for stable metadata.
- Technical diagnostics are collapsed by default, keyboard operable, copyable, and labeled in operator language.
- No dark-mode toggle. The initial and only theme is a light workspace with deep navigation.

## Component Vocabulary

| Component | Responsibility | Required states/props |
|---|---|---|
| `AppShell` | Responsive navigation/content/health arrangement | wide, narrow; landmark labels |
| `WorkflowNav` | Ordered seven-stage orientation and inspection | selected id, stage labels, semantic states, blocker summaries |
| `StageNavItem` | One inspectable stage | order, public label, internal id, state text, current marker |
| `StageHeader` | Purpose, state, completion, and continuation | title, status, purpose, completion condition, action slot |
| `RecommendedAction` | One lifecycle-valid primary operation | action DTO, prerequisite copy, pending/error state |
| `PrerequisiteList` | Authoritative blockers/readiness | resolved/unresolved text, target stage link |
| `EvidencePanel` | Readable stage evidence | freshness, source, complete/partial/error regions |
| `MediaEvidence` | Video/audio/image/subtitle evidence | caption, duration/format where authoritative, controls, status |
| `ProjectHealth` | Secondary project readiness context | badges, last-valid stage, selection, attention/stale summaries |
| `StateBadge` | Explicit semantic state | state text, accessible name, optional icon |
| `OperatorNotice` | Concise attention/recovery guidance | severity label, summary, valid action or next location |
| `DiagnosticDisclosure` | Secondary technical detail | summary, route/id/code/time detail, copy control |
| `EmptyState` | Honest absence explanation | expected content, prerequisite, exposed action |
| `StatusRegion` | Loading/progress/result announcement | polite/assertive mode selected by urgency |
| `DeliverableCard` | Review & Publish consumption unit | media, readiness, provenance, valid consume action |

Components use repository-owned CSS custom properties and semantic React composition. No runtime UI framework and no Open Design runtime dependency. Prototype markup and interaction ideas must be adapted to existing contracts rather than copied into production unchanged.

## Depth & Elevation

- Shadows: none
- Borders: `1px solid color-mix(in srgb, #451A03 8%, transparent)`
- Use Surface against Background for primary grouping. Use borders to clarify containment, not to outline every row.
- Sticky navigation or action regions may use a border separation; they do not gain decorative elevation.

## Do's and Don'ts

- DO use the declared color tokens exclusively.
- DO maintain consistent section spacing.
- DO ensure all text meets WCAG AA contrast ratio.
- DO prioritize the selected stage and its continuation over global health summaries.
- DO preserve readable evidence through partial failures.
- DO keep blocked and future stages inspectable.
- DON'T invent colors outside the palette.
- DON'T add decorative shadows.
- DON'T use more than 2 display/body typefaces; monospace is a utility face for code and data.
- DON'T use gradients or carousels.
- DON'T present a dashboard grid where a guided production sequence is clearer.
- DON'T expose internal terminology as primary user-facing language.
- DON'T infer permission for a mutation from frontend heuristics.

## Responsive Behavior

- Breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Mobile: single column; compact workflow navigation remains operable and stage selection remains explicit
- Tablet: allow 2-column evidence grids only when each item remains legible and touch targets remain at least 44px
- Desktop: full workflow/content/context layout with reading content constrained to max-width
- Images and media: fluid, max-width 100%, maintain aspect ratio; controls wrap or reorganize without horizontal page overflow
- At 1024px and above, workflow navigation is persistent, selected-stage content is primary, and health context is secondary.
- Below 1024px, navigation becomes a keyboard-operable disclosure or ordered stage selector; it appears before the selected stage but does not bury the primary action.
- Below 768px, the order is stage header → recommended action → working evidence → project health → diagnostics. Media controls wrap into multiple rows and labels remain visible.
- Validate at 360, 390, 430, 600, 768, 820, 1024, 1366, 1440, and 1920px with no horizontal page overflow.
- Use `clamp()` for type and spacing where appropriate. Do not squeeze the wide layout; recompose it.

## Accessibility Constraints

- All workflow navigation, stage selectors, media controls, disclosures, forms, and actions are keyboard operable in a logical order.
- Visible `:focus-visible` treatment uses Accent and remains distinguishable on Background, Surface, and dark navigation.
- Use named landmarks for navigation, main stage content, and contextual project health.
- Every state includes visible text and an accessible label; iconography and color are supplemental.
- Loading, recovery, save, generation, render, and publish state changes use semantic live regions with concise announcements.
- Disabled/unavailable controls expose prerequisites in adjacent text and through `aria-describedby` when applicable.
- Disclosures use native button/expanded semantics. Media controls have accessible names and preserve existing keyboard behavior.
- Focus does not move on background refresh. Route changes place focus on the selected stage heading when consistent with existing keyboard behavior.
- Partial-data errors identify the affected region without announcing unaffected evidence as failed.
- Touch targets are at least 44px. Text and interactive controls meet WCAG AA contrast.
- Respect reduced-motion preferences; essential status is never encoded only in animation.

## Agent Prompt Guide

- Do NOT invent colors outside this palette.
- Do NOT add box-shadows.
- Accent color appears maximum 3 times per viewport.
- All interactive elements need a visible `:focus-visible` outline.
- Do NOT use gradients.
- Do NOT use carousels.
- Keep the seven user-facing stages in the exact declared order and preserve their internal identifiers.
- Use backend-authoritative readiness and action data. Never authorize workflow mutations in presentation logic.
- Keep Review & Publish distinct from Render and label internal `outputs` as “Review & Publish” in user-facing copy.

## Implementation Boundaries

- Target React/Vite using repository-owned CSS custom properties and reusable semantic components.
- Do not add a runtime UI framework or an Open Design runtime dependency.
- Do not change backend routes, persisted data, internal stage identifiers, API contracts, workflow mutations, recovery behavior, URL-backed render-package selection, or keyboard behavior.
- Treat existing dashboard stage badges, readiness summaries, last-valid stage, selection, and stage-specific action/readiness data as the source of truth.
- Keep domain decisions in existing route/API models. Components translate authoritative state into accessible presentation.
- Prototype output informs hierarchy, tokens, component shape, and interaction behavior; production implementation must adapt it to repository architecture and tests.

## Acceptance Criteria

### Information and workflow

- [ ] All seven stages appear in exact order with correct public labels and internal ids.
- [ ] Project browser/creation, a Script or Storyboard workspace, and Review & Publish are each represented in the subsequent design generation.
- [ ] Review & Publish emphasizes deliverable consumption and is visually/semantically distinct from Render configuration.
- [ ] Every selected-stage view explains purpose, state, prerequisites/blockers, working content, completion condition, and continuation.
- [ ] When exposed, exactly one lifecycle-valid recommended action is prominent.
- [ ] Completed stages point toward the next incomplete or needs-attention stage.
- [ ] Blocked and upcoming stages remain inspectable; invalid mutations are unavailable with prerequisite explanations.

### State integrity and resilience

- [ ] Normal/in-progress, complete, needs-attention, blocked, stale, upcoming, empty, loading, recovery, and partial-data states have visible text labels.
- [ ] Frontend selection logic chooses only among operations already exposed as valid.
- [ ] A failed subread does not remove successful evidence or mark the whole stage failed without authoritative support.
- [ ] Operator guidance is visible before expandable technical detail.
- [ ] Existing badges, readiness, last-valid stage, selection, action/readiness data, recovery, and URL-backed package selection remain authoritative and unchanged.

### Visual and responsive quality

- [ ] The light warm workspace, deep navigation, cool action accent, amber warning meaning, editorial headings, restrained borders, and media-first layouts are evident.
- [ ] No gradients, carousels, decorative shadows, dark-mode toggle, or generic admin-dashboard density are introduced.
- [ ] The page has no horizontal overflow at every required validation width.
- [ ] On narrow screens, selected stage and recommended action precede health and diagnostics; workflow navigation stays operable.
- [ ] Media and controls fit, wrap, or recompose without clipped content.

### Accessibility and implementation

- [ ] Keyboard navigation and existing keyboard behavior are preserved and validated.
- [ ] Focus is visible on every interactive element; accessible names exist for navigation, controls, status, and media.
- [ ] Loading and semantic status updates are announced without excessive repetition.
- [ ] State is never communicated through color alone.
- [ ] Implementation uses React/Vite, repository CSS custom properties, and semantic reusable components without a runtime UI framework or Open Design runtime dependency.
- [ ] Existing API, persistence, routes, mutation authorization, recovery, and internal ids remain unchanged.

## Dimensions Resolved From Defaults

- `density`: set to `balanced` (rule: no explicit compact/spacious spacing preference; safe neutral density).
- `exclude`: set to `gradients, carousel` (rule: decorative effects must not obscure workflow priority; carousels conflict with inspectable ordered workflow and evidence).

All other dimensions were resolved directly from the brief: warm tones → `earth_tones`; cool production accent → `electric_blue`; technical operator legibility → `inter`; editorial heading contrast → `playfair`; wide navigation/content context → `two_column`; calm professional direction → `professional_minimal`.
