/**
 * Owns provider selection and validation orchestration for local operator
 * configuration. It does not own project workspace manifests or provider
 * network clients.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { createProviderRegistry, type ProviderId, type ProviderRegistry, type ProviderStage } from "./provider-registry.js";

/** Selected provider ID for each supported workflow stage. */
export type ProviderSelections = Record<ProviderStage, ProviderId>;

/** Options used to make provider configuration deterministic in tests. */
export interface ProviderConfigurationServiceOptions {
  /** External JSON config path that stores operator-specific selections. */
  readonly configPath?: string;
  /** Provider registry used to validate selections. */
  readonly registry?: ProviderRegistry;
  /** Environment values used to validate provider credentials. */
  readonly environment?: Readonly<Record<string, string | undefined>>;
}

/** Input accepted when updating a selected provider for a stage. */
export interface SelectProviderInput {
  /** Stage whose provider selection should change. */
  readonly stage: ProviderStage;
  /** Provider ID to select for the stage. */
  readonly providerId: ProviderId;
}

/** Result returned after a valid provider selection is persisted. */
export interface SelectedProviderResult {
  /** Discriminant indicating selection was accepted and persisted. */
  readonly status: "selected";
  /** Full selection state after applying the update. */
  readonly selections: ProviderSelections;
}

/** Machine-readable issue returned for invalid provider selection requests. */
export interface ProviderSelectionIssue {
  /** Stable issue code for programmatic handling. */
  readonly code: "unknown-provider" | "provider-stage-mismatch" | "provider-not-selectable";
  /** Requested provider ID that failed validation. */
  readonly providerId: ProviderId;
  /** Requested stage for the failed selection. */
  readonly stage: ProviderStage;
  /** Human-readable validation message. */
  readonly message: string;
  /** Actionable guidance the caller can show to the operator. */
  readonly remediationHint: string;
}

/** Result returned when a provider selection is rejected. */
export interface InvalidProviderSelectionResult {
  /** Discriminant indicating selection was rejected. */
  readonly status: "invalid";
  /** Structured validation issue for the rejected request. */
  readonly issue: ProviderSelectionIssue;
  /** Previous valid selection state, preserved without mutation. */
  readonly selections: ProviderSelections;
}

/** Provider-specific validation issue safe to return to callers. */
export interface ProviderValidationIssue {
  /** Machine-readable issue code. */
  readonly code: "missing-configuration";
  /** Required setting name that caused the issue. */
  readonly settingName: string;
  /** Human-readable validation message that never includes secret values. */
  readonly message: string;
  /** Actionable guidance for supplying the missing setting. */
  readonly remediationHint: string;
}

/** Safe validation status for one required provider setting. */
export interface ProviderSettingValidationStatus {
  /** Required setting name that was checked. */
  readonly settingName: string;
  /** Whether the setting was present from a supported source. */
  readonly present: boolean;
  /** Whether the setting is secret and must never include its configured value. */
  readonly secret: boolean;
}

/** Validation status for one selected provider. */
export interface ProviderValidationStatus {
  /** Provider ID that was validated. */
  readonly providerId: ProviderId;
  /** Stage whose selected provider was validated. */
  readonly stage: ProviderStage;
  /** Whether all required settings for this provider are present. */
  readonly configured: boolean;
  /** Required setting statuses with names only, never configured values. */
  readonly requiredSettings: readonly ProviderSettingValidationStatus[];
  /** Structured issues found for this provider. */
  readonly issues: readonly ProviderValidationIssue[];
}

/** Aggregate provider validation result. */
export interface ProviderConfigurationValidationResult {
  /** Validation status for selected providers. */
  readonly providers: readonly ProviderValidationStatus[];
}

/** Public service for provider selection and configuration operations. */
export interface ProviderConfigurationService {
  /**
   * Loads provider selections, falling back to cost-conscious defaults.
   *
   * @returns Provider selections keyed by workflow stage.
   */
  loadSelections(): Promise<ProviderSelections>;
  /**
   * Persists a provider selection outside project workspace artifacts.
   *
   * @param input - Stage and provider ID to select.
   * @returns Updated selection state.
   */
  selectProvider(input: SelectProviderInput): Promise<SelectedProviderResult | InvalidProviderSelectionResult>;
  /**
   * Validates selected provider configuration without calling provider networks.
   *
   * @returns Structured validation results for each selected provider.
   */
  validateConfiguration(): Promise<ProviderConfigurationValidationResult>;
}

const defaultSelections: ProviderSelections = {
  discovery: "brave-search",
  tts: "kokoro-local"
};

/**
 * Creates a provider configuration service.
 *
 * @returns Service for provider selections and later validation operations.
 */
export function createProviderConfigurationService(
  options: ProviderConfigurationServiceOptions = {}
): ProviderConfigurationService {
  const registry = options.registry ?? createProviderRegistry();

  return {
    async loadSelections() {
      return loadSelectionsFromConfig(options.configPath);
    },
    async selectProvider(input) {
      const currentSelections = await loadSelectionsFromConfig(options.configPath);
      const issue = validateSelection(input, registry);
      if (issue !== undefined) {
        return {
          status: "invalid",
          issue,
          selections: currentSelections
        };
      }

      const selections = {
        ...currentSelections,
        [input.stage]: input.providerId
      };
      await saveSelectionsToConfig(options.configPath, selections);
      return {
        status: "selected",
        selections
      };
    },
    async validateConfiguration() {
      const selections = await loadSelectionsFromConfig(options.configPath);
      const settings = await loadSettingsFromConfig(options.configPath);
      return validateSelectedProviders(selections, registry, {
        ...settings,
        ...(options.environment ?? process.env)
      });
    }
  };
}

function validateSelection(input: SelectProviderInput, registry: ProviderRegistry): ProviderSelectionIssue | undefined {
  const provider = registry.listProviders().find((candidate) => candidate.id === input.providerId);
  if (provider === undefined) {
    return {
      code: "unknown-provider",
      providerId: input.providerId,
      stage: input.stage,
      message: `Provider ${input.providerId} is not registered.`,
      remediationHint: "Choose a registered provider for this stage before saving the selection."
    };
  }

  if (provider.stage !== input.stage) {
    return {
      code: "provider-stage-mismatch",
      providerId: input.providerId,
      stage: input.stage,
      message: `Provider ${input.providerId} belongs to the ${provider.stage} stage.`,
      remediationHint: `Choose a provider registered for the ${input.stage} stage.`
    };
  }

  if (!provider.selectable) {
    return {
      code: "provider-not-selectable",
      providerId: input.providerId,
      stage: input.stage,
      message: `Provider ${input.providerId} is a read-only compatibility alias.`,
      remediationHint: "Choose kokoro-local for production audio or mock-tts for deterministic development metadata."
    };
  }

  return undefined;
}

function validateSelectedProviders(
  selections: ProviderSelections,
  registry: ProviderRegistry,
  environment: Readonly<Record<string, string | undefined>>
): ProviderConfigurationValidationResult {
  return {
    providers: Object.entries(selections).map(([stage, providerId]) => {
      const provider = registry.listProviders().find((candidate) => candidate.id === providerId && candidate.stage === stage);
      const requiredSettings =
        provider?.requiredSettings.map((setting) => ({
          settingName: setting.name,
          present: !isMissing(environment[setting.name]),
          secret: setting.secret
        })) ?? [];
      const issues =
        provider?.requiredSettings
          .filter((setting) => isMissing(environment[setting.name]))
          .map((setting) => ({
            code: "missing-configuration" as const,
            settingName: setting.name,
            message: `Missing required provider setting ${setting.name}.`,
            remediationHint: setting.remediationHint
          })) ?? [];

      return {
        providerId,
        stage: stage as ProviderStage,
        configured: issues.length === 0,
        requiredSettings,
        issues
      };
    })
  };
}

function isMissing(value: string | undefined): boolean {
  return value === undefined || value.trim() === "";
}

async function loadSelectionsFromConfig(configPath: string | undefined): Promise<ProviderSelections> {
  if (configPath === undefined) {
    return defaultSelections;
  }

  try {
    const parsed = JSON.parse(await readFile(configPath, "utf8")) as { selections?: Partial<ProviderSelections> };
    const selections = {
      ...defaultSelections,
      ...parsed.selections
    };
    return selections.tts === "local-tts" ? { ...selections, tts: "mock-tts" } : selections;
  } catch (error) {
    if (isFileNotFound(error)) {
      return defaultSelections;
    }

    throw error;
  }
}

async function saveSelectionsToConfig(configPath: string | undefined, selections: ProviderSelections): Promise<void> {
  if (configPath === undefined) {
    return;
  }

  await mkdir(dirname(configPath), { recursive: true });
  await writeFile(
    configPath,
    JSON.stringify(
      {
        selections
      },
      null,
      2
    ),
    "utf8"
  );
}

async function loadSettingsFromConfig(configPath: string | undefined): Promise<Readonly<Record<string, string | undefined>>> {
  if (configPath === undefined) {
    return {};
  }

  try {
    const parsed = JSON.parse(await readFile(configPath, "utf8")) as {
      settings?: Readonly<Record<string, string | undefined>>;
    };
    return parsed.settings ?? {};
  } catch (error) {
    if (isFileNotFound(error)) {
      return {};
    }

    throw error;
  }
}

function isFileNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}
