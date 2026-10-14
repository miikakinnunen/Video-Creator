# Phase 1 verification — 2026-10-14

Phase 1 completes Section 1, tasks 1.1–1.4. User approved the two-phase plan
and interface checkpoint. Branch: `surface-actionable-quality-review`.

## Proof and completion levels

- Task 1.1: mechanical, not runtime-facing. Validated realistic evidence through
  the public report validator; 4 fixture tests passed and build passed.
- Task 1.2: behavior, boundary implementation. Public presentation RED (6
  missing-function failures), then GREEN with 14 presentation scenarios.
  Failed checks are counted from unique measurement rows; raw per-cue
  `caption-quality` findings do not inflate canonical failed-check counts.
  Formatting covers duration, streams, profile, black/frozen intervals, coverage,
  caption speed/placement, loudness, peak, traceability and a generic fallback.
  Tests preserve 47 fast cues, 121 placement findings, aggregate versus
  identified scope, every exact finding row and diagnostics, recorded policy,
  duplicate measurement evidence and pass/warning/unavailable distinctions.
  Task 2.2 owns expandable mounted UI rendering.
- Task 1.3: behavior, boundary implementation. A test-fixture upstream typo was
  corrected before meaningful RED. Persisted facade RED had 13 missing-boundary
  failures. GREEN proves exact project/task/package/output/attempt/report/policy
  binding, imported-task identity matching and unchanged project bytes.
  The fixture uses real workspace, package persistence/member inspection,
  durable render-attempt persistence/discovery, handoff reads, quality
  repository/service and facade. It supplies persisted imported/successful
  evidence and an external current-input reader; it does not execute a renderer
  or analyzer or claim a new end-to-end import/render run.
- Task 1.4: behavior, boundary implementation. Route/client RED had 19
  missing-route/client failures. GREEN adds typed request/response validation,
  exact scope, mixed package/caption/mastering recovery, manual unknown codes,
  exact rerender/warning actions, stale report replacement, task mismatch and
  missing resources, upstream freshness, sanitized unreadable resources,
  frozen caller selection and AbortSignal forwarding. Registered Fastify
  routes and the production HTTP client run against the real persisted facade.
  Tests compare all project bytes before/after guidance reads. Phase 2 owns
  mounted operator reachability and browser/runtime proof.

## Commands

- `npm test -- tests/25_surface-actionable-quality-review tests/18_surface-production-workflow-and-quality/production-workflow-facade.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-routes.test.ts tests/18_surface-production-workflow-and-quality/production-workflow-startup.test.ts tests/24_repair-quality-assessment-tracking`
  — passed 11 files / 94 tests, including 52 new tests in 4 files.
- `npm test -- --maxWorkers=2` outside the sandbox — passed 276 files /
  1,137 tests; 3 opt-in files / 4 tests skipped. Duration 90.20 seconds.
- `npm run build` — passed TypeScript checking.
- `git diff --check` — passed.

The sandboxed full-suite run failed 20 subprocess tests in 4 existing files
with missing stdout/stderr; all 52 new tests passed. The unchanged full suite
passed outside the sandbox, matching the diagnosed execution-mode limitation
in the archived package-preparation verification notes. No product or test
code was changed to conceal these failures. Logs:
`/tmp/surface-actionable-quality-review-phase1-tests.log` and
`/tmp/surface-actionable-quality-review-phase1-tests-unrestricted.log`.

## Integration and configuration audit

- No declared blocking change. Relevant consumed package-task/rerun/result,
  package identity, output discovery and quality report/classification surfaces
  are accounted for. Guidance augments existing operations; it replaces none.
- `readCurrentReport` reads durable evidence and is not a freshness authority.
  Guidance also requires exact current `readCandidateClassification` and
  rereads evidence/task identity before returning. Tests prove stale upstream
  evidence blocks guidance while the report and technical output stay readable.
- Default `src/backend/start.ts` constructs the full handoff, package, renderer
  and quality services and injects them into the facade. The new operation needs
  no additional startup registration beyond its route; missing operation or
  dependency has actionable typed unavailability.
- No new env var, credential, tool, provider/model, port, feature flag,
  database/storage requirement or persisted-schema migration. Existing
  FFmpeg/FFprobe setup and diagnostics remain documented in README-linked
  `docs/production-workflow-quality.md`; guidance itself invokes no local tool.
- Swept facade/public contract, shared DTO validators/exports, route/client,
  frontend presentation export, root exports and default startup. Exact
  status/action/error unions and extension conventions are in the handoff.
  No design divergence. Only the explicitly owned Phase 2 UI/projection/frame
  and operator proof remain incomplete.
- Project index/active/archive ID, title, status and location agreement and
  change-local links validated: 28 Closed, 1 In progress (PIL-30), 1 Open
  (PIL-31, owned by `align-caption-quality-contracts`), 1 Deferred (PIL-6).
  ICL-1 is In progress. PIL-6 retains its verified manual editorial import/empty
  handoff behavior and named `wire-agent-handoff-local-shell` owner; the new
  guidance consumes only the already implemented package handoff.
- Relevant archived PIL-19/22/24/27 remain Closed; current full/focused suites
  protect their tool recovery, assessment/review, startup/route, projection and
  package-preparation boundaries. PIL-30 cannot close until tasks 2.1–3.3 prove
  operator UI/runtime reachability and finish the final audits.

All fixture data was cleaned under `/tmp`; no smoke server or repository
project data was created or changed. The two verification logs above are
intentional temporary evidence artifacts.
