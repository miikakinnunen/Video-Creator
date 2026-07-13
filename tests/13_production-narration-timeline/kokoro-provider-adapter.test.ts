/**
 * Verifies the Kokoro provider adapter through injected process and media
 * promotion boundaries. It does not launch Python or inspect real audio.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { createKokoroTtsProviderAdapter } from "../../src/narration/kokoro-tts-provider.js";

describe("Kokoro TTS provider adapter", () => {
  it("passes configured runtime inputs to the worker and returns only boundary-promoted audio", async () => {
    const temporaryRoot = await mkdtemp(join(tmpdir(), "video-creator-kokoro-adapter-"));
    const requests: Array<Record<string, unknown>> = [];
    const promotions: Array<Record<string, unknown>> = [];

    try {
      const adapter = createKokoroTtsProviderAdapter({
        executable: "runtime/narration/.venv/bin/python",
        workerPath: "scripts/kokoro_worker.py",
        modelPath: "/machine-cache/kokoro-v1.0.int8.onnx",
        voicesPath: "/machine-cache/voices-v1.0.bin",
        modelIdentity: "kokoro-v1.0.int8",
        voice: "af_heart",
        speed: 1,
        language: "en-us",
        temporaryRoot,
        timeoutMs: 30_000,
        createRequestId: () => "kokoro-request-1",
        executor: {
          execute: async (input) => {
            requests.push(JSON.parse(input.stdin));
            return {
              status: "exited",
              exitCode: 0,
              stdout: JSON.stringify({
                schemaVersion: 1,
                requestId: "kokoro-request-1",
                status: "completed",
                outputFile: "segment.wav",
                provider: {
                  id: "kokoro-local",
                  version: "0.5.0",
                  model: "kokoro-v1.0.int8",
                  voice: "af_heart",
                  speed: 1
                }
              }),
              stderr: ""
            };
          }
        },
        mediaPromotion: {
          inspectAndPromote: async (input) => {
            promotions.push(input as unknown as Record<string, unknown>);
            return {
              status: "promoted",
              audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
              durationSeconds: 2.4,
              timingQuality: "exact",
              media: {
                container: "wav",
                codec: "pcm_s16le",
                sampleRate: 24_000,
                channels: 1,
                byteSize: 115_244,
                durationSeconds: 2.4
              },
              warnings: []
            };
          }
        }
      });

      const result = await adapter.generateSegment({
        projectPath: "/project",
        segmentId: "script-hook",
        order: 1,
        text: "The production clock follows measured audio."
      });

      expect(requests).toEqual([
        expect.objectContaining({
          schemaVersion: 1,
          operation: "synthesize",
          payload: expect.objectContaining({
            modelPath: "/machine-cache/kokoro-v1.0.int8.onnx",
            voicesPath: "/machine-cache/voices-v1.0.bin",
            voice: "af_heart",
            speed: 1
          })
        })
      ]);
      expect(promotions).toEqual([
        expect.objectContaining({
          projectPath: "/project",
          segmentId: "script-hook",
          temporaryAudioPath: expect.stringMatching(/segment\.wav$/),
          temporaryDirectory: expect.stringMatching(/narration-worker-/),
          provider: expect.objectContaining({ id: "kokoro-local", model: "kokoro-v1.0.int8" })
        })
      ]);
      expect(result).toMatchObject({
        status: "generated",
        providerId: "kokoro-local",
        providerMetadata: {
          schemaVersion: 1,
          id: "kokoro-local",
          version: "0.5.0",
          model: "kokoro-v1.0.int8",
          voice: "af_heart",
          speed: 1
        },
        audioArtifactRef: "artifacts/narration/audio/script-hook.wav",
        durationSeconds: 2.4,
        timingQuality: "exact",
        media: {
          kind: "verified-audio",
          artifactRef: "artifacts/narration/audio/script-hook.wav",
          container: "wav",
          codec: "pcm_s16le",
          sampleRate: 24_000,
          channels: 1,
          byteSize: 115_244,
          durationSeconds: 2.4
        }
      });
    } finally {
      await rm(temporaryRoot, { recursive: true, force: true });
    }
  });
});
