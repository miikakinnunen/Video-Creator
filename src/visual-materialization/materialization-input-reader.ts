/**
 * Composes current visual-materialization inputs from injected domain readers.
 * It does not know upstream file layouts or consume the production timeline.
 */
import type { VisualRequirement, VisualRequirementKind } from "../artifacts/index.js";
import type { AssetRegistry } from "../assets/index.js";
import type {
  VisualMaterializationIssue,
  VisualMaterializationStoryboardIdentity
} from "./index.js";

export interface VisualMaterializationProjectInput {
  readonly projectId: string;
}

export interface VisualMaterializationStoryboardRequirementInput {
  readonly sceneId: string;
  readonly requirementId: string;
  readonly kind: VisualRequirementKind;
  /** Full editorial evidence is mandatory for image source/asset constraints and reconciliation. */
  readonly definition?: VisualRequirement;
}

export interface VisualMaterializationStoryboardInput {
  readonly identity: VisualMaterializationStoryboardIdentity;
  readonly requirements: readonly VisualMaterializationStoryboardRequirementInput[];
}

export type VisualMaterializationAssetFileInput =
  | {
      readonly assetId: string;
      readonly status: "verified";
      readonly contentHash: string;
      readonly byteSize: number;
      readonly mediaType?: string;
    }
  | {
      readonly assetId: string;
      readonly status: "missing" | "unsafe" | "unsupported";
      readonly message?: string;
    };

export interface VisualMaterializationCurrentInputs {
  readonly storyboard: VisualMaterializationStoryboardInput;
  readonly registry: AssetRegistry;
  readonly assetFiles: readonly VisualMaterializationAssetFileInput[];
}

export type VisualMaterializationUpstreamReadResult<T> =
  | { readonly status: "current"; readonly value: T }
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[] };

export interface VisualMaterializationUpstreamReader<T> {
  readCurrent(input: VisualMaterializationProjectInput): Promise<VisualMaterializationUpstreamReadResult<T>>;
}

export interface VisualMaterializationInputReaderDependencies {
  readonly storyboard: VisualMaterializationUpstreamReader<VisualMaterializationStoryboardInput>;
  readonly registry: VisualMaterializationUpstreamReader<AssetRegistry>;
  readonly assetFiles: VisualMaterializationUpstreamReader<readonly VisualMaterializationAssetFileInput[]>;
}

export type ReadVisualMaterializationInputsResult =
  | { readonly status: "ready"; readonly value: VisualMaterializationCurrentInputs }
  | { readonly status: "blocked"; readonly issues: readonly VisualMaterializationIssue[] };

export interface VisualMaterializationInputReader {
  read(input: VisualMaterializationProjectInput): Promise<ReadVisualMaterializationInputsResult>;
}

export function createVisualMaterializationInputReader(
  dependencies: VisualMaterializationInputReaderDependencies
): VisualMaterializationInputReader {
  return {
    async read(input) {
      const [storyboard, registry, assetFiles] = await Promise.all([
        dependencies.storyboard.readCurrent(input),
        dependencies.registry.readCurrent(input),
        dependencies.assetFiles.readCurrent(input)
      ]);
      const issues = [storyboard, registry, assetFiles].flatMap((result) => (result.status === "blocked" ? result.issues : []));
      if (issues.length > 0) return { status: "blocked", issues };
      if (storyboard.status !== "current" || registry.status !== "current" || assetFiles.status !== "current") {
        return { status: "blocked", issues: [] };
      }
      return {
        status: "ready",
        value: { storyboard: storyboard.value, registry: registry.value, assetFiles: assetFiles.value }
      };
    }
  };
}
