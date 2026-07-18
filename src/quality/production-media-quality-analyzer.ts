/**
 * Owns bounded local FFprobe/FFmpeg quality analysis. It does not resolve
 * private project layout, persist reports, or decide candidate classification.
 */
import { spawn as nodeSpawn } from "node:child_process";

import type {
  QualityAnalyzer,
  QualityAnalyzerInput,
  QualityAnalyzerResult,
  QualityContractIssue,
  QualityMeasurement
} from "./index.js";
import {
  parseFfmpegBlackdetectOutput,
  parseFfmpegEbur128Output,
  parseFfmpegFreezedetectOutput,
  parseFfprobeQualityOutput,
  type QualityMediaParserResult
} from "./media-output-parsers.js";

export interface QualityMediaProcessOutputEntry {
  readonly timestamp: string;
  readonly stream: "stdout" | "stderr";
  readonly message: string;
}

export interface QualityMediaProcessExecutionInput {
  readonly executable: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly timeoutMs: number;
  readonly signal?: AbortSignal;
}

export type QualityMediaProcessExecutionResult =
  | { readonly status: "exited"; readonly exitCode: number; readonly stdout: string; readonly stderr: string; readonly output: readonly QualityMediaProcessOutputEntry[] }
  | { readonly status: "unavailable"; readonly message: string }
  | { readonly status: "timed-out"; readonly stderr?: string }
  | { readonly status: "cancelled"; readonly stderr?: string };

export interface QualityMediaProcessExecutor {
  execute(input: QualityMediaProcessExecutionInput): Promise<QualityMediaProcessExecutionResult>;
}

export interface QualityMediaAnalysisInput {
  readonly outputPath: string;
  readonly workingDirectory: string;
}

export type QualityMediaAnalysisInputReadResult =
  | { readonly status: "available"; readonly value: QualityMediaAnalysisInput }
  | { readonly status: "blocked"; readonly issues: readonly QualityContractIssue[] };

export interface QualityMediaAnalysisInputReader {
  read(input: { readonly assessment: QualityAnalyzerInput["assessment"] }): Promise<QualityMediaAnalysisInputReadResult>;
}

export interface ProductionMediaQualityAnalyzerDependencies {
  readonly executor: QualityMediaProcessExecutor;
  readonly inputReader: QualityMediaAnalysisInputReader;
  readonly timeoutMs: number;
  readonly ffprobeExecutable?: string;
  readonly ffmpegExecutable?: string;
}

/** Creates the shell-free Node process boundary used by local media analyzers. */
export function createNodeQualityMediaProcessExecutor(dependencies: { readonly now: () => string }): QualityMediaProcessExecutor {
  return {
    execute(input) {
      return new Promise((resolveExecution) => {
        let child: ReturnType<typeof nodeSpawn>;
        try {
          child = nodeSpawn(input.executable, [...input.args], {
            cwd: input.cwd,
            shell: false,
            stdio: ["ignore", "pipe", "pipe"]
          });
        } catch {
          resolveExecution({ status: "unavailable", message: "The local executable could not be started." });
          return;
        }
        let stdout = "";
        let stderr = "";
        const output: QualityMediaProcessOutputEntry[] = [];
        let settled = false;
        let processClosed = false;
        let stdoutEnded = false;
        let stderrEnded = false;
        let exitCode = 1;
        const finish = (result: QualityMediaProcessExecutionResult) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          input.signal?.removeEventListener("abort", cancel);
          resolveExecution(result);
        };
        const terminate = () => {
          if (!child.killed) child.kill("SIGKILL");
        };
        const cancel = () => {
          terminate();
          finish({ status: "cancelled", ...(stderr.length === 0 ? {} : { stderr }) });
        };
        const timeout = setTimeout(() => {
          terminate();
          finish({ status: "timed-out", ...(stderr.length === 0 ? {} : { stderr }) });
        }, input.timeoutMs);
        child.stdout!.setEncoding("utf8");
        child.stderr!.setEncoding("utf8");
        child.stdout!.on("data", (chunk: string) => {
          stdout += chunk;
          output.push({ timestamp: dependencies.now(), stream: "stdout", message: chunk });
        });
        child.stdout!.once("end", () => {
          stdoutEnded = true;
          finishExitedProcess();
        });
        child.stderr!.on("data", (chunk: string) => {
          stderr += chunk;
          output.push({ timestamp: dependencies.now(), stream: "stderr", message: chunk });
        });
        child.stderr!.once("end", () => {
          stderrEnded = true;
          finishExitedProcess();
        });
        child.once("error", () => finish({ status: "unavailable", message: "The local executable could not be started." }));
        child.once("close", (closedExitCode) => {
          exitCode = closedExitCode ?? 1;
          processClosed = true;
          finishExitedProcess();
        });
        input.signal?.addEventListener("abort", cancel, { once: true });
        if (input.signal?.aborted) cancel();

        function finishExitedProcess() {
          if (processClosed && stdoutEnded && stderrEnded) {
            finish({ status: "exited", exitCode, stdout, stderr, output });
          }
        }
      });
    }
  };
}

/** Creates one analyzer that normalizes the v1 local audiovisual measurements. */
export function createProductionMediaQualityAnalyzer(
  dependencies: ProductionMediaQualityAnalyzerDependencies
): QualityAnalyzer {
  const ffprobe = dependencies.ffprobeExecutable ?? "ffprobe";
  const ffmpeg = dependencies.ffmpegExecutable ?? "ffmpeg";
  return {
    analyzerId: "production-media-quality",
    async analyze(input) {
      const resolved = await dependencies.inputReader.read({ assessment: input.assessment });
      if (resolved.status === "blocked") return { status: "failed", issues: resolved.issues };
      const invocation = {
        cwd: resolved.value.workingDirectory,
        timeoutMs: dependencies.timeoutMs,
        ...(input.signal === undefined ? {} : { signal: input.signal })
      };

      const ffprobeVersion = await execute(dependencies.executor, { ...invocation, executable: ffprobe, args: ["-version"] }, "ffprobe", "FFprobe");
      if (ffprobeVersion.status === "failed") return ffprobeVersion;
      const ffmpegVersion = await execute(dependencies.executor, { ...invocation, executable: ffmpeg, args: ["-version"] }, "ffmpeg", "FFmpeg");
      if (ffmpegVersion.status === "failed") return ffmpegVersion;

      const probe = await execute(dependencies.executor, {
        ...invocation,
        executable: ffprobe,
        args: ["-v", "error", "-show_entries", "stream=index,codec_type,codec_name,width,height,avg_frame_rate,r_frame_rate:format=duration,size", "-of", "json", resolved.value.outputPath]
      }, "ffprobe", "FFprobe");
      if (probe.status === "failed") return probe;
      const probeParsed = parseFfprobeQualityOutput(probe.value.stdout);
      if (probeParsed.status !== "parsed") return parseFailure("ffprobe", "FFprobe", probeParsed);

      const black = await runFilter(dependencies.executor, invocation, ffmpeg, resolved.value.outputPath, "blackdetect", "video");
      if (black.status === "failed") return black;
      const blackParsed = parseFfmpegBlackdetectOutput(black.value.stderr);
      if (blackParsed.status !== "parsed") return parseFailure("ffmpeg.filter.blackdetect", "FFmpeg blackdetect", blackParsed);

      const frozen = await runFilter(dependencies.executor, invocation, ffmpeg, resolved.value.outputPath, "freezedetect", "video");
      if (frozen.status === "failed") return frozen;
      const frozenParsed = parseFfmpegFreezedetectOutput(frozen.value.stderr);
      if (frozenParsed.status !== "parsed") return parseFailure("ffmpeg.filter.freezedetect", "FFmpeg freezedetect", frozenParsed);

      const loudness = await runFilter(dependencies.executor, invocation, ffmpeg, resolved.value.outputPath, "ebur128", "audio");
      if (loudness.status === "failed") return loudness;
      const loudnessParsed = parseFfmpegEbur128Output(loudness.value.stderr);
      if (loudnessParsed.status !== "parsed") return parseFailure("ffmpeg.filter.ebur128", "FFmpeg EBU R128", loudnessParsed);

      const ffprobeTool = { name: "ffprobe", version: toolVersion(ffprobeVersion.value.stdout || ffprobeVersion.value.stderr) };
      const ffmpegTool = { name: "ffmpeg", version: toolVersion(ffmpegVersion.value.stdout || ffmpegVersion.value.stderr) };
      const measurements: QualityMeasurement[] = [
        { checkId: "stream-properties", status: "passed", value: probeParsed.value as unknown as QualityMeasurement["value"], tool: ffprobeTool },
        { checkId: "black-spans", status: "passed", value: blackParsed.value as unknown as QualityMeasurement["value"], tool: { ...ffmpegTool, filter: "blackdetect" } },
        { checkId: "frozen-spans", status: "passed", value: frozenParsed.value as unknown as QualityMeasurement["value"], tool: { ...ffmpegTool, filter: "freezedetect" } },
        { checkId: "audio-levels", status: "passed", value: loudnessParsed.value, tool: { ...ffmpegTool, filter: "ebur128" } }
      ];
      return { status: "completed", measurements, findings: [] };
    }
  };
}

async function runFilter(
  executor: QualityMediaProcessExecutor,
  invocation: Pick<QualityMediaProcessExecutionInput, "cwd" | "timeoutMs" | "signal">,
  executable: string,
  outputPath: string,
  filter: "blackdetect" | "freezedetect" | "ebur128",
  media: "video" | "audio"
) {
  const result = await execute(executor, {
    ...invocation,
    executable,
    args: [
      "-hide_banner",
      "-nostdin",
      "-i",
      outputPath,
      media === "video" ? "-vf" : "-af",
      filter === "ebur128" ? "ebur128=peak=true" : filter,
      "-f",
      "null",
      "-"
    ]
  }, `ffmpeg.filter.${filter}`, `FFmpeg ${filter}`);
  if (result.status === "failed") return result;
  if (/No such filter|Error initializing filter/i.test(result.value.stderr)) {
    return failed(`ffmpeg.filter.${filter}`, `FFmpeg ${filter} is unavailable. Install a compatible FFmpeg build containing the ${filter} filter and retry.`);
  }
  return result;
}

async function execute(
  executor: QualityMediaProcessExecutor,
  input: QualityMediaProcessExecutionInput,
  field: string,
  displayName: string
): Promise<ExecutionResult> {
  const result = await executor.execute(input);
  if (result.status === "unavailable") return failed(field, `${displayName} is unavailable. Install it and ensure the executable is on PATH.`);
  if (result.status === "timed-out") return failed(field, `${displayName} timed out. Check the local media file and retry.`);
  if (result.status === "cancelled") return failed(field, `${displayName} analysis was cancelled. Retry the assessment when ready.`);
  if (result.exitCode !== 0) return failed(field, `${displayName} could not analyze the technical output. Verify local tool compatibility and retry.`);
  return { status: "ok", value: result };
}

function parseFailure(field: string, displayName: string, _result: QualityMediaParserResult<unknown>): QualityAnalyzerResult {
  return failed(field, `${displayName} returned unsupported output. Verify the installed tool version and retry.`);
}

function failed(field: string, message: string): FailureResult {
  return { status: "failed", issues: [{ code: "unavailable-input", field, message }] };
}

type FailureResult = Extract<QualityAnalyzerResult, { status: "failed" }>;

type ExecutionResult =
  | { readonly status: "ok"; readonly value: Extract<QualityMediaProcessExecutionResult, { status: "exited" }> }
  | FailureResult;

function toolVersion(output: string): string {
  return output.match(/\bversion\s+([^\s]+)/i)?.[1] ?? "unknown";
}
