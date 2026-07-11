/**
 * Owns production narration provider construction after actionable runtime
 * verification. It does not discover machine settings, run model inference,
 * or silently substitute mock output for an unavailable production provider.
 */
import { createMockTtsProvider, type TtsProviderAdapter } from "./mock-tts-provider.js";
import type { NarrationProviderFactory } from "./narration-subtitle-service.js";
import type { NarrationProcessExecutor } from "./narration-process.js";

/** Stable issue codes for every production-local runtime prerequisite family. */
export type NarrationRuntimeIssueCode =
  | "narration-python-missing"
  | "narration-package-missing"
  | "kokoro-model-missing"
  | "kokoro-voices-missing"
  | "kokoro-voice-missing"
  | "alignment-model-missing"
  | "language-tooling-missing"
  | "ffprobe-missing"
  | "runtime-verification-failed";

/** Actionable runtime issue safe for API, command, and UI surfaces. */
export interface NarrationRuntimeIssue {
  /** Stable prerequisite-specific issue code. */
  readonly code: NarrationRuntimeIssueCode;
  /** Safe diagnostic without raw subprocess output or machine paths. */
  readonly message: string;
  /** Concrete operator recovery step. */
  readonly remediation: string;
  /** Repository-relative setup documentation pointer. */
  readonly setupDocument: "docs/narration-runtime.md";
}

/** Result returned by runtime prerequisite verification. */
export type NarrationRuntimeVerificationResult =
  | { readonly status: "usable"; readonly issues: readonly [] }
  | { readonly status: "blocked"; readonly issues: readonly NarrationRuntimeIssue[] };

/** Boundary that verifies the configured local media runtime. */
export interface NarrationRuntimeVerifier {
  /** Check all prerequisites without generating narration. */
  verify(): Promise<NarrationRuntimeVerificationResult>;
}

/** Dependencies accepted by production provider factory construction. */
export interface ProductionNarrationProviderFactoryOptions {
  /** Runtime verifier required before Kokoro construction. */
  readonly runtimeVerifier: NarrationRuntimeVerifier;
  /** Kokoro adapter constructor called only for a usable runtime. */
  readonly createKokoroAdapter: () => TtsProviderAdapter;
}

/** Options accepted by the concrete offline runtime verifier. */
export interface OfflineNarrationRuntimeVerifierOptions {
  /** Pinned Python executable. */
  readonly executable: string;
  /** Repository-owned offline verifier path. */
  readonly verifierPath: string;
  /** Machine-local narration model cache root. */
  readonly cacheRoot: string;
  /** Injected child-process lifecycle boundary. */
  readonly executor: NarrationProcessExecutor;
}

/**
 * Create a verifier that maps the offline Python command into stable issues.
 *
 * @param options - Python/verifier/cache configuration and process executor.
 * @returns Runtime verifier safe for startup and first-use validation.
 */
export function createOfflineNarrationRuntimeVerifier(
  options: OfflineNarrationRuntimeVerifierOptions
): NarrationRuntimeVerifier {
  return {
    async verify() {
      const execution = await options.executor.execute({
        executable: options.executable,
        args: [options.verifierPath, "--cache-root", options.cacheRoot, "--json"],
        stdin: "",
        timeoutMs: 30_000
      });
      if (execution.status !== "exited" || execution.stdout.trim().length === 0) {
        return blocked([
          issue(
            "narration-python-missing",
            "Pinned narration Python or its verifier could not be started.",
            "Run `uv sync --project runtime/narration` and retry."
          )
        ]);
      }
      try {
        const parsed = JSON.parse(execution.stdout) as {
          status?: unknown;
          issues?: Array<{ code?: unknown; message?: unknown; remediation?: unknown }>;
        };
        if (parsed.status === "usable") return { status: "usable", issues: [] };
        const issues = (parsed.issues ?? []).map(mapVerifierIssue);
        return blocked(
          issues.length > 0
            ? issues
            : [issue("runtime-verification-failed", "Narration runtime verification failed.", "Run the offline verifier for recovery details.")]
        );
      } catch {
        return blocked([
          issue(
            "runtime-verification-failed",
            "Narration runtime verifier returned an invalid response.",
            "Repair the pinned environment and rerun `npm run verify:narration-runtime`."
          )
        ]);
      }
    }
  };
}

/**
 * Create a provider factory with strict production validation and no fallback.
 *
 * @param options - Runtime verifier and configured Kokoro adapter constructor.
 * @returns Provider factory for startup and scriptable narration services.
 */
export function createProductionNarrationProviderFactory(
  options: ProductionNarrationProviderFactoryOptions
): NarrationProviderFactory {
  return {
    async create(providerId) {
      if (providerId === "mock-tts") {
        return createMockTtsProvider();
      }
      if (providerId === "local-tts") {
        return {
          status: "unavailable",
          providerId,
          message: "Legacy local-tts metadata is read-only; regenerate with kokoro-local or select mock-tts for development."
        };
      }
      if (providerId !== "kokoro-local") {
        return { status: "unavailable", providerId, message: `Provider ${providerId} is not registered for narration.` };
      }

      const verification = await options.runtimeVerifier.verify();
      if (verification.status === "blocked") {
        return {
          status: "unavailable",
          providerId,
          message: "Kokoro local runtime is unavailable; see docs/narration-runtime.md.",
          issues: verification.issues
        };
      }
      return options.createKokoroAdapter();
    }
  };
}

function mapVerifierIssue(input: { code?: unknown; message?: unknown; remediation?: unknown }): NarrationRuntimeIssue {
  const sourceCode = String(input.code ?? "runtime-verification-failed");
  const message = String(input.message ?? "Narration runtime prerequisite is unavailable.");
  const remediation = String(input.remediation ?? "See the narration runtime setup document.");
  const code: NarrationRuntimeIssueCode =
    sourceCode === "kokoro-model-missing"
      ? "kokoro-model-missing"
      : sourceCode === "kokoro-voices-missing"
        ? "kokoro-voices-missing"
        : sourceCode === "kokoro-voice-missing"
          ? "kokoro-voice-missing"
          : sourceCode === "alignment-model-missing"
            ? "alignment-model-missing"
            : sourceCode.startsWith("ffprobe-")
              ? "ffprobe-missing"
              : sourceCode === "python-version-unsupported"
                ? "narration-python-missing"
                : sourceCode === "python-package-missing" && /phonemizer|espeak/i.test(message + remediation)
                  ? "language-tooling-missing"
                  : sourceCode === "python-package-missing"
                    ? "narration-package-missing"
                    : "runtime-verification-failed";
  return issue(code, message, remediation);
}

function issue(code: NarrationRuntimeIssueCode, message: string, remediation: string): NarrationRuntimeIssue {
  return { code, message, remediation, setupDocument: "docs/narration-runtime.md" };
}

function blocked(issues: readonly NarrationRuntimeIssue[]): NarrationRuntimeVerificationResult {
  return { status: "blocked", issues };
}
