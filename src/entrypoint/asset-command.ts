/**
 * Owns the minimal scriptable command entry point for asset registry
 * operations. It does not parse process argv, construct workspace services,
 * inspect media files, or make legal rights decisions; callers inject those
 * dependencies through the asset service boundary.
 */
import {
  createAssetRightsRegistryService,
  type AssetRightsRegistryDependencies,
  type CheckAssetUsageInput,
  type ReadAssetAttributionInput,
  type ReadAssetWarningsInput,
  type RegisterAssetInput,
  type UpdateAssetMetadataInput,
  type UpgradeLegacyAssetRegistryInput,
  type UpdateRightsInput
} from "../assets/asset-rights-registry-service.js";

/** Command result returned by the scriptable asset entry point. */
export interface AssetCommandResult {
  /** Whether the command was recognized and completed. */
  readonly ok: boolean;
  /** Machine-readable result or error identifier. */
  readonly code: string;
  /** Structured operation-specific response data. */
  readonly data?: unknown;
}

/** Shared dependency bundle accepted by all asset commands. */
export interface AssetCommandDependenciesInput {
  /** Injected asset rights registry service dependencies. */
  readonly dependencies: AssetRightsRegistryDependencies;
}

/** Input accepted by the scriptable asset command entry point. */
export type AssetCommandInput =
  | (AssetCommandDependenciesInput & {
      /** Inspects and upgrades a readable schema-1 asset registry. */
      readonly command: "upgrade-registry";
    } & UpgradeLegacyAssetRegistryInput)
  | (AssetCommandDependenciesInput & {
      /** Registers a supported asset in the project-local registry. */
      readonly command: "register";
    } & RegisterAssetInput)
  | (AssetCommandDependenciesInput & {
      /** Updates mutable non-rights metadata for one asset. */
      readonly command: "update-metadata";
    } & UpdateAssetMetadataInput)
  | (AssetCommandDependenciesInput & {
      /** Updates rights, attribution, and review state for one asset. */
      readonly command: "update-rights";
    } & UpdateRightsInput)
  | (AssetCommandDependenciesInput & {
      /** Reads attribution data for one registered asset. */
      readonly command: "read-attribution";
    } & ReadAssetAttributionInput)
  | (AssetCommandDependenciesInput & {
      /** Checks required asset IDs for blocking issues and warnings. */
      readonly command: "check-usage";
    } & CheckAssetUsageInput)
  | (AssetCommandDependenciesInput & {
      /** Reads project-level render-readiness warnings. */
      readonly command: "read-warnings";
    } & ReadAssetWarningsInput);

/**
 * Runs an asset registry command through the scriptable asset entry point.
 *
 * @param input - Command and command-specific data.
 * @returns Structured operation result.
 */
export async function runAssetCommand(input?: AssetCommandInput): Promise<AssetCommandResult> {
  if (input === undefined) {
    return {
      ok: false,
      code: "command-not-provided"
    };
  }

  const service = createAssetRightsRegistryService(input.dependencies);

  switch (input.command) {
    case "register":
      return ok("asset-registered", await service.registerAsset(input));
    case "upgrade-registry": {
      const result = await service.upgradeLegacyAssetRegistry(input);
      const code =
        result.status === "upgraded"
          ? "asset-registry-upgraded"
          : result.status === "inspection-required"
            ? "asset-registry-upgrade-inspection-required"
            : result.status === "not-required"
              ? "asset-registry-upgrade-not-required"
              : "asset-registry-upgrade-failed";
      return ok(code, result);
    }
    case "update-metadata":
      return ok("asset-metadata-updated", await service.updateAssetMetadata(input));
    case "update-rights":
      return ok("asset-rights-updated", await service.updateRights(input));
    case "read-attribution":
      return ok("asset-attribution-read", await service.readAttribution(input));
    case "check-usage":
      return ok("asset-usage-checked", await service.checkUsage(input));
    case "read-warnings":
      return ok("asset-warnings-read", await service.readWarnings(input));
  }
}

function ok(code: string, data: unknown): AssetCommandResult {
  return {
    ok: true,
    code,
    data
  };
}
