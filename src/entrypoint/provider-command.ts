/**
 * Owns the minimal scriptable command entry point for provider configuration
 * operations. It does not parse process argv directly or call provider
 * networks, so tests and future backend callers can share the same API.
 */
import { createProviderConfigurationService, type ProviderConfigurationServiceOptions } from "../providers/provider-configuration-service.js";
import { createProviderRegistry, type ProviderId, type ProviderStage } from "../providers/provider-registry.js";

/** Command result returned by the scriptable provider entry point. */
export interface ProviderCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared provider command options. */
export type ProviderCommandOptions = Pick<ProviderConfigurationServiceOptions, "configPath" | "environment">;

/** Input accepted by the scriptable provider command entry point. */
export type ProviderCommandInput =
  | (ProviderCommandOptions & {
      /** Lists providers, optionally filtered by stage. */
      readonly command: "list-providers";
      /** Optional provider stage filter. */
      readonly stage?: ProviderStage;
    })
  | (ProviderCommandOptions & {
      /** Reads selected providers for all stages. */
      readonly command: "read-selections";
    })
  | (ProviderCommandOptions & {
      /** Selects a provider for one stage. */
      readonly command: "select-provider";
      /** Stage whose selected provider should change. */
      readonly stage: ProviderStage;
      /** Provider ID to select. */
      readonly providerId: ProviderId;
    })
  | (ProviderCommandOptions & {
      /** Validates selected providers and runtime-independent settings. */
      readonly command: "validate";
    });

/**
 * Runs a provider command through the scriptable provider entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runProviderCommand(input?: ProviderCommandInput): Promise<ProviderCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  const registry = createProviderRegistry();
  const service = createProviderConfigurationService({
    configPath: input.configPath,
    environment: input.environment,
    registry
  });

  switch (input.command) {
    case "list-providers":
      return ok("providers-listed", registry.listProviders({ stage: input.stage }));
    case "read-selections":
      return ok("selections-read", await service.loadSelections());
    case "select-provider":
      return ok(
        "provider-selected",
        await service.selectProvider({
          stage: input.stage,
          providerId: input.providerId
        })
      );
    case "validate":
      return ok("configuration-validated", await service.validateConfiguration());
  }
}

function ok(code: string, data: unknown): ProviderCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
