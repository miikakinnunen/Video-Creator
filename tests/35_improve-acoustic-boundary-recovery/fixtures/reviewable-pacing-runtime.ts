import { mkdtemp, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createLocalShellServerDependencies } from "../../../src/backend/start.js";
import { sceneSpeechEdgeRuntime } from "../../../src/timeline/scene-acoustic-boundaries.js";

/** Runs the real shell graph with deterministic acoustic observations for the
 * reviewable source in pacingShellFixture. The supplied workspace owns cleanup. */
export async function createReviewablePacingRuntime(workspaceRoot: string) {
  let modelCalls = 0;
  const temporaryRoot = await mkdtemp(join(workspaceRoot, "omission-worker-"));
  const runtime = createLocalShellServerDependencies({ workspaceRoot,
    speechEdgeOptions: { temporaryRoot, executor: { async execute(input) {
      modelCalls++;
      const request = JSON.parse(input.stdin);
      const boundaries = request.payload.contexts.map((context: any) => ({
        outgoingSceneId: context.outgoingSceneId, incomingSceneId: context.incomingSceneId,
        crops: context.crops.map((crop: any) => {
          const observe = (side: "outgoing" | "incoming", startSeconds: number, endSeconds: number) => {
            const wordId = context[`${side}WordId`];
            const group = crop.groups.find((item: any) => item.wordIds.includes(wordId));
            const characterProbabilities = Array(group.referenceText.replaceAll(" ", "").length).fill(.99);
            if (side === "incoming") characterProbabilities[2] = .1;
            return { wordId, referenceText: group.referenceText, startSeconds, endSeconds,
              originalSupport: { startSeconds, endSeconds }, intersectedSupport: { startSeconds, endSeconds }, characterProbabilities };
          };
          return { paddingSeconds: crop.paddingSeconds, outgoing: observe("outgoing", 2.03, 2.28), incoming: observe("incoming", 2.96, 3.4) };
        }),
      }));
      const data = { status: "verified", runtime: sceneSpeechEdgeRuntime, boundaries };
      await writeFile(join(request.outputDirectory, "evidence.json"), JSON.stringify(data));
      return { status: "exited", exitCode: 0, stderr: "", stdout: JSON.stringify({ schemaVersion: 1,
        requestId: request.requestId, status: "completed", outputFile: "evidence.json", data }) };
    } } },
  });
  return { runtime, modelCalls: () => modelCalls };
}
