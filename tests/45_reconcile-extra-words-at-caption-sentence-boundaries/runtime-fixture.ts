import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";

export const segmentId = "script-hook";
const firstScene = "The watchers descended near humanity. Azazel reveals metalworking, weapons, ornaments publicly.";
const secondScene = "Other angels taught further secrets.";
export const approved = `${firstScene} ${secondScene}`;

export async function sentenceEdgeFixture() {
  const spoken = firstScene.replace("Azazel", "As Azazel").replace("metalworking, weapons,", "metalworking,|weapons,");
  const [measured] = measuredTiming(`${spoken} ${secondScene}`, .5, .625).segments;
  const removedIndex = measured.phrases[0].words!.findIndex(word => word.text === "As");
  const sceneCutIndex = measured.phrases[0].words!.findIndex(word => word.text === "Other");
  const phrases = measured.phrases.map(phrase => ({
    ...phrase,
    text: phrase.text.replaceAll("|", " "),
    startSeconds: .31,
    endSeconds: measured.durationSeconds + 1.91,
    words: phrase.words!.map((word, index) => {
      const offset = index < removedIndex ? .31 : index < sceneCutIndex ? 1.11 : 1.91;
      return { ...word, text: word.text.replaceAll("|", " "),
        startSeconds: word.startSeconds + offset, endSeconds: word.endSeconds + offset };
    }),
  }));
  const f = await pacingShellFixture({
    scriptText: { hook: approved },
    sceneNarration: { hook: [firstScene, secondScene] },
    measuredSections: { [segmentId]: { durationSeconds: measured.durationSeconds + 2.25, phrases } },
  });
  try {
    const project = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
    if (project.status !== "loaded") throw new Error("Missing sentence edge fixture project");
    const { projectPath } = project.snapshot;
    const narrationFile = (name: string) => join(projectPath, "artifacts/narration", name);
    return Object.assign(f, {
      projectPath, narrationFile,
      readNarrationFile: (name: string) => readFile(narrationFile(name), "utf8"),
      readApproval: () => f.dependencies.approvals.readApproval({ projectId: f.projectId, stage: "script" }),
      counts: () => [f.audioCalls, f.audioFactoryCalls, f.alignmentCalls],
    });
  } catch (error) {
    await f.cleanup();
    throw error;
  }
}
