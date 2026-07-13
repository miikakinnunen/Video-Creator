/**
 * Verifies the public speech-alignment adapter through an injected worker
 * executor. It does not launch Python or depend on machine-local models.
 */
import { describe, expect, it } from "vitest";

import {
  createSpeechAlignmentProcessAdapter,
  type NarrationProcessExecutor
} from "../../src/index.js";

describe("speech alignment process adapter", () => {
  it("maps versioned worker phrase and word data into production timing", async () => {
    const executor: NarrationProcessExecutor = {
      async execute(input) {
        const request = JSON.parse(input.stdin) as { requestId: string };
        return {
          status: "exited",
          exitCode: 0,
          stderr: "",
          stdout: JSON.stringify({
            schemaVersion: 1,
            requestId: request.requestId,
            status: "completed",
            outputFile: "alignment.json",
            data: {
              normalizedText: "Maps reward preparations.",
              confidence: 0.96,
              phrases: [
                {
                  text: "Maps reward preparation.",
                  startSeconds: 0.1,
                  endSeconds: 2.2,
                  confidence: 0.96,
                  words: [{ text: "Maps", startSeconds: 0.1, endSeconds: 0.5, confidence: 0.99 }]
                }
              ]
            }
          })
        };
      }
    };
    const adapter = createSpeechAlignmentProcessAdapter({
      executable: "python",
      workerPath: "scripts/alignment_worker.py",
      temporaryRoot: "/tmp",
      timeoutMs: 30_000,
      modelPath: "/models/faster-whisper",
      modelIdentity: "Systran/faster-whisper-tiny.en@0d3d19a",
      language: "en",
      minimumConfidence: 0.8,
      createRequestId: () => "alignment-request-1",
      executor
    });

    await expect(
      adapter.align({
        segmentId: "script-hook",
        audioFile: "/project/audio/script-hook.wav",
        audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
        inputAudioHash: "sha256:audio-hook",
        durationSeconds: 2.4,
        approvedText: "Maps reward preparation."
      })
    ).resolves.toEqual({
      status: "aligned",
      segment: {
        segmentId: "script-hook",
        audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
        inputAudioHash: "sha256:audio-hook",
        durationSeconds: 2.4,
        phrases: [
          {
            phraseId: "phrase-script-hook-1",
            text: "Maps reward preparation.",
            startSeconds: 0.1,
            endSeconds: 2.2,
            confidence: 0.96,
            provenance: "transcribed",
            words: [
              {
                wordId: "word-script-hook-1-1",
                text: "Maps",
                startSeconds: 0.1,
                endSeconds: 0.5,
                confidence: 0.99,
                provenance: "transcribed"
              }
            ]
          }
        ]
      }
    });
  });

  it("returns typed recovery when alignment confidence is below the configured floor", async () => {
    const executor: NarrationProcessExecutor = {
      async execute(input) {
        const request = JSON.parse(input.stdin) as { requestId: string };
        return {
          status: "exited",
          exitCode: 0,
          stderr: "",
          stdout: JSON.stringify({
            schemaVersion: 1,
            requestId: request.requestId,
            status: "completed",
            outputFile: "alignment.json",
            data: { normalizedText: "Maps reward preparation.", confidence: 0.4, phrases: [] }
          })
        };
      }
    };
    const adapter = createSpeechAlignmentProcessAdapter({
      executable: "python",
      workerPath: "scripts/alignment_worker.py",
      temporaryRoot: "/tmp",
      timeoutMs: 30_000,
      modelPath: "/models/faster-whisper",
      modelIdentity: "tiny.en@revision",
      language: "en",
      minimumConfidence: 0.8,
      createRequestId: () => "alignment-request-low-confidence",
      executor
    });

    await expect(
      adapter.align({
        segmentId: "script-hook",
        audioFile: "/project/audio/script-hook.wav",
        audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
        inputAudioHash: "sha256:audio-hook",
        durationSeconds: 2.4,
        approvedText: "Maps reward preparation."
      })
    ).resolves.toEqual({
      status: "failed",
      issue: {
        code: "alignment-low-confidence",
        segmentId: "script-hook",
        message: "Speech alignment confidence is below the production threshold.",
        recovery: "review-approved-text"
      }
    });
  });

  it("returns typed recovery when transcription materially diverges from approved text", async () => {
    const executor: NarrationProcessExecutor = {
      async execute(input) {
        const request = JSON.parse(input.stdin) as { requestId: string };
        return {
          status: "exited",
          exitCode: 0,
          stderr: "",
          stdout: JSON.stringify({
            schemaVersion: 1,
            requestId: request.requestId,
            status: "completed",
            outputFile: "alignment.json",
            data: { normalizedText: "Completely unrelated spoken words", confidence: 0.98, phrases: [] }
          })
        };
      }
    };
    const adapter = createSpeechAlignmentProcessAdapter({
      executable: "python",
      workerPath: "scripts/alignment_worker.py",
      temporaryRoot: "/tmp",
      timeoutMs: 30_000,
      modelPath: "/models/faster-whisper",
      modelIdentity: "tiny.en@revision",
      language: "en",
      minimumConfidence: 0.8,
      createRequestId: () => "alignment-request-diverged",
      executor
    });

    const result = await adapter.align({
      segmentId: "script-hook",
      audioFile: "/project/audio/script-hook.wav",
      audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
      inputAudioHash: "sha256:audio-hook",
      durationSeconds: 2.4,
      approvedText: "Maps reward preparation."
    });

    expect(result).toEqual({
      status: "failed",
      issue: {
        code: "alignment-text-diverged",
        segmentId: "script-hook",
        message: "Aligned speech materially diverges from the approved script text.",
        recovery: "review-approved-text"
      }
    });
  });

  it("maps subprocess and model failures without exposing worker diagnostics", async () => {
    const input = {
      segmentId: "script-hook",
      audioFile: "/project/audio/script-hook.wav",
      audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
      inputAudioHash: "sha256:audio-hook",
      durationSeconds: 2.4,
      approvedText: "Maps reward preparation."
    };
    const createAdapter = (executor: NarrationProcessExecutor) => createSpeechAlignmentProcessAdapter({
      executable: "python",
      workerPath: "scripts/alignment_worker.py",
      temporaryRoot: "/tmp",
      timeoutMs: 30_000,
      modelPath: "/models/faster-whisper",
      modelIdentity: "tiny.en@revision",
      language: "en",
      minimumConfidence: 0.8,
      createRequestId: () => "alignment-request-failure",
      executor
    });

    await expect(createAdapter({ async execute() {
      return { status: "exited", exitCode: 1, stdout: "", stderr: "secret local traceback" };
    } }).align(input)).resolves.toEqual({
      status: "failed",
      issue: expect.objectContaining({ code: "alignment-subprocess-failed", recovery: "verify-alignment-runtime" })
    });

    await expect(createAdapter({ async execute(workerInput) {
      const request = JSON.parse(workerInput.stdin) as { requestId: string };
      return {
        status: "exited",
        exitCode: 0,
        stderr: "",
        stdout: JSON.stringify({
          schemaVersion: 1,
          requestId: request.requestId,
          status: "completed",
          outputFile: "alignment.json",
          data: { status: "failed", issueCode: "model-unavailable" }
        })
      };
    } }).align(input)).resolves.toEqual({
      status: "failed",
      issue: {
        code: "alignment-model-failed",
        segmentId: "script-hook",
        message: "The configured alignment model could not process this audio.",
        recovery: "verify-alignment-runtime"
      }
    });
  });
});
