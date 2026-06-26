# Architecture: Provider Configuration

## What This Slice Built

This slice added a shared provider configuration layer for the local news-to-video tooling. The rest of the system can now list available providers, pick cost-conscious defaults, persist operator-specific provider selections outside project folders, validate required settings without leaking secrets, and check the Node.js runtime expectation before later provider and rendering work depends on it.

## Module Map

| File | Responsibility |
|------|----------------|
| `src/providers/provider-registry.ts` | Owns provider metadata: stable IDs, stages, display names, cost profiles, required settings, and registry listing. |
| `src/providers/provider-configuration-service.ts` | Owns selection loading, external selection persistence, selection validation, settings loading, and provider configuration validation. |
| `src/providers/runtime-validation.ts` | Owns Node.js 22+ metadata and active runtime validation. |
| `src/entrypoint/provider-command.ts` | Owns the scriptable provider command API for listing, reading selections, selecting providers, and validating configuration. |
| `src/index.ts` | Re-exports provider APIs from the public package entry point without changing workspace exports. |
| `tests/01_provider-configuration/provider-registry.test.ts` | Covers provider listing and future provider registration behavior. |
| `tests/01_provider-configuration/provider-selection.test.ts` | Covers default selections, external persistence, invalid selections, and project artifact separation. |
| `tests/01_provider-configuration/provider-validation.test.ts` | Covers provider setting validation, missing credential issues, external settings, local TTS behavior, and secret redaction. |
| `tests/01_provider-configuration/runtime-validation.test.ts` | Covers Node.js 22+ repo metadata and active runtime checks. |
| `tests/01_provider-configuration/provider-command.test.ts` | Covers the scriptable provider command entry point. |
| `tests/01_provider-configuration/provider-exports.test.ts` | Covers public package exports and preserves the workspace manifest filename contract. |

## How It Fits Together

```text
caller
  -> runProviderCommand(...)
  -> createProviderRegistry()
  -> createProviderConfigurationService(...)
  -> list / load selections / select / validate
```

The happy path starts with either direct service use or `runProviderCommand`. The registry supplies provider metadata. The service loads selections from an external JSON config path when one is provided, falls back to Brave Search for discovery and Local TTS for narration, and validates selected providers against environment values plus external config settings.

Wrong-stage and unknown-provider selections return `{ status: "invalid", issue, selections }` and preserve the previous valid selections. Missing credentials return structured validation issues with setting names and remediation hints, but never secret values. Runtime validation returns `ok: false` with a `node-version-too-old` issue when the active version is below Node.js 22.

## Entry Points

- `src/entrypoint/provider-command.ts :: runProviderCommand` — start here for the scriptable command surface used by tests and future automation.
- `src/providers/provider-configuration-service.ts :: createProviderConfigurationService` — start here for provider selection, persistence, and validation behavior.
- `src/providers/provider-registry.ts :: createProviderRegistry` — start here for built-in provider metadata and future provider registration.

## Key Decisions in Plain Language

- **What:** Provider settings and selections live outside project folders. **Why:** Portable video projects should not carry local operator secrets or preferences.
- **What:** Providers are described through a registry. **Why:** Future providers can be added without changing project manifest schemas.
- **What:** Brave Search and Local TTS are the defaults. **Why:** Discovery has a deterministic default, and narration starts with a free/local slot.
- **What:** Validation returns structured results instead of throwing generic errors. **Why:** Later CLI, backend, or UI surfaces can show clear remediation steps.
- **What:** Secret values are never returned by validation. **Why:** Diagnostics should help operators fix configuration without exposing credentials.

## What This Slice Does NOT Own

- Does not call Brave Search, OpenRouter, Perplexity/Sonar, or any TTS engine.
- Does not add a frontend settings UI.
- Does not store secrets in an OS keychain or encrypt the external config file.
- Does not change project workspace manifest fields or project artifact layout.
- Does not implement rendering or HyperFrames behavior; it only validates the Node.js 22+ precondition.

## How to Verify

```bash
npm test -- tests/01_provider-configuration
npm run check
```
