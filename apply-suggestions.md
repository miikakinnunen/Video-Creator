# Apply workflow: preserve and use execution requirements

Status: proposed improvements for a future session. Recording these notes does not authorize changing the skill or resuming implementation.

## Problem and context

During `improve-acoustic-boundary-recovery` on branch `improve-acoustic-boundary-recovery-2`, inherited handoff/evidence notes warned that process/socket fixtures needed unrestricted execution under the sandbox in use. Some affected checks were nevertheless attempted with the default restrictions, causing avoidable failed runs and investigation.

The apply skill already contains a relevant instruction in `references/execution-safety.md`:

> Before an expensive check, consult recorded execution constraints and repository prerequisites; reuse them only while applicable and follow current permission rules.

This was an execution failure despite existing guidance. The proposed changes make that guidance explicit at handoff, startup, and command selection. Do not describe this as an absence of instructions.

The existing handoff templates explicitly preserve the build command but lack a dedicated execution-requirements field. Requirements embedded in historical prose are easier to overlook, and wording such as “full-suite” can obscure applicability to focused subsets that use the same fixtures.

## Where to work

- Shared skill entry: `/home/miika/.codex/skills/openspec-apply-change/SKILL.md`.
- At the time of writing this resolves to `/home/miika/project-skills/.claude/skills/openspec-apply-change/SKILL.md`. Verify the current canonical location before editing.
- Relevant skill references: `references/section-handoff.md`, `references/phase-handoff.md`, `references/session-orientation.md`, `references/execution-safety.md`, and `references/state-and-evidence.md`.
- Project context: `openspec/changes/archive/2026-11-27-improve-acoustic-boundary-recovery/handoff.md` and its linked Phase 2 evidence. These are historical evidence for this proposal, not authority to resume the change.
- Find the repository's existing testing guidance and applicable `AGENTS.md` instructions before choosing where permanent project requirements belong.

## Proposed changes

### 1. Add a compact, mandatory execution-requirements field to both handoff templates

Place it near the build command and verification commands. Require either applicable requirements or an explicit statement that none are known; distinguish unknown requirements from verified absence.

Record only information needed to choose and run checks:

- Scope: affected suites, fixtures, and focused subsets.
- Requirement: sockets, child processes, browser support, services, credentials, or other established prerequisites.
- Execution recipe: exact command, relevant environment/working directory, and any required tool execution setting.
- Provenance: concise observed limitation or authoritative documentation link, plus the environment in which it was established.
- Uncertainty: suspected causes remain labeled unconfirmed.

Example shape, not a blanket requirement for every project:

```markdown
**Execution requirements:**
- Scope: tests using local socket fixtures, including focused subsets.
- Requirement: these fixtures could not bind sockets in the recorded sandbox.
- Recipe: <exact test command>; use the supported escalation mechanism if the current environment has the same restriction.
- Evidence: <file and section>; <environment/date>.
- Unconfirmed: <separate suspected limitation, if any>.
```

Tool settings such as `sandbox_permissions: require_escalated` are tool arguments, not shell command prefixes. Record them separately when applicable.

### 2. Recover requirements before verification on startup or resume

Update session orientation to extract execution requirements alongside the build command before any resume checks. Check whether the recorded environment and requirements still apply. Retain applicable requirements in the active working context after compaction and carry them into subsequent handoffs.

A brief startup statement can acknowledge a material requirement, such as which checks need socket access. Avoid lengthy repeated announcements or an additional user approval checkpoint.

Update continuity guidance in `state-and-evidence.md` so rewriting a handoff cannot silently drop still-applicable requirements. Preserve evidence links and changes in applicability without copying long historical logs.

### 3. Apply the requirements when selecting a command

Strengthen execution-safety guidance so the agent checks relevant requirements before expensive checks and before checks known to use affected fixtures. Match by fixture behavior as well as suite name: a narrow test command can still start a server or subprocess.

When a documented restriction applies, select the supported execution mode directly instead of repeating a known failing restricted attempt. Follow current tool availability and permission rules; historical notes never grant authorization or bypass approval.

If the failure differs from the documented limitation, investigate it. Do not classify every child-process failure or empty-output error as a permissions problem. Do not weaken tests to accommodate a sandbox restriction.

### 4. Promote lasting project requirements into repository guidance

Keep reusable workflow rules in the shared skill and project-specific requirements in authoritative repository testing documentation. Link that guidance from the repository's agent entry point where appropriate so future OpenSpec changes discover it during orientation.

Change-local handoffs should link to authoritative project guidance and record any change-specific exceptions or newly observed limitations. Avoid maintaining duplicate, potentially conflicting command recipes across multiple files.

## Acceptance criteria for a future implementation

- Both completed-phase and mid-phase handoff templates contain the execution-requirements field.
- Startup/resume instructions apply it before their first verification command.
- Handoff continuity explicitly preserves applicable requirements and provenance.
- Command-selection guidance covers focused subsets sharing affected fixtures.
- Project requirements are discoverable from normal repository orientation, with one authoritative home.
- Requirements are conditional on the current environment; there is no blanket escalation rule or new approval ceremony.
- Confirmed restrictions and suspected causes remain distinguishable.
- The change stays concise and fits the existing skill structure without duplicating whole sections.

Validate with a small walkthrough: resume from a handoff that records a socket restriction, select a focused subset using that fixture, and verify that the instructions lead to checking applicability and choosing the appropriate supported mode before execution. Also walk through an unaffected pure unit test and a changed environment to ensure the guidance does not trigger unnecessary escalation. Follow any applicable skill-editing validation instructions.

## Scope boundaries

- These notes request no skill implementation now.
- Do not resume task 4.4, run its tests, or change its completion status as part of this documentation task.
- No reliable token accounting was performed for the earlier mistakes. Any percentages discussed in conversation were rough estimates, not measured evidence; they are unnecessary to justify these improvements.
