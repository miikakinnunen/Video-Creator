## Context

The project currently has local workspace and manifest tooling, but no shared provider configuration contract. Later source discovery, narration, and render slices need to know which providers exist, what defaults to use, and whether required settings are available without storing secrets inside portable video project folders.

Provider configuration is a cross-cutting support module. Source discovery depends on Brave Search and optional OpenRouter Perplexity/Sonar selection, narration depends on a pluggable TTS provider slot, and future renderer work depends on Node.js 22+ being visible to local tooling. The first implementation should be scriptable and testable without a browser UI or real provider network calls.

## Goals / Non-Goals

**Goals:**
- Provide a typed provider registry with stage-specific provider metadata.
- Default source discovery to Brave Search and TTS to a free/local provider slot.
- Allow OpenRouter Perplexity/Sonar to be selected for deeper research-style discovery.
- Keep provider settings and secrets outside project artifact folders.
- Return actionable validation messages for missing or invalid provider configuration.
- Preserve the project workspace manifest contract by keeping provider state out of project artifacts.
- Expose a minimal entry point for listing, selecting, reading, and validating provider configuration.
- Verify Node.js 22+ availability using existing repo runtime metadata.

**Non-Goals:**
- Implement Brave Search, OpenRouter, TTS, or render network/runtime calls.
- Add paid provider integrations beyond representing selectable provider metadata.
- Add frontend provider selection UI.
- Store provider selections inside project manifests or generated project artifacts.
- Implement OS keychain integration or encryption.

## Decisions

1. Add a dedicated provider configuration module.

   The module should live beside the existing workspace module, for example under `src/providers/`, and expose a public service/entry point rather than leaking storage paths. This keeps provider concerns separate from `src/workspace/` and avoids expanding the project manifest contract.

   Alternative considered: add provider fields to the workspace manifest. That would make project folders less portable and mix local operator settings with generated project artifacts, so provider configuration remains external.

2. Use a typed provider registry plus selection state.

   The registry should define stable provider IDs, provider stage, display metadata, cost profile, required environment variables or config fields, and whether the provider is selectable. Selection state should store the chosen provider per stage, with `brave-search` as the default discovery provider and a local/free TTS slot as the default TTS provider.

   Alternative considered: hard-code provider IDs directly in callers. A registry makes future paid/local providers additive and lets tests prove new providers do not require project manifest changes.

3. Store configuration outside project workspaces.

   Provider settings should be read from process environment and a local config file outside generated project artifact folders. Tests can use a temporary config path, and the production default can be a repo-local or user-local settings path that is explicitly not part of per-project artifacts. Secret values should not be returned in validation output.

   Alternative considered: `.env` files inside each video project. That would copy secrets with portable projects and make provider changes project-specific by accident.

4. Make validation structured and actionable.

   Validation should return machine-readable issue codes plus human-readable messages and remediation hints. Provider-specific validation should identify missing keys such as Brave or OpenRouter credentials without echoing secret values.

   Alternative considered: throw generic errors. Structured results are easier for later CLI, backend routes, and frontend issue cards to display consistently.

5. Treat Node.js 22+ as a provider/runtime preflight check.

   The repo already declares Node.js 22+ in `.nvmrc` and `package.json` engines. This slice should add a validation path that reads those signals and can report when the active runtime is below 22, because HyperFrames-related slices depend on it.

   Alternative considered: defer all runtime checks to the renderer slice. Early validation gives a cheaper failure mode and documents the runtime expectation before HyperFrames integration.

## Risks / Trade-offs

- Secret leakage through diagnostics -> Validation messages must mention missing or invalid setting names without printing configured secret values.
- Config path ambiguity -> The service should accept an explicit config path for tests and use one documented default for normal execution.
- Overbuilding provider abstractions -> Keep provider operations to metadata, selection, and validation only; no provider clients or network calls in this slice.
- Future provider shapes differ -> Registry metadata should allow provider-specific required settings and validation hooks without changing project manifests.
- Runtime validation can be environment-dependent -> Tests should cover metadata checks separately from the active-process version check where needed.

## Migration Plan

Add the provider module and entry point without changing existing workspace APIs or project manifests. Existing projects continue to load unchanged. If any provider config file is missing, defaults are still available and validation reports actionable missing configuration for providers that require credentials.
