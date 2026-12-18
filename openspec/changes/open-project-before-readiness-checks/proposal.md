## Why

Opening Book of Enoch left the live dashboard request without a response for 320 seconds, past the browser's 315-second deadline. Project discovery replied in about 30 ms, and an isolated replay was still waiting for Narration and timeline readiness after nearly six minutes. Operators need to open and inspect the workspace during those checks.

## What Changes

- Open a workspace from validated project metadata and display that workflow readiness is being checked.
- Load the canonical workflow projection separately. Apply its recommended stage when it arrives if the operator has yet to select a stage.
- Give the initial background dashboard read and its in-workspace retry a 20-minute browser deadline.
- Keep stage navigation and independently readable content accessible. Enable readiness-dependent actions only when their required authority is current.
- Keep the workspace open if the background read fails or times out. Offer a read-only retry and ignore obsolete responses after navigation or a newer result.

## Capabilities

### New Capabilities

### Modified Capabilities

- **local-frontend-backend-shell** — Project entry can precede authoritative readiness, with explicit pending state, guarded actions, and a scoped retry.

## Impact

The default backend, typed shell client, and frontend project navigation gain a lightweight project-entry path. Existing authoritative dashboard callers continue to receive the canonical projection. This change covers project entry and reconciliation. The performance of domain validation is a separate concern.
