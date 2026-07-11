/**
 * Owns provider registry metadata for discovery, narration, and future stages.
 * It does not own provider network clients, project workspace manifests, or
 * persistence of operator-specific provider selections.
 */

/** Workflow stage where a provider can be selected. */
export type ProviderStage = "discovery" | "tts";

/** Stable provider identifier used in selection and validation results. */
export type ProviderId =
  | "brave-search"
  | "openrouter-perplexity-sonar"
  | "kokoro-local"
  | "mock-tts"
  | "local-tts"
  | (string & {});

/** Operator cost expectation for a provider before it is selected. */
export type ProviderCostProfile = "free-local" | "paid-api";

/** Whether provider output can satisfy production media readiness. */
export type ProviderRenderability = "production-audio" | "development-metadata" | "legacy-metadata" | "not-applicable";

/** Location where a required provider setting can be supplied. */
export type ProviderSettingSource = "environment" | "config-file";

/** Required setting metadata surfaced without exposing configured values. */
export interface RequiredProviderSetting {
  /** Stable setting name that callers can document or validate. */
  readonly name: string;
  /** Supported source where the setting may be supplied. */
  readonly source: ProviderSettingSource;
  /** Whether the setting contains sensitive material that must not be echoed. */
  readonly secret: boolean;
  /** Actionable guidance for operators when this setting is missing. */
  readonly remediationHint: string;
}

/** Public provider metadata returned by registry listing operations. */
export interface ProviderRecord {
  /** Stable provider identifier persisted in selection state. */
  readonly id: ProviderId;
  /** Stage where this provider can be used. */
  readonly stage: ProviderStage;
  /** Human-readable provider name for CLI or UI surfaces. */
  readonly displayName: string;
  /** Cost profile used to choose conservative defaults. */
  readonly costProfile: ProviderCostProfile;
  /** Whether operators can select this provider directly. */
  readonly selectable: boolean;
  /** Media-readiness class; non-media providers use `not-applicable`. */
  readonly renderability: ProviderRenderability;
  /** Required settings needed before the provider can be considered configured. */
  readonly requiredSettings: readonly RequiredProviderSetting[];
}

/** Filter accepted when listing provider records. */
export interface ListProvidersInput {
  /** Optional stage filter for callers that only need one workflow stage. */
  readonly stage?: ProviderStage;
}

/** Public registry interface for provider metadata lookup. */
export interface ProviderRegistry {
  /**
   * Lists provider records, optionally filtered by stage.
   *
   * @param input - Optional stage filter.
   * @returns Provider metadata records in stable registration order.
   */
  listProviders(input?: ListProvidersInput): readonly ProviderRecord[];
}

/** Options accepted by the provider registry factory. */
export interface ProviderRegistryOptions {
  /** Additional provider metadata records registered by future slices. */
  readonly providers?: readonly ProviderRecord[];
}

const defaultProviders: readonly ProviderRecord[] = [
  {
    id: "brave-search",
    stage: "discovery",
    displayName: "Brave Search",
    costProfile: "paid-api",
    selectable: true,
    renderability: "not-applicable",
    requiredSettings: [
      {
        name: "BRAVE_SEARCH_API_KEY",
        source: "environment",
        secret: true,
        remediationHint: "Set BRAVE_SEARCH_API_KEY in the provider environment or external provider config."
      }
    ]
  },
  {
    id: "openrouter-perplexity-sonar",
    stage: "discovery",
    displayName: "OpenRouter Perplexity/Sonar",
    costProfile: "paid-api",
    selectable: true,
    renderability: "not-applicable",
    requiredSettings: [
      {
        name: "OPENROUTER_API_KEY",
        source: "environment",
        secret: true,
        remediationHint: "Set OPENROUTER_API_KEY in the provider environment or external provider config."
      }
    ]
  },
  {
    id: "kokoro-local",
    stage: "tts",
    displayName: "Kokoro Local",
    costProfile: "free-local",
    selectable: true,
    renderability: "production-audio",
    requiredSettings: [
      {
        name: "NARRATION_PYTHON",
        source: "config-file",
        secret: false,
        remediationHint: "Set the pinned narration Python executable; see docs/narration-runtime.md."
      },
      {
        name: "KOKORO_MODEL_PATH",
        source: "config-file",
        secret: false,
        remediationHint: "Set the machine-local Kokoro model path; see docs/narration-runtime.md."
      },
      {
        name: "KOKORO_VOICES_PATH",
        source: "config-file",
        secret: false,
        remediationHint: "Set the machine-local Kokoro voices path; see docs/narration-runtime.md."
      },
      {
        name: "KOKORO_VOICE",
        source: "config-file",
        secret: false,
        remediationHint: "Select a voice from the pinned catalog; default af_heart is documented in docs/narration-runtime.md."
      }
    ]
  },
  {
    id: "mock-tts",
    stage: "tts",
    displayName: "Mock TTS",
    costProfile: "free-local",
    selectable: true,
    renderability: "development-metadata",
    requiredSettings: []
  },
  {
    id: "local-tts",
    stage: "tts",
    displayName: "Legacy Local TTS",
    costProfile: "free-local",
    selectable: false,
    renderability: "legacy-metadata",
    requiredSettings: []
  }
];

/**
 * Creates a provider registry backed by stable built-in provider metadata.
 *
 * @returns Registry for listing providers by stage.
 */
export function createProviderRegistry(options: ProviderRegistryOptions = {}): ProviderRegistry {
  const providers = [...defaultProviders, ...(options.providers ?? [])];

  return {
    listProviders(input = {}) {
      if (input.stage === undefined) {
        return providers;
      }

      return providers.filter((provider) => provider.stage === input.stage);
    }
  };
}
