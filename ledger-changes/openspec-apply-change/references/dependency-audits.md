# Dependency Audits — Apply Reference

Read the applicable audit at Step 3, when a task consumes or introduces a
dependency, and at phase/final gates.

## Dependency-surface audit

Run against every declared `blocked-by` change. Strip a roadmap numeric prefix
from `{NN}-{change-name}` before lookup; archived paths use the bare name.

1. Read the blocker's complete shipped spec under
   `openspec/specs/<change-name>/` and list its full public interface. A missing
   archived spec violates the linear one-slice-at-a-time invariant. Flag it.
   Use design/proposal provisionally only after the user confirms the exception,
   and record that the interface understanding is unverified.
2. Cross-check that surface against what the current change consumes and
   exposes.
3. Create an `Open` planned-deferral record for every relevant unexposed
   capability, using `references/integration-ledgers.md` ownership evidence.
   Convert it to `Deferred` only after graceful behavior and ownership are
   verified. At a phase gate, rerun for capabilities newly consumed that phase;
   at the final gate, rerun for the whole change.

**Complete when:** every relevant blocker capability is exposed, handled, or
represented by an honestly owned ledger record.

## External dependency and configuration audit

Run per task when it introduces or depends on an env var, credential, tool,
binary, port, feature flag, provider/model selection, database URL, storage
bucket, webhook, or equivalent external requirement. Confirm an actionable
missing/invalid failure and a discoverable setup step, or immediately record
the unresolved obligation.

For a genuinely optional dependency, verify graceful unavailable behavior by
running without it and observing the actionable message before closure.
Local-machine/tooling prerequisites still need a documentation owner; flag an
ownerless prerequisite.

At a phase gate, resweep everything the phase touched. At a final gate, resweep
the entire change, including dependencies described only in prior handoffs or
ledger records.

**Complete when:** every dependency has verified usable configuration or
verified graceful unavailability, discoverable setup, and durable ownership.
