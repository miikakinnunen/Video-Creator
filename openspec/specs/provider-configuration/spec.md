## Purpose

Define provider registry metadata, cost-conscious defaults, external provider selection and settings storage, provider validation, runtime signaling, and scriptable provider operations without adding provider state to portable video project artifacts.

## Requirements

### Requirement: Provider registry exposes available providers

The system SHALL expose a provider registry with stable provider IDs, stages, display metadata, cost profile, selection availability, required configuration metadata, and an explicit renderability class.

#### Scenario: List source discovery providers
- **WHEN** a caller lists providers for the discovery stage
- **THEN** the system returns Brave Search and OpenRouter Perplexity/Sonar provider records with stable IDs and required configuration metadata

#### Scenario: List TTS providers
- **WHEN** a caller lists providers for the TTS stage
- **THEN** the system returns `kokoro-local` as the free production-local provider and `mock-tts` as a development-only non-renderable provider

#### Scenario: Read legacy local TTS alias
- **WHEN** saved configuration or state references `local-tts`
- **THEN** the system resolves it as a non-selectable compatibility alias with guided migration and never represents it as production audio

#### Scenario: Add future provider
- **WHEN** a future provider is added to the provider registry
- **THEN** callers can list and validate the provider without changing project workspace manifest requirements

### Requirement: Cost-conscious provider defaults are selected

The system SHALL use cost-conscious production-capable provider defaults for each supported stage.

#### Scenario: Default discovery provider
- **WHEN** provider selection is initialized without saved discovery selection
- **THEN** Brave Search is selected as the default discovery provider

#### Scenario: Default TTS provider
- **WHEN** provider selection is initialized without saved TTS selection
- **THEN** `kokoro-local` is selected and its missing prerequisites are surfaced rather than silently falling back to mock output

### Requirement: Provider selection supports configured alternatives

The system SHALL allow callers to select a supported provider for a stage and reject unsupported provider selections with actionable messages.

#### Scenario: Select OpenRouter discovery provider
- **WHEN** a caller selects OpenRouter Perplexity/Sonar for the discovery stage
- **THEN** the system stores that selection outside project artifact folders and returns it as the selected discovery provider

#### Scenario: Reject provider from wrong stage
- **WHEN** a caller selects a TTS provider for the discovery stage
- **THEN** the system rejects the selection with an actionable validation message and preserves the previous valid selection

#### Scenario: Reject unknown provider
- **WHEN** a caller selects a provider ID that is not in the registry
- **THEN** the system rejects the selection with an actionable validation message and preserves the previous valid selection

### Requirement: Provider configuration and secrets stay outside project artifacts

The system SHALL store provider settings, provider selections, and secret values outside portable video project artifact folders.

#### Scenario: Read provider configuration from external settings
- **WHEN** a caller loads provider configuration with an external config path or process environment
- **THEN** the system uses that configuration without requiring files inside any video project folder

#### Scenario: Validate project artifact separation
- **WHEN** a caller validates provider configuration for an existing video project
- **THEN** the system does not require provider settings or API keys to exist in the project manifest or generated project artifact folders

#### Scenario: Omit secret values from results
- **WHEN** validation reports configured or missing secret fields
- **THEN** the system identifies the relevant setting names without returning the secret values

### Requirement: Provider validation returns actionable results

The system SHALL validate selected providers and return structured results with provider IDs, issue codes, messages, remediation hints, and setup-document references.

#### Scenario: Validate configured Brave Search
- **WHEN** Brave Search is selected and its required configuration is present
- **THEN** provider validation reports the discovery provider as configured

#### Scenario: Report missing Brave Search key
- **WHEN** Brave Search is selected and its required API key is missing
- **THEN** provider validation reports a missing-configuration issue with a remediation hint for the Brave Search credential

#### Scenario: Report missing OpenRouter key
- **WHEN** OpenRouter Perplexity/Sonar is selected and its required API key is missing
- **THEN** provider validation reports a missing-configuration issue with a remediation hint for the OpenRouter credential

#### Scenario: Validate production local TTS
- **WHEN** `kokoro-local` is selected with supported Python, pinned packages/models, voice, language support, and FFprobe available
- **THEN** provider validation reports the exact detected components and an offline verification command as usable

#### Scenario: Report missing Kokoro prerequisite
- **WHEN** a required Python package, model, voice, language tool, cache file, or FFprobe binary is missing or incompatible
- **THEN** provider validation identifies the missing prerequisite and returns an actionable setup step without raw subprocess output or machine secrets

### Requirement: Local media provider configuration stays machine-local

The system SHALL keep Python executable, environment, model/cache paths, default voice, speed, and language support outside portable project artifacts while recording portable generation provenance.

#### Scenario: Generate with machine-local settings
- **WHEN** Kokoro narration is generated using configured local paths and voice settings
- **THEN** project artifacts record provider/model/voice/speed/version provenance without storing machine-absolute paths or environment secrets

### Requirement: Local source startup uses provider configuration for actionable discovery failures

The system SHALL use provider configuration validation during local source discovery so missing or invalid discovery provider settings produce actionable workflow responses instead of unavailable routes or generic server errors.

#### Scenario: Missing discovery credential is returned without secret leakage

- **WHEN** local source discovery runs with a selected discovery provider whose required credential is missing
- **THEN** the discovery result identifies the provider ID, missing setting name, issue code, and remediation hint without returning any secret values

#### Scenario: Configured discovery provider permits adapter execution

- **WHEN** local source discovery runs with the selected discovery provider fully configured
- **THEN** provider validation allows the selected discovery adapter to execute for the project query

#### Scenario: Provider issue is visible from source workflow route

- **WHEN** the frontend calls the source discover route and provider validation fails
- **THEN** the backend returns a typed source workflow response that the frontend can render as operator guidance without using a route-level `501` or generic `500`

### Requirement: Node.js 22+ runtime signaling is validated

The system SHALL expose a validation check that confirms the repo declares or runs with Node.js 22+ for HyperFrames-compatible future work.

#### Scenario: Repo declares Node 22
- **WHEN** runtime validation checks repo metadata
- **THEN** the system recognizes `.nvmrc` and package engine declarations that require Node.js 22 or newer

#### Scenario: Active runtime is too old
- **WHEN** runtime validation checks an active Node.js version lower than 22
- **THEN** the system returns an actionable runtime issue explaining that Node.js 22 or newer is required

### Requirement: Minimal entry point exposes provider operations

The system SHALL expose a minimal scriptable entry point for listing providers, reading selection state, selecting providers, and validating provider configuration.

#### Scenario: List providers through entry point
- **WHEN** automated tests call the provider entry point to list providers
- **THEN** they can inspect available providers without a browser UI

#### Scenario: Select provider through entry point
- **WHEN** automated tests call the provider entry point to select a valid provider
- **THEN** the selected provider is persisted outside project artifact folders and can be read back

#### Scenario: Validate providers through entry point
- **WHEN** automated tests call the provider entry point to validate configuration
- **THEN** they receive structured validation results for selected providers and runtime signaling
