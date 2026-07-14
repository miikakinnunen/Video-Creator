# Engineering Principles & Task Classification — Reference

Read this once per apply session before implementing the first task, and
again whenever a task's classification feels ambiguous.

## Contents

- What makes a good test, deep modules, interface design, and mocking
- Vertical behavior-first TDD and coherent behavior cycles
- Task classification and non-RED execution
- Skipped-RED risk answers and commenting policy

## What makes a good test

Tests verify behavior through public interfaces, not implementation details.
A good test describes *what* the system does, not *how*. It should survive a
complete internal refactor — if behavior hasn't changed, the test shouldn't
break.

Bad signal: test breaks when you rename an internal method.
Good signal: test breaks only when observable behavior changes.

Name tests as specifications, not implementation descriptions: *"user with
valid credentials receives session token"*, not *"auth function returns
string"*.

## Deep modules

Prefer modules with small, stable interfaces that encapsulate large amounts
of implementation detail. Ask: can I reduce the number of methods? Simplify
the parameters? Hide more complexity behind the interface? A deep module is
easier to test and easier for future sessions to reason about.

```
DEEP (prefer)          SHALLOW (avoid)
┌───────────┐          ┌─────────────────────┐
│ Simple    │          │ Large Interface      │
│ Interface │          ├─────────────────────┤
├───────────┤          │ Thin Implementation │
│           │          └─────────────────────┘
│   Deep    │
│   Logic   │
└───────────┘
```

## Interface design for testability

**Accept dependencies, don't create them.** A module that needs a payment
gateway should receive one as a parameter, not construct it internally.

**Return results, don't produce side effects.** Prefer
`calculateDiscount(cart): Discount` over `applyDiscount(cart): void`.

## When to mock

Mock at system boundaries only: external APIs, email/SMS, payment gateways,
time/randomness, filesystem where unavoidable. Do not mock your own modules
— the urge to mock something you control is a signal the interface needs
redesign, not that mocking is needed.

## Vertical, behavior-first TDD and coherent behavior cycles

Every behavior-bearing task begins with a meaningful public-interface RED.
Within one task, closely related acceptance cases may form one **coherent
behavior cycle**:

1. List every acceptance scenario in the behavior family before editing.
2. Add the smallest failing public test or parameterized test matrix that
   proves the family is missing.
3. Implement only that named family, then refactor while green.
4. Map every scenario to passing evidence before completing the task.

If the initial test for a behavior cycle passes before that cycle's
implementation, it does not prove RED; rewrite it so it observes the missing
public behavior. A later scenario test may already pass because the approved
coherent cycle implemented it; map and report that evidence rather than
manufacturing failure.

Add another RED cycle only for a scenario the first cycle cannot honestly
observe or behavior discovered later. If a later scenario test passes because
the approved cycle already implemented it, record that fact and verify it
normally. Never delete or disable correct code merely to manufacture RED.
This does not authorize grouping unrelated behaviors or separate tasks.

Across separate tasks, finish and verify the current task before writing the
next task's tests. Within one task, the coherent-cycle rules above determine
whether closely related scenarios share one initial RED matrix or need
separate cycles.

Not every task is behavior-bearing. Classify first (below), and don't force
a low-signal failing test onto plumbing, docs, or mechanical work.

### Behavior-task execution constraints

After confirming meaningful RED, write only enough code to pass the named
behavior family. An approved contract sketch may justify adding a parameter,
field, or signature slot ahead of its test, but only as inert scaffolding:
accepted, stored, or threaded through with no branching, computation, or
observable effect. The moment a scaffolded slot would change behavior,
validation, or output, that logic requires its own RED test before it is
written — reopening the function for that task is expected, not a failure.
Do not add speculative code for future tasks, options no current test or
approved contract requires, or abstractions neither demands. If you feel the
urge to add branching logic "just in case," do not add it.

**Skipped-RED risk answer for scaffolding:** state which slot is scaffolded,
which approved contract justifies it, and confirm it currently has no
behavioral effect (e.g. "accepted and stored, not yet read anywhere" or
"passed through, no branch depends on its value"). If you cannot make that
confirmation honestly, it is not scaffolding — write the test first.

Refactor only while green, running the focused relevant suite after each
refactor step. Use the full suite when a refactor touches a shared surface and
at phase/final gates. If a refactor breaks a test, fix it or revert the
refactor before continuing. Never move to the next behavior task while the
current one is red.

## Task classification (choose exactly one)

**Behavior task** — Changes observable runtime behavior, persistence,
validation, domain logic, command behavior, integration flow, error
handling, security/authz decisions, concurrency behavior, migration
behavior, or other user/caller-visible outcomes.

Use RED-GREEN-REFACTOR through a public interface, with one or more coherent
behavior cycles as needed, then map each acceptance scenario to passing
evidence before marking complete.

**Contract task** — Changes a public API surface, export list, type
surface, schema shape, registration key, route declaration, config key,
manifest entry, or other caller-facing contract without new runtime
behavior.

Prefer build/type/schema validation. Add a smoke test only when the
contract is public, easy to accidentally break, and not already enforced by
the compiler or existing tests.

**Verification task** — Runs tests, builds, lint, type checks, migrations
in dry-run, static analysis, or manual inspection requested by tasks.md.

Do not create a new test. Run the requested check and capture the exact
command and outcome. Correct a clear invocation/infrastructure mistake under
`references/execution-safety.md`; otherwise diagnose and pause when required.

**Mechanical task** — Renames, formatting, docs, generated files, checklist
updates, dependency metadata, non-runtime organization.

Do not force RED. Make the change, run the narrowest relevant existing
checks for the blast radius. If no meaningful check exists, say so
explicitly and rely on review plus the next phase gate.

**Exploratory/design task** — Investigates uncertainty, confirms
feasibility, chooses an approach, updates planning artifacts.

Do not force RED. Record the finding/artifact change, run only checks
relevant to changed files.

**When uncertain, choose the stricter category.** An export task that also
changes command behavior is a behavior task.

## Non-RED execution constraints

For a contract task, run the build/type/schema check first. If it cannot
observe the public contract, add a small public-surface smoke test. If the
skipped-RED risk answer changes after editing, re-verify it before marking the
task complete; if it no longer names a concrete check, add a smoke test or
reclassify the task as behavior.

For verification, mechanical, or exploratory/design work, make the smallest
scoped change or run the requested command, then perform the selected check.
If implementation reveals behavior that was not apparent at classification
time, reclassify the task as behavior and begin a meaningful public-interface
RED cycle before implementing that behavior.

## Skipped-RED risk answer

For any task where RED is skipped, state: **"If this classification is
wrong, what would fail?"** Name the concrete check, compiler/type rule,
schema validator, existing test, phase gate, or manual-review signal that
would catch the mistake. If the honest answer is only "a person might
notice later" for a public contract or meaningful runtime effect, the task
needs a smoke test or must be reclassified as behavior.

## Risk-proportional commenting policy

Comments explain information the code's names and types do not. This is a
quality rule, not a comment-count target.

- Give a new architectural module a responsibility/ownership comment,
  including important things it does not own.
- Document exported functions, services, adapters, and public types when
  behavior, side effects, lifecycle, failure semantics, or ownership are not
  obvious from the signature.
- Document fields in persisted schemas, cross-language protocols, and
  externally consumed contracts when units, security meaning, compatibility,
  ownership, or invariants are non-obvious.
- Prefer one invariant comment on a cohesive structure over repetitive member
  comments. Explain deliberately surprising decisions and PRD constraints.
- Do not add comments that merely restate a clear name and type, especially
  for internal interfaces, private helpers, branches, or test fixtures.
- Preserve documentation required by an explicit generated-API documentation
  convention in the project.
