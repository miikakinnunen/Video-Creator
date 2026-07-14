# Interface Readiness & Seam Checkpoints — Reference

Read this before the phase-start interface checkpoint and again before a
major seam task that was not covered by that checkpoint.

## Artifact-readiness check

Before implementing a task that introduces a protocol, schema,
discriminated union, route family, persistence format, or cross-module public
interface, locate the artifact decisions that constrain its shape. Build a
minimal contract sketch containing, as applicable:

- public function, service, adapter, or route boundary;
- request and response discriminants;
- schema version and meaningful fields;
- error or issue-code family;
- injected dependencies;
- ownership of temporary files, persistence, cleanup, and side effects;
- runtime registration or startup owner.

Do not invent a major public schema silently. If the artifacts prescribe the
shape, cite it and summarize the sketch. If they intentionally leave choices
to implementation, list the materially open decisions at the interface
checkpoint so the user can approve them together. Ordinary implementation
details that do not alter the public contract remain autonomous.

Record an approved contract sketch in the phase handoff when a later phase
will import, extend, register, persist, or otherwise depend on it.

## Major seam checkpoints

During phase preparation, identify tasks that introduce any of these seams:

- a cross-language protocol;
- a persisted schema version;
- a public adapter or factory boundary;
- a migration or compatibility policy;
- startup or dependency-injection registration affecting the real runtime;
- a security, authorization, or destructive persistence decision.

Cover known seams in the phase-start interface checkpoint. Before the first
uncovered seam task, rerun the artifact-readiness check and present only the
new information: proposed public interface, injected dependencies, ownership
and cleanup rules, issue/error strategy, and affected ledger obligations.
Reference earlier approvals instead of repeating the full phase plan.

The phase-start interface checkpoint in the main skill is always user-blocking.
For a later uncovered seam, block only when a material choice remains open or
is difficult to reverse. If artifacts and an earlier approved sketch fully
prescribe that later seam, announce it and proceed. A newly discovered material
decision always pauses before implementation.
