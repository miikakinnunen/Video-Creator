## Why

Provider selection and secrets need a stable home before source discovery, narration, and rendering work can depend on them. This change keeps project workspaces portable while giving later slices a deterministic way to discover defaults, select optional paid/deeper providers, and report missing configuration.

## What Changes

- Introduce provider configuration as a new module with cost-conscious defaults.
- Represent Brave Search as the default source discovery provider.
- Allow OpenRouter Perplexity/Sonar to be selected for deeper research-style discovery.
- Represent TTS providers behind a pluggable interface with a free/local default slot.
- Store provider settings and secret values outside portable project artifact folders.
- Add validation that returns actionable messages for missing, invalid, or provider-specific configuration.
- Declare or check Node.js 22+ availability for HyperFrames-compatible future work.
- Expose a minimal scriptable entry point to list providers, select providers, and validate configuration.

## Capabilities

### New Capabilities
- `provider-configuration`: Defines available providers, provider defaults, provider selection, external secret/config storage, validation behavior, extensibility, Node.js runtime signaling, and a minimal entry point for provider operations.

### Modified Capabilities

None.

## Impact

- Adds a provider configuration module and public entry point.
- Adds tests for provider defaults, selection, validation, secret separation, extensibility, and Node.js 22+ signaling.
- May add or update repo runtime metadata such as `.nvmrc` or package engine checks.
- Does not change project workspace manifest artifact contracts.
