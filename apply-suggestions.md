# Run the detailed phase audit before the full test gate

## Problem

The completed-phase protocol runs the full test suite before the public-surface, dependency, and configuration audits. If that audit finds a missing integration or unconsumed public capability, the implementation must change and the entire suite must run again. In this run, the first full gate passed, but the later surface sweep found that package-task status was exposed by the client without being reachable from the UI, requiring a fix and a second full gate.

## Suggested solution

After focused tests and the build pass, run the detailed public-surface, dependency, and configuration audits before the full repository suite. Resolve their findings, then run the full test/build gate once. Finish with a lightweight reconciliation of the final diff, worktree residue, ledger consistency, and any public surfaces changed by gate-driven fixes before writing the handoff.

This preserves a final honesty check while reducing duplicate full-suite execution in the common case.
