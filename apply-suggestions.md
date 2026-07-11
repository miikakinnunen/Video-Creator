# Refinement Suggestions for `openspec-apply-change`

## Purpose

This document records improvements observed while applying the large
`production-narration-timeline` change. The goal is to retain the skill's
strong correctness, integration, and handoff safeguards while reducing
repetition, artificial TDD work, unnecessary pauses, and context consumption.

The existing skill is particularly strong at phase continuity, runtime
reachability, external dependency safety, integration closure, and final gate
discipline. The suggestions below should not weaken those properties.

## 1. Require contract sketches before implementation-heavy apply runs

### Problem

Tasks often state the intended outcome without defining the public contract
that apply must implement. During `production-narration-timeline`, substantial
judgment was still required for:

- the TypeScript/Python request and response schema;
- whether the Kokoro adapter returned temporary or promoted media;
- the boundary between media inspection and atomic promotion;
- the narration schema-v2 provider/media shape;
- runtime issue-code names and where those issues must surface.

The apply skill correctly found the proposal, design, specs, and tasks, but
those artifacts did not resolve these interface questions. Apply therefore had
to infer contracts while implementing, increasing divergence risk.

### Suggested change

Add an artifact-readiness check before the first implementation task that
introduces a protocol, schema, discriminated union, route family, persistence
format, or cross-module public interface.

The check should look for a minimal contract sketch containing, as applicable:

- public function or service boundary;
- request and response discriminants;
- schema version and meaningful fields;
- error/issue-code family;
- dependency injection points;
- ownership of temporary files, persistence, cleanup, and side effects;
- runtime registration or startup owner.

If the artifacts intentionally delegate these choices to implementation, apply
should explicitly list the unresolved decisions at the interface checkpoint.
The user can approve them together rather than discovering them piecemeal.

### Acceptance criteria

- Apply does not invent a major public schema without first showing its proposed
  shape or locating it in the artifacts.
- Small implementation details remain autonomous and do not trigger needless
  clarification.
- Approved contract sketches are recorded in the phase handoff when later
  phases depend on them.

## 2. Replace artificial per-subcase RED with coherent behavior-cycle RED

### Problem

The current instruction that every behavior-bearing task must demonstrate RED
is valuable, but it can become artificial when one task contains several
closely related subcases. After the first subcase is green, implementation may
already correctly handle another subcase. Strictly proving that later subcase
red can require temporarily removing correct code and restoring it after the
test fails.

That demonstrates procedure rather than discovering a defect. It increases
editing and verification work without improving the final implementation.

### Suggested change

Define a **coherent behavior cycle** within one task:

1. Before implementation, list all acceptance scenarios covered by the cycle.
2. Add the smallest public-facing RED test or test matrix that proves the
   missing behavior family.
3. Implement only that named behavior family.
4. Add further RED cycles only for scenarios not honestly observable through
   the initial cycle or newly discovered during implementation.

Do not require removal of already-correct implementation solely to manufacture
a second RED state. If a newly added test passes because the behavior is already
implemented by the approved cycle, record that fact and verify the scenario
normally.

This is narrower than bounded batch mode: it applies to multiple acceptance
cases inside one task and does not authorize batching unrelated tasks.

### Acceptance criteria

- Every behavior task still begins with a meaningful failing public-interface
  test.
- Each acceptance scenario is mapped to passing evidence before completion.
- Apply never deletes correct code only to manufacture procedural RED evidence.
- Unrelated behaviors and tasks still require separate cycles.

## 3. Distinguish implementation failures from command-invocation mistakes

### Problem

The current pause rule treats every failed verification command as a potential
implementation blocker. During apply, one-off smoke commands failed because of
shell/loader invocation details, such as top-level `await` being compiled in
CommonJS mode or a sandboxed temporary IPC socket. These failures occurred
before application behavior ran and had an obvious safe correction.

Stopping for user guidance on such failures would add latency without exposing
a meaningful product decision.

### Suggested change

Introduce two failure categories:

**Product/implementation failure**

- test assertion failure;
- build/type/schema error caused by changed code;
- runtime behavior contradicting the acceptance scenario;
- migration, persistence, security, or cleanup failure;
- unexpected external dependency incompatibility.

These continue to require immediate diagnosis and, when not locally resolvable
without a design decision, a pause.

**Invocation/infrastructure mistake**

- incorrect CLI syntax or quoting;
- unsupported top-level-await/module mode in a one-off command;
- wrong test selector or path;
- missing sandbox permission that the existing escalation policy covers;
- disposable port/socket collision with an obvious retry;
- command wrapper failed before application code executed.

Apply may correct and rerun an invocation mistake once or twice without a user
checkpoint. It must report the correction briefly. Repeated failure, ambiguous
root cause, or any indication that application code actually ran and failed
should revert to the normal pause rule.

### Acceptance criteria

- Real verification failures are never relabeled as command mistakes.
- Correctable invocation mistakes do not create unnecessary blocking prompts.
- The final/handoff evidence records the successful corrected command, not the
  failed wrapper experiment, unless the failure revealed an environment issue.

## 4. Add optional seam checkpoints inside large phases

### Problem

The skill requires an interface checkpoint before the first task, which is
useful. A large phase can nevertheless contain several independent architectural
seams. Phase 1 of `production-narration-timeline` contained runtime installation,
process protocol, provider adapter, media inspection, schema migration, and
startup wiring across twelve tasks. One checkpoint before task 1.1 could not
meaningfully review every later interface.

### Suggested change

During phase planning, identify **major seam tasks**. A task qualifies when it
introduces one or more of:

- a new cross-language protocol;
- a persisted schema version;
- a public adapter/factory boundary;
- a migration or compatibility policy;
- startup/DI registration affecting the real runtime;
- a security, authorization, or destructive persistence decision.

Before the first such task not already covered by the phase-start checkpoint,
show a compact non-repetitive seam checkpoint:

- proposed public interface;
- injected dependencies;
- ownership and cleanup rules;
- issue/error strategy;
- ledger obligations affected.

The checkpoint should be user-blocking only when the choice is materially open
or difficult to reverse. If artifacts already prescribe the interface, announce
the seam and proceed without blocking.

### Acceptance criteria

- Users get review opportunities before major irreversible interfaces appear.
- Apply does not ask for approval before every ordinary task.
- Checkpoints reference prior approvals instead of repeating the full phase
  plan.

## 5. Compress repeated ledger narration without weakening ledger audits

### Problem

The integration ledgers are among the skill's highest-value safeguards, but the
same status is often narrated at session start, before each task, during task
completion, at the phase audit, inside the handoff, and in the final response.
This consumes context and makes genuinely changed obligations less visible.

### Suggested change

Keep all required ledger reads, updates, closure checklists, dependency-surface
audits, and external-configuration audits. Change only the conversational
reporting:

- At session start, report full counts and relevant high-risk records.
- Per task, state only the ledger delta: `none`, `ICL-2 → In progress`, a new
  record, or a closure attempt.
- At the phase gate, report full audited counts and unresolved records.
- In the handoff/final response, summarize only carried obligations and newly
  closed/deferred records.

Avoid repeating unchanged record descriptions verbatim. The ledger files remain
the durable source of full detail.

### Acceptance criteria

- No audit or closure checklist is skipped.
- Every ledger status mutation remains visible when it happens.
- Conversation output emphasizes deltas and high-risk obligations.
- Handoff notes remain self-contained for the next session.

## 6. Use targeted context loading on fresh starts when artifact structure is trusted

### Problem

Fresh-start mode currently requires reading every `contextFiles` path before
implementation. This is safe but expensive for large changes with many capability
specs, especially when the first phase touches only a small subset.

### Suggested change

Retain a full-context fallback, but permit a structured fresh-start economy mode
when all of the following are true:

- the phase plan is current;
- tasks identify exact section scope;
- each task can be mapped to named capability specs;
- proposal/design include explicit cross-phase boundaries;
- no ambiguity, stale counts, missing scenario, or blocker metadata is found.

In that case, initially read:

- full proposal;
- full design decisions and risks relevant to the current phase;
- full tasks/phase plan/ledger blocks;
- complete specs for capabilities touched in the current phase;
- any cross-cutting spec directly referenced by those artifacts.

Before a later task uses another capability, load its complete spec. Any design
ambiguity or cross-module impact triggers the existing full-context fallback.

### Acceptance criteria

- Apply never skips a spec needed for the current task.
- Large future-phase specs do not consume context before they are relevant.
- The selected context set is announced and reproducible.
- Fresh-start safety remains stricter than clean handoff resume mode.

## 7. Clarify future-change ownership and prerequisite relationships

### Problem

Issue files may mention several related candidate changes without deciding which
one owns the work. In this project, the July 8 handoff issues describe editorial
artifact handoff, while the July 10 pipeline issues describe a later render-package
handoff. One July 10 issue allows either the render-package change or a prerequisite
handoff integration change, making ownership easy to overgeneralize.

The ledger correctly requires a named future owner, but a candidate name is not
always equivalent to an approved owner.

### Suggested change

During dependency and future-owner audits, classify references as:

- **Named owner**: the source explicitly assigns the capability to one change.
- **Candidate owner**: the source suggests one or more possible changes.
- **Prerequisite**: separate earlier work required before the named owner.
- **Related work**: thematically connected but not an ownership declaration.

Only a named owner should be recorded as definitive without qualification. For
a candidate owner, the ledger should say `Deferred — provisional owner` and name
the decision that must be confirmed. If a clear prerequisite exists, record it
separately rather than merging both scopes into one future change.

### Acceptance criteria

- Ledger records do not imply that related issue files define the same change.
- Deferred ownership is traceable to an exact issue/roadmap statement.
- Prerequisite handoff integration and later render-package authoring remain
  distinguishable.
- Apply flags genuinely ownerless work instead of inventing a future change.

## 8. Improve phase sizing guidance

### Problem

Task count alone is a weak predictor of phase size. A phase containing twelve
tasks may still be too broad when those tasks cross external installation,
cross-language protocols, persistence, startup wiring, and real runtime smoke
testing.

### Suggested change

Phase planning should count **architectural risk domains** in addition to tasks.
Suggested domains include:

- external dependency/tool installation;
- public schema/protocol creation;
- migration/persistence changes;
- runtime/startup registration;
- API/UI workflow wiring;
- security/authorization;
- real external-system or media smoke testing.

Recommend a phase split or midpoint seam checkpoint when a phase spans more than
two or three high-risk domains, even if the task count appears manageable. A
phase may remain large when its tasks form one inseparable vertical workflow,
but the reasoning should be explicit.

### Acceptance criteria

- Phase plans consider cognitive and architectural breadth, not just task count.
- Phase boundaries still occur at coherent integration gates.
- The skill does not create tiny phases consisting only of trivial mechanical
  tasks.

## 9. Reduce template duplication while preserving durable handoffs

### Problem

Phase-complete output repeats information already written into the mandatory
handoff block: gate, counts, decisions, ledger status, next phase, and resume
command. This is useful when commentary is collapsed, but the duplication can
still be reduced.

### Suggested change

Treat the handoff block as the full durable record. The user-facing phase-complete
response should contain:

- gate result and progress;
- concise list of completed sections;
- clickable handoff location;
- high-risk carried obligations;
- exact resume command.

Do not repeat every carried decision in the response unless it requires user
attention. Continue requiring the complete handoff block in `tasks.md`.

### Acceptance criteria

- The final response remains self-contained enough to understand completion.
- The next agent can resume entirely from `tasks.md`.
- Detailed decisions exist once in the durable handoff rather than being copied
  into multiple conversational blocks.

## Behaviors that should be preserved

Any refactor of the skill should retain these existing safeguards:

1. Branch-name verification before edits.
2. Dynamic OpenSpec status and apply instructions.
3. Task-by-task completion and immediate checkbox updates.
4. Public-interface tests for behavior-bearing work.
5. No mocked boundaries for modules the project controls.
6. Runtime reachability checks beyond domain tests.
7. Dependency-surface and external-configuration audits.
8. Actionable missing-dependency behavior plus discoverable setup documentation.
9. Full test and build gates before phase handoff.
10. Runtime-smoke cleanup and explicit leftover reporting.
11. Durable phase handoffs with code cross-checking on resume.
12. Explicit, verified ownership for deferred capabilities.

## Suggested implementation order

An agent improving the skill should apply these changes incrementally:

1. Add the failure-category distinction and ledger delta reporting; these are
   low-risk efficiency improvements.
2. Add coherent behavior-cycle RED wording and tests/examples for the skill.
3. Add major-seam checkpoints and contract-sketch readiness checks.
4. Refine fresh-start context economy and phase sizing.
5. Add future-owner classification to the ledger reference and shared schema
   guidance.
6. Compress output templates last, verifying that handoff/resume behavior remains
   self-contained.

The revised skill should be evaluated on at least one small change and one large,
multi-phase change. Compare total tool calls, context consumed, user-blocking
checkpoints, number of repeated ledger reports, phase-resume accuracy, and defects
caught at integration gates.
