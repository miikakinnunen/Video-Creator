---
id: 02-provider-configuration
type: agent
blocked-by: [01-project-workspace-manifest]
testing: tdd
prd-source: planning/01_news-to-video/prd.md
---

# Slice 02: Provider Configuration

## What to Build

Build provider configuration for discovery, future AI providers, TTS, and paid/local extensions while keeping secrets separate from portable project artifacts. This slice should establish cost-conscious defaults, provider selection, validation of required configuration, and Node.js 22+ runtime signaling for HyperFrames-compatible tooling.

The slice should be usable through a minimal backend or scriptable entry point so later source, narration, and render slices can ask which provider is selected and whether it is configured.

## Acceptance Criteria

- [ ] Brave Search is represented as the default source discovery provider.
- [ ] OpenRouter Perplexity/Sonar is selectable for deeper research-style discovery.
- [ ] Provider settings and API keys are stored outside project artifact folders.
- [ ] Missing or invalid provider configuration returns actionable validation messages.
- [ ] TTS providers can be represented behind a pluggable provider interface with a free/local default slot.
- [ ] Future paid/local providers can be added without changing project manifest artifact contracts.
- [ ] The repo declares or checks Node.js 22+ availability for HyperFrames-related work.
- [ ] A minimal entry point can list providers, select providers, and validate configuration.

## Module Design Notes

Build or modify `Provider Configuration`.

Public interface should expose available providers, selected provider per stage where relevant, validation of required configuration, and cost-conscious defaults. Provider configuration and secrets must remain separate from portable project artifacts.

## Testing Approach

**Tier:** tdd

Drive tests around provider defaults, provider selection, secret/project-artifact separation, missing API key validation, provider-specific validation messages, and adding a future provider without manifest contract changes.

## User Stories Covered

US-6, US-7, US-42, US-43, US-61, US-63, US-64

## Blocked By

[01-project-workspace-manifest]

## Out of Scope for This Slice

Do not implement actual Brave/OpenRouter network calls, TTS generation, source capture, HyperFrames rendering, or paid provider integrations. This slice defines and validates configuration only.
