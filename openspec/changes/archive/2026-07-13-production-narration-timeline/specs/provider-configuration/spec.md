## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Local media provider configuration stays machine-local
The system SHALL keep Python executable, environment, model/cache paths, default voice, speed, and language support outside portable project artifacts while recording portable generation provenance.

#### Scenario: Generate with machine-local settings
- **WHEN** Kokoro narration is generated using configured local paths and voice settings
- **THEN** project artifacts record provider/model/voice/speed/version provenance without storing machine-absolute paths or environment secrets

