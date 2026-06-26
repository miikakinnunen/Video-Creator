## 1. Provider Registry Tests

- [ ] 1.1 Add tests that discovery provider listing includes Brave Search and OpenRouter Perplexity/Sonar with stable IDs, stages, cost profile, and required configuration metadata
- [ ] 1.2 Add tests that TTS provider listing includes a free/local default provider slot through the shared provider registry interface
- [ ] 1.3 Add tests proving a future provider can be registered, listed, and validated without changing project workspace manifest schema or tests

## 2. Selection and Storage Tests

- [ ] 2.1 Add tests that default provider selection chooses Brave Search for discovery and the free/local slot for TTS when no saved selection exists
- [ ] 2.2 Add tests that selecting OpenRouter Perplexity/Sonar persists selection outside project artifact folders and can be read back
- [ ] 2.3 Add tests that wrong-stage and unknown provider selections return actionable validation messages and preserve the previous valid selection
- [ ] 2.4 Add tests that provider configuration does not require API keys or provider selection fields inside a project manifest or generated project artifact folder

## 3. Validation and Runtime Tests

- [ ] 3.1 Add tests for configured Brave Search validation and missing Brave Search credential issues
- [ ] 3.2 Add tests for selected OpenRouter Perplexity/Sonar missing credential issues
- [ ] 3.3 Add tests that validation identifies required setting names without returning secret values
- [ ] 3.4 Add tests for free/local TTS default validation behavior without paid provider credentials
- [ ] 3.5 Add tests that repo runtime metadata declares Node.js 22+ and active runtime validation reports an actionable issue for versions below 22

## 4. Provider Configuration Implementation

- [ ] 4.1 Create provider configuration types for stages, provider IDs, cost profiles, required settings, selections, validation issues, and validation results
- [ ] 4.2 Implement a provider registry with Brave Search, OpenRouter Perplexity/Sonar, and the free/local TTS provider slot
- [ ] 4.3 Implement provider selection loading with cost-conscious defaults
- [ ] 4.4 Implement provider selection persistence to an external config path that is not inside video project artifact folders
- [ ] 4.5 Implement provider selection updates with wrong-stage and unknown-provider validation

## 5. Validation and Entry Point Implementation

- [ ] 5.1 Implement provider configuration loading from process environment and external settings paths
- [ ] 5.2 Implement structured provider validation with provider IDs, issue codes, messages, and remediation hints
- [ ] 5.3 Ensure validation never echoes configured secret values
- [ ] 5.4 Implement Node.js 22+ metadata and active-runtime validation helpers
- [ ] 5.5 Expose a minimal scriptable provider entry point for listing providers, reading selections, selecting providers, and validating configuration

## 6. Integration and Verification

- [ ] 6.1 Export provider configuration APIs from the package entry point without changing workspace manifest APIs
- [ ] 6.2 Run the focused provider tests and fix failures
- [ ] 6.3 Run the full build and test suite
- [ ] 6.4 Confirm no provider settings, selections, or secret values are written into project workspace artifacts
