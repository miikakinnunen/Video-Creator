# Execution Safety — Apply Reference

Read this when a command fails and before any local app, browser, or runtime
smoke. Its failure rules also apply to phase and final gates.

## Command-output economy

Summarize passing command output: record the exact command, pass/fail result,
and useful counts. Do not replay full passing logs. Expand output only for a
failure, flaky behavior, exact runtime-smoke evidence, a requested output
artifact, or evidence that cannot be represented by command/count/status.

For failures, include the relevant failing lines and enough surrounding
context to act. Handoff and final evidence records the successful corrected
command. Include a failed experiment only when it revealed a genuine
environment issue.

## Failure categories and correction limit

A **product/implementation failure** includes an assertion failure,
changed-code build/type/schema error, runtime behavior contradicting
acceptance, migration/persistence/security/cleanup failure, or unexpected
dependency incompatibility. Diagnose it. If it is not safely resolvable
without a design decision, pause normally.

An **invocation or infrastructure mistake** occurs before application behavior
runs: incorrect syntax/quoting/module mode, wrong selector/path, an
escalation-covered sandbox denial, disposable port/socket collision, or failed
wrapper. Briefly report the correction and rerun at most twice.

Repeated failure, ambiguous cause, or evidence that application code ran and
failed is a product failure. Never relabel a real verification failure.

## Runtime-smoke hygiene

When a task or phase gate requires a local app/browser/runtime smoke:

- Prefer a temporary workspace/root under `/tmp` or another explicitly
  disposable path by setting the app's existing workspace/env override,
  instead of creating project data in the repository root.
- Prefer tool artifact/output directories under `/tmp` when supported. If the
  tool writes unavoidable repo-local artifacts (`.playwright-*`,
  `.dev-server`, generated smoke projects, logs, or PID files), record their
  paths before the smoke and clean or restore them before final status.
- If startup scripts leave stale PID files or logs, stop the servers and
  restore tracked files to their pre-smoke state unless the task explicitly
  changed those scripts/files.
- Keep runtime-smoke evidence concise but concrete: route status codes, key
  response discriminants, browser-visible text, and relevant network request
  statuses. Do not paste screenshots or full logs unless a failure requires
  visual/debug evidence.
- If cleanup cannot be completed safely, report the leftover paths as
  generated smoke artifacts in the final status.
