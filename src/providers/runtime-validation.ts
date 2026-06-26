/**
 * Owns Node.js runtime metadata checks for provider and rendering preflight
 * validation. It does not own package installation, version management, or
 * provider execution.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Input accepted by Node.js runtime validation. */
export interface ValidateNodeRuntimeInput {
  /** Repository root containing runtime metadata files. */
  readonly repoRoot: string;
  /** Active Node.js version string, such as v22.3.0. */
  readonly activeVersion: string;
}

/** Runtime metadata minimums discovered from the repository. */
export interface NodeRuntimeMetadata {
  /** Minimum major version declared by .nvmrc, when available. */
  readonly nvmrcMinimumMajor: number | undefined;
  /** Minimum major version declared by package.json engines.node, when available. */
  readonly packageEngineMinimumMajor: number | undefined;
}

/** Structured runtime validation issue. */
export interface NodeRuntimeIssue {
  /** Machine-readable issue code. */
  readonly code: "node-version-too-old";
  /** Human-readable validation message. */
  readonly message: string;
  /** Actionable guidance for switching to the expected runtime. */
  readonly remediationHint: string;
}

/** Result returned by Node.js runtime validation. */
export interface NodeRuntimeValidationResult {
  /** Whether active runtime satisfies the repo metadata minimum. */
  readonly ok: boolean;
  /** Runtime metadata discovered from repo files. */
  readonly metadata: NodeRuntimeMetadata;
  /** Structured issues found during validation. */
  readonly issues: readonly NodeRuntimeIssue[];
}

/**
 * Validates that repo metadata and the active Node.js version satisfy Node 22+.
 *
 * @param input - Repo root and active version to validate.
 * @returns Structured runtime validation result.
 */
export async function validateNodeRuntime(input: ValidateNodeRuntimeInput): Promise<NodeRuntimeValidationResult> {
  const metadata = {
    nvmrcMinimumMajor: parseMinimumMajor((await readFile(join(input.repoRoot, ".nvmrc"), "utf8")).trim()),
    packageEngineMinimumMajor: parseMinimumMajor(
      (JSON.parse(await readFile(join(input.repoRoot, "package.json"), "utf8")) as { engines?: { node?: string } }).engines
        ?.node
    )
  };
  const requiredMajor = Math.max(metadata.nvmrcMinimumMajor ?? 0, metadata.packageEngineMinimumMajor ?? 0, 22);
  const activeMajor = parseMinimumMajor(input.activeVersion) ?? 0;
  const issues =
    activeMajor >= requiredMajor
      ? []
      : [
          {
            code: "node-version-too-old" as const,
            message: `Node.js 22 or newer is required; active version is ${input.activeVersion}.`,
            remediationHint: "Use the repo .nvmrc or package.json engines.node declaration to switch to Node.js 22 or newer."
          }
        ];

  return {
    ok: issues.length === 0,
    metadata,
    issues
  };
}

function parseMinimumMajor(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  const match = value.match(/(\d+)/);
  return match === null ? undefined : Number.parseInt(match[1], 10);
}
