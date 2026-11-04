/**
 * Owns production discovery and diagnostics for local render tools. It does
 * not spawn long-running render jobs or select a render package.
 */
import { readFile, stat } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";
import { currentInspection } from "./render-inspection.js";
import { ToolDiscoveryFailure, toolDiscoveryBudgetMs, type ToolDiscoveryOptions } from "./node-tool-discovery.js";

import type { RenderIssue, RenderProjectInput, RenderToolAvailability } from "./index.js";
import type {
  RenderCommandExecution,
  RenderToolChecker
} from "./storyboard-renderer-service.js";

export interface RenderToolVersionCommand {
  readonly command: string;
  readonly args: readonly string[];
}

export interface RenderToolVersionCommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface ProductionRenderToolAdaptersDependencies {
  readonly repositoryRoot: string;
  readonly resolveProjectPath: (projectId: string) => Promise<string | undefined>;
  /** Repository-pinned CLI command that resolves its managed Chrome executable. */
  readonly managedBrowserCommand?: RenderToolVersionCommand;
  readonly browserCandidates: () => readonly string[];
  readonly pathExists: (path: string) => Promise<boolean>;
  readonly run: (input: RenderToolVersionCommand, options: ToolDiscoveryOptions) => Promise<RenderToolVersionCommandResult>;
  readonly availableDiskBytes: (path: string) => Promise<number>;
  readonly minimumDiskBytes: number;
}

export interface ProductionRenderToolAdapters {
  readonly hyperframes: RenderToolChecker;
  readonly browser: RenderToolChecker;
  readonly ffmpeg: RenderToolChecker;
  readonly ffprobe: RenderToolChecker;
  readonly disk: RenderToolChecker;
}

export interface HyperframesRenderCommandInput {
  readonly executable: string;
  readonly entrypoint: string;
  readonly outputPath: string;
  readonly cwd: string;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly durationMs: number;
}

/** Creates actionable checks for the complete local render toolchain. */
export function createProductionRenderToolAdapters(
  dependencies: ProductionRenderToolAdaptersDependencies
): ProductionRenderToolAdapters {
  return {
    hyperframes: checker(() => checkHyperframes(dependencies)),
    browser: checker(() => checkBrowser(dependencies)),
    ffmpeg: checker(() => checkPathTool(dependencies, "ffmpeg")),
    ffprobe: checker(() => checkPathTool(dependencies, "ffprobe")),
    disk: {
      async check(input) {
        return checkDisk(dependencies, input);
      }
    }
  };
}

/** Builds the exact argument vector used to render one immutable package. */
export function createHyperframesRenderCommand(input: HyperframesRenderCommandInput): RenderCommandExecution {
  return {
    command: input.executable,
    args: [
      "render",
      "--composition",
      input.entrypoint,
      "--output",
      input.outputPath,
      "--fps",
      String(input.fps)
    ],
    cwd: input.cwd
  };
}

function checker(check: () => Promise<Awaited<ReturnType<RenderToolChecker["check"]>>>): RenderToolChecker {
  return { check };
}

async function checkHyperframes(
  dependencies: ProductionRenderToolAdaptersDependencies
): Promise<Awaited<ReturnType<RenderToolChecker["check"]>>> {
  const packageRoot = resolve(dependencies.repositoryRoot, "node_modules/hyperframes");
  try {
    const parsed = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8")) as {
      version?: unknown;
      bin?: unknown;
    };
    const bin = typeof parsed.bin === "string"
      ? parsed.bin
      : isRecord(parsed.bin) && typeof parsed.bin.hyperframes === "string"
        ? parsed.bin.hyperframes
        : undefined;
    if (typeof parsed.version !== "string" || bin === undefined) throw new Error("invalid package metadata");
    const executable = resolve(packageRoot, bin);
    const memberPath = relative(packageRoot, executable);
    if (memberPath.startsWith("..") || isAbsolute(memberPath)) throw new Error("unsafe package bin");
    const details = await stat(executable);
    if (!details.isFile()) throw new Error("missing package bin");
    const executed = await discover(dependencies, { command: executable, args: ["--version"] });
    if (executed.exitCode !== 0) throw new Error("package bin failed");
    return available("hyperframes", executable, parsed.version);
  } catch (error) {
    if (error instanceof ToolDiscoveryFailure) return discoveryUnavailable("hyperframes", error);
    return unavailable(
      "hyperframes",
      "tool-unavailable",
      "Repository HyperFrames is unavailable. Run npm install in the Video Creator repository and retry."
    );
  }
}

async function checkBrowser(
  dependencies: ProductionRenderToolAdaptersDependencies
): Promise<Awaited<ReturnType<RenderToolChecker["check"]>>> {
  let managedCandidate: string | undefined;
  try { managedCandidate = await resolveManagedBrowser(dependencies); }
  catch (error) {
    if (error instanceof ToolDiscoveryFailure) return discoveryUnavailable("hyperframes-browser", error);
    throw error;
  }
  for (const candidate of [managedCandidate, ...dependencies.browserCandidates()].filter(
    (value): value is string => value !== undefined
  )) {
    if (!await dependencies.pathExists(candidate)) continue;
    try {
      const executed = await discover(dependencies, { command: candidate, args: ["--version"] });
      if (executed.exitCode === 0) {
        return available("hyperframes-browser", candidate, numericVersion(executed.stdout || executed.stderr));
      }
    } catch (error) {
      if (error instanceof ToolDiscoveryFailure) return discoveryUnavailable("hyperframes-browser", error);
      // Continue through configured candidates before returning remediation.
    }
  }
  return unavailable(
    "hyperframes-browser",
    "browser-unavailable",
    "Chrome or a compatible browser is unavailable. Install Chrome and configure a supported browser path."
  );
}

async function resolveManagedBrowser(
  dependencies: ProductionRenderToolAdaptersDependencies
): Promise<string | undefined> {
  if (dependencies.managedBrowserCommand === undefined) return undefined;
  try {
    const executed = await discover(dependencies, dependencies.managedBrowserCommand);
    if (executed.exitCode !== 0) return undefined;
    const candidate = executed.stdout.trim().split(/\r?\n/).at(-1)?.trim();
    return candidate === undefined || candidate.length === 0 ? undefined : candidate;
  } catch (error) {
    if (error instanceof ToolDiscoveryFailure) throw error;
    return undefined;
  }
}

async function checkPathTool(
  dependencies: ProductionRenderToolAdaptersDependencies,
  tool: "ffmpeg" | "ffprobe"
): Promise<Awaited<ReturnType<RenderToolChecker["check"]>>> {
  try {
    const executed = await discover(dependencies, { command: tool, args: ["-version"] });
    if (executed.exitCode === 0) {
      return available(tool, tool, namedVersion(executed.stdout || executed.stderr));
    }
  } catch (error) {
    if (error instanceof ToolDiscoveryFailure) return discoveryUnavailable(tool, error);
    // Missing PATH commands are mapped to the same actionable unavailable state.
  }
  const displayName = tool === "ffmpeg" ? "FFmpeg" : "FFprobe";
  return unavailable(
    tool,
    tool === "ffmpeg" ? "ffmpeg-unavailable" : "ffprobe-unavailable",
    `${displayName} is unavailable. Install ${displayName} and ensure ${tool} is on PATH.`
  );
}

async function checkDisk(
  dependencies: ProductionRenderToolAdaptersDependencies,
  input: RenderProjectInput
): Promise<Awaited<ReturnType<RenderToolChecker["check"]>>> {
  let projectPath: string | undefined;
  try {
    projectPath = await dependencies.resolveProjectPath(input.projectId);
  } catch {
    return unavailable("disk", "insufficient-disk-space", "Project storage is unavailable for disk-space inspection.");
  }
  if (projectPath === undefined) {
    return unavailable("disk", "insufficient-disk-space", "Project storage is unavailable for disk-space inspection.");
  }
  let availableBytes: number;
  try {
    availableBytes = await dependencies.availableDiskBytes(projectPath);
  } catch {
    return unavailable("disk", "insufficient-disk-space", "Project disk space could not be inspected. Check storage access and retry.");
  }
  const availability: RenderToolAvailability = {
    tool: "disk",
    status: availableBytes >= dependencies.minimumDiskBytes ? "available" : "unavailable",
    resolvedPath: projectPath,
    availableBytes,
    requiredBytes: dependencies.minimumDiskBytes,
    message: `${availableBytes} bytes available; ${dependencies.minimumDiskBytes} bytes required.`
  };
  if (availableBytes >= dependencies.minimumDiskBytes) return { status: "available", availability };
  return {
    status: "unavailable",
    availability,
    issue: {
      code: "insufficient-disk-space",
      severity: "blocking",
      tool: "disk",
      expectedIdentity: String(dependencies.minimumDiskBytes),
      actualIdentity: String(availableBytes),
      message: "Insufficient project disk space. Free storage or lower the documented render disk threshold."
    }
  };
}

function available(
  tool: RenderToolAvailability["tool"],
  resolvedPath: string,
  version: string | undefined
): Awaited<ReturnType<RenderToolChecker["check"]>> {
  return {
    status: "available",
    availability: {
      tool,
      status: "available",
      resolvedPath,
      ...(version === undefined ? {} : { version }),
      message: version === undefined ? `Resolved ${resolvedPath}.` : `Resolved ${resolvedPath} (${version}).`
    }
  };
}

function unavailable(
  tool: RenderToolAvailability["tool"],
  code: RenderIssue["code"],
  message: string
): Extract<Awaited<ReturnType<RenderToolChecker["check"]>>, { status: "unavailable" }> {
  return {
    status: "unavailable",
    availability: { tool, status: "unavailable", message },
    issue: { code, severity: "blocking", tool, message }
  };
}

function numericVersion(output: string): string | undefined {
  return output.match(/\d+(?:\.\d+)+/)?.[0];
}

async function discover(dependencies: ProductionRenderToolAdaptersDependencies, input: RenderToolVersionCommand): Promise<RenderToolVersionCommandResult> {
  const inspection = currentInspection();
  const timeoutMs = Math.min(toolDiscoveryBudgetMs, inspection?.remainingMs ?? toolDiscoveryBudgetMs);
  if (inspection?.signal.aborted) throw new ToolDiscoveryFailure("cancelled", timeoutMs, 0);
  if (timeoutMs <= 0) throw new ToolDiscoveryFailure("timeout", timeoutMs, 0);
  const result = await dependencies.run(input, { timeoutMs, ...(inspection ? { signal: inspection.signal } : {}) });
  if (inspection?.signal.aborted) throw new ToolDiscoveryFailure("cancelled");
  return result;
}

function discoveryUnavailable(tool: RenderToolAvailability["tool"], failure: ToolDiscoveryFailure): Awaited<ReturnType<RenderToolChecker["check"]>> {
  const result = unavailable(tool, failure.reason === "timeout" ? "inspection-timeout" : "inspection-cancelled",
    `${tool}: discovery ${failure.reason === "timeout" ? "timed out" : "was cancelled"}. Retry the readiness check; check the local tool installation if this persists.`);
  return { ...result, issue: { ...result.issue, check: `tool-${tool === "hyperframes-browser" ? "browser" : tool}`, recovery: "retry-readiness-check",
    ...(failure.budgetMs === undefined ? {} : { budgetMs: failure.budgetMs }),
    ...(failure.elapsedMs === undefined ? {} : { elapsedMs: failure.elapsedMs }) } };
}

function namedVersion(output: string): string | undefined {
  return output.match(/\bversion\s+([^\s]+)/i)?.[1];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
