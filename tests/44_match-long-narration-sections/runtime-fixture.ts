import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pacingShellFixture } from "../29_add-natural-scene-pauses/fixtures/pacing-shell-fixture.js";
import { measuredTiming } from "../31_reconcile-anchored-caption-spans/fixtures.js";
import { longSection } from "./fixtures.js";

export const segmentId = "script-hook";

export async function timingFixture(variant?: "wording-review" | "extra-word" | "numeric" | "repeated") {
  const words = longSection(variant === "repeated").words.map(word =>
    variant === "repeated" ? word.replace("echo", "reverberation") : word.replace("marker", ""));
  if (variant === "wording-review") words.splice(589, 3, `${words[589]}.`, "Bright", "stars.");
  if (variant === "extra-word") words.splice(589, 4, "humanity.", "Azazel", "reveals", "metalworking.");
  if (variant === "numeric") words.splice(601, 2, "twelve", "apples");
  const approved = words.join(" ");
  if (variant === "wording-review") words[590] = "Distant";
  if (variant === "extra-word") words.splice(589, 1, "humanity,", "As");
  const measured = measuredTiming(words.join(" "), .25, .4).segments[0];
  const f = await pacingShellFixture({ scriptText: { hook: approved }, measuredSections: { [segmentId]: measured } });
  try {
    const project = await f.dependencies.workspace.loadProject({ projectId: f.projectId });
    if (project.status !== "loaded") throw new Error("Missing timing fixture project");
    const file = (name: string) => join(project.snapshot.projectPath, "artifacts/narration", name);
    await f.client.generateNarration(f.projectId);
    return Object.assign(f, { projectPath: project.snapshot.projectPath, file, read: (name: string) => readFile(file(name), "utf8"),
      counts: () => [f.audioCalls, f.alignmentCalls] });
  } catch (error) {
    await f.cleanup();
    throw error;
  }
}
